'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  LogOut, 
  Sparkles, 
  Gem, 
  DollarSign, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  RefreshCw,
  SlidersHorizontal
} from 'lucide-react';
import { JewelleryItem, ProductCategory } from '../../types';
import ProductFormModal from './ProductFormModal';

interface AdminDashboardClientProps {
  initialProducts: JewelleryItem[];
  username: string;
}

export default function AdminDashboardClient({ initialProducts, username }: AdminDashboardClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<JewelleryItem[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock'>('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<JewelleryItem | null>(null);

  // Deletion State
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      router.refresh();
    } catch {
      window.location.reload();
    }
  };

  // Open modal for new product
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  // Open modal for editing existing product
  const handleOpenEdit = (piece: JewelleryItem) => {
    setEditingProduct(piece);
    setModalOpen(true);
  };

  // Delete product action
  const handleDeleteProduct = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete piece.');
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
      showToast(`Piece "${id}" removed from vault.`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Deletion failed.');
    } finally {
      setDeletingId(null);
    }
  };

  // Saved callback from modal
  const handleProductSaved = (savedProduct: JewelleryItem, isNew: boolean) => {
    if (isNew) {
      setProducts((prev) => [savedProduct, ...prev]);
      showToast(`Masterpiece "${savedProduct.name}" published to database!`);
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
      );
      showToast(`Masterpiece "${savedProduct.name}" updated successfully.`);
    }
  };

  // Metrics
  const totalValuation = useMemo(() => {
    return products.reduce((acc, p) => acc + (p.price || 0), 0);
  }, [products]);

  const featuredCount = useMemo(() => {
    return products.filter((p) => p.isFeatured).length;
  }, [products]);

  const inStockCount = useMemo(() => {
    return products.filter((p) => p.inStock).length;
  }, [products]);

  // Filtered List
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false;
      }
      // Stock filter
      if (stockFilter === 'in_stock' && !p.inStock) return false;
      if (stockFilter === 'out_of_stock' && p.inStock) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name?.toLowerCase().includes(q);
        const matchesGem = p.gemstoneType?.toLowerCase().includes(q);
        const matchesId = p.id?.toLowerCase().includes(q);
        const matchesMetal = p.metal?.toLowerCase().includes(q);
        return matchesName || matchesGem || matchesId || matchesMetal;
      }

      return true;
    });
  }, [products, selectedCategory, stockFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 selection:bg-amber-500 selection:text-black">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-stone-950 text-white text-xs font-medium rounded-xl shadow-2xl border border-amber-500/40 animate-slideUp">
          <CheckCircle2 className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt="Mira Gems and Jewelry"
                width={130}
                height={35}
                priority
                className="h-8 w-auto object-contain"
              />
            </Link>
            <div className="h-4 w-px bg-stone-300 hidden sm:block" />
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[10px] uppercase tracking-widest font-bold">
              <ShieldCheck className="w-3 h-3 text-amber-600" />
              Atelier Suite
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/jewellery"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-amber-800 font-medium py-1.5 px-3 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            <div className="h-4 w-px bg-stone-300" />

            <div className="flex items-center gap-2 text-xs">
              <div className="w-7 h-7 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-sm">
                {username.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium hidden md:inline text-stone-700">{username}</span>
            </div>

            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="p-1.5 text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors text-xs flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Page Title & Add CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 font-light">
              High Jewellery Inventory & Vault
            </h1>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-800 font-medium mt-1">
              Synchronized with Neon PostgreSQL Cloud Database
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-md shadow-amber-900/10 hover:shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Masterpiece</span>
          </button>
        </div>

        {/* 4 Key Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60">
              <Gem className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-stone-500 font-medium block">
                Total Products
              </span>
              <span className="font-serif text-2xl font-normal text-stone-900">
                {products.length}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-stone-500 font-medium block">
                Featured Pieces
              </span>
              <span className="font-serif text-2xl font-normal text-stone-900">
                {featuredCount}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-stone-500 font-medium block">
                In Stock & Ready
              </span>
              <span className="font-serif text-2xl font-normal text-stone-900">
                {inStockCount}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-stone-100 text-stone-800 border border-stone-200">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-stone-500 font-medium block">
                Vault Valuation
              </span>
              <span className="font-serif text-2xl font-normal text-stone-900">
                ${totalValuation.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Filters & Search Control Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by piece title, gem, metal, or slug..."
                className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-10 pr-4 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            {/* Stock Filter Controls */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-stone-500 text-[11px] uppercase font-semibold">Stock:</span>
              <div className="inline-flex rounded-lg border border-stone-200 p-0.5 bg-stone-50">
                <button
                  onClick={() => setStockFilter('all')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    stockFilter === 'all' ? 'bg-white shadow-sm text-amber-900 font-semibold' : 'text-stone-600'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setStockFilter('in_stock')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    stockFilter === 'in_stock' ? 'bg-white shadow-sm text-emerald-800 font-semibold' : 'text-stone-600'
                  }`}
                >
                  In Stock
                </button>
                <button
                  onClick={() => setStockFilter('out_of_stock')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    stockFilter === 'out_of_stock' ? 'bg-white shadow-sm text-red-800 font-semibold' : 'text-stone-600'
                  }`}
                >
                  Sold Out
                </button>
              </div>
            </div>

          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-stone-100 text-xs">
            {[
              { id: 'all', label: 'All Categories' },
              { id: 'rings', label: 'Rings' },
              { id: 'necklaces', label: 'Necklaces' },
              { id: 'earrings', label: 'Earrings' },
              { id: 'bracelets', label: 'Bracelets' },
              { id: 'gemstones', label: 'Loose Gemstones' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 text-stone-950 font-semibold shadow-sm'
                    : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#faf8f5]">
            <span className="text-xs uppercase tracking-wider font-semibold text-stone-700">
              Showing {filteredProducts.length} of {products.length} Products
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Gem className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-sm font-medium text-stone-600">No products match your current search.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setStockFilter('all'); }}
                className="text-xs uppercase tracking-wider text-amber-700 font-semibold underline"
              >
                Reset Search & Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500 bg-stone-50/60">
                    <th className="py-3 px-4">Masterpiece</th>
                    <th className="py-3 px-4">Category & Gem</th>
                    <th className="py-3 px-4">Metal</th>
                    <th className="py-3 px-4 text-right">Price</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Highlight</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {filteredProducts.map((p) => {
                    const primaryImg = p.images?.[0] || '/images/products/product-sapphire-ring.jpg';
                    const isDeleting = deletingId === p.id;
                    const isConfirming = deleteConfirmId === p.id;

                    return (
                      <tr key={p.id} className="hover:bg-amber-50/20 transition-colors">
                        
                        {/* Masterpiece Title & Image */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shrink-0">
                              <Image
                                src={primaryImg}
                                alt={p.name}
                                fill
                                className="object-cover object-center"
                              />
                            </div>
                            <div className="max-w-xs">
                              <span className="font-serif text-sm font-medium text-stone-900 block truncate">
                                {p.name}
                              </span>
                              <span className="text-[10px] text-stone-400 font-mono block truncate">
                                id: {p.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Category & Gem */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-stone-100 text-stone-700">
                              {p.category}
                            </span>
                            <span className="block text-xs text-amber-900 font-medium">
                              {p.gemstoneType}
                            </span>
                          </div>
                        </td>

                        {/* Metal */}
                        <td className="py-3.5 px-4 text-stone-600">
                          {p.metal}
                        </td>

                        {/* Price */}
                        <td className="py-3.5 px-4 text-right font-mono">
                          <span className="font-semibold text-stone-900 block">
                            ${p.price.toLocaleString()}
                          </span>
                          {p.originalPrice && (
                            <span className="text-[10px] text-stone-400 line-through">
                              ${p.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </td>

                        {/* Stock Status */}
                        <td className="py-3.5 px-4 text-center">
                          {p.inStock ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              In Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
                              Sold Out
                            </span>
                          )}
                        </td>

                        {/* Highlights: Featured / New / 1 of a Kind */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {p.isFeatured && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold uppercase tracking-wider" title="Featured on Homepage">
                                Featured
                              </span>
                            )}
                            {p.isOneOfAKind && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 text-[9px] font-bold uppercase tracking-wider" title="One of a Kind">
                                1 of 1
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Live View */}
                            <Link
                              href={`/jewellery/${p.id}`}
                              target="_blank"
                              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                              title="View on Storefront"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {/* Edit */}
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="p-1.5 rounded-lg text-amber-700 hover:text-amber-900 hover:bg-amber-50 transition-colors"
                              title="Edit Piece"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {/* Delete */}
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-200 animate-fadeIn">
                                <span className="text-[10px] text-red-700 font-bold px-1">Delete?</span>
                                <button
                                  onClick={() => handleDeleteProduct(p.id)}
                                  disabled={isDeleting}
                                  className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-bold"
                                >
                                  {isDeleting ? '...' : 'Yes'}
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="px-1 text-stone-500 text-[10px] hover:text-stone-800"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirmId(p.id)}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Delete from Database"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </main>

      {/* Product Form Modal (Add / Edit) */}
      <ProductFormModal
        isOpen={modalOpen}
        product={editingProduct}
        onClose={() => { setModalOpen(false); setEditingProduct(null); }}
        onSaved={handleProductSaved}
      />

    </div>
  );
}
