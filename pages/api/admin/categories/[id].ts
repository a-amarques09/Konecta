import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * PATCH /api/admin/categories/[id]
 * Edita uma categoria: nome, descrição, imagem, type, parentId, isActive.
 *
 * Regras de integridade:
 *   - Não alterar tipo se já tem produtos ou subcategorias
 *   - Não desativar categoria principal com subcategorias ativas
 *   - Tipo de subcategoria deve corresponder ao tipo da categoria pai
 *
 * DELETE é tratado separadamente.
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

    const { id } = req.query as { id: string };

    if (req.method !== 'PATCH') {
        res.setHeader('Allow', 'PATCH');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { name, description, image, type, parentId, isActive } =
        (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
            name?: string;
            description?: string;
            image?: string;
            type?: 'PRODUCT' | 'SERVICE';
            parentId?: string | null;
            isActive?: boolean;
        };

    const category = await prisma.category.findUnique({
        where: { id },
        include: {
            _count: {
                select: { products: true, children: true },
            },
        },
    });

    if (!category) {
        return res.status(404).json({ error: 'Categoria não encontrada' });
    }

    // Não permitir alterar tipo se já tem produtos ou subcategorias
    if (type !== undefined && type !== category.type) {
        if (category._count.products > 0 || category._count.children > 0) {
            return res.status(400).json({
                error: 'Não é possível alterar o tipo de categoria com produtos ou subcategorias associadas',
            });
        }
    }

    // Validar nova categoria pai se fornecida
    if (parentId !== undefined && parentId !== null) {
        const parent = await prisma.category.findUnique({
            where: { id: parentId },
        });
        if (!parent) {
            return res.status(400).json({ error: 'Categoria pai não encontrada' });
        }
        if (!parent.isActive) {
            return res.status(400).json({ error: 'Categoria pai não está ativa' });
        }
        const effectiveType = type ?? category.type;
        if (parent.type !== effectiveType) {
            return res.status(400).json({
                error: 'Tipo da categoria pai não corresponde ao tipo da categoria',
            });
        }
        if (parentId === id) {
            return res.status(400).json({ error: 'Categoria não pode ser pai de si mesma' });
        }
    }

    // Se desativar, verificar se há subcategorias ativas
    if (isActive === false && category.isActive) {
        const activeChildren = await prisma.category.count({
            where: { parentId: id, isActive: true },
        });
        if (activeChildren > 0) {
            return res.status(400).json({
                error: 'Não é possível desativar categoria com subcategorias ativas',
            });
        }
    }

    try {
        const updateData: {
            name?: string;
            description?: string | null;
            image?: string | null;
            type?: 'PRODUCT' | 'SERVICE';
            parentId?: string | null;
            isActive?: boolean;
        } = {};

        if (name !== undefined) updateData.name = name.trim();
        if (description !== undefined) updateData.description = description.trim() || null;
        if (image !== undefined) updateData.image = image.trim() || null;
        if (type !== undefined) updateData.type = type;
        if (parentId !== undefined) updateData.parentId = parentId;
        if (isActive !== undefined) updateData.isActive = isActive;

        const updated = await prisma.category.update({
            where: { id },
            data: updateData,
            include: {
                _count: {
                    select: { products: true },
                },
                parent: {
                    select: { id: true, name: true, slug: true },
                },
            },
        });

        return res.status(200).json(updated);
    } catch (error) {
        console.error('Error updating admin category:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }

    if (req.method === 'DELETE') {
        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { children: true },
                },
            },
        });

        if (!category) {
            return res.status(404).json({ error: 'Categoria não encontrada' });
        }

        const activeChildren = await prisma.category.count({
            where: { parentId: id, isActive: true },
        });
        if (activeChildren > 0) {
            return res.status(400).json({
                error: 'Não é possível desativar categoria com subcategorias ativas',
            });
        }

        try {
            const updated = await prisma.category.update({
                where: { id },
                data: { isActive: false },
            });

            return res.status(200).json(updated);
        } catch (error) {
            console.error('Error deactivating admin category:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    res.setHeader('Allow', 'PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
}