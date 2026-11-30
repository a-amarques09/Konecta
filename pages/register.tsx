import { useState } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';

type AccountType = 'CUSTOMER' | 'PROFESSIONAL' | 'SELLER' | 'COMPANY';

interface AccountCard {
    type: AccountType;
    label: string;
    description: string;
    icon: string;
    color: string;
}

const ACCOUNT_TYPES: AccountCard[] = [
    {
        type: 'CUSTOMER',
        label: 'Utilizador',
        description: 'Para comprar, pesquisar produtos e serviços, guardar favoritos e publicar procuras.',
        icon: '👤',
        color: '#2563EB',
    },
    {
        type: 'PROFESSIONAL',
        label: 'Profissional',
        description: 'Para prestadores de serviços independentes.',
        icon: '💼',
        color: '#101B35',
    },
    {
        type: 'SELLER',
        label: 'Vendedor',
        description: 'Para comercializar produtos novos ou usados.',
        icon: '🏪',
        color: '#101B35',
    },
    {
        type: 'COMPANY',
        label: 'Empresa',
        description: 'Para negócios e organizações que divulgam produtos, serviços e marca.',
        icon: '🏢',
        color: '#101B35',
    },
];

// Form data per account type
interface CustomerFormData {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    profileImage?: string;
    province?: string;
    municipality?: string;
    neighborhood?: string;
}

interface ProfessionalFormData {
    name: string;
    professionalName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    profileImage?: string;
    province?: string;
    municipality?: string;
    areaOfExpertise?: string;
    specialties?: string;
    yearsOfExperience?: string;
    servicesOffered?: string;
    pricingInfo?: string;
    portfolio?: string;
    availability?: string;
    serviceArea?: string;
    bio?: string;
}

interface SellerFormData {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    profileImage?: string;
    province?: string;
    municipality?: string;
    sellerType?: string;
    productCategories?: string;
    deliveryZones?: string;
    deliveryMethods?: string;
    paymentMethods?: string;
    storeAddress?: string;
    bio?: string;
}

interface CompanyFormData {
    companyName: string;
    representativeName: string;
    companyEmail: string;
    phone: string;
    password: string;
    confirmPassword: string;
    profileImage?: string;
    province?: string;
    municipality?: string;
    activityCategory?: string;
    nif?: string;
    physicalAddress?: string;
    website?: string;
    socialMedia?: string;
    businessHours?: string;
    businessContact?: string;
    bio?: string;
}

type FormData = CustomerFormData | ProfessionalFormData | SellerFormData | CompanyFormData;

type RegisterStep = 'choose' | 'form' | 'success';

const Register: React.FC = () => {
    const [step, setStep] = useState<RegisterStep>('choose');
    const [selectedType, setSelectedType] = useState<AccountType | null>(null);
    const [formData, setFormData] = useState<FormData>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    } as CustomerFormData);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const router = useRouter();

    const selectAccountType = (type: AccountType) => {
        setSelectedType(type);
        setStep('form');
        setError('');
        setSuccess('');
        // Reset form data for new type
        setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
        } as CustomerFormData);
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validateForm = (): boolean => {
        const fd = formData as unknown as Record<string, string>;

        if (!fd.name || fd.name.trim().length < 2) {
            setError('O nome deve ter pelo menos 2 caracteres');
            return false;
        }

        if (!fd.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.email)) {
            setError('Por favor, insira um email válido');
            return false;
        }

        if (!fd.password || fd.password.length < 8) {
            setError('A senha deve ter pelo menos 8 caracteres');
            return false;
        }

        if (fd.password !== fd.confirmPassword) {
            setError('As senhas não coincidem');
            return false;
        }

        // Type-specific required fields
        if (selectedType === 'PROFESSIONAL') {
            const prof = formData as ProfessionalFormData;
            if (!prof.professionalName || prof.professionalName.trim().length < 2) {
                setError('O nome profissional é obrigatório');
                return false;
            }
            if (!prof.phone) {
                setError('O número de telefone é obrigatório');
                return false;
            }
            if (!prof.areaOfExpertise) {
                setError('A área de atuação é obrigatória');
                return false;
            }
            if (!prof.province) {
                setError('A província é obrigatória');
                return false;
            }
            if (!prof.municipality) {
                setError('O município é obrigatório');
                return false;
            }
        }

        if (selectedType === 'SELLER') {
            const sell = formData as SellerFormData;
            if (!sell.phone) {
                setError('O número de telefone é obrigatório');
                return false;
            }
            if (!sell.sellerType) {
                setError('O tipo de vendedor é obrigatório');
                return false;
            }
            if (!sell.province) {
                setError('A província é obrigatória');
                return false;
            }
            if (!sell.municipality) {
                setError('O município é obrigatório');
                return false;
            }
        }

        if (selectedType === 'COMPANY') {
            const comp = formData as CompanyFormData;
            if (!comp.companyName || comp.companyName.trim().length < 2) {
                setError('O nome da empresa é obrigatório');
                return false;
            }
            if (!comp.representativeName || comp.representativeName.trim().length < 2) {
                setError('O nome do representante é obrigatório');
                return false;
            }
            if (!comp.companyEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(comp.companyEmail)) {
                setError('Por favor, insira um email empresarial válido');
                return false;
            }
            if (!comp.phone) {
                setError('O número de telefone é obrigatório');
                return false;
            }
            if (!comp.activityCategory) {
                setError('A categoria de atividade é obrigatória');
                return false;
            }
            if (!comp.province) {
                setError('A província é obrigatória');
                return false;
            }
            if (!comp.municipality) {
                setError('O município é obrigatório');
                return false;
            }
        }

        if (selectedType === 'CUSTOMER') {
            const cust = formData as CustomerFormData;
            if (!cust.province) {
                setError('A província é obrigatória');
                return false;
            }
            if (!cust.municipality) {
                setError('O município é obrigatório');
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) return;

        setLoading(true);

        try {
            const fd = formData as unknown as Record<string, string | undefined>;

            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: fd.name,
                    email: selectedType === 'COMPANY' ? (fd.companyEmail as string) : fd.email,
                    password: fd.password,
                    phone: fd.phone,
                    userType: selectedType,
                    profileData: {
                        displayName: fd.name,
                        phone: fd.phone,
                        province: fd.province,
                        municipality: fd.municipality,
                        neighborhood: (fd as unknown as CustomerFormData).neighborhood,
                        bio: fd.bio,
                        profileImage: fd.profileImage,
                        // Professional fields
                        professionalName: (fd as unknown as ProfessionalFormData).professionalName,
                        areaOfExpertise: (fd as unknown as ProfessionalFormData).areaOfExpertise,
                        specialties: (fd as unknown as ProfessionalFormData).specialties,
                        yearsOfExperience: (fd as unknown as ProfessionalFormData).yearsOfExperience
                            ? parseInt((fd as unknown as ProfessionalFormData).yearsOfExperience as string, 10)
                            : undefined,
                        servicesOffered: (fd as unknown as ProfessionalFormData).servicesOffered,
                        pricingInfo: (fd as unknown as ProfessionalFormData).pricingInfo,
                        portfolio: (fd as unknown as ProfessionalFormData).portfolio,
                        availability: (fd as unknown as ProfessionalFormData).availability,
                        serviceArea: (fd as unknown as ProfessionalFormData).serviceArea,
                        // Seller fields
                        sellerType: (fd as unknown as SellerFormData).sellerType,
                        productCategories: (fd as unknown as SellerFormData).productCategories,
                        deliveryZones: (fd as unknown as SellerFormData).deliveryZones,
                        deliveryMethods: (fd as unknown as SellerFormData).deliveryMethods,
                        paymentMethods: (fd as unknown as SellerFormData).paymentMethods,
                        storeAddress: (fd as unknown as SellerFormData).storeAddress,
                        // Company fields
                        companyName: (fd as unknown as CompanyFormData).companyName,
                        representativeName: (fd as unknown as CompanyFormData).representativeName,
                        companyEmail: (fd as unknown as CompanyFormData).companyEmail,
                        activityCategory: (fd as unknown as CompanyFormData).activityCategory,
                        nif: (fd as unknown as CompanyFormData).nif,
                        physicalAddress: (fd as unknown as CompanyFormData).physicalAddress,
                        website: (fd as unknown as CompanyFormData).website,
                        socialMedia: (fd as unknown as CompanyFormData).socialMedia,
                        businessHours: (fd as unknown as CompanyFormData).businessHours,
                        businessContact: (fd as unknown as CompanyFormData).businessContact,
                    },
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data?.error || 'Erro ao criar conta. Tente novamente.');
                setLoading(false);
                return;
            }

            setSuccess('Conta criada com sucesso!');
            setStep('success');

            setTimeout(() => {
                router.push('/profile');
            }, 1500);
        } catch (err) {
            setError('Erro ao criar conta. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const goBack = () => {
        setStep('choose');
        setSelectedType(null);
        setError('');
        setSuccess('');
    };

    if (step === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-4">
                <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
                    <Image
                        src="/images/logo.png"
                        alt="KONECTA"
                        width={100}
                        height={40}
                        className="mx-auto mb-6"
                    />
                    <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 inline-block">
                        <div className="text-green-600 text-4xl mb-2">✓</div>
                        <h2 className="text-xl font-bold text-[#101B35]">Conta criada com sucesso!</h2>
                        <p className="text-sm text-gray-600 mt-2">Redirecionando para o seu perfil...</p>
                    </div>
                    <button
                        onClick={() => router.push('/profile')}
                        className="bg-[#2563EB] text-white px-6 py-2 rounded hover:bg-[#101B35] font-medium"
                    >
                        Ir para o Perfil
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F7FA] px-4 py-8">
            {step === 'choose' ? (
                // ETAPA 1: Escolha do tipo de conta
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-10">
                        <Image
                            src="/images/logo.png"
                            alt="KONECTA"
                            width={100}
                            height={40}
                            className="mx-auto mb-6"
                        />
                        <h1 className="text-3xl font-bold text-[#101B35] mb-4">
                            Criar Conta na KONECTA
                        </h1>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                            Escolha o tipo de conta que melhor se adapta a si. Pode ativar perfis adicionais mais tarde.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {ACCOUNT_TYPES.map((card) => (
                            <div
                                key={card.type}
                                onClick={() => selectAccountType(card.type)}
                                className={`group cursor-pointer bg-white rounded-xl border-2 p-6 text-center transition-all hover:shadow-lg ${selectedType === card.type
                                    ? 'border-[#2563EB] bg-blue-50'
                                    : 'border-gray-200 hover:border-[#2563EB]'
                                    }`}
                            >
                                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl group-hover:scale-110 transition-transform">
                                    {card.icon}
                                </div>
                                <h3 className="text-xl font-bold text-[#101B35] mb-2">
                                    {card.label}
                                </h3>
                                <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                                    {card.description}
                                </p>
                                <div className={`w-full px-4 py-2 rounded-md text-sm font-medium text-white transition-colors ${selectedType === card.type
                                    ? 'bg-[#2563EB]'
                                    : 'bg-[#101B35]'
                                    }`}>
                                    Selecionar
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 text-center">
                        <a
                            href="/login"
                            className="text-[#2563EB] text-sm font-medium hover:underline"
                        >
                            Já tem uma conta? Entrar
                        </a>
                    </div>
                </div>
            ) : (
                // ETAPA 2: Formulário de registo
                <div className="max-w-2xl mx-auto">
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={goBack}
                            className="text-[#2563EB] hover:text-[#101B35] text-sm font-medium flex items-center gap-1"
                        >
                            ← Voltar
                        </button>
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Etapa 2 de 2
                        </span>
                    </div>

                    <div className="bg-white rounded-xl shadow-md p-8">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-[#101B35] mb-2">
                                {ACCOUNT_TYPES.find((t) => t.type === selectedType)?.label}
                            </h2>
                            <p className="text-gray-600">
                                Preencha os dados para criar a sua conta
                            </p>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Common fields */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nome completo
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={(formData as CustomerFormData).name || ''}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="João Silva"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={
                                        selectedType === 'COMPANY'
                                            ? (formData as CompanyFormData).companyEmail || ''
                                            : (formData as CustomerFormData).email || ''
                                    }
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="seu@email.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Senha
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={(formData as CustomerFormData).password || ''}
                                    onChange={handleChange}
                                    required
                                    minLength={8}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Confirmar senha
                                </label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={(formData as CustomerFormData).confirmPassword || ''}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Telefone
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={(formData as CustomerFormData).phone || ''}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="+244 9XX XXX XXX"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Província
                                </label>
                                <input
                                    type="text"
                                    name="province"
                                    value={(formData as CustomerFormData).province || ''}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="Luanda"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Município
                                </label>
                                <input
                                    type="text"
                                    name="municipality"
                                    value={(formData as CustomerFormData).municipality || ''}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    placeholder="Luanda"
                                />
                            </div>

                            {/* Type-specific fields */}
                            {selectedType === 'PROFESSIONAL' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nome Profissional
                                        </label>
                                        <input
                                            type="text"
                                            name="professionalName"
                                            value={(formData as ProfessionalFormData).professionalName || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="João Silva - Consultor"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Área de Atuação
                                        </label>
                                        <input
                                            type="text"
                                            name="areaOfExpertise"
                                            value={(formData as ProfessionalFormData).areaOfExpertise || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Informática, Eletricidade, etc."
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Especialidades (separadas por vírgula)
                                        </label>
                                        <input
                                            type="text"
                                            name="specialties"
                                            value={(formData as ProfessionalFormData).specialties || ''}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Reparação de computadores, Instalação elétrica"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Anos de Experiência
                                        </label>
                                        <input
                                            type="number"
                                            name="yearsOfExperience"
                                            value={(formData as ProfessionalFormData).yearsOfExperience || ''}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="5"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Descrição Profissional
                                        </label>
                                        <textarea
                                            name="bio"
                                            value={(formData as ProfessionalFormData).bio || ''}
                                            onChange={handleChange}
                                            rows={3}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Descreva os seus serviços..."
                                        />
                                    </div>
                                </>
                            )}

                            {selectedType === 'SELLER' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Tipo de Vendedor
                                        </label>
                                        <select
                                            name="sellerType"
                                            value={(formData as SellerFormData).sellerType || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                        >
                                            <option value="">Selecione</option>
                                            <option value="individual">Individual</option>
                                            <option value="loja">Loja</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Categorias de Produtos (separadas por vírgula)
                                        </label>
                                        <input
                                            type="text"
                                            name="productCategories"
                                            value={(formData as SellerFormData).productCategories || ''}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Eletrónica, Moda, Casa"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Descrição do Vendedor
                                        </label>
                                        <textarea
                                            name="bio"
                                            value={(formData as SellerFormData).bio || ''}
                                            onChange={handleChange}
                                            rows={3}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Descreva o seu negócio..."
                                        />
                                    </div>
                                </>
                            )}

                            {selectedType === 'COMPANY' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nome da Empresa
                                        </label>
                                        <input
                                            type="text"
                                            name="companyName"
                                            value={(formData as CompanyFormData).companyName || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Tech Solutions Angola"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nome do Representante
                                        </label>
                                        <input
                                            type="text"
                                            name="representativeName"
                                            value={(formData as CompanyFormData).representativeName || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="João Silva"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email Empresarial
                                        </label>
                                        <input
                                            type="email"
                                            name="companyEmail"
                                            value={(formData as CompanyFormData).companyEmail || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="contato@empresa.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Categoria de Atividade
                                        </label>
                                        <input
                                            type="text"
                                            name="activityCategory"
                                            value={(formData as CompanyFormData).activityCategory || ''}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="Comércio, Serviços, Indústria"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            NIF (opcional)
                                        </label>
                                        <input
                                            type="text"
                                            name="nif"
                                            value={(formData as CompanyFormData).nif || ''}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="123456789"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Website (opcional)
                                        </label>
                                        <input
                                            type="url"
                                            name="website"
                                            value={(formData as CompanyFormData).website || ''}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                            placeholder="https://www.empresa.com"
                                        />
                                    </div>
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#2563EB] text-white px-6 py-3 rounded-md font-medium hover:bg-[#101B35] disabled:opacity-50 transition-colors"
                            >
                                {loading ? 'Criando conta...' : 'Criar Conta'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Register;