import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * GET /api/categories/suggestions
 *
 * Lista sugestões de categorias para administração.
 * Query params:
 *   status?: 'PENDING' | 'APPROVED' | 'REJECTED'
 *   type?: 'PRODUCT' | 'SERVICE'
 *
 * Apenas ADMIN.
 */

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id || session.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }

    const { status, type } = req.query as {
        status?: 'PENDING' | 'APPROVED' | 'REJECTED';
        type?: 'PRODUCT' | 'SERVICE';
    };

    try {
        const where: {
            status?: 'PENDING' | 'APPROVED' | 'REJECTED';
            type?: 'PRODUCT' | 'SERVICE';
        } = {};

        if (status) where.status = status;
        if (type) where.type = type;

        const suggestions = await prisma.categorySuggestion.findMany({
            where,
            include: {
                author: {
                    select: { id: true, name: true, email: true },
                },
                reviewer: {
                    select: { id: true, name: true, email: true },
                },
                parentCategory: {
                    select: { id: true, name: true, type: true, isActive: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return res.status(200).json(suggestions);
    } catch (error) {
        console.error('Error fetching category suggestions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}