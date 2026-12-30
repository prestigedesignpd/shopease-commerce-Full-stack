import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Clock,
  Eye,
  LayoutGrid,
  List,
  Loader2,
  MoreHorizontal,
  PackageX,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Pagination } from '../../components/common/Pagination'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import { categoryService } from '../../services/category.service'
import { mockProducts, type ProductStatus } from '../../data/mock/products.mock'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'

interface AdminProductRow {
  id: string
  sku?: string
  name: string
  subtitle: string
  slug: string
  category: string
  categorySlug: string
  subcategory: string
  brand: string
  source: 'CHINA' | 'NIGERIA'
  price: number
  stock: number
  image: string
  status: ProductStatus
}

interface ApiProductRow {
  id: string
  sku?: string
  name: string
  subtitle?: string | null
  slug: string
  source?: 'CHINA' | 'NIGERIA'
  status?: 'published' | 'draft' | 'archived'
  price_kobo?: number
  category?: { id: string; name: string; slug: string } | Array<{ id: string; name: string; slug: string }> | null
  brand?: { id: string; name: string; slug: string } | Array<{ id: string; name: string; slug: string }> | null
  images?: Array<{ url: string; is_primary?: boolean }> | null
  variants?: Array<{ id: string; is_active?: boolean }> | null
}

function mapApiProduct(row: ApiProductRow): AdminProductRow {
  const cat = Array.isArray(row.category) ? row.category[0] : row.category
  const brand = Array.isArray(row.brand) ? row.brand[0] : row.brand
  const imgs = row.images ?? []
  const primaryImg = imgs.find((i) => i.is_primary)?.url ?? imgs[0]?.url ?? ''
  const status: ProductStatus =
    row.status === 'draft'
      ? 'Draft'
      : row.status === 'archived'
        ? 'Out of Stock'
        : 'Published'
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    subtitle: row.subtitle ?? '',
    slug: row.slug,
    category: cat?.name ?? 'Uncategorized',
    categorySlug: cat?.slug ?? '',
    subcategory: '—',
    brand: brand?.name ?? '—',
    source: row.source === 'NIGERIA' ? 'NIGERIA' : 'CHINA',
    price: Number(row.price_kobo ?? 0) / 100,
    stock: (row.variants ?? []).length,
    image: primaryImg,
    status,
  }
}

const initialRows: AdminProductRow[] = mockProducts.map((p) => ({
  id: p.id,
  name: p.name,
  subtitle: p.subtitle,
  slug: p.slug,
  category: p.category,
  categorySlug: p.categorySlug,
  subcategory: p.subcategory ?? '—',
  brand: p.brand ?? '—',
  source: p.source,
  price: p.price,
  stock: p.stock,
  image: p.image,
  status: p.status ?? (p.stock <= 0 ? 'Out of Stock' : 'Published'),
}))

const PAGE_SIZE = 10

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'stock-asc' | 'name-asc'

const categoryPillColors: Record<string, string> = {
  'phones-accessories': 'bg-[#DBEAFE] text-[#1D4ED8]',
  electronics: 'bg-[#FFF4EC] text-[#C24405]',
  'fashion-clothing': 'bg-[#F3E8FF] text-[#7C3AED]',
  'home-living': 'bg-[#ECFDF5] text-[#15803D]',
  'beauty-personal-care': 'bg-[#FCE7F3] text-[#BE185D]',
  'sports-outdoors': 'bg-[#FEF3C7] text-[#B45309]',
  'toys-games': 'bg-[#E0E7FF] text-[#4338CA]',
  'health-wellness': 'bg-[#CCFBF1] text-[#0F766E]',
  'tools-hardware': 'bg-[#E2E8F0] text-[#334155]',
}

const statusPillStyles: Record<ProductStatus, { wrap: string; dot: string }> = {
  Published: { wrap: 'bg-[#DCFCE7] text-[#15803D]', dot: 'bg-[#16A34A]' },
  Draft: { wrap: 'bg-[#FEF3C7] text-[#B45309]', dot: 'bg-[#D97706]' },
  'Out of Stock': { wrap: 'bg-[#FEE2E2] text-[#B91C1C]', dot: 'bg-[#DC2626]' },
}

export function AdminProductsPage() {
  const categories = categoryService.getAll()
  const [products, setProducts] = useState<AdminProductRow[]>(env.isApiMode ? [] : initialRows)
  const [isLoading, setIsLoading] = useState(env.isApiMode)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [categoryFilter, setCategoryFilter] = useState('all')
  const [subcategoryFilter, setSubcategoryFilter] = useState('all')
  const [brandFilter, setBrandFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | 'CHINA' | 'NIGERIA'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all')
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkAction, setBulkAction] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    setIsLoading(true)
    adminApi
      .listProducts()
      .then((rows) => {
        if (!active) return
        setProducts((rows as ApiProductRow[]).map(mapApiProduct))
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load products from Supabase.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const subcategoryOptions = useMemo(() => {
    const source =
      categoryFilter === 'all'
        ? products
        : products.filter((p) => p.categorySlug === categoryFilter)
    return Array.from(
      new Set(source.map((p) => p.subcategory).filter((v): v is string => Boolean(v) && v !== '—'))
    ).sort()
  }, [products, categoryFilter])

  const brandOptions = useMemo(() => {
    return Array.from(
      new Set(products.map((p) => p.brand).filter((v): v is string => Boolean(v) && v !== '—'))
    ).sort()
  }, [products])

  const counts = useMemo(() => {
    return {
      total: products.length,
      published: products.filter((p) => p.status === 'Published').length,
      draft: products.filter((p) => p.status === 'Draft').length,
      outOfStock: products.filter((p) => p.stock <= 0 || p.status === 'Out of Stock').length,
    }
  }, [products])

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      const status: ProductStatus = p.status
      if (categoryFilter !== 'all' && p.categorySlug !== categoryFilter) return false
      if (subcategoryFilter !== 'all' && p.subcategory !== subcategoryFilter) return false
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false
      if (sourceFilter !== 'all' && p.source !== sourceFilter) return false
      if (statusFilter !== 'all' && status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
        )
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sortBy === 'stock-asc') sorted.sort((a, b) => a.stock - b.stock)
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [
    products,
    categoryFilter,
    subcategoryFilter,
    brandFilter,
    sourceFilter,
    statusFilter,
    sortBy,
    searchQuery,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const allOnPageSelected =
    pageItems.length > 0 && pageItems.every((p) => selectedIds.includes(p.id))

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(pageItems.map((p) => p.id))
    } else {
      setSelectedIds([])
    }
  }

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleResetFilters = () => {
    setCategoryFilter('all')
    setSubcategoryFilter('all')
    setBrandFilter('all')
    setSourceFilter('all')
    setStatusFilter('all')
    setSortBy('default')
    setSearchQuery('')
    setPage(1)
  }

  const handleDeleteProduct = async (product: AdminProductRow) => {
    if (!window.confirm(`Delete "${product.name}" permanently from the database?`)) return
    setDeletingId(product.id)
    try {
      if (env.isApiMode) {
        await adminApi.deleteProduct(product.id)
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      setSelectedIds((prev) => prev.filter((id) => id !== product.id))
      toast.success(`Deleted "${product.name}".`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete product.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleBulkApply = async () => {
    if (selectedIds.length === 0) {
      toast.error('Select at least one product first.')
      return
    }
    if (!bulkAction) {
      toast.error('Choose a bulk action.')
      return
    }
    const lower = bulkAction.toLowerCase()
    try {
      if (lower.includes('delete')) {
        if (!window.confirm(`Delete ${selectedIds.length} selected product(s)?`)) return
        if (env.isApiMode) {
          await Promise.all(selectedIds.map((id) => adminApi.deleteProduct(id)))
        }
        setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)))
        toast.success(`Deleted ${selectedIds.length} product(s).`)
        setSelectedIds([])
        return
      }
      if (lower.includes('publish') || lower.includes('draft')) {
        const nextApiStatus = lower.includes('draft') ? 'draft' : 'published'
        const nextUiStatus: ProductStatus = nextApiStatus === 'draft' ? 'Draft' : 'Published'
        if (env.isApiMode) {
          await Promise.all(
            selectedIds.map((id) => adminApi.updateProduct(id, { status: nextApiStatus }))
          )
        }
        setProducts((prev) =>
          prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status: nextUiStatus } : p))
        )
        toast.success(`Updated ${selectedIds.length} product(s) to ${nextUiStatus}.`)
        setSelectedIds([])
        return
      }
      toast.info(`"${bulkAction}" applied to ${selectedIds.length} product(s).`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Bulk action failed.')
    }
  }

  const startItem = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1
  const endItem = Math.min(safePage * PAGE_SIZE, filtered.length)

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            All Products
          </h1>
          <p className="text-xs text-[#64748B]">
            {isLoading
              ? 'Loading live products from Supabase...'
              : 'Manage your store products, brands, subcategories, variants and inventory.'}
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* 4 KPI Cards (sharp edges, clean icons without background boxes) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Box className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{counts.total}</p>
            <p className="text-[11px] text-[#64748B]">Total Products</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Eye className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{counts.published}</p>
            <p className="text-[11px] text-[#64748B]">Published</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Clock className="h-5 w-5 shrink-0 text-[#FF6B1A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{counts.draft}</p>
            <p className="text-[11px] text-[#64748B]">Draft</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <PackageX className="h-5 w-5 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{counts.outOfStock}</p>
            <p className="text-[11px] text-[#64748B]">Out of Stock</p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-2.5 rounded-none border border-[#EAECF0] bg-white p-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search products, brand, subcategory, or SKU..."
              className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs text-slate-900 placeholder:text-[#94A3B8] focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600 hover:text-indigo-600"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex overflow-hidden rounded-none border border-[#CBD5E1]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-none ${
                viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-[#475569]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-none ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'bg-white text-[#475569]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setSubcategoryFilter('all')
              setPage(1)
            }}
            className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus:border-indigo-600 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by subcategory"
            value={subcategoryFilter}
            onChange={(e) => {
              setSubcategoryFilter(e.target.value)
              setPage(1)
            }}
            className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus:border-indigo-600 focus:outline-none"
          >
            <option value="all">All Subcategories</option>
            {subcategoryOptions.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => {
              setBrandFilter(e.target.value)
              setPage(1)
            }}
            className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus:border-indigo-600 focus:outline-none"
          >
            <option value="all">All Brands</option>
            {brandOptions.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as 'all' | 'CHINA' | 'NIGERIA')
              setPage(1)
            }}
            className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus:border-indigo-600 focus:outline-none"
          >
            <option value="all">All Sources</option>
            <option value="NIGERIA">Nigeria Stock</option>
            <option value="CHINA">China Source</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | ProductStatus)
              setPage(1)
            }}
            className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus:border-indigo-600 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption)
              setPage(1)
            }}
            className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus:border-indigo-600 focus:outline-none"
          >
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock-asc">Stock: Low to High</option>
            <option value="name-asc">Name: A–Z</option>
          </select>
        </div>
      </div>

      {/* Product Table or Grid */}
      {pageItems.length === 0 ? (
        <div className="rounded-none border border-dashed border-[#CBD5E1] bg-white p-12 text-center">
          <p className="text-sm font-bold text-slate-900">No products match these filters</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Try clearing your search or resetting the selected filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex h-9 items-center rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                      aria-label="Select all products on page"
                      className="h-4 w-4 rounded-none border-[#CBD5E1] accent-indigo-600"
                    />
                  </th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Brand</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Subcategory</th>
                  <th className="px-3 py-3">Source</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Stock</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {pageItems.map((product, index) => {
                  const status: ProductStatus =
                    product.status ?? (product.stock <= 0 ? 'Out of Stock' : 'Published')
                  const badge = statusPillStyles[status]
                  return (
                    <tr
                      key={product.id}
                      className={`transition-colors hover:bg-[#DBEAFE]/55 ${
                        index % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(product.id)}
                          onChange={() => toggleRow(product.id)}
                          aria-label={`Select ${product.name}`}
                          className="h-4 w-4 rounded-none border-[#CBD5E1] accent-indigo-600"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-none border border-[#E2E8F0] bg-white p-1">
                            <ImageWithFallback
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-slate-900">
                              {product.name}
                            </p>
                            <p className="truncate text-[11px] text-[#64748B]">
                              {product.subtitle} · {product.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#1E293B]">
                        {product.brand}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                            categoryPillColors[product.categorySlug] ??
                            'bg-[#E2E8F0] text-[#334155]'
                          }`}
                        >
                          {product.category}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#475569]">
                        {product.subcategory}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#334155]">
                        {product.source === 'NIGERIA' ? 'NG Stock' : 'China'}
                      </td>
                      <td className="px-3 py-3 font-extrabold text-slate-900">
                        {formatNaira(product.price)}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#334155]">
                        {product.stock}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${badge.wrap}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-none ${badge.dot}`} />
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5 text-[#475569]">
                          <Link
                            to={`/products/${product.slug}`}
                            aria-label={`View ${product.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === product.id}
                            onClick={() => void handleDeleteProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          >
                            {deletingId === product.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Full-Featured Grid View matching Table View fields & actions */
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pageItems.map((product) => {
            const status: ProductStatus =
              product.status ?? (product.stock <= 0 ? 'Out of Stock' : 'Published')
            const badge = statusPillStyles[status]
            const isSelected = selectedIds.includes(product.id)

            return (
              <div
                key={product.id}
                className={`flex flex-col rounded-none border bg-white ${
                  isSelected ? 'border-indigo-600' : 'border-[#CBD5E1]'
                }`}
              >
                {/* Card Top Bar */}
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-bold text-[#475569]">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRow(product.id)}
                      aria-label={`Select ${product.name}`}
                      className="h-3.5 w-3.5 rounded-none border-[#CBD5E1] accent-indigo-600"
                    />
                    <span>{product.id}</span>
                  </label>

                  <span
                    className={`inline-flex items-center gap-1 rounded-none px-2 py-0.5 text-[10px] font-bold ${badge.wrap}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-none ${badge.dot}`} />
                    {status}
                  </span>
                </div>

                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden border-b border-[#EEF0F4] bg-white p-3">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-3">
                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-bold tracking-wide text-indigo-600 uppercase">
                      {product.brand}
                    </span>
                    <span className="font-semibold text-[#475569]">
                      {product.source === 'NIGERIA' ? 'NG Stock' : 'China'}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm font-extrabold text-slate-900">
                    {product.name}
                  </p>
                  <p className="truncate text-[11px] text-[#64748B]">
                    {product.subtitle}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-none px-2 py-0.5 text-[10px] font-bold ${
                        categoryPillColors[product.categorySlug] ??
                        'bg-[#E2E8F0] text-[#334155]'
                      }`}
                    >
                      {product.category}
                    </span>
                    <span className="inline-flex rounded-none border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                      {product.subcategory}
                    </span>
                  </div>

                  <div className="mt-auto flex items-end justify-between border-t border-[#EEF0F4] pt-3 mt-3">
                    <div>
                      <p className="text-[10px] font-semibold text-[#64748B] uppercase">
                        Price
                      </p>
                      <p className="text-base font-extrabold text-slate-900">
                        {formatNaira(product.price)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold text-[#64748B] uppercase">
                        Stock
                      </p>
                      <p className="text-sm font-bold text-[#1E293B]">{product.stock}</p>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] border-t border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#334155]">
                  <Link
                    to={`/products/${product.slug}`}
                    className="inline-flex h-9 items-center justify-center gap-1 hover:bg-[#EFF6FF] hover:text-indigo-600"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </Link>
                  <Link
                    to={`/admin/products/${product.id}/edit`}
                    className="inline-flex h-9 items-center justify-center gap-1 hover:bg-[#EFF6FF] hover:text-indigo-600"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={`More actions for ${product.name}`}
                    className="inline-flex h-9 items-center justify-center gap-1 hover:bg-[#E2E8F0]"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span>More</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Footer Bulk Actions & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#EAECF0] bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <select
            aria-label="Bulk actions"
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="h-8 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
          >
            <option value="">Bulk Actions</option>
            <option value="Publish">Publish Selected</option>
            <option value="Move to Draft">Move to Draft</option>
            <option value="Delete">Delete Selected</option>
          </select>
          <button
            type="button"
            onClick={handleBulkApply}
            className="h-8 rounded-none bg-indigo-600 px-3.5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            Apply
          </button>
          {selectedIds.length > 0 && (
            <span className="text-[11px] font-medium text-[#64748B]">
              {selectedIds.length} selected
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
          <span>
            Showing{' '}
            <strong className="text-slate-900">
              {startItem}–{endItem}
            </strong>{' '}
            of <strong className="text-slate-900">{filtered.length}</strong> products
          </span>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  )
}
