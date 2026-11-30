import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import prisma from '@/lib/prisma';

type ProfileType = 'CUSTOMER' | 'PROFESSIONAL' | 'SELLER' | 'COMPANY';

const PROFILE_LABELS: Record<ProfileType, string> = {
    CUSTOMER: 'Utilizador',
    PROFESSIONAL: 'Profissional',
    SELLER: 'Vendedor',
    COMPANY: 'Empresa',
};

const PROFILE_ICONS: Record<ProfileType, string> = {
    CUSTOMER: '👤',
    PROFESSIONAL: '💼',
    SELLER: '🏪',
    COMPANY: '🏢',
};

interface UserProfile {
    id: string;
    type: ProfileType;
    isPrimary: boolean;
    isActive: boolean;
    displayName: string | null;
    phone: string | null;
    province: string | null;
    municipality: string | null;
    createdAt: Date;
}

const Profile: React.FC = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
    const [loadingProfiles, setLoadingProfiles] = useState<boolean>(true);
    const [addProfileType, setAddProfileType] = useState<ProfileType | 'select' | null>(null);

    useEffect(() => {
        if (session?.user?.id) {
            loadProfiles();
        }
    }, [session]);

    const loadProfiles = async () => {
        try {
            const profiles = await prisma.userProfile.findMany({
                where: { userId: session!.user.id },
                orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }],
            });
            setUserProfiles(profiles as unknown as UserProfile[]);
        } catch (err) {
            console.error('Error loading profiles:', err);
        } finally {
            setLoadingProfiles(false);
        }
    };

    const activateProfile = async (type: ProfileType) => {
        if (!session?.user?.id) return;
        try {
            const existing = await prisma.userProfile.findFirst({
                where: { userId: session.user.id, type },
            });
            if (existing) {
                await prisma.userProfile.update({
                    where: { id: existing.id },
                    data: { isActive: true },
                });
            } else {
                await prisma.userProfile.create({
                    data: {
                        userId: session.user.id,
                        type,
                        isPrimary: false,
                        isActive: true,
                        displayName: session.user.name || undefined,
                    },
                });
            }
            await loadProfiles();
            setAddProfileType(null);
        } catch (err) {
            console.error('Error activating profile:', err);
        }
    };

    const deactivateProfile = async (id: string) => {
        try {
            await prisma.userProfile.update({
                where: { id },
                data: { isActive: false },
            });
            await loadProfiles();
        } catch (err) {
            console.error('Error deactivating profile:', err);
        }
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2563EB] mx-auto mb-4"></div>
                    <p className="text-gray-600">Carregando perfil...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-4">
                <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
                    <h1 className="text-2xl font-bold text-[#101B35] mb-4">
                        Acesso Necessário
                    </h1>
                    <p className="text-gray-600 mb-6">
                        Você precisa fazer login para acessar seu perfil.
                    </p>
                    <div className="flex flex-col gap-3">
                        <Link
                            href="/login"
                            className="bg-[#2563EB] text-white px-6 py-2 rounded hover:bg-[#101B35] inline-block"
                        >
                            Fazer Login
                        </Link>
                        <Link
                            href="/register"
                            className="bg-transparent border border-[#2563EB] text-[#2563EB] px-6 py-2 rounded hover:bg-[#2563EB] hover:text-white inline-block"
                        >
                            Criar Conta
                        </Link>

                        <a
                            href="/"
                            className="text-[#2563EB] text-sm font-medium hover:underline mt-2 inline-block"
                        >
                            Voltar ao início
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F7FA]">
            <nav className="bg-[#101B35] text-white px-6 py-4">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <Link href="/" className="text-xl font-bold">
                        KONECTA
                    </Link>
                    <Link
                        href="/"
                        className="text-[#2563EB] hover:text-white"
                    >
                        ← Voltar ao Início
                    </Link>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-[#101B35] mb-2">
                                Meu Perfil
                            </h1>
                            <p className="text-gray-600">
                                Bem-vindo, {session.user.name || session.user.email}
                            </p>
                        </div>
                        {session.user.role === 'SELLER' && (
                            <Link
                                href="/seller/dashboard"
                                className="bg-[#2563EB] text-white px-6 py-2 rounded hover:bg-[#101B35] text-sm font-medium"
                            >
                                Minha Loja
                            </Link>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-[#F5F7FA] rounded-lg p-6">
                            <h3 className="text-lg font-bold text-[#101B35] mb-4">
                                Informações da Conta
                            </h3>
                            <p className="text-sm text-gray-600 mb-1">
                                <span className="font-medium">Nome:</span> {session.user.name || 'Não definido'}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                                <span className="font-medium">Email:</span> {session.user.email}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                                <span className="font-medium">Função:</span>
                                {session.user.role === 'SELLER' ? 'Vendedor' : 'Utilizador'}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                                <span className="font-medium">ID:</span> {session.user.id}
                            </p>
                        </div>

                        <div className="bg-[#F5F7FA] rounded-lg p-6">
                            <h3 className="text-lg font-bold text-[#101B35] mb-4">
                                Ações da Conta
                            </h3>
                            <button
                                onClick={() => router.push('/products/create')}
                                className="w-full bg-[#2563EB] text-white px-4 py-2 rounded hover:bg-[#101B35] text-sm font-medium mb-3"
                            >
                                + Anunciar Produto
                            </button>
                            <button
                                onClick={() => {
                                    // Logout handled by next-auth
                                }}
                                className="w-full bg-transparent border border-red-200 text-red-700 px-4 py-2 rounded hover:bg-red-50 text-sm font-medium"
                            >
                                Sair da Conta
                            </button>
                        </div>
                    </div>
                </div>

                {/* Os meus perfis */}
                <div className="bg-white rounded-lg shadow-md p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-[#101B35]">
                            Os Meus Perfis
                        </h2>
                        {addProfileType === null && (
                            <button
                                onClick={() => setAddProfileType('select' as const)}
                                className="bg-[#2563EB] text-white px-4 py-2 rounded hover:bg-[#101B35] text-sm font-medium"
                            >
                                + Adicionar Perfil
                            </button>
                        )}
                    </div>

                    {addProfileType === 'select' ? (
                        <div className="mb-6">
                            <p className="text-sm text-gray-600 mb-3">
                                Escolha o tipo de perfil para adicionar:
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                {(['CUSTOMER', 'PROFESSIONAL', 'SELLER', 'COMPANY'] as ProfileType[]).map((type) => {
                                    const alreadyExists = userProfiles.some((p) => p.type === type);
                                    return (
                                        <button
                                            key={type}
                                            onClick={() => activateProfile(type)}
                                            disabled={alreadyExists && userProfiles.find((p) => p.type === type)!.isActive}
                                            className={`w-full p-3 border rounded-md text-left text-sm transition-colors ${alreadyExists && userProfiles.find((p) => p.type === type)!.isActive
                                                ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                                                : 'border-[#2563EB] bg-white text-[#2563EB] hover:bg-blue-50 cursor-pointer'
                                                }`}
                                        >
                                            <span className="mr-2">{PROFILE_ICONS[type]}</span>
                                            {PROFILE_LABELS[type]}
                                            {alreadyExists && userProfiles.find((p) => p.type === type)!.isActive && (
                                                <span className="ml-auto text-xs text-green-600 font-medium">Ativo</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                            <button
                                onClick={() => setAddProfileType(null)}
                                className="mt-3 text-[#2563EB] text-sm font-medium hover:underline block"
                            >
                                Cancelar
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {userProfiles.length === 0 && (
                                <p className="text-gray-600 text-center py-8">
                                    Nenhum perfil encontrado.
                                </p>
                            )}
                            {userProfiles.map((profile) => (
                                <div
                                    key={profile.id}
                                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-gray-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{PROFILE_ICONS[profile.type as ProfileType]}</span>
                                        <div>
                                            <p className="font-medium text-gray-800">
                                                {PROFILE_LABELS[profile.type as ProfileType]}
                                                {profile.isPrimary && (
                                                    <span className="ml-2 px-2 py-0.5 rounded text-xs bg-[#2563EB] text-white">
                                                        Principal
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {profile.isActive ? 'Ativo' : 'Inativo'} •
                                                {profile.province}, {profile.municipality}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {!profile.isActive && (
                                            <button
                                                onClick={() => activateProfile(profile.type as ProfileType)}
                                                className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                                            >
                                                Ativar
                                            </button>
                                        )}
                                        {profile.isActive && !profile.isPrimary && (
                                            <button
                                                onClick={() => deactivateProfile(profile.id)}
                                                className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                                            >
                                                Desativar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;