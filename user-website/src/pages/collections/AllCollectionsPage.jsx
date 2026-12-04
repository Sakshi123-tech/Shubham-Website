import React, { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import CollectionFilterLayout from '../../components/CollectionFilterLayout'

export default function AllCollectionsPage({ searchQuery, setSearchQuery }) {
  const { products } = useStore()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const qParam = searchParams.get('q')
    if (qParam !== null && qParam !== searchQuery) {
      setSearchQuery(qParam)
    }
  }, [searchParams])

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#5A5751] font-semibold">
          Complete Catalog
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141414] mt-1">
          All Engineered Backpacks
        </h1>
        <p className="text-xs sm:text-sm text-[#44423D] mt-2 max-w-2xl">
          Filter by category, color, price, or availability. Hover any backpack card to preview
          alternate angles or switch color swatches directly.
        </p>
      </div>

      <CollectionFilterLayout
        title="All Backpacks"
        products={products}
        showCategoryFilter={true}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
    </main>
  )
}
