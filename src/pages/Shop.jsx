import { useEffect, useState, useCallback } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { fetchProducts, fetchCategories } from '../api/products'
import ProductGrid from '../components/products/ProductGrid'

const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Top Rated' },
  { value: 'title-asc', label: 'Name A–Z' },
]

const PAGE_SIZE = 12

export default function Shop() {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''

  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])

  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minRating: '',
    sort: 'default',
    page: 1,
  })
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Load categories once
  useEffect(() => {
    fetchCategories().then((cats) => setCategories(cats))
  }, [])

  // Reset page when category/search changes
  useEffect(() => {
    setFilters((f) => ({ ...f, page: 1 }))
  }, [category, searchQuery])

  // Fetch products
  useEffect(() => {
    setLoading(true)
    const skip = (filters.page - 1) * PAGE_SIZE
    fetchProducts({
      limit: 100, // fetch more to filter client-side
      skip: 0,
      category: category || '',
      search: searchQuery,
    }).then((data) => {
      let results = data.products || []

      // Client-side filters
      if (filters.minPrice) results = results.filter((p) => p.price >= Number(filters.minPrice))
      if (filters.maxPrice) results = results.filter((p) => p.price <= Number(filters.maxPrice))
      if (filters.minRating) results = results.filter((p) => p.rating >= Number(filters.minRating))

      // Sort
      if (filters.sort === 'price-asc') results.sort((a, b) => a.price - b.price)
      else if (filters.sort === 'price-desc') results.sort((a, b) => b.price - a.price)
      else if (filters.sort === 'rating-desc') results.sort((a, b) => b.rating - a.rating)
      else if (filters.sort === 'title-asc') results.sort((a, b) => a.title.localeCompare(b.title))

      setTotal(results.length)
      setProducts(results.slice(skip, skip + PAGE_SIZE))
      setLoading(false)
    })
  }, [category, searchQuery, filters])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const updateFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value, page: 1 }))
  }

  const clearFilters = () => {
    setFilters({ minPrice: '', maxPrice: '', minRating: '', sort: 'default', page: 1 })
  }

  const pageTitle = searchQuery
    ? `Search: "${searchQuery}"`
    : category
    ? category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'All Products'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">{pageTitle}</h1>
          {!loading && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} products</p>}
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile filter toggle */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden btn-secondary text-sm flex items-center gap-2"
          >
            <FilterIcon /> Filters
          </button>
          {/* Sort */}
          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="input py-2 text-sm w-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar — desktop */}
        <aside className="hidden lg:block w-60 flex-shrink-0">
          <FilterPanel
            filters={filters}
            categories={categories}
            activeCategory={category}
            onUpdate={updateFilter}
            onClear={clearFilters}
          />
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
            <div className="relative bg-white dark:bg-gray-900 w-72 h-full overflow-y-auto p-6 animate-slide-up">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg">Filters</h3>
                <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <XIcon />
                </button>
              </div>
              <FilterPanel
                filters={filters}
                categories={categories}
                activeCategory={category}
                onUpdate={updateFilter}
                onClear={clearFilters}
              />
            </div>
          </div>
        )}

        {/* Products */}
        <div className="flex-1 min-w-0">
          <ProductGrid products={products} loading={loading} skeletonCount={PAGE_SIZE} />

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                disabled={filters.page === 1}
                className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - filters.page) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...')
                  acc.push(p)
                  return acc
                }, [])
                .map((p, i) =>
                  p === '...' ? (
                    <span key={`ellipsis-${i}`} className="px-2 text-gray-400">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setFilters((f) => ({ ...f, page: p }))}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        filters.page === p
                          ? 'bg-primary-600 text-white'
                          : 'btn-secondary'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
              <button
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                disabled={filters.page === totalPages}
                className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterPanel({ filters, categories, activeCategory, onUpdate, onClear }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filters</h3>
        <button onClick={onClear} className="text-xs text-primary-600 hover:underline">Clear all</button>
      </div>

      {/* Categories */}
      <div>
        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Category</h4>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <a
            href="/shop"
            className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
              !activeCategory ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-medium' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            All Products
          </a>
          {categories.map((cat) => {
            const slug = typeof cat === 'string' ? cat : cat.slug
            const name = typeof cat === 'string' ? cat : cat.name
            return (
              <a
                key={slug}
                href={`/shop/${slug}`}
                className={`block px-3 py-1.5 rounded-lg text-sm transition-colors capitalize ${
                  activeCategory === slug
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-medium'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {name}
              </a>
            )
          })}
        </div>
      </div>

      {/* Price range */}
      <div>
        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Price Range</h4>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => onUpdate('minPrice', e.target.value)}
            className="input py-2 text-sm"
            min="0"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => onUpdate('maxPrice', e.target.value)}
            className="input py-2 text-sm"
            min="0"
          />
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Min Rating</h4>
        <div className="space-y-1">
          {[4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => onUpdate('minRating', filters.minRating == r ? '' : r)}
              className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                Number(filters.minRating) === r
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {'★'.repeat(r)}{'☆'.repeat(5 - r)}
              <span className="text-gray-500 text-xs">& up</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const FilterIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 0 1 1-1h16a1 1 0 0 1 .707 1.707L13 11.414V19a1 1 0 0 1-1.447.894l-4-2A1 1 0 0 1 7 17v-5.586L3.293 5.707A1 1 0 0 1 3 5V4z" />
  </svg>
)
const XIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
)
