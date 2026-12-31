import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/categories
 * Lista todas as categorias (ativas e inativas) para administração.
 * Query: ?type=PRODUCT|SERVICE
 *
 * POST /api/admin/categories
 * Cria uma nova categoria manualmente.
 * Body: { name, description?, image?, type, parentId?, isActive? }
 *
 * Apenas ADMIN.
 */

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id || session.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }

    if (req.method === 'GET') {
        const { type } = req.query as { type?: 'PRODUCT' | 'SERVICE' };

        const where: {
            type?: 'PRODUCT' | 'SERVICE';
        } = {};

        if (type) where.type = type;

        try {
            const categories = await prisma.category.findMany({
                where,
                include: {
                    _count: {
                        select: { products: true },
                    },
                    children: {
                        orderBy: { name: 'asc' },
                    },
                    parent: {
                        select: { id: true, name: true, slug: true },
                    },
                },
                orderBy: { name: 'asc' },
            });

            return res.status(200).json(categories);
        } catch (error) {
            console.error('Error fetching admin categories:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    if (req.method === 'POST') {
        const { name, description, image, type, parentId, isActive } =
            (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
                name: string;
                description?: string;
                image?: string;
                type: 'PRODUCT' | 'SERVICE';
                parentId?: string;
                isActive?: boolean;
            };

        if (!name || name.trim().length < 2) {
            return res.status(400).json({ error: 'Nome da categoria é obrigatório' });
        }

        if (!type || (type !== 'PRODUCT' && type !== 'SERVICE')) {
            return res.status(400).json({ error: 'Tipo inválido' });
        }

        // Validar categoria pai se fornecida
        if (parentId) {
            const parent = await prisma.category.findUnique({
                where: { id: parentId },
            });
            if (!parent) {
                return res.status(400).json({ error: 'Categoria pai não encontrada' });
            }
            if (!parent.isActive) {
                return res.status(400).json({ error: 'Categoria pai não está ativa' });
            }
            if (parent.type !== type) {
                return res.status(400).json({
                    error: 'Tipo da categoria pai não corresponde ao tipo da categoria',
                });
            }
        }

        try {
            // Gerar slug único
            const baseSlug = name
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .replace(/-{2,}/g, '-');

            let slug = baseSlug;
            let counter = 1;
            while (true) {
                const existing = await prisma.category.findFirst({ where: { slug } });
                if (!existing) break;
                slug = `${baseSlug}-${counter}`;
                counter++;
            }

            const category = await prisma.category.create({
                data: {
                    name: name.trim(),
                    slug,
                    description: description?.trim() || null,
                    image: image?.trim() || null,
                    type,
                    isActive: isActive !== undefined ? isActive : true,
                    ...(parentId ? { parentId } : {}),
                },
                include: {
                    _count: {
                        select: { products: true },
                    },
                    parent: {
                        select: { id: true, name: true, slug: true },
                    },
                },
            });

            return res.status(201).json(category);
        } catch (error) {
            console.error('Error creating admin category:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
}