import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * POST /api/categories/suggest
 *
 * Permite a utilizadores autenticados sugerirem novas categorias ou subcategorias.
 *
 * Body:
 *   name: string
 *   description?: string
 *   type: 'PRODUCT' | 'SERVICE'
 *   parentCategoryId?: string  (opcional: se for subcategoria, referência a Category existente)
 *
 * Regras de validação:
 *   - Nome normalizado + type deve ser único (evitar duplicados)
 *   - Se parentCategoryId for fornecido, a categoria pai deve existir, estar ativa e ter o mesmo type
 *   - Apenas sugestões com status PENDING são criadas
 */

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
        return res.status(401).json({ error: 'Não autorizado' });
    }

    const { name, description, type, parentCategoryId } = (typeof req.body === 'string'
        ? JSON.parse(req.body)
        : req.body) as {
        name: string;
        description?: string;
        type: 'PRODUCT' | 'SERVICE';
        parentCategoryId?: string;
    };

    if (!name || name.trim().length < 2) {
        return res.status(400).json({ error: 'Nome da categoria é obrigatório (mínimo 2 caracteres)' });
    }

    if (!type || (type !== 'PRODUCT' && type !== 'SERVICE')) {
        return res.status(400).json({ error: 'Tipo inválido. Use PRODUCT ou SERVICE.' });
    }

    // Se for sugestão de subcategoria, validar a categoria pai
    if (parentCategoryId) {
        const parentCategory = await prisma.category.findUnique({
            where: { id: parentCategoryId },
        });

        if (!parentCategory) {
            return res.status(400).json({ error: 'Categoria pai não encontrada' });
        }

        if (!parentCategory.isActive) {
            return res.status(400).json({ error: 'Categoria pai não está ativa' });
        }

        if (parentCategory.type !== type) {
            return res.status(400).json({ error: 'Tipo da categoria pai não corresponde ao tipo da sugestão' });
        }
    }

    try {
        // Verificar duplicação: nome normalizado + type + parentCategoryId
        const normalizedName = name.trim();

        const existingSuggestion = await prisma.categorySuggestion.findFirst({
            where: {
                name: normalizedName,
                type,
                status: 'PENDING',
                ...(parentCategoryId ? { parentCategoryId } : { parentCategoryId: null }),
            },
        });

        if (existingSuggestion) {
            return res.status(409).json({ error: 'Já existe uma sugestão pendente com este nome e tipo' });
        }

        // Também verificar se já existe uma categoria real com este nome + type + pai
        const existingCategory = await prisma.category.findFirst({
            where: {
                name: normalizedName,
                type,
                ...(parentCategoryId ? { parentCategoryId } : { parentId: null }),
            },
        });

        if (existingCategory) {
            return res.status(409).json({ error: 'Já existe uma categoria com este nome e tipo' });
        }

        const suggestion = await prisma.categorySuggestion.create({
            data: {
                name: normalizedName,
                description: description?.trim() || null,
                type,
                status: 'PENDING',
                authorId: session.user.id,
                ...(parentCategoryId ? { parentCategoryId } : {}),
            },
            include: {
                author: {
                    select: { id: true, name: true, email: true },
                },
                parentCategory: {
                    select: { id: true, name: true, type: true },
                },
            },
        });

        return res.status(201).json({
            id: suggestion.id,
            name: suggestion.name,
            description: suggestion.description,
            type: suggestion.type,
            status: suggestion.status,
            parentCategoryId: suggestion.parentCategoryId,
            createdAt: suggestion.createdAt,
            author: suggestion.author,
            parentCategory: suggestion.parentCategory,
        });
    } catch (error) {
        console.error('Error creating category suggestion:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}