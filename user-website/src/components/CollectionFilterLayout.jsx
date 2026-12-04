import React, { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from 'lucide-react'
import { CATEGORIES } from '../data/catalog'
import { useStore } from '../context/StoreContext'
import ProductCard from './ProductCard'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'

const MAX_PRICE = 6500

export default function CollectionFilterLayout({
  title,
  products: baseProducts,
  showCategoryFilter = false,
  searchQuery = '',
  setSearchQuery,
}) {
  const { getProductRatingStats } = useStore()

  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedColors, setSelectedColors] = useState([])
  const [availability, setAvailability] = useState('all')
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE)
  const [warrantyFilter, setWarrantyFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState({
    category: true,
    availability: true,
    price: true,
    color: true,
    attributes: true,
  })

  const availableColors = useMemo(() => {
    const map = new Map()
    baseProducts.forEach((p) => {
      p.variants?.forEach((v) => {
        if (!map.has(v.colorName)) map.set(v.colorName, v.colorHex)
      })
    })
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }))
  }, [baseProducts])

  const filteredProducts = useMemo(() => {
    let list = baseProducts.filter((product) => {
      if (
        showCategoryFilter &&
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false
      }

      if (availability === 'in' && product.stock === 0) return false
      if (availability === 'out' && product.stock > 0) return false

      if (product.price > maxPrice) return false

      if (selectedColors.length > 0) {
        const hasColor = product.variants?.some((v) => selectedColors.includes(v.colorName))
        if (!hasColor) return false
      }

      if (warrantyFilter === '24m' && product.warrantyMonths < 24) return false

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const hay = `${product.name} ${product.description} ${product.signatureBadge} ${product.extraZip}`.toLowerCase()
        if (!hay.includes(q)) return false
      }

      return true
    })

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price)
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    } else if (sortBy === 'rating') {
      list = [...list].sort(
        (a, b) => getProductRatingStats(b).avg - getProductRatingStats(a).avg
      )
    }

    return list
  }, [
    baseProducts,
    showCategoryFilter,
    selectedCategories,
    availability,
    maxPrice,
    selectedColors,
    warrantyFilter,
    searchQuery,
    sortBy,
    getProductRatingStats,
  ])

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const toggleArr = (setter, value) => {
    setter((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]))
  }

  const resetFilters = () => {
    setSelectedCategories([])
    setSelectedColors([])
    setAvailability('all')
    setMaxPrice(MAX_PRICE)
    setWarrantyFilter('all')
    if (setSearchQuery) setSearchQuery('')
  }

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedColors.length > 0 ||
    availability !== 'all' ||
    maxPrice < MAX_PRICE ||
    warrantyFilter !== 'all' ||
    Boolean(searchQuery.trim())

  const FilterContent = () => (
    <div className="space-y-5 text-xs">
      {showCategoryFilter && (
        <div className="border-b border-[#E5E0D8] pb-4">
          <button
            onClick={() => toggleGroup('category')}
            className="w-full flex items-center justify-between font-semibold uppercase tracking-[0.12em] text-[#141414] cursor-pointer"
          >
            <span>Category</span>
            {openGroups.category ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {openGroups.category && (
            <div className="mt-3 space-y-2">
              {CATEGORIES.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2.5 cursor-pointer text-[#44423D]">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.id)}
                    onChange={() => toggleArr(setSelectedCategories, cat.id)}
                    className="w-3.5 h-3.5 accent-[#3A462B]"
                  />
                  <span>{cat.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Availability */}
      <div className="border-b border-[#E5E0D8] pb-4">
        <button
          onClick={() => toggleGroup('availability')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-[0.12em] text-[#141414] cursor-pointer"
        >
          <span>Availability</span>
          {openGroups.availability ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.availability && (
          <div className="mt-3 space-y-2 text-[#44423D]">
            {[
              { val: 'all', label: 'All Bags' },
              { val: 'in', label: 'In Stock Only' },
              { val: 'out', label: 'Out of Stock' },
            ].map((opt) => (
              <label key={opt.val} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="availability"
                  checked={availability === opt.val}
                  onChange={() => setAvailability(opt.val)}
                  className="accent-[#3A462B]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className="border-b border-[#E5E0D8] pb-4">
        <button
          onClick={() => toggleGroup('price')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-[0.12em] text-[#141414] cursor-pointer"
        >
          <span>Price Range</span>
          {openGroups.price ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.price && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#5A5751]">
              <span>₹0</span>
              <span className="font-semibold text-[#141414]">Up to ₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={2000}
              max={MAX_PRICE}
              step={200}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#3A462B] cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Color Filter */}
      <div className="border-b border-[#E5E0D8] pb-4">
        <button
          onClick={() => toggleGroup('color')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-[0.12em] text-[#141414] cursor-pointer"
        >
          <span>Color</span>
          {openGroups.color ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.color && (
          <div className="mt-3 flex flex-wrap gap-2">
            {availableColors.map((col) => {
              const active = selectedColors.includes(col.name)
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => toggleArr(setSelectedColors, col.name)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] cursor-pointer transition-colors ${
                    active
                      ? 'border-[#3A462B] bg-[#3A462B] text-white'
                      : 'border-[#E5E0D8] bg-white text-[#44423D] hover:border-[#141414]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: col.hex }}
                  />
                  {col.name}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Attributes */}
      <div className="pb-2">
        <button
          onClick={() => toggleGroup('attributes')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-[0.12em] text-[#141414] cursor-pointer"
        >
          <span>Attributes</span>
          {openGroups.attributes ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.attributes && (
          <div className="mt-3 space-y-2 text-[#44423D]">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={warrantyFilter === '24m'}
                onChange={(e) => setWarrantyFilter(e.target.checked ? '24m' : 'all')}
                className="w-3.5 h-3.5 accent-[#3A462B]"
              />
              <span>24-Month Warranty</span>
            </label>
            <p className="text-[11px] text-[#7A756D] pt-1">
              All models include Extra Zip & 15-Day Replacement.
            </p>
          </div>
        )}
      </div>

      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="w-full py-2 border border-[#3A462B] text-[#3A462B] hover:bg-[#3A462B] hover:text-white rounded-full text-xs font-medium transition-colors cursor-pointer"
        >
          Clear All Filters
        </button>
      )}
    </div>
  )

  return (
    <section className="space-y-6">
      {/* TUMI-style Collection Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-2xl font-semibold text-[#141414]">{title}</h2>
          <span className="text-xs text-[#6E6A63] tabular-nums">
            ({filteredProducts.length} {filteredProducts.length === 1 ? 'bag' : 'bags'})
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Desktop filter toggle */}
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="hidden lg:inline-flex items-center gap-2 border border-[#E5E0D8] bg-white hover:border-[#141414] px-3.5 py-2 rounded-full text-xs text-[#141414] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {sidebarOpen ? 'Hide Filters' : 'Show Filters'}
          </button>

          {/* Mobile filter trigger */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 border border-[#E5E0D8] bg-white px-3.5 py-2 rounded-full text-xs cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          {/* Sort Dropdown (Shadcn Select) */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6E6A63] hidden sm:inline">Sort by</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[175px]">
                <SelectValue placeholder="Featured" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Split: Collapsible Filter Sidebar + 4-Column Product Grid */}
      <div className="flex flex-col lg:flex-row gap-8">
        {sidebarOpen && (
          <aside className="hidden lg:block w-56 shrink-0">
            <FilterContent />
          </aside>
        )}

        <div className="flex-1 min-w-0">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl">
              <p className="text-sm font-medium text-[#141414]">
                No bags match your current filter selection.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-5 py-2.5 bg-[#3A462B] text-white rounded-full text-xs font-medium cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                sidebarOpen ? 'lg:grid-cols-3 xl:grid-cols-4' : 'lg:grid-cols-4'
              } gap-6`}
            >
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-full bg-[#FAF8F5] h-full p-6 overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E0D8]">
              <span className="text-xs font-semibold uppercase tracking-[0.14em]">Filters</span>
              <button onClick={() => setMobileFiltersOpen(false)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterContent />
          </div>
        </div>
      )}
    </section>
  )
}
