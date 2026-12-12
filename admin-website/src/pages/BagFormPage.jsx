import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ImagePlus, Palette, Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useAdmin } from '../context/AdminContext'
import { CATEGORIES, COLOR_PRESETS } from '../data/adminData'
import { resolveImageUrl } from '../lib/api'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

const createEmptyForm = () => ({
  id: null,
  sku: '',
  name: '',
  category: '',
  price: '',
  cogs: '',
  taxRate: '',
  stock: '',
  capacity: '',
  dimensions: '',
  weight: '',
  ageGroup: '',
  weightDistribution: '',
  laptopFit: '',
  rainCoverSpec: '',
  bottleLockSpec: '',
  signatureBadge: '',
  extraZip: '',
  warrantyMonths: '',
  replacementDays: '',
  description: '',
  variants: [],
})

export default function BagFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, fetchProducts, saveProduct, uploadBagImages } = useAdmin()

  const isEditing = Boolean(id)
  const existingProduct = isEditing ? products.find((p) => p.id === id) : null

  useEffect(() => {
    if (isEditing && products.length === 0) {
      fetchProducts().catch(() => {})
    }
  }, [isEditing, products.length, fetchProducts])

  const [form, setForm] = useState(createEmptyForm)
  const [activeColorIdx, setActiveColorIdx] = useState(0)
  const [imageTag, setImageTag] = useState('')
  const [customColorName, setCustomColorName] = useState('')
  const [customColorHex, setCustomColorHex] = useState('#3A462B')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (existingProduct) {
      setForm({
        ...createEmptyForm(),
        ...existingProduct,
        variants: (existingProduct.variants || []).map((v) => ({
          ...v,
          images: [...(v.images || [])],
        })),
      })
      setActiveColorIdx(0)
    }
  }, [existingProduct])

  const currentVariant = form.variants[activeColorIdx] || null

  const addColorVariant = (preset) => {
    if (!preset.colorName.trim()) return
    const existsIdx = form.variants.findIndex(
      (v) => v.colorName.toLowerCase() === preset.colorName.trim().toLowerCase()
    )
    if (existsIdx >= 0) {
      setActiveColorIdx(existsIdx)
      return
    }
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { colorName: preset.colorName.trim(), colorHex: preset.colorHex, images: [] },
      ],
    }))
    setActiveColorIdx(form.variants.length)
  }

  const removeColorVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }))
    setActiveColorIdx((prevIdx) => Math.max(0, prevIdx >= idx ? prevIdx - 1 : prevIdx))
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0 || !currentVariant) return
    setUploading(true)
    try {
      const uploaded = await uploadBagImages(files, imageTag || 'Studio View')
      setForm((prev) => ({
        ...prev,
        variants: prev.variants.map((v, idx) =>
          idx === activeColorIdx ? { ...v, images: [...v.images, ...uploaded] } : v
        ),
      }))
      toast.success(`Uploaded ${uploaded.length} image(s)`)
    } catch (err) {
      toast.error(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const removeVariantImage = (imgIdx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, idx) =>
        idx === activeColorIdx
          ? { ...v, images: v.images.filter((_, i) => i !== imgIdx) }
          : v
      ),
    }))
  }

  const setPrimaryVariantImage = (imgIdx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, idx) => {
        if (idx !== activeColorIdx) return v
        const copy = [...v.images]
        const [picked] = copy.splice(imgIdx, 1)
        return { ...v, images: [picked, ...copy] }
      }),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.category) {
      toast.error('Please select a bag category')
      return
    }
    if (form.variants.length === 0) {
      toast.error('Please add at least one color variant')
      return
    }
    const missingImages = form.variants.find((v) => !v.images || v.images.length === 0)
    if (missingImages) {
      toast.error(`Please upload at least one image for ${missingImages.colorName}`)
      return
    }

    try {
      await saveProduct({
        ...form,
        price: Number(form.price),
        cogs: form.cogs === '' ? undefined : Number(form.cogs),
        taxRate: form.taxRate === '' ? 18 : Number(form.taxRate),
        stock: Math.max(0, Number(form.stock)),
        warrantyMonths: Number(form.warrantyMonths),
        replacementDays: Number(form.replacementDays),
      })
      navigate('/products')
    } catch (err) {
      toast.error(err.message || 'Failed to save bag')
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-5">
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5751] hover:text-[#141414] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Bags & Colors
          </Link>
          <h1 className="font-display text-3xl font-semibold text-[#141414]">
            {isEditing ? `Edit: ${form.name}` : 'Add New Bag & Color Variants'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/products"
            className="border border-[#D4CFC6] bg-white px-5 py-2.5 rounded-full text-xs font-medium hover:border-[#141414]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form="bag-editor-form"
            className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-medium cursor-pointer transition-colors"
          >
            {isEditing ? 'Update Bag' : 'Save Bag'}
          </button>
        </div>
      </div>

      {/* Separate Full-Page Form */}
      <form
        id="bag-editor-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left Column: Product Details & Specifications */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#141414]">
              1. Core Bag Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Bag Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Stride Jr. Weight-Shift Pack"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Category</label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, category: val }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Flat Price (₹)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 2999"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="e.g. 10"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Warranty (Months)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.warrantyMonths}
                  onChange={(e) => setForm({ ...form, warrantyMonths: e.target.value })}
                  placeholder="e.g. 24"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Replacement (Days)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.replacementDays}
                  onChange={(e) => setForm({ ...form, replacementDays: e.target.value })}
                  placeholder="e.g. 15"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5A5751] mb-1.5">Description</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe comfort, compartments, and everyday use..."
                className="w-full border border-[#D4CFC6] rounded-lg p-3 text-sm outline-none focus:border-[#3A462B]"
              />
            </div>
          </div>

          {/* Engineering & Category-Specific Specs */}
          <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#141414]">
              2. Specifications & Guarantees
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">SKU (Optional)</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                  placeholder="Auto-generated if blank"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">
                  COGS / Cost (₹, Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.cogs}
                  onChange={(e) => setForm({ ...form, cogs: e.target.value })}
                  placeholder="Auto-calculated if blank"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">
                  Tax / GST % (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.taxRate}
                  onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
                  placeholder="Default 18%"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Capacity</label>
                <input
                  type="text"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  placeholder="e.g. 22L"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Dimensions</label>
                <input
                  type="text"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  placeholder="e.g. 44 × 30 × 15 cm"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Empty Weight</label>
                <input
                  type="text"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  placeholder="e.g. 760 g"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Signature Feature Tag</label>
                <input
                  type="text"
                  required
                  value={form.signatureBadge}
                  onChange={(e) => setForm({ ...form, signatureBadge: e.target.value })}
                  placeholder="e.g. Weight-Shift / Rain Cover / Bottle-Lock"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Extra Zip Details</label>
                <input
                  type="text"
                  required
                  value={form.extraZip}
                  onChange={(e) => setForm({ ...form, extraZip: e.target.value })}
                  placeholder="e.g. Expandable extra-zip pocket + spare pullers"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
                />
              </div>
            </div>

            {form.category === 'kids_ergonomic' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F3EFEA] p-4 rounded-xl">
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1.5">Age Group</label>
                  <input
                    type="text"
                    value={form.ageGroup}
                    onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}
                    placeholder="e.g. 5–10 Years"
                    className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1.5">
                    Weight-Distribution System
                  </label>
                  <input
                    type="text"
                    value={form.weightDistribution}
                    onChange={(e) => setForm({ ...form, weightDistribution: e.target.value })}
                    placeholder="Describe weight-distribution feature"
                    className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {form.category === 'pro_rain' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F3EFEA] p-4 rounded-xl">
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1.5">Laptop Fit</label>
                  <input
                    type="text"
                    value={form.laptopFit}
                    onChange={(e) => setForm({ ...form, laptopFit: e.target.value })}
                    placeholder="e.g. Up to 16 inch Laptop"
                    className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1.5">Rain-Cover Spec</label>
                  <input
                    type="text"
                    value={form.rainCoverSpec}
                    onChange={(e) => setForm({ ...form, rainCoverSpec: e.target.value })}
                    placeholder="Describe built-in rain cover"
                    className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {form.category === 'normal_bottle' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F3EFEA] p-4 rounded-xl">
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1.5">Laptop Sleeve</label>
                  <input
                    type="text"
                    value={form.laptopFit}
                    onChange={(e) => setForm({ ...form, laptopFit: e.target.value })}
                    placeholder="e.g. Up to 15.6 inch Laptop"
                    className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1.5">
                    Bottle-Lock Mechanism
                  </label>
                  <input
                    type="text"
                    value={form.bottleLockSpec}
                    onChange={(e) => setForm({ ...form, bottleLockSpec: e.target.value })}
                    placeholder="Describe side bottle tightening strap"
                    className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Color Variants + Multi-Image Upload per Color */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#3A462B]" />
                3. Color Variants ({form.variants.length})
              </h2>
            </div>

            <div>
              <p className="text-[11px] text-[#5A5751] mb-2">Add standard colors:</p>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const exists = form.variants.some(
                    (v) => v.colorName.toLowerCase() === preset.colorName.toLowerCase()
                  )
                  return (
                    <button
                      key={preset.colorName}
                      type="button"
                      onClick={() => addColorVariant(preset)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-colors ${
                        exists
                          ? 'border-[#3A462B] bg-[#EEF2EB] text-[#3A462B] font-medium'
                          : 'border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#141414]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: preset.colorHex }}
                      />
                      {preset.colorName}
                      {exists && <Check className="w-3 h-3" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Add Custom Color */}
            <div className="flex items-center gap-2 pt-2 border-t border-[#EFEAE3]">
              <input
                type="color"
                value={customColorHex}
                onChange={(e) => setCustomColorHex(e.target.value)}
                className="w-9 h-9 rounded-lg border border-[#D4CFC6] p-0.5 cursor-pointer bg-white shrink-0"
                title="Pick custom color"
              />
              <input
                type="text"
                value={customColorName}
                onChange={(e) => setCustomColorName(e.target.value)}
                placeholder="e.g. Forest Moss"
                className="flex-1 border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3A462B]"
              />
              <button
                type="button"
                onClick={() => {
                  addColorVariant({ colorName: customColorName, colorHex: customColorHex })
                  setCustomColorName('')
                }}
                className="bg-[#141414] text-white px-3 py-2 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {/* Active Color Tabs */}
            <div className="pt-2 border-t border-[#EFEAE3]">
              <p className="text-[11px] text-[#5A5751] mb-2">
                {form.variants.length === 0
                  ? 'Select or add at least one color above.'
                  : 'Select a color below to upload & manage its images:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {form.variants.map((v, idx) => (
                  <div
                    key={v.colorName}
                    className={`inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full border text-xs transition-colors ${
                      idx === activeColorIdx
                        ? 'border-[#3A462B] bg-[#3A462B] text-white font-medium'
                        : 'border-[#D4CFC6] bg-white text-[#141414]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveColorIdx(idx)}
                      className="inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      <span>
                        {v.colorName} ({v.images.length})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeColorVariant(idx)}
                      className="ml-1 opacity-75 hover:opacity-100 cursor-pointer"
                      title="Remove color"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stock-Synced Image Uploader for Selected Color */}
          {currentVariant && (
            <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-1.5">
                  <ImagePlus className="w-4 h-4 text-[#3A462B]" />
                  Images for {currentVariant.colorName}
                </h3>
                <p className="text-[11px] text-[#5A5751] mt-0.5">
                  Stock: <strong>{form.stock === '' ? '—' : form.stock}</strong>
                </p>
              </div>

              <div className="space-y-3">
                <Select value={imageTag} onValueChange={setImageTag}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select image tag" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="In-Stock Studio View">In-Stock Studio View</SelectItem>
                    <SelectItem value="Signature Feature View">Signature Feature View</SelectItem>
                    <SelectItem value="Extra Zip Detail">Extra Zip Detail</SelectItem>
                    <SelectItem value="Out-of-Stock Reference">Out-of-Stock Reference</SelectItem>
                  </SelectContent>
                </Select>

                <label className="border border-dashed border-[#3A462B] bg-white rounded-xl px-4 py-3.5 flex items-center justify-center gap-2 cursor-pointer hover:bg-[#FAF8F5] text-xs font-medium text-[#3A462B]">
                  <Upload className="w-4 h-4" />
                  <span>
                    {uploading ? 'Uploading...' : `Upload Images for ${currentVariant.colorName}`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {currentVariant.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {currentVariant.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#E5E0D8] rounded-xl p-2.5 space-y-2"
                    >
                      <div className="aspect-square bg-[#F7F5F2] rounded-lg flex items-center justify-center overflow-hidden">
                        <img
                          src={resolveImageUrl(img.url)}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/images/pro-rain-black.png'
                          }}
                          className="w-full h-full object-contain p-2"
                        />
                      </div>
                      <p className="text-[10px] font-medium text-[#5A5751] truncate">
                        {img.stockLabel}
                      </p>
                      <div className="flex items-center justify-between text-[10px]">
                        {idx === 0 ? (
                          <span className="bg-[#3A462B] text-white px-2 py-0.5 rounded-full font-medium">
                            Primary
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPrimaryVariantImage(idx)}
                            className="text-[#3A462B] underline cursor-pointer"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeVariantImage(idx)}
                          className="text-[#991B1B] underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6E6A63] text-center py-4">
                  No images uploaded yet for {currentVariant.colorName}.
                </p>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
