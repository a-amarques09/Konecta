import { PrismaClient, CategoryType } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Seed idempotente de categorias nativas.
 * - Não cria duplicados (verifica por slug antes de inserir).
 * * Não sobrescreve description nem image se já existirem.
 * * Gera slugs ASCII normalizados e únicos.
 */

function slugify(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // remove acentos
        .replace(/[^a-z0-9]+/g, '-')    // substitui não-alfanuméricos por hífen
        .replace(/^-+|-+$/g, '')        // remove hífen nas extremidades
        .replace(/-{2,}/g, '-');        // colapsa hífens duplos
}

async function getUniqueSlug(base: string): Promise<string> {
    let slug = base;
    let counter = 1;

    while (true) {
        const existing = await prisma.category.findFirst({
            where: { slug },
        });
        if (!existing) return slug;
        slug = `${base}-${counter}`;
        counter++;
    }
}

interface SubCategoryInput {
    name: string;
    description?: string;
}

interface CategoryInput {
    name: string;
    description?: string;
    type: CategoryType;
    subcategories?: SubCategoryInput[];
}

const CATEGORIES: CategoryInput[] = [
    // --- PRODUCT ---
    {
        name: 'Eletrónica',
        description: 'Dispositivos eletrónicos, gadgets e acessórios tecnológicos.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Smartphones', description: 'Telemóveis e acessórios móveis.' },
            { name: 'Computadores', description: 'Portáteis, desktops e componentes.' },
            { name: 'Áudio', description: 'Fones, auscultadores e sistemas de som.' },
            { name: 'Acessórios', description: 'Carregadores, cabos e proteções.' },
        ],
    },
    {
        name: 'Moda',
        description: 'Vestuário, calçado e acessórios de moda.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Masculino', description: 'Roupas e calçado para homem.' },
            { name: 'Feminino', description: 'Roupas e calçado para mulher.' },
            { name: 'Infantil', description: 'Roupas e calçado para crianças.' },
            { name: 'Calçado', description: 'Sapatos, botas e sapatilhas.' },
        ],
    },
    {
        name: 'Casa e Jardim',
        description: 'Móveis, decoração e artigos para o lar e jardim.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Móveis', description: 'Móveis para sala, quarto e cozinha.' },
            { name: 'Decoração', description: 'Objetos decorativos e iluminação.' },
            { name: 'Jardim', description: 'Ferramentas e plantas para jardim.' },
            { name: 'Eletrodomésticos', description: 'Eletrodomésticos para casa.' },
        ],
    },
    {
        name: 'Automóveis',
        description: 'Peças, acessórios e serviços relacionados com veículos.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Peças', description: 'Peças de reposição para automóveis.' },
            { name: 'Acessórios', description: 'Acessórios para viatura.' },
            { name: 'Pneus', description: 'Pneus e jantes.' },
            { name: 'Manutenção', description: 'Produtos de manutenção automóvel.' },
        ],
    },
    {
        name: 'Imóveis',
        description: 'Compra, venda e arrendamento de propriedades.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Apartamentos', description: 'Apartamentos para venda ou arrendo.' },
            { name: 'Moradias', description: 'Moradias independentes.' },
            { name: 'Terrenos', description: 'Terrenos para construção.' },
            { name: 'Comerciais', description: 'Espaços comerciais e escritórios.' },
        ],
    },
    {
        name: 'Desporto',
        description: 'Equipamento e vestuário desportivo.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Futebol', description: 'Bolas, chuteiras e equipamento de futebol.' },
            { name: 'Fitness', description: 'Aparelhos e acessórios de ginásio.' },
            { name: 'Ciclismo', description: 'Bicicletas e equipamento de ciclismo.' },
            { name: 'Natação', description: 'Trajes e acessórios de natação.' },
        ],
    },
    {
        name: 'Alimentação',
        description: 'Produtos alimentares e bebidas.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Mercearia', description: 'Produtos de mercearia geral.' },
            { name: 'Produtos Regionais', description: 'Produtos típicos da região.' },
            { name: 'Bebidas', description: 'Refrigerantes, sumos e álcool.' },
            { name: 'Doçaria', description: 'Doces e sobremesas.' },
        ],
    },
    {
        name: 'Outros',
        description: 'Produtos diversos não enquadrados noutras categorias.',
        type: CategoryType.PRODUCT,
        subcategories: [
            { name: 'Diversos', description: 'Produtos variados.' },
        ],
    },

    // --- SERVICE ---
    {
        name: 'Informática e Tecnologia',
        description: 'Serviços de TI, desenvolvimento e suporte tecnológico.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Reparação', description: 'Reparação de equipamentos informáticos.' },
            { name: 'Desenvolvimento', description: 'Desenvolvimento de software e websites.' },
            { name: 'Suporte', description: 'Suporte técnico e assistência.' },
            { name: 'Segurança', description: 'Segurança informática e proteção de dados.' },
        ],
    },
    {
        name: 'Construção',
        description: 'Serviços de construção civil e remodelação.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Obras', description: 'Construção de edifícios e infraestruturas.' },
            { name: 'Renovações', description: 'Remodelação de interiores e exteriores.' },
            { name: 'Eletricidade', description: 'Instalações e reparações elétricas.' },
            { name: 'Canalização', description: 'Instalações e reparações de água e esgoto.' },
        ],
    },
    {
        name: 'Limpeza e Higiene',
        description: 'Serviços de limpeza doméstica e profissional.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Limpeza Doméstica', description: 'Limpeza de residências e apartamentos.' },
            { name: 'Limpeza Industrial', description: 'Limpeza de espaços comerciais e industriais.' },
            { name: 'Desinfeção', description: 'Serviços de desinfeção e sanitização.' },
        ],
    },
    {
        name: 'Transporte',
        description: 'Serviços de transporte de pessoas e mercadorias.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Mudanças', description: 'Serviços de mudança de casa ou escritório.' },
            { name: 'Transporte de Cargas', description: 'Transporte de mercadorias e encomendas.' },
            { name: 'Transporte de Passageiros', description: 'Transporte de pessoas e táxi.' },
        ],
    },
    {
        name: 'Educação',
        description: 'Serviços educativos e de formação.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Aulas Particulares', description: 'Aulas particulares de diversas matérias.' },
            { name: 'Formação', description: 'Formação profissional e certificações.' },
            { name: 'Cursos Online', description: 'Cursos à distância e e-learning.' },
        ],
    },
    {
        name: 'Eventos',
        description: 'Organização e animação de eventos.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Casamentos', description: 'Organização de casamentos e noivados.' },
            { name: 'Aniversários', description: 'Festas de aniversário e celebrações.' },
            { name: 'Eventos Corporativos', description: 'Eventos empresariais e conferências.' },
        ],
    },
    {
        name: 'Beleza e Bem-estar',
        description: 'Serviços de beleza, estética e bem-estar.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Cabeleireiro', description: 'Serviços de cabeleireiro e barbearia.' },
            { name: 'Estética', description: 'Tratamentos de estética facial e corporal.' },
            { name: 'Massagem', description: 'Massagens terapêuticas e de relaxamento.' },
            { name: 'Spa', description: 'Serviços de spa e bem-estar.' },
        ],
    },
    {
        name: 'Manutenção',
        description: 'Serviços de manutenção e reparação geral.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Reparações Domésticas', description: 'Pequenas reparações em casa.' },
            { name: 'Ar Condicionado', description: 'Instalação e manutenção de climatização.' },
            { name: 'Eletricidade', description: 'Reparações e instalações elétricas.' },
        ],
    },
    {
        name: 'Outros',
        description: 'Serviços diversos não enquadrados noutras categorias.',
        type: CategoryType.SERVICE,
        subcategories: [
            { name: 'Diversos', description: 'Serviços variados.' },
        ],
    },
];

async function main() {
    console.log('🌱 A iniciar seed de categorias...');

    for (const catInput of CATEGORIES) {
        // Verificar se já existe categoria com este nome e tipo (pai)
        const existingParent = await prisma.category.findFirst({
            where: {
                name: catInput.name,
                type: catInput.type,
                parentId: null,
            },
        });

        let parentId: string | null = null;

        if (existingParent) {
            console.log(`  ⏭️  Categoria pai já existe: "${catInput.name}" (${catInput.type})`);
            parentId = existingParent.id;

            // Atualizar apenas se description for null e a entrada tiver descrição
            if (!existingParent.description && catInput.description) {
                await prisma.category.update({
                    where: { id: existingParent.id },
                    data: { description: catInput.description },
                });
            }
        } else {
            const slug = await getUniqueSlug(slugify(catInput.name));
            const created = await prisma.category.create({
                data: {
                    name: catInput.name,
                    slug,
                    description: catInput.description ?? null,
                    type: catInput.type,
                    isActive: true,
                    parentId: null,
                },
            });
            console.log(`  ✅ Categoria pai criada: "${created.name}" (${created.type})`);
            parentId = created.id;
        }

        // Processar subcategorias
        if (catInput.subcategories) {
            for (const subInput of catInput.subcategories) {
                const existingChild = await prisma.category.findFirst({
                    where: {
                        name: subInput.name,
                        type: catInput.type,
                        parentId,
                    },
                });

                if (existingChild) {
                    console.log(`    ⏭️  Subcategoria já existe: "${subInput.name}"`);
                    if (!existingChild.description && subInput.description) {
                        await prisma.category.update({
                            where: { id: existingChild.id },
                            data: { description: subInput.description },
                        });
                    }
                    continue;
                }

                const subSlug = await getUniqueSlug(slugify(subInput.name));

                await prisma.category.create({
                    data: {
                        name: subInput.name,
                        slug: subSlug,
                        description: subInput.description ?? null,
                        type: catInput.type,
                        isActive: true,
                        parentId,
                    },
                });
                console.log(`    ✅ Subcategoria criada: "${subInput.name}"`);
            }
        }
    }

    console.log('✅ Seed de categorias concluído com sucesso.');
}

main()
    .catch((e) => {
        console.error('❌ Erro no seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });