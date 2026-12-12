import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { CATEGORIES } from '../data/adminData'
import { resolveImageUrl } from '../lib/api'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

export default function ProductsPage() {
  const { products, fetchProducts, updateProductStock, deleteProduct } = useAdmin()
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')

  useEffect(() => {
    fetchProducts().catch(() => {})
  }, [fetchProducts])

  const filtered = products.filter((p) => {
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false
    if (stockFilter === 'in' && p.stock === 0) return false
    if (stockFilter === 'low' && (p.stock === 0 || p.stock > 6)) return false
    if (stockFilter === 'out' && p.stock > 0) return false
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">
            Catalog, Colors & Media
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Bags, Colors & Stock ({filtered.length})
          </h1>
        </div>
        <Link
          to="/products/new"
          className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-5 py-3 rounded-full text-xs uppercase tracking-[0.12em] font-medium inline-flex items-center gap-2 transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Add New Bag
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
              categoryFilter === 'all'
                ? 'bg-[#3A462B] text-white border-[#3A462B]'
                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#44423D] hover:border-[#141414]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryFilter(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                categoryFilter === c.id
                  ? 'bg-[#3A462B] text-white border-[#3A462B]'
                  : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#44423D] hover:border-[#141414]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <Select value={stockFilter} onValueChange={setStockFilter}>
          <SelectTrigger className="w-[175px] rounded-full">
            <SelectValue placeholder="All Stock Levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stock Levels</SelectItem>
            <SelectItem value="in">In Stock Only</SelectItem>
            <SelectItem value="low">Low Stock (≤ 6)</SelectItem>
            <SelectItem value="out">Out of Stock (0)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#F3EFEA] border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider">
              <th className="py-3.5 px-5">Bag & Color Variants</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Flat Price</th>
              <th className="py-3.5 px-4">Guarantees</th>
              <th className="py-3.5 px-4">Live Stock</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEAE3]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-xs text-[#6E6A63]">
                  No bags found. Click <strong>+ Add New Bag</strong> to upload your first bag.
                </td>
              </tr>
            ) : (
              filtered.map((product) => {
                const cat = CATEGORIES.find((c) => c.id === product.category)
                const primaryImg = resolveImageUrl(
                  product.variants?.[0]?.images?.[0]?.url || '/uploads/bags/pro-rain-black.png'
                )
                const totalImages =
                  product.variants?.reduce((sum, v) => sum + (v.images?.length || 0), 0) || 0

                return (
                  <tr key={product.id} className="hover:bg-[#FAF8F5]">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-14 h-14 bg-[#F7F5F2] border border-[#E5E0D8] rounded-xl p-1.5 shrink-0">
                          <img
                            src={primaryImg}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.src = '/images/pro-rain-black.png'
                            }}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-[#141414]">{product.name}</p>
                          <p className="text-[11px] font-mono text-[#3A462B] mt-0.5">
                            SKU: {product.sku || `SC-BAG-${String(product.id).slice(-4).toUpperCase()}`}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center gap-1">
                              {product.variants?.map((v) => (
                                <span
                                  key={v.colorName}
                                  title={v.colorName}
                                  className="w-3 h-3 rounded-full border border-black/15"
                                  style={{ backgroundColor: v.colorHex }}
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-[#6E6A63]">
                              {product.variants?.length || 1} colors • {totalImages} images
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[#44423D]">{cat?.label}</td>
                    <td className="py-4 px-4 font-semibold tabular-nums">
                      ₹{product.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 text-[#5A5751]">
                      <div>Extra Zip Included</div>
                      <div className="text-[11px] text-[#7A756D]">
                        {product.warrantyMonths}M Warranty • {product.replacementDays}D Replace
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center border border-[#D4CFC6] rounded-full bg-white">
                          <button
                            onClick={() => updateProductStock(product.id, -1)}
                            className="p-1.5 hover:text-[#3A462B] cursor-pointer"
                            title="Decrease stock"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 font-semibold tabular-nums">{product.stock}</span>
                          <button
                            onClick={() => updateProductStock(product.id, 1)}
                            className="p-1.5 hover:text-[#3A462B] cursor-pointer"
                            title="Increase stock"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        {product.stock === 0 && (
                          <span className="bg-[#FEE2E2] text-[#991B1B] px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/products/${product.id}/edit`}
                          className="border border-[#D4CFC6] bg-white px-3 py-1.5 rounded-full hover:border-[#3A462B] hover:text-[#3A462B] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit / Colors
                        </Link>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="border border-[#D4CFC6] bg-white p-1.5 rounded-full hover:border-[#991B1B] hover:text-[#991B1B] cursor-pointer transition-colors"
                          title="Delete bag"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
