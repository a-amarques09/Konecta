import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CategoryRow {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image: string | null;
    type: string;
    isActive: boolean;
    parentId: string | null;
    parent?: { id: string; name: string; slug: string } | null;
    children: Array<{ id: string; name: string }>;
    _count: { products: number };
}

const AdminCategories: React.FC = () => {
    const [categories, setCategories] = useState<CategoryRow[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [formOpen, setFormOpen] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        type: 'PRODUCT' as 'PRODUCT' | 'SERVICE',
        parentId: '' as string | null,
        isActive: true,
    });
    const [submitting, setSubmitting] = useState<boolean>(false);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const res = await fetch('/api/admin/categories');
            if (!res.ok) throw new Error('Erro ao carregar categorias');
            const data = await res.json();
            setCategories(data);
        } catch (err) {
            setError('Erro ao carregar categorias');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const openCreate = () => {
        setEditMode(false);
        setEditingId(null);
        setFormData({ name: '', description: '', type: 'PRODUCT', parentId: null, isActive: true });
        setFormOpen(true);
    };

    const openEdit = (cat: CategoryRow) => {
        setEditMode(true);
        setEditingId(cat.id);
        setFormData({
            name: cat.name,
            description: cat.description || '',
            type: cat.type as 'PRODUCT' | 'SERVICE',
            parentId: cat.parentId,
            isActive: cat.isActive,
        });
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditMode(false);
        setEditingId(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            if (editMode && editingId) {
                const res = await fetch(`/api/admin/categories/${editingId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: formData.name,
                        description: formData.description,
                        type: formData.type,
                        parentId: formData.parentId || null,
                        isActive: formData.isActive,
                    }),
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Erro ao atualizar categoria');
                }
            } else {
                const res = await fetch('/api/admin/categories', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: formData.name,
                        description: formData.description,
                        type: formData.type,
                        parentId: formData.parentId || null,
                        isActive: formData.isActive,
                    }),
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Erro ao criar categoria');
                }
            }

            closeForm();
            loadCategories();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao salvar categoria');
        }
    };

    const handleDeactivate = async (id: string) => {
        if (!confirm('Tem certeza que deseja desativar esta categoria?')) return;

        try {
            const res = await fetch(`/api/admin/categories/${id}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Erro ao desativar categoria');
            }
            loadCategories();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao desativar categoria');
        }
    };

    const getParents = (type: 'PRODUCT' | 'SERVICE') =>
        categories.filter((c) => c.type === type && !c.parentId && c.isActive);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2563EB]"></div>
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
                    <Link href="/" className="hover:text-[#2563EB]">
                        ← Voltar ao Início
                    </Link>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-6 py-8">
                <h1 className="text-3xl font-bold text-[#101B35] mb-6">
                    Gerenciar Categorias
                </h1>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                        {error}
                    </div>
                )}

                <div className="flex justify-between items-center mb-6">
                    <button
                        onClick={openCreate}
                        className="bg-[#2563EB] text-white px-6 py-2 rounded hover:bg-[#101B35] text-sm font-medium"
                    >
                        + Nova Categoria
                    </button>
                </div>

                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                                    Nome
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                                    Tipo
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                                    Pai
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                                    Produtos
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-600">
                                    Estado
                                </th>
                                <th className="px-6 py-3 text-right text-sm font-medium text-gray-600">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((cat) => (
                                <tr key={cat.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="font-medium">{cat.name}</div>
                                        <div className="text-xs text-gray-500">{cat.slug}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                cat.type === 'PRODUCT'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-green-100 text-green-700'
                                            }`}
                                        >
                                            {cat.type === 'PRODUCT' ? 'Produto' : 'Serviço'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {cat.parent ? (
                                            <Link
                                                href={`/category/${cat.parent.slug}`}
                                                className="text-[#2563EB] hover:underline"
                                            >
                                                {cat.parent.name}
                                            </Link>
                                        ) : (
                                            <span className="text-gray-500">—</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">{cat._count.products}</td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                cat.isActive
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}
                                        >
                                            {cat.isActive ? 'Ativa' : 'Desativada'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => openEdit(cat)}
                                            className="text-[#2563EB] hover:underline text-sm mr-4"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDeactivate(cat.id)}
                                            className="text-red-600 hover:underline text-sm"
                                        >
                                            {cat.isActive ? 'Desativar' : 'Ativar'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>