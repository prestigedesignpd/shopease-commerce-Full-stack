import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Award,
  CheckCircle2,
  Eye,
  LayoutGrid,
  List,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { env } from '../../config/env'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import { catalogApi } from '../../services/api/catalog.api'
import type { NormalizedApiError } from '../../types/api'

interface BrandRecord {
  id: string
  name: string
  slug: string
  logo: string
  origin: string
  status: 'Active' | 'Inactive'
  description: string
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const BRAND_META: Record<string, { origin: string; description: string }> = {
  Apple: { origin: 'USA / China', description: 'Smartphones, laptops, tablets, earbuds & accessories.' },
  Samsung: { origin: 'South Korea / China', description: 'Galaxy smartphones, tablets & consumer electronics.' },
  Beats: { origin: 'USA', description: 'Wireless headphones, neckband & portable audio.' },
  Amazon: { origin: 'USA', description: 'Smart speakers & connected home hubs.' },
  Dell: { origin: 'USA', description: 'Laptops, ultrabooks & computing hardware.' },
  Nike: { origin: 'USA', description: 'Athletic sneakers, trainers & sportswear.' },
  Adidas: { origin: 'Germany', description: 'Performance footwear, apparel & sports gear.' },
  Puma: { origin: 'Germany', description: 'Casual sneakers, running shoes & activewear.' },
  Rolex: { origin: 'Switzerland', description: 'Luxury & classic wristwatches.' },
  Dior: { origin: 'France', description: 'Fragrances, beauty & personal care.' },
  Chanel: { origin: 'France', description: 'Fine perfumes & cosmetics.' },
  Gucci: { origin: 'Italy', description: 'Designer fragrances, fashion & accessories.' },
  'Calvin Klein': { origin: 'USA', description: 'Classic fragrances & modern apparel.' },
  Oppo: { origin: 'China', description: 'Affordable Android smartphones & accessories.' },
  Realme: { origin: 'China', description: 'Value-focused smartphones & wearables.' },
  Vivo: { origin: 'China', description: 'Camera-focused Android smartphones.' },
  Anker: { origin: 'China', description: 'Chargers, power banks, cables & mobile gear.' },
  'ShopEase Tech': { origin: 'China', description: 'Curated ShopEase electronics essentials.' },
  'ShopEase Select': { origin: 'China / Nigeria', description: 'Curated fashion & everyday wardrobe picks.' },
  HomePro: { origin: 'China / Nigeria', description: 'Kitchen appliances, furniture & home essentials.' },
  GlowEssence: { origin: 'China / Nigeria', description: 'Skincare, grooming & daily beauty care.' },
  ActiveGear: { origin: 'China / Nigeria', description: 'Sports equipment & fitness accessories.' },
  PlayMax: { origin: 'China', description: 'Kids toys, board games & outdoor fun.' },
  VitaCare: { origin: 'Nigeria', description: 'Wellness, hydration & everyday living items.' },
  ProBuild: { origin: 'China / Nigeria', description: 'Kitchen knives, cookware & durable tools.' },
}

function buildInitialBrands(): BrandRecord[] {
  const map = new Map<string, string>()
  for (const product of mockProducts) {
    const name = product.brand ?? 'ShopEase'
    if (!map.has(name)) {
      map.set(name, product.image)
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, image], index) => {
      const meta = BRAND_META[name] ?? {
        origin: 'China / Nigeria',
        description: 'Quality products sourced for ShopEase Nigeria shoppers.',
      }
      return {
        id: `BRD-${String(index + 1).padStart(3, '0')}`,
        name,
        slug: toSlug(name),
        logo: image,
        origin: meta.origin,
        status: index % 9 === 0 ? 'Inactive' : 'Active',
        description: meta.description,
      }
    })
}

export function AdminBrandsPage() {
  const [brands, setBrands] = useState<BrandRecord[]>(env.isApiMode ? [] : buildInitialBrands)
  const [isLoading, setIsLoading] = useState(env.isApiMode)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    setIsLoading(true)
    adminApi
      .listBrands()
      .then((rows) => {
        if (!active) return
        const mapped = (
          rows as Array<{
            id: string
            name: string
            slug: string
            logo_url?: string | null
            description?: string | null
            is_active?: boolean
          }>
        ).map((b) => ({
          id: b.id,
          name: b.name,
          slug: b.slug,
          logo: b.logo_url ?? '',
          origin: 'China / Nigeria',
          status: (b.is_active === false ? 'Inactive' : 'Active') as 'Active' | 'Inactive',
          description: b.description ?? '',
        }))
        setBrands(mapped)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load brands from Supabase.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formName, setFormName] = useState('')
  const [formOrigin, setFormOrigin] = useState('')
  const [formLogo, setFormLogo] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const productCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const p of mockProducts) {
      const name = p.brand ?? 'ShopEase'
      counts[name] = (counts[name] ?? 0) + 1
    }
    return counts
  }, [])

  const filtered = useMemo(() => {
    return brands.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          b.name.toLowerCase().includes(q) ||
          b.origin.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [brands, statusFilter, searchQuery])

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormOrigin('China / Nigeria')
    setFormLogo('')
    setFormDescription('')
    setFormStatus('Active')
    setModalOpen(true)
  }

  const openEditModal = (brand: BrandRecord) => {
    setEditingId(brand.id)
    setFormName(brand.name)
    setFormOrigin(brand.origin)
    setFormLogo(brand.logo)
    setFormDescription(brand.description)
    setFormStatus(brand.status)
    setModalOpen(true)
  }

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.')
      return
    }
    if (env.isApiMode) {
      setIsUploading(true)
      try {
        const uploaded = await catalogApi.uploadAdminImage(file, 'shopease/brands')
        setFormLogo(uploaded.url)
        toast.success(`Uploaded logo to Cloudinary: ${file.name}`)
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Logo upload failed.')
      } finally {
        setIsUploading(false)
        e.target.value = ''
      }
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormLogo(reader.result)
        toast.success(`Loaded logo: ${file.name}`)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      toast.error('Brand name is required.')
      return
    }
    const cleanName = formName.trim()
    const cleanSlug = toSlug(cleanName)
    setIsSaving(true)
    try {
      if (editingId) {
        if (env.isApiMode) {
          await adminApi.updateBrand(editingId, {
            name: cleanName,
            slug: cleanSlug,
            logoUrl: formLogo.trim() || null,
            description: formDescription.trim() || null,
            isActive: formStatus === 'Active',
          })
        }
        setBrands((prev) =>
          prev.map((b) =>
            b.id === editingId
              ? {
                  ...b,
                  name: cleanName,
                  slug: cleanSlug,
                  origin: formOrigin.trim() || 'China / Nigeria',
                  logo: formLogo.trim(),
                  description: formDescription.trim(),
                  status: formStatus,
                }
              : b
          )
        )
        toast.success(`Updated brand "${cleanName}"`)
      } else {
        if (env.isApiMode) {
          const created = (await adminApi.createBrand({
            name: cleanName,
            slug: cleanSlug,
            logoUrl: formLogo.trim() || null,
            description: formDescription.trim() || null,
            isActive: formStatus === 'Active',
          })) as { id: string; name: string; slug: string; logo_url?: string | null; description?: string | null; is_active?: boolean }
          setBrands((prev) => [
            {
              id: created.id,
              name: created.name,
              slug: created.slug,
              origin: formOrigin.trim() || 'China / Nigeria',
              logo: created.logo_url ?? '',
              description: created.description ?? '',
              status: created.is_active === false ? 'Inactive' : 'Active',
            },
            ...prev,
          ])
        } else {
          const next: BrandRecord = {
            id: `BRD-${String(brands.length + 1).padStart(3, '0')}`,
            name: cleanName,
            slug: cleanSlug,
            origin: formOrigin.trim() || 'China / Nigeria',
            logo: formLogo.trim() || mockProducts[0].image,
            description: formDescription.trim() || 'Store brand listing.',
            status: formStatus,
          }
          setBrands((prev) => [next, ...prev])
        }
        toast.success(`Added brand "${cleanName}"`)
      }
      setModalOpen(false)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save brand.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (brand: BrandRecord) => {
    if (!window.confirm(`Delete brand "${brand.name}" from the database?`)) return
    setIsSaving(true)
    try {
      if (env.isApiMode) {
        await adminApi.deleteBrand(brand.id)
      }
      setBrands((prev) => prev.filter((b) => b.id !== brand.id))
      toast.success(`Deleted brand "${brand.name}"`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete brand.')
    } finally {
      setIsSaving(false)
    }
  }

  const activeCount = brands.filter((b) => b.status === 'Active').length
  const totalAssignedProducts = Object.values(productCounts).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Brands Management
          </h1>
          <p className="text-xs text-[#64748B]">
            {isLoading || isSaving || isUploading
              ? 'Syncing brands with Supabase...'
              : 'Add, edit, and manage product brands across your catalogue.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Brand</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Award className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{brands.length}</p>
            <p className="text-[11px] text-[#64748B]">Total Brands</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{activeCount}</p>
            <p className="text-[11px] text-[#64748B]">Active Brands</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Award className="h-5 w-5 shrink-0 text-[#64748B]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {brands.length - activeCount}
            </p>
            <p className="text-[11px] text-[#64748B]">Inactive Brands</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Package className="h-5 w-5 shrink-0 text-[#FF6B1A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {totalAssignedProducts}
            </p>
            <p className="text-[11px] text-[#64748B]">Linked Products</p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-none border border-[#CBD5E1] bg-white p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search brand name, origin, or ID..."
            className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'Active' | 'Inactive')
          }
          className="h-9 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#1E293B]"
        >
          <option value="all">All Status</option>
          <option value="Active">Active Only</option>
          <option value="Inactive">Inactive Only</option>
        </select>

        <div className="flex overflow-hidden rounded-none border border-[#CBD5E1]">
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
        </div>
      </div>

      {/* Brands Table or Grid */}
      {viewMode === 'table' ? (
        <div className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-3 py-3">Brand</th>
                  <th className="px-3 py-3">Origin</th>
                  <th className="px-3 py-3">Products</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        title="No matching brands"
                        description="Try clearing your search or status filter, or add a new brand."
                      />
                    </td>
                  </tr>
                ) : filtered.map((brand, idx) => (
                  <tr
                    key={brand.id}
                    className={`transition-colors hover:bg-[#DBEAFE]/55 ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-[#475569]">
                      {brand.id}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-none border border-[#E2E8F0] bg-white p-1">
                          <ImageWithFallback
                            src={brand.logo}
                            alt={brand.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">{brand.name}</p>
                          <p className="truncate text-[11px] text-[#64748B]">
                            {brand.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-medium text-[#334155]">
                      {brand.origin}
                    </td>
                    <td className="px-3 py-3 font-extrabold text-slate-900">
                      {productCounts[brand.name] ?? 0}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                          brand.status === 'Active'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-none ${
                            brand.status === 'Active' ? 'bg-[#16A34A]' : 'bg-[#64748B]'
                          }`}
                        />
                        {brand.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1 text-[#475569]">
                        <Link
                          to={`/products?q=${encodeURIComponent(brand.name)}`}
                          aria-label={`View ${brand.name} products`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(brand)}
                          aria-label={`Edit ${brand.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(brand)}
                          aria-label={`Delete ${brand.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            <strong className="text-slate-900">{brands.length}</strong> brands
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((brand) => (
            <div
              key={brand.id}
              className="flex flex-col rounded-none border border-[#CBD5E1] bg-white"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[10.5px]">
                <span className="font-mono font-bold text-[#475569]">{brand.id}</span>
                <span
                  className={`inline-flex rounded-none px-2 py-0.5 text-[10px] font-bold ${
                    brand.status === 'Active'
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {brand.status}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-3">
                <div className="mb-2.5 flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-none border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                    <ImageWithFallback
                      src={brand.logo}
                      alt={brand.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900">
                      {brand.name}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{brand.origin}</p>
                  </div>
                </div>
                <p className="line-clamp-2 text-[11px] text-[#475569]">
                  {brand.description}
                </p>
                <p className="mt-3 text-xs font-extrabold text-slate-900">
                  {productCounts[brand.name] ?? 0} linked products
                </p>
              </div>
              <div className="grid grid-cols-2 divide-x divide-[#E2E8F0] border-t border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#334155]">
                <button
                  type="button"
                  onClick={() => openEditModal(brand)}
                  className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#EFF6FF] hover:text-indigo-600"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(brand)}
                  className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Brand Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Brand' : 'Add Brand'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-none border border-[#CBD5E1] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-800 px-5 py-3 text-white">
              <h2 className="text-sm font-extrabold">
                {editingId ? 'Edit Brand' : 'Add New Brand'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Brand Name *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Samsung, Nike, Anker"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Origin</label>
                  <input
                    type="text"
                    value={formOrigin}
                    onChange={(e) => setFormOrigin(e.target.value)}
                    placeholder="China / Nigeria"
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as 'Active' | 'Inactive')
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Brand Logo (URL or Upload)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formLogo}
                    onChange={(e) => setFormLogo(e.target.value)}
                    placeholder="https://... or upload logo"
                    className="h-9 flex-1 rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-none border border-indigo-600 bg-[#EFF6FF] px-3 text-[11px] font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                  </button>
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-none border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
                    <ImageWithFallback
                      src={formLogo || mockProducts[0].image}
                      alt="Logo preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-[10.5px] text-[#64748B]">
                  Recommended: <strong className="text-slate-900">400 × 200 px</strong> (2:1 horizontal) or <strong className="text-slate-900">300 × 300 px</strong> (1:1) · Transparent PNG, SVG, or WebP · Max 300 KB
                </p>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Short summary of this brand..."
                  className="w-full rounded-none border border-[#CBD5E1] p-2.5 focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {editingId ? 'Save Changes' : 'Create Brand'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
