import { NextApiRequest, NextApiResponse } from 'next';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

type AccountType = 'CUSTOMER' | 'SELLER' | 'PROFESSIONAL' | 'COMPANY';

interface RegisterBody {
    name: string;
    email: string;
    password: string;
    phone?: string;
    userType?: AccountType;
    profileData?: Record<string, unknown>;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as RegisterBody;

    try {
        const existingUser = await prisma.user.findUnique({
            where: { email: body.email },
        });

        if (existingUser) {
            return res.status(400).json({ error: 'Este email já está cadastrado' });
        }

        const hashedPassword = await bcrypt.hash(body.password, 12);

        const userType = body.userType || 'CUSTOMER';

        await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name: body.name,
                    email: body.email,
                    password: hashedPassword,
                    phone: body.phone || null,
                    role: userType,
                },
            });

            await tx.userProfile.create({
                data: {
                    userId: user.id,
                    type: userType,
                    isPrimary: true,
                    isActive: true,
                    displayName: (body.profileData?.displayName as string) || body.name,
                    phone: (body.profileData?.phone as string) || body.phone || null,
                    province: (body.profileData?.province as string) || undefined,
                    municipality: (body.profileData?.municipality as string) || undefined,
                    neighborhood: (body.profileData?.neighborhood as string) || undefined,
                    bio: (body.profileData?.bio as string) || undefined,
                    profileImage: (body.profileData?.profileImage as string) || undefined,
                    // Professional fields
                    professionalName: (body.profileData?.professionalName as string) || undefined,
                    areaOfExpertise: (body.profileData?.areaOfExpertise as string) || undefined,
                    specialties: (body.profileData?.specialties as string) || undefined,
                    yearsOfExperience: (body.profileData?.yearsOfExperience as number) || undefined,
                    servicesOffered: (body.profileData?.servicesOffered as string) || undefined,
                    pricingInfo: (body.profileData?.pricingInfo as string) || undefined,
                    portfolio: (body.profileData?.portfolio as string) || undefined,
                    availability: (body.profileData?.availability as string) || undefined,
                    serviceArea: (body.profileData?.serviceArea as string) || undefined,
                    // Seller fields
                    sellerType: (body.profileData?.sellerType as string) || undefined,
                    productCategories: (body.profileData?.productCategories as string) || undefined,
                    deliveryZones: (body.profileData?.deliveryZones as string) || undefined,
                    deliveryMethods: (body.profileData?.deliveryMethods as string) || undefined,
                    paymentMethods: (body.profileData?.paymentMethods as string) || undefined,
                    storeAddress: (body.profileData?.storeAddress as string) || undefined,
                    // Company fields
                    companyName: (body.profileData?.companyName as string) || undefined,
                    representativeName: (body.profileData?.representativeName as string) || undefined,
                    companyEmail: (body.profileData?.companyEmail as string) || undefined,
                    activityCategory: (body.profileData?.activityCategory as string) || undefined,
                    nif: (body.profileData?.nif as string) || undefined,
                    physicalAddress: (body.profileData?.physicalAddress as string) || undefined,
                    website: (body.profileData?.website as string) || undefined,
                    socialMedia: (body.profileData?.socialMedia as string) || undefined,
                    businessHours: (body.profileData?.businessHours as string) || undefined,
                    businessContact: (body.profileData?.businessContact as string) || undefined,
                },
            });
        });

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error creating account:', error);
        return res.status(500).json({ error: 'Erro ao criar conta. Tente novamente.' });
    }
}