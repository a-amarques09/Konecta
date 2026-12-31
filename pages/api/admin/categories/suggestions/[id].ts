import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * PATCH /api/admin/categories/suggestions/[id]
 *
 * Aprova ou rejeita uma sugestão de categoria.
 *
 * Body:
 *   status: 'APPROVED' | 'REJECTED'
 *   rejectionReason?: string (obrigatório se status = REJECTED)
 *
 * Quando aprovado:
 *   - Cria a Category real com parentId correspondente (se for subcategoria)
 *   - Atualiza a sugestão para APPROVED com reviewerId e reviewedAt
 *   - Tudo numa transação Prisma para evitar inconsistências
 *
 * Apenas ADMIN.
 */

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'PATCH') {
        res.setHeader('Allow', 'PATCH');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id || session.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }

    const { id } = req.query as { id: string };
    const { status, rejectionReason } = (typeof req.body === 'string'
        ? JSON.parse(req.body)
        : req.body) as {
        status: 'APPROVED' | 'REJECTED';
        rejectionReason?: string;
    };

    if (!status || (status !== 'APPROVED' && status !== 'REJECTED')) {
        return res.status(400).json({ error: 'Status inválido. Use APPROVED ou REJECTED.' });
    }

    if (status === 'REJECTED' && !rejectionReason) {
        return res.status(400).json({ error: 'Motivo da rejeição é obrigatório' });
    }

    try {
        const suggestion = await prisma.categorySuggestion.findUnique({
            where: { id },
            include: {
                parentCategory: {
                    select: { id: true, name: true, type: true, isActive: true },
                },
            },
        });

        if (!suggestion) {
            return res.status(404).json({ error: 'Sugestão não encontrada' });
        }

        // Impedir aprovação/rejeição de sugestões já processadas
        if (suggestion.status !== 'PENDING') {
            return res.status(409).json({
                error: `Sugestão já foi ${suggestion.status.toLowerCase()}`,
            });
        }

        // Se for aprovar, validar integridade da categoria pai
        if (status === 'APPROVED' && suggestion.parentCategoryId) {
            const parentCategory = await prisma.category.findUnique({
                where: { id: suggestion.parentCategoryId },
            });

            if (!parentCategory) {
                return res.status(400).json({ error: 'Categoria pai não encontrada' });
            }

            if (!parentCategory.isActive) {
                return res.status(400).json({ error: 'Categoria pai não está ativa' });
            }

            if (parentCategory.type !== suggestion.type) {
                return res.status(400).json({
                    error: 'Tipo da categoria pai não corresponde ao tipo da sugestão',
                });
            }
        }

        // Executar numa transação para garantir consistência
        const result = await prisma.$transaction(async (tx) => {
            let createdCategory = null;

            if (status === 'APPROVED') {
                // Gerar slug único baseado no nome
                const baseSlug = suggestion.name
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '')
                    .replace(/-{2,}/g, '-');

                let slug = baseSlug;
                let counter = 1;
                while (true) {
                    const existing = await tx.category.findFirst({ where: { slug } });
                    if (!existing) break;
                    slug = `${baseSlug}-${counter}`;
                    counter++;
                }

                createdCategory = await tx.category.create({
                    data: {
                        name: suggestion.name,
                        slug,
                        description: suggestion.description,
                        type: suggestion.type,
                        isActive: true,
                        parentId: suggestion.parentCategoryId ?? null,
                    },
                });
            }

            const updatedSuggestion = await tx.categorySuggestion.update({
                where: { id },
                data: {
                    status,
                    ...(status === 'REJECTED' ? { rejectionReason: rejectionReason! } : {}),
                    reviewerId: session.user.id,
                    reviewedAt: new Date(),
                },
                include: {
                    author: {
                        select: { id: true, name: true, email: true },
                    },
                    reviewer: {
                        select: { id: true, name: true, email: true },
                    },
                    parentCategory: {
                        select: { id: true, name: true, type: true },
                    },
                },
            });

            return { createdCategory, updatedSuggestion };
        });

        return res.status(200).json({
            suggestion: result.updatedSuggestion,
            category: result.createdCategory,
        });
    } catch (error) {
        console.error('Error processing category suggestion:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}