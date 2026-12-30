import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Calendar,
  Download,
  Eye,
  Pencil,
  Percent,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { env } from '../../config/env'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { exportRowsToCsv } from '../../utils/csv'

type PromoStatus = 'Active' | 'Scheduled' | 'Expired'
type PromoType = 'Percentage' | 'Flash Sale' | 'Fixed Amount' | 'Buy X Get Y'

interface PromoRow {
  id: string
  title: string
  subtitle: string
  type: PromoType
  discountValue: number
  discount: string
  applyTo: string
  validity: string
  status: PromoStatus
  views: number
  clicks: number
  image: string
}

const APPLY_TO_OPTIONS = [
  'All Products',
  'Electronics',
  'Fashion & Clothing',
  'Phones & Accessories',
  'Home & Living',
  'Beauty & Personal Care',
]

const initialPromotions: PromoRow[] = [
  { id: 'p1', title: 'Summer Fashion Sale', subtitle: 'Up to 50% off on sneakers', type: 'Percentage', discountValue: 50, discount: '50%', applyTo: 'Fashion & Clothing', validity: 'Nov 1 – Nov 30, 2025', status: 'Active', views: 12500, clicks: 8100, image: mockProducts[30].image },
  { id: 'p2', title: 'Electronics Flash Deal', subtitle: 'Limited time offer', type: 'Flash Sale', discountValue: 30, discount: '30%', applyTo: 'Electronics', validity: 'Nov 3, 2025 (24hrs)', status: 'Active', views: 8200, clicks: 5100, image: mockProducts[6].image },
  { id: 'p3', title: 'Black Friday Early Deal', subtitle: 'Shop more, save more', type: 'Fixed Amount', discountValue: 5000, discount: '₦5,000', applyTo: 'All Products', validity: 'Nov 1 – Nov 10, 2025', status: 'Active', views: 10400, clicks: 6700, image: mockProducts[7].image },
  { id: 'p4', title: 'Tech Deals Bonanza', subtitle: 'Best prices on gadgets', type: 'Percentage', discountValue: 25, discount: '25%', applyTo: 'Phones & Accessories', validity: 'Nov 5 – Nov 20, 2025', status: 'Scheduled', views: 0, clicks: 0, image: mockProducts[8].image },
  { id: 'p5', title: 'Home Appliances Deal', subtitle: 'Save up to 40%', type: 'Percentage', discountValue: 40, discount: '40%', applyTo: 'Home & Living', validity: 'Oct 20 – Oct 31, 2025', status: 'Expired', views: 14100, clicks: 7800, image: mockProducts[4].image },
  { id: 'p6', title: 'Beauty Essentials', subtitle: 'Look good, feel great', type: 'Percentage', discountValue: 20, discount: '20%', applyTo: 'Beauty & Personal Care', validity: 'Nov 12 – Nov 30, 2025', status: 'Scheduled', views: 0, clicks: 0, image: mockProducts[10].image },
  { id: 'p7', title: 'Accessory Bundle Offer', subtitle: 'Buy 2 cases get 1 free', type: 'Buy X Get Y', discountValue: 33, discount: 'Buy 2 Get 1', applyTo: 'Phones & Accessories', validity: 'Nov 1 – Dec 15, 2025', status: 'Active', views: 6700, clicks: 4200, image: mockProducts[14].image },
]

const perfData = [
  { day: 'Oct 25', views: 5400, clicks: 3120, conv: 420 },
  { day: 'Oct 26', views: 6100, clicks: 3580, conv: 495 },
  { day: 'Oct 27', views: 5800, clicks: 3410, conv: 470 },
  { day: 'Oct 28', views: 6600, clicks: 3920, conv: 540 },
  { day: 'Oct 29', views: 7200, clicks: 4280, conv: 590 },
  { day: 'Oct 30', views: 7900, clicks: 4690, conv: 645 },
  { day: 'Oct 31', views: 8400, clicks: 5040, conv: 710 },
  { day: 'Nov 1', views: 9200, clicks: 5580, conv: 790 },
  { day: 'Nov 2', views: 8800, clicks: 5310, conv: 745 },
  { day: 'Nov 3', views: 9600, clicks: 5890, conv: 820 },
  { day: 'Nov 4', views: 10200, clicks: 6250, conv: 895 },
  { day: 'Nov 5', views: 10800, clicks: 6640, conv: 950 },
  { day: 'Nov 6', views: 11400, clicks: 7020, conv: 1010 },
  { day: 'Nov 7', views: 12100, clicks: 7480, conv: 1095 },
]

const typeBadge: Record<PromoType, string> = {
  Percentage: 'bg-[#DBEAFE] text-[#1D4ED8]',
  'Flash Sale': 'bg-[#FFF4EC] text-[#C24405]',
  'Fixed Amount': 'bg-[#DCFCE7] text-[#15803D]',
  'Buy X Get Y': 'bg-[#F3E8FF] text-[#7C3AED]',
}

const statusBadge: Record<PromoStatus, string> = {
  Active: 'bg-[#DCFCE7] text-[#15803D]',
  Scheduled: 'bg-[#EDE9FE] text-[#6D28D9]',
  Expired: 'bg-[#E2E8F0] text-[#475569]',
}

function formatDiscountLabel(type: PromoType, value: number): string {
  if (type === 'Fixed Amount') return `₦${value.toLocaleString()}`
  if (type === 'Buy X Get Y') return 'Buy 1 Get 1'
  return `${value}%`
}

function formatPerformance(views: number, clicks: number): string {
  if (views === 0 && clicks === 0) return '—'
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
  return `${fmt(views)} views · ${fmt(clicks)} clicks`
}

interface PromoFormState {
  title: string
  subtitle: string
  type: PromoType
  discountValue: string
  applyTo: string
  validity: string
  status: PromoStatus
  image: string
}

const EMPTY_FORM: PromoFormState = {
  title: '',
  subtitle: '',
  type: 'Percentage',
  discountValue: '20',
  applyTo: 'All Products',
  validity: 'Dec 1 – Dec 31, 2025',
  status: 'Scheduled',
  image: mockProducts[0].image,
}

interface ApiPromotionRow {
  id: string
  title: string
  description?: string | null
  discount_type?: 'percentage' | 'fixed'
  discount_value?: number
  status?: 'draft' | 'active' | 'scheduled' | 'ended'
  banner_url?: string | null
}

function mapApiPromotion(row: ApiPromotionRow): PromoRow {
  const type: PromoType = row.discount_type === 'fixed' ? 'Fixed Amount' : 'Percentage'
  const val = Number(row.discount_value ?? 0)
  const status: PromoStatus =
    row.status === 'active'
      ? 'Active'
      : row.status === 'ended'
        ? 'Expired'
        : 'Scheduled'
  return {
    id: row.id,
    title: row.title,
    subtitle: row.description ?? '',
    type,
    discountValue: val,
    discount: formatDiscountLabel(type, val),
    applyTo: 'All Products',
    validity: 'Always Live',
    status,
    views: 0,
    clicks: 0,
    image: row.banner_url ?? '',
  }
}

export function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<PromoRow[]>(
    env.isApiMode ? [] : initialPromotions
  )

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listPromotions()
      .then((rows) => {
        if (!active) return
        setPromotions((rows as ApiPromotionRow[]).map(mapApiPromotion))
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load promotions from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [statusTab, setStatusTab] = useState<'All' | PromoStatus>('All')
  const [typeFilter, setTypeFilter] = useState<'All' | PromoType>('All')
  const [applyToFilter, setApplyToFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'newest' | 'discount' | 'clicks' | 'title'>('newest')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // Quick Create sidebar form
  const [quickType, setQuickType] = useState<PromoType>('Percentage')
  const [quickValue, setQuickValue] = useState('20')
  const [quickApplyTo, setQuickApplyTo] = useState('All Products')
  const [quickValidity, setQuickValidity] = useState('Nov 1 – Nov 30, 2025')

  // CRUD Modals
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<PromoFormState>(EMPTY_FORM)
  const [viewingPromo, setViewingPromo] = useState<PromoRow | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PromoRow | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const list = promotions.filter((p) => {
      if (statusTab !== 'All' && p.status !== statusTab) return false
      if (typeFilter !== 'All' && p.type !== typeFilter) return false
      if (applyToFilter !== 'All' && p.applyTo !== applyToFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.applyTo.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q)
        )
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'discount') return b.discountValue - a.discountValue
      if (sortBy === 'clicks') return b.clicks - a.clicks
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      return 0
    })
  }, [promotions, statusTab, typeFilter, applyToFilter, sortBy, searchQuery])

  const counts = useMemo(
    () => ({
      All: promotions.length,
      Active: promotions.filter((p) => p.status === 'Active').length,
      Scheduled: promotions.filter((p) => p.status === 'Scheduled').length,
      Expired: promotions.filter((p) => p.status === 'Expired').length,
    }),
    [promotions]
  )

  const allSelected = filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id))

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filtered.some((p) => p.id === id)))
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filtered.map((p) => p.id)])))
    }
  }

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const openCreateModal = () => {
    setEditingId(null)
    setFormState(EMPTY_FORM)
    setModalMode('create')
  }

  const openEditModal = (promo: PromoRow) => {
    setEditingId(promo.id)
    setFormState({
      title: promo.title,
      subtitle: promo.subtitle,
      type: promo.type,
      discountValue: String(promo.discountValue),
      applyTo: promo.applyTo,
      validity: promo.validity,
      status: promo.status,
      image: promo.image,
    })
    setModalMode('edit')
  }

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, image: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleModalSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formState.title.trim()) {
      toast.error('Please enter a promotion title.')
      return
    }
    const numericVal = Math.max(1, Number(formState.discountValue) || 10)
    const discountLabel = formatDiscountLabel(formState.type, numericVal)

    try {
      if (modalMode === 'edit' && editingId) {
        if (env.isApiMode) {
          await adminApi.updatePromotion(editingId, {
            title: formState.title.trim(),
            description: formState.subtitle.trim() || null,
            discountType: formState.type === 'Fixed Amount' ? 'fixed' : 'percentage',
            discountValue: numericVal,
            status:
              formState.status === 'Active'
                ? 'active'
                : formState.status === 'Expired'
                  ? 'ended'
                  : 'scheduled',
          })
        }
        setPromotions((prev) =>
          prev.map((p) =>
            p.id === editingId
              ? {
                  ...p,
                  title: formState.title.trim(),
                  subtitle: formState.subtitle.trim() || 'Promotional campaign',
                  type: formState.type,
                  discountValue: numericVal,
                  discount: discountLabel,
                  applyTo: formState.applyTo,
                  validity: formState.validity.trim() || 'Flexible',
                  status: formState.status,
                  image: formState.image || mockProducts[0].image,
                }
              : p
          )
        )
        toast.success(`Promotion "${formState.title.trim()}" updated.`)
      } else {
        if (env.isApiMode) {
          const created = (await adminApi.createPromotion({
            title: formState.title.trim(),
            description: formState.subtitle.trim() || null,
            discountType: formState.type === 'Fixed Amount' ? 'fixed' : 'percentage',
            discountValue: numericVal,
            status:
              formState.status === 'Active'
                ? 'active'
                : formState.status === 'Expired'
                  ? 'ended'
                  : 'scheduled',
          })) as ApiPromotionRow
          setPromotions((prev) => [mapApiPromotion(created), ...prev])
        } else {
          const created: PromoRow = {
            id: `p-${Date.now()}`,
            title: formState.title.trim(),
            subtitle: formState.subtitle.trim() || 'Promotional campaign',
            type: formState.type,
            discountValue: numericVal,
            discount: discountLabel,
            applyTo: formState.applyTo,
            validity: formState.validity.trim() || 'Flexible',
            status: formState.status,
            views: 0,
            clicks: 0,
            image: formState.image || mockProducts[0].image,
          }
          setPromotions((prev) => [created, ...prev])
        }
        toast.success(`Promotion "${formState.title.trim()}" created.`)
      }
      setModalMode(null)
      setEditingId(null)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save promotion.')
    }
  }

  const handleQuickCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const numericVal = Math.max(1, Number(quickValue) || 10)
    const title = `${quickApplyTo} Campaign`
    try {
      if (env.isApiMode) {
        const created = (await adminApi.createPromotion({
          title,
          description: `${quickType} promo created from dashboard`,
          discountType: quickType === 'Fixed Amount' ? 'fixed' : 'percentage',
          discountValue: numericVal,
          status: 'scheduled',
        })) as ApiPromotionRow
        setPromotions((prev) => [mapApiPromotion(created), ...prev])
      } else {
        const newPromo: PromoRow = {
          id: `p-${Date.now()}`,
          title,
          subtitle: `${quickType} promo created from dashboard`,
          type: quickType,
          discountValue: numericVal,
          discount: formatDiscountLabel(quickType, numericVal),
          applyTo: quickApplyTo,
          validity: quickValidity,
          status: 'Scheduled',
          views: 0,
          clicks: 0,
          image: mockProducts[0].image,
        }
        setPromotions((prev) => [newPromo, ...prev])
      }
      toast.success(`Promotion "${title}" created.`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to create promotion.')
    }
  }

  const handleDelete = async (promo: PromoRow) => {
    try {
      if (env.isApiMode) {
        await adminApi.deletePromotion(promo.id)
      }
      setPromotions((prev) => prev.filter((p) => p.id !== promo.id))
      setSelectedIds((prev) => prev.filter((id) => id !== promo.id))
      if (viewingPromo?.id === promo.id) setViewingPromo(null)
      setDeleteTarget(null)
      toast.success(`Deleted "${promo.title}".`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete promotion.')
    }
  }

  const handleBulkStatus = (status: PromoStatus) => {
    setPromotions((prev) =>
      prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status } : p))
    )
    toast.success(`Updated ${selectedIds.length} promotion(s) to ${status}.`)
    setSelectedIds([])
  }

  const handleBulkDelete = () => {
    const count = selectedIds.length
    setPromotions((prev) => prev.filter((p) => !selectedIds.includes(p.id)))
    setSelectedIds([])
    toast.success(`Deleted ${count} promotion(s).`)
  }

  const handleExportCsv = () => {
    exportRowsToCsv(
      'shopease-promotions.csv',
      ['ID', 'Title', 'Subtitle', 'Type', 'Discount', 'Applies To', 'Validity', 'Status', 'Views', 'Clicks'],
      filtered.map((p) => [
        p.id,
        p.title,
        p.subtitle,
        p.type,
        p.discount,
        p.applyTo,
        p.validity,
        p.status,
        p.views,
        p.clicks,
      ])
    )
    toast.success(`Exported ${filtered.length} promotion(s) to CSV.`)
  }

  const clearFilters = () => {
    setStatusTab('All')
    setTypeFilter('All')
    setApplyToFilter('All')
    setSortBy('newest')
    setSearchQuery('')
  }

  const totalClicks = promotions.reduce((acc, p) => acc + p.clicks, 0)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Tag className="h-7 w-7 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Promotions
            </h1>
            <p className="text-xs text-[#64748B]">
              Create and manage discounts, offers and campaigns.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-slate-900 hover:border-indigo-600"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Create Promotion</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (no icon backgrounds) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Tag className="h-6 w-6 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Total Promotions</p>
            <p className="text-xl font-extrabold text-slate-900">{promotions.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Percent className="h-6 w-6 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Active Promotions</p>
            <p className="text-xl font-extrabold text-slate-900">{counts.Active}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <TrendingUp className="h-6 w-6 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Scheduled</p>
            <p className="text-xl font-extrabold text-slate-900">{counts.Scheduled}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <ShoppingCart className="h-6 w-6 shrink-0 text-[#FF6B1A]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Total Clicks</p>
            <p className="text-xl font-extrabold text-slate-900">
              {totalClicks.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Area */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_290px]">
        {/* Left: Tabs + Filters + Table */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {(['All', 'Active', 'Scheduled', 'Expired'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={`shrink-0 rounded-none border px-4 py-2 text-xs font-bold ${
                    statusTab === tab
                      ? 'border-slate-800 bg-slate-800 text-white'
                      : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-indigo-600'
                  }`}
                >
                  {tab === 'All' ? `All (${counts.All})` : `${tab} (${counts[tab]})`}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-semibold text-[#64748B]">
              Showing {filtered.length} of {promotions.length}
            </span>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs">
              <span className="font-bold text-slate-900">
                {selectedIds.length} selected
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleBulkStatus('Active')}
                  className="border border-[#16A34A] bg-white px-2.5 py-1 font-bold text-[#15803D] hover:bg-[#DCFCE7]"
                >
                  Set Active
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('Expired')}
                  className="border border-[#64748B] bg-white px-2.5 py-1 font-bold text-[#334155] hover:bg-[#E2E8F0]"
                >
                  Set Expired
                </button>
                <button
                  type="button"
                  onClick={handleBulkDelete}
                  className="border border-[#DC2626] bg-white px-2.5 py-1 font-bold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  Delete Selected
                </button>
              </div>
            </div>
          )}

          <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#CBD5E1] p-3">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, category, or type..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by promotion type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'All' | PromoType)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Types</option>
                <option value="Percentage">Percentage</option>
                <option value="Flash Sale">Flash Sale</option>
                <option value="Fixed Amount">Fixed Amount</option>
                <option value="Buy X Get Y">Buy X Get Y</option>
              </select>

              <select
                aria-label="Filter by target category"
                value={applyToFilter}
                onChange={(e) => setApplyToFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Targets</option>
                {APPLY_TO_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort promotions"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'newest' | 'discount' | 'clicks' | 'title')
                }
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="newest">Sort: Default</option>
                <option value="discount">Highest Discount</option>
                <option value="clicks">Most Clicks</option>
                <option value="title">Title A–Z</option>
              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-9 items-center gap-1 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                    <th className="w-9 px-3 py-3">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all promotions"
                        className="h-3.5 w-3.5 accent-indigo-600"
                      />
                    </th>
                    <th className="px-3 py-3">Promotion</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Discount</th>
                    <th className="px-3 py-3">Target</th>
                    <th className="px-3 py-3">Validity</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Performance</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-xs text-[#64748B]">
                        No promotions match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((promo, index) => (
                      <tr
                        key={promo.id}
                        className={`${index % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'} hover:bg-[#EFF6FF]`}
                      >
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(promo.id)}
                            onChange={() => toggleSelectOne(promo.id)}
                            aria-label={`Select ${promo.title}`}
                            className="h-3.5 w-3.5 accent-indigo-600"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={promo.image}
                              alt={promo.title}
                              className="h-10 w-10 shrink-0 rounded-none border border-[#E2E8F0] bg-white object-contain p-1"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{promo.title}</p>
                              <p className="text-[10.5px] text-[#64748B]">{promo.subtitle}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-none px-2 py-0.5 text-[10px] font-bold ${typeBadge[promo.type]}`}>
                            {promo.type}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-extrabold text-slate-900">
                          {promo.discount}
                        </td>
                        <td className="px-3 py-3 text-[11px] font-medium text-[#334155]">
                          {promo.applyTo}
                        </td>
                        <td className="px-3 py-3 text-[11px] text-[#475569]">
                          {promo.validity}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-none px-2 py-0.5 text-[10.5px] font-bold ${statusBadge[promo.status]}`}>
                            {promo.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-[11px] text-[#475569]">
                          {formatPerformance(promo.views, promo.clicks)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1 text-[#475569]">
                            <button
                              type="button"
                              onClick={() => setViewingPromo(promo)}
                              aria-label={`View ${promo.title}`}
                              className="p-1 hover:text-indigo-600"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(promo)}
                              aria-label={`Edit ${promo.title}`}
                              className="p-1 hover:text-indigo-600"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(promo)}
                              aria-label={`Delete ${promo.title}`}
                              className="p-1 text-[#DC2626] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Quick Create Form + Performance Chart */}
        <aside id="quick-create-promo" className="space-y-4">
          <form
            onSubmit={handleQuickCreate}
            className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white"
          >
            <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
              <Tag className="h-4 w-4" />
              <span>Quick Create</span>
            </div>
            <div className="space-y-3 p-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">Promotion Type</label>
                <select
                  value={quickType}
                  onChange={(e) => setQuickType(e.target.value as PromoType)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs"
                >
                  <option value="Percentage">Percentage Discount</option>
                  <option value="Flash Sale">Flash Sale</option>
                  <option value="Fixed Amount">Fixed Amount</option>
                  <option value="Buy X Get Y">Buy X Get Y</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Discount Value</label>
                <input
                  type="number"
                  min={1}
                  value={quickValue}
                  onChange={(e) => setQuickValue(e.target.value)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Apply To</label>
                <select
                  value={quickApplyTo}
                  onChange={(e) => setQuickApplyTo(e.target.value)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs"
                >
                  {APPLY_TO_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Validity Period</label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    value={quickValidity}
                    onChange={(e) => setQuickValidity(e.target.value)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] pr-2 pl-8 text-[11px]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="h-9 w-full rounded-none bg-indigo-600 font-bold text-white hover:bg-indigo-700"
              >
                Create Promotion
              </button>
            </div>
          </form>

          <section className="rounded-none border border-slate-300 bg-white p-4">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold text-slate-900">Promotion Performance</h3>
                <p className="text-[10.5px] text-slate-500">14-day conversions &amp; click trend</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportRowsToCsv(
                    'shopease-promotion-performance.csv',
                    ['Date', 'Views', 'Clicks', 'Conversions', 'CVR %'],
                    perfData.map((d) => [
                      d.day,
                      d.views,
                      d.clicks,
                      d.conv,
                      ((d.conv / d.clicks) * 100).toFixed(1),
                    ])
                  )
                  toast.success('Exported promotion performance CSV.')
                }}
                className="inline-flex h-7 items-center gap-1 border border-slate-300 bg-white px-2 text-[10px] font-bold text-slate-700 hover:border-indigo-600 hover:text-indigo-600"
              >
                <Download className="h-3 w-3" />
                CSV
              </button>
            </div>
            <div className="mb-2 flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-slate-900">
                {perfData.reduce((s, d) => s + d.conv, 0).toLocaleString()}
              </span>
              <span className="bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                ↑ +28%
              </span>
            </div>
            <div className="mb-2 grid grid-cols-3 gap-1.5 border border-slate-200 bg-slate-50 p-2 text-center text-[10px]">
              <div>
                <p className="text-slate-500">Views</p>
                <p className="font-extrabold text-slate-900">
                  {(perfData.reduce((s, d) => s + d.views, 0) / 1000).toFixed(1)}k
                </p>
              </div>
              <div>
                <p className="text-slate-500">Clicks</p>
                <p className="font-extrabold text-indigo-700">
                  {(perfData.reduce((s, d) => s + d.clicks, 0) / 1000).toFixed(1)}k
                </p>
              </div>
              <div>
                <p className="text-slate-500">Avg CVR</p>
                <p className="font-extrabold text-emerald-700">
                  {(
                    (perfData.reduce((s, d) => s + d.conv, 0) /
                      perfData.reduce((s, d) => s + d.clicks, 0)) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
            </div>
            <div className="mt-2 h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={perfData} margin={{ top: 4, right: 6, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="promoConvFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 9.5, fill: '#64748B' }} axisLine={false} tickLine={false} minTickGap={16} />
                  <YAxis tick={{ fontSize: 9.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null
                      const d = payload[0].payload as (typeof perfData)[number]
                      return (
                        <div className="border border-slate-300 bg-white p-2 text-[11px] shadow-md">
                          <p className="mb-1 font-extrabold text-slate-900">{label}</p>
                          <p className="text-slate-600">Views: <strong>{d.views.toLocaleString()}</strong></p>
                          <p className="text-slate-600">Clicks: <strong>{d.clicks.toLocaleString()}</strong></p>
                          <p className="text-indigo-700">Conversions: <strong>{d.conv.toLocaleString()}</strong></p>
                          <p className="text-emerald-700">CVR: <strong>{((d.conv / d.clicks) * 100).toFixed(1)}%</strong></p>
                        </div>
                      )
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="conv"
                    stroke="#4F46E5"
                    strokeWidth={2.25}
                    fill="url(#promoConvFill)"
                    dot={{ r: 2, fill: '#4F46E5' }}
                    activeDot={{ r: 4.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </aside>
      </div>

      {/* Create / Edit Promotion Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-modal-title"
        >
          <div className="w-full max-w-lg rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 id="promo-modal-title" className="text-sm font-bold uppercase">
                {modalMode === 'edit' ? 'Edit Promotion' : 'Create Promotion'}
              </h2>
              <button type="button" onClick={() => setModalMode(null)} aria-label="Close modal">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleModalSubmit} className="space-y-3 p-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-900">Title *</label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Weekend Flash Sale"
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-900">Subtitle</label>
                  <input
                    type="text"
                    value={formState.subtitle}
                    onChange={(e) => setFormState((prev) => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="Short promotional description"
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Type</label>
                  <select
                    value={formState.type}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, type: e.target.value as PromoType }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Percentage">Percentage</option>
                    <option value="Flash Sale">Flash Sale</option>
                    <option value="Fixed Amount">Fixed Amount</option>
                    <option value="Buy X Get Y">Buy X Get Y</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">
                    Discount Value ({formState.type === 'Fixed Amount' ? '₦' : '%'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formState.discountValue}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, discountValue: e.target.value }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Apply To</label>
                  <select
                    value={formState.applyTo}
                    onChange={(e) => setFormState((prev) => ({ ...prev, applyTo: e.target.value }))}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    {APPLY_TO_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, status: e.target.value as PromoStatus }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-900">Validity Period</label>
                  <input
                    type="text"
                    value={formState.validity}
                    onChange={(e) => setFormState((prev) => ({ ...prev, validity: e.target.value }))}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-900">Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formState.image}
                      onChange={(e) => setFormState((prev) => ({ ...prev, image: e.target.value }))}
                      placeholder="https://..."
                      className="h-9 flex-1 rounded-none border border-[#CBD5E1] px-3"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-9 items-center gap-1 rounded-none border border-[#CBD5E1] bg-[#F8FAFC] px-3 font-semibold text-slate-900 hover:border-indigo-600"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload</span>
                    </button>
                  </div>
                  <p className="mt-1.5 text-[10.5px] text-[#64748B]">
                    Recommended: <strong className="text-slate-900">800 × 800 px</strong> (1:1 square card) or <strong className="text-slate-900">1200 × 600 px</strong> (2:1 banner) · WebP, JPG, or PNG · Max 800 KB
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="h-9 rounded-none border border-[#CBD5E1] bg-white px-4 font-bold text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-none bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700"
                >
                  {modalMode === 'edit' ? 'Save Changes' : 'Create Promotion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Promotion Modal */}
      {viewingPromo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">Promotion Details</h2>
              <button type="button" onClick={() => setViewingPromo(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-4 text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={viewingPromo.image}
                  alt={viewingPromo.title}
                  className="h-16 w-16 border border-[#CBD5E1] bg-[#F8FAFC] object-contain p-1"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">{viewingPromo.title}</h3>
                  <p className="text-[#64748B]">{viewingPromo.subtitle}</p>
                  <span className={`mt-1 inline-flex px-2 py-0.5 text-[10px] font-bold ${statusBadge[viewingPromo.status]}`}>
                    {viewingPromo.status}
                  </span>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-[#E2E8F0] pt-3">
                <div>
                  <dt className="text-[#64748B]">Type</dt>
                  <dd className="font-bold text-slate-900">{viewingPromo.type}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Discount</dt>
                  <dd className="font-extrabold text-slate-900">{viewingPromo.discount}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Target</dt>
                  <dd className="font-semibold text-slate-900">{viewingPromo.applyTo}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Validity</dt>
                  <dd className="font-semibold text-slate-900">{viewingPromo.validity}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#64748B]">Performance</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatPerformance(viewingPromo.views, viewingPromo.clicks)}
                  </dd>
                </div>
              </dl>
              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingPromo
                    setViewingPromo(null)
                    openEditModal(target)
                  }}
                  className="inline-flex h-9 items-center gap-1.5 border border-slate-800 bg-slate-800 px-4 font-bold text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingPromo(null)}
                  className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-none border border-slate-800 bg-white p-5">
            <h2 className="text-sm font-extrabold text-slate-900">Delete Promotion</h2>
            <p className="mt-2 text-xs text-[#475569]">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This action
              cannot be undone in the current preview.
            </p>
            <div className="mt-4 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteTarget)}
                className="h-9 bg-[#DC2626] px-4 font-bold text-white hover:bg-[#B91C1C]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
