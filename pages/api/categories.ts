import type { NextApiRequest, NextApiResponse } from 'next';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';

/**
 * Output shape consumed by pages/categories.tsx (CategoryData).
 * Kept in sync with that frontend interface.
 */
interface CategoryNode {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image: string | null;
    parentId: string | null;
    _count: { products: number };
    children: CategoryNode[];
}

type CategoryWithCounts = Prisma.CategoryGetPayload<{
    include: {
        _count: { select: { products: true } };
        children: {
            include: {
                _count: { select: { products: true } };
            };
        };
    };
}>;

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { type } = req.query as { type?: 'PRODUCT' | 'SERVICE' };

        const where: {
            parentId: null;
            isActive: boolean;
            type?: 'PRODUCT' | 'SERVICE';
        } = {
            parentId: null,
            isActive: true,
        };

        if (type) {
            where.type = type;
        }

        const categories = (await prisma.category.findMany({
            where,
            include: {
                _count: {
                    select: { products: true },
                },
                children: {
                    include: {
                        _count: {
                            select: { products: true },
                        },
                    },
                    orderBy: { name: 'asc' },
                },
            },
            orderBy: { name: 'asc' },
        })) as CategoryWithCounts[];

        const build = (c: CategoryWithCounts): CategoryNode => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description,
            image: c.image,
            parentId: c.parentId,
            _count: { products: c._count.products },
            children: (c.children ?? []).map((ch) =>
                build(ch as CategoryWithCounts)
            ),
        });

        return res.status(200).json(categories.map(build));
    } catch (error) {
        console.error('Error fetching categories:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
