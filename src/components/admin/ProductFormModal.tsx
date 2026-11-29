'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { 
  X, 
  Upload, 
  Trash2, 
  Sparkles, 
  Save, 
  AlertCircle, 
  Check, 
  Image as ImageIcon,
  Star
} from 'lucide-react';
import { JewelleryItem, ProductCategory, GemstoneType, MetalType, GemstoneSpecs } from '../../types';

interface ProductFormModalProps {
  product?: JewelleryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (savedProduct: JewelleryItem, isNew: boolean) => void;
}

const CATEGORIES: { label: string; value: ProductCategory }[] = [
  { label: 'Rings', value: 'rings' },
  { label: 'Necklaces & Pendants', value: 'necklaces' },
  { label: 'Earrings', value: 'earrings' },
  { label: 'Bracelets & Cuffs', value: 'bracelets' },
  { label: 'Loose Gemstones', value: 'gemstones' },
];

const GEMSTONE_TYPES: GemstoneType[] = [
  'Blue Sapphire',
  'Royal Ruby',
  'Colombian Emerald',
  'Flawless Diamond',
  'Padparadscha Sapphire',
  'Tanzanite',
  'Alexandrite',
  'Pink Tourmaline',
];

const METALS: MetalType[] = [
  'Platinum 950',
  '18K Yellow Gold',
  '18K White Gold',
  '18K Rose Gold',
  'Two-Tone Gold',
  'Loose Stone (Unmounted)',
];

const CUT_SHAPES: GemstoneSpecs['cutShape'][] = [
  'Cushion',
  'Emerald Cut',
  'Round Brilliant',
  'Oval',
  'Pear',
  'Princess',
  'Radiant',
];

const CLARITY_GRADES: GemstoneSpecs['clarity'][] = [
  'IF',
  'FL',
  'VVS1',
  'VVS2',
  'VS1',
  'VS2',
];

const LAB_CERTIFICATES: GemstoneSpecs['certificate'][] = [
  'GIA',
  'Gübelin',
  'GRS',
  'SSEF',
  'IGI',
];

export default function ProductFormModal({ product, isOpen, onClose, onSaved }: ProductFormModalProps) {
  const isEdit = Boolean(product);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [id, setId] = useState(product?.id || '');
  const [name, setName] = useState(product?.name || '');
  const [tagline, setTagline] = useState(product?.tagline || '');
  const [category, setCategory] = useState<ProductCategory>(product?.category || 'rings');
  const [gemstoneType, setGemstoneType] = useState<GemstoneType>(product?.gemstoneType || 'Blue Sapphire');
  const [metal, setMetal] = useState<MetalType>(product?.metal || 'Platinum 950');
  const [price, setPrice] = useState<number | string>(product?.price ?? '');
  const [originalPrice, setOriginalPrice] = useState<number | string>(product?.originalPrice ?? '');
  const [isFeatured, setIsFeatured] = useState<boolean>(product?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState<boolean>(product?.isNewArrival ?? false);
  const [isOneOfAKind, setIsOneOfAKind] = useState<boolean>(product?.isOneOfAKind ?? true);
  const [inStock, setInStock] = useState<boolean>(product?.inStock ?? true);
  const [description, setDescription] = useState(product?.description || '');
  const [fullStory, setFullStory] = useState(product?.fullStory || '');
  const [images, setImages] = useState<string[]>(product?.images || []);

  // Gemological Specs
  const [caratWeight, setCaratWeight] = useState<number | string>(product?.specs?.caratWeight ?? '');
  const [cutShape, setCutShape] = useState<GemstoneSpecs['cutShape']>(product?.specs?.cutShape || 'Cushion');
  const [clarity, setClarity] = useState<GemstoneSpecs['clarity']>(product?.specs?.clarity || 'VVS1');
  const [colorGrade, setColorGrade] = useState(product?.specs?.colorGrade || 'Royal Blue');
  const [treatment, setTreatment] = useState<GemstoneSpecs['treatment']>(product?.specs?.treatment || 'Unheated / Untreated');
  const [origin, setOrigin] = useState(product?.specs?.origin || 'Ratnapura, Sri Lanka (Ceylon)');
  const [certificate, setCertificate] = useState<GemstoneSpecs['certificate']>(product?.specs?.certificate || 'GRS');
  const [certificateNumber, setCertificateNumber] = useState(product?.specs?.certificateNumber || '');
  const [dimensions, setDimensions] = useState(product?.specs?.dimensions || '');

  // UI status
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'specs' | 'images' | 'story'>('general');

  if (!isOpen) return null;

  // Auto-slugify ID when creating a new piece
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit) {
      const slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setId(slug);
    }
  };

  // Image upload handler -> uploads directly to public/images/products via API
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Upload failed');
        }

        // Add uploaded image path (e.g. /images/products/product-xxx.jpg)
        setImages((prev) => [...prev, data.url]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error uploading image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const makePrimaryImage = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.unshift(item);
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!id.trim()) {
      setError('Product identifier slug is required.');
      return;
    }
    if (!name.trim()) {
      setError('Product title is required.');
      return;
    }
    if (!price || Number(price) <= 0) {
      setError('A valid positive price is required.');
      return;
    }
    if (images.length === 0) {
      setError('Please upload at least one product image.');
      return;
    }

    const payload: JewelleryItem = {
      id: id.trim(),
      name: name.trim(),
      tagline: tagline.trim(),
      category,
      gemstoneType,
      metal,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      isFeatured,
      isNewArrival,
      isOneOfAKind,
      inStock,
      description: description.trim(),
      fullStory: fullStory.trim(),
      images,
      rating: product?.rating || 5.0,
      reviewsCount: product?.reviewsCount || 0,
      specs: {
        caratWeight: Number(caratWeight) || 0,
        cutShape,
        clarity,
        colorGrade: colorGrade.trim(),
        treatment,
        origin: origin.trim(),
        certificate,
        certificateNumber: certificateNumber.trim(),
        dimensions: dimensions.trim(),
      },
    };

    setSubmitting(true);

    try {
      const endpoint = isEdit ? `/api/admin/products/${product!.id}` : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save product in database.');
      }

      onSaved(data.data || payload, !isEdit);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Database error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[#faf8f5] border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-medium text-stone-900">
                {isEdit ? `Edit Piece: ${product?.name}` : 'Catalog New Masterpiece'}
              </h3>
              <p className="text-[11px] uppercase tracking-wider text-amber-800/80 font-medium">
                Neon DB Synchronized Record
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-stone-200 flex gap-6 text-xs uppercase tracking-wider font-semibold">
          {[
            { id: 'general', label: '1. General Info' },
            { id: 'images', label: `2. Images (${images.length})` },
            { id: 'specs', label: '3. Gemological Specs' },
            { id: 'story', label: '4. Story & Narrative' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`py-3 border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-amber-600 text-amber-800'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: General Info */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Piece Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Royal Blue Ceylon Sapphire Ring"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Slug ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    placeholder="ceylon-royal-blue-sapphire-ring"
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                  Tagline / Short Summary
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="5.42 Carat Unheated Vivid Royal Blue Sapphire with Pavé Diamond Halos..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Vault Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Gemstone Type
                  </label>
                  <select
                    value={gemstoneType}
                    onChange={(e) => setGemstoneType(e.target.value as GemstoneType)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    {GEMSTONE_TYPES.map((gt) => (
                      <option key={gt} value={gt}>{gt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Mounting Metal
                  </label>
                  <select
                    value={metal}
                    onChange={(e) => setMetal(e.target.value as MetalType)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    {METALS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Price (USD $) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="18500"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Original / Stated Value ($) (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="21000"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Status Toggles */}
              <div className="pt-3 border-t border-stone-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-stone-200 cursor-pointer hover:bg-stone-50">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                  <div>
                    <span className="text-xs font-semibold block text-stone-800">In Stock</span>
                    <span className="text-[10px] text-stone-500">Available to buy</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-stone-200 cursor-pointer hover:bg-stone-50">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                  <div>
                    <span className="text-xs font-semibold block text-stone-800">Featured</span>
                    <span className="text-[10px] text-stone-500">Home Showcase</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-stone-200 cursor-pointer hover:bg-stone-50">
                  <input
                    type="checkbox"
                    checked={isOneOfAKind}
                    onChange={(e) => setIsOneOfAKind(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                  <div>
                    <span className="text-xs font-semibold block text-stone-800">One of a Kind</span>
                    <span className="text-[10px] text-stone-500">Unique Heirloom</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-stone-200 cursor-pointer hover:bg-stone-50">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                  <div>
                    <span className="text-xs font-semibold block text-stone-800">New Arrival</span>
                    <span className="text-[10px] text-stone-500">Recent Acquisition</span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: Images & Upload */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              {/* File Dropzone */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 hover:border-amber-500 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-[#faf8f5] hover:bg-amber-50/20"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/jpg"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-600 mx-auto flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-stone-900 mb-1">
                  {uploading ? 'Writing image directly to public/images/products...' : 'Click or Drag images here to upload'}
                </h4>
                <p className="text-xs text-stone-500">
                  Files are saved directly to <code className="text-amber-800 bg-white px-1.5 py-0.5 rounded border border-stone-200">public/images/products/</code>
                </p>
                <p className="text-[11px] text-stone-400 mt-2">
                  Supports High-Res PNG, JPEG, WEBP
                </p>
              </div>

              {/* Attached Images Gallery */}
              <div>
                <h4 className="text-xs uppercase tracking-wider text-stone-700 font-semibold mb-3 flex items-center justify-between">
                  <span>Attached Masterpiece Images ({images.length})</span>
                  <span className="text-[11px] text-stone-500 font-normal">First image is primary showcase thumbnail</span>
                </h4>

                {images.length === 0 ? (
                  <div className="p-8 text-center bg-stone-50 rounded-xl border border-stone-200 text-stone-400 text-xs">
                    <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <span>No images attached yet. Upload at least one product photo.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className={`group relative rounded-xl overflow-hidden border bg-stone-100 ${
                          idx === 0 ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-stone-200'
                        }`}
                      >
                        <div className="relative aspect-square w-full">
                          <Image
                            src={imgUrl}
                            alt={`Preview ${idx + 1}`}
                            fill
                            className="object-cover object-center"
                          />
                        </div>

                        {idx === 0 && (
                          <div className="absolute top-2 left-2 px-2 py-0.5 bg-amber-500 text-stone-950 text-[10px] uppercase font-bold rounded shadow-sm flex items-center gap-1">
                            <Star className="w-3 h-3 fill-current" />
                            <span>Primary</span>
                          </div>
                        )}

                        <div className="absolute inset-0 bg-stone-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => makePrimaryImage(idx)}
                              className="p-1.5 bg-white text-stone-800 rounded-lg hover:bg-amber-500 hover:text-white transition-colors"
                              title="Make primary image"
                            >
                              <Star className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            title="Remove image"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-2 bg-white text-[10px] font-mono text-stone-500 truncate border-t border-stone-100">
                          {imgUrl.split('/').pop()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Gemological Specs */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Carat Weight (ct)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={caratWeight}
                    onChange={(e) => setCaratWeight(e.target.value)}
                    placeholder="5.42"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Cut Shape
                  </label>
                  <select
                    value={cutShape}
                    onChange={(e) => setCutShape(e.target.value as GemstoneSpecs['cutShape'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    {CUT_SHAPES.map((cs) => (
                      <option key={cs} value={cs}>{cs}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Clarity Grade
                  </label>
                  <select
                    value={clarity}
                    onChange={(e) => setClarity(e.target.value as GemstoneSpecs['clarity'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    {CLARITY_GRADES.map((cg) => (
                      <option key={cg} value={cg}>{cg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Color Grade / Nuance
                  </label>
                  <input
                    type="text"
                    value={colorGrade}
                    onChange={(e) => setColorGrade(e.target.value)}
                    placeholder="Royal Blue (Vivid Velvet), Pigeon's Blood, Muzo Green"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Thermal Treatment
                  </label>
                  <select
                    value={treatment}
                    onChange={(e) => setTreatment(e.target.value as GemstoneSpecs['treatment'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    <option value="Unheated / Untreated">Unheated / Untreated</option>
                    <option value="None (Natural)">None (Natural)</option>
                    <option value="Standard Heat">Standard Heat</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Geographic Origin
                  </label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Ratnapura, Sri Lanka (Ceylon)"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Certifying Dossier Lab
                  </label>
                  <select
                    value={certificate}
                    onChange={(e) => setCertificate(e.target.value as GemstoneSpecs['certificate'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                  >
                    {LAB_CERTIFICATES.map((cert) => (
                      <option key={cert} value={cert}>{cert}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                    Report Dossier Number
                  </label>
                  <input
                    type="text"
                    value={certificateNumber}
                    onChange={(e) => setCertificateNumber(e.target.value)}
                    placeholder="GRS-2026-88412"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                  Calibrated Dimensions (L x W x D mm)
                </label>
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="10.82 x 9.15 x 6.44 mm"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 font-mono text-xs"
                />
              </div>
            </div>
          )}

          {/* TAB 4: Story & Narrative */}
          {activeTab === 'story' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                  Short Catalog Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A museum-grade Royal Blue Ceylon Sapphire sourced from the legendary mines of Ratnapura..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-700 font-semibold mb-1">
                  Atelier Provenance & Craft Story
                </label>
                <textarea
                  rows={6}
                  value={fullStory}
                  onChange={(e) => setFullStory(e.target.value)}
                  placeholder="Uncovered in the rich gravels of the historic Ratnapura river basin, this sapphire embodies the pinnacle of unheated corundum..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-500 leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* Footer Save & Actions */}
          <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs uppercase tracking-wider font-semibold text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="px-7 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <span>Writing to Database...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEdit ? 'Save Changes' : 'Publish Product to Vault'}</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
