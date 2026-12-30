import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  ArrowRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  PauseCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import { catalogApi } from '../../services/api/catalog.api'
import {
  mapApiBannerToManaged,
  positionToApi,
  statusToApi,
  useBannerStore,
  type ApiBannerRow,
  type BannerStatus,
  type ManagedBanner,
} from '../../stores/banner.store'
import type { NormalizedApiError } from '../../types/api'
import { exportRowsToCsv } from '../../utils/csv'

const GRADIENT_OPTIONS = [
  { label: 'Sunset Orange', value: 'from-[#EA580C] to-[#F97316]', bgClassName: 'hero-orange-bg' },
  { label: 'Indigo Royal', value: 'from-[#4F46E5] to-[#6366F1]', bgClassName: 'promo-purple-bg' },
  { label: 'Slate Dark', value: 'from-[#1E293B] to-[#334155]', bgClassName: 'promo-dark-bg' },
  { label: 'Emerald', value: 'from-[#047857] to-[#10B981]', bgClassName: 'promo-dark-bg' },
  { label: 'Crimson Deal', value: 'from-[#B91C1C] to-[#EF4444]', bgClassName: 'hero-orange-bg' },
  { label: 'Deep Teal', value: 'from-[#0F766E] to-[#14B8A6]', bgClassName: 'promo-dark-bg' },
]

const bannerPerf = [
  { day: 'Nov 1', clicks: 6200, impressions: 148000 },
  { day: 'Nov 3', clicks: 7100, impressions: 162000 },
  { day: 'Nov 5', clicks: 8400, impressions: 184000 },
  { day: 'Nov 7', clicks: 9100, impressions: 196000 },
  { day: 'Nov 9', clicks: 8650, impressions: 189000 },
  { day: 'Nov 11', clicks: 9420, impressions: 204000 },
  { day: 'Nov 13', clicks: 10200, impressions: 215000 },
  { day: 'Nov 15', clicks: 11400, impressions: 234000 },
  { day: 'Nov 17', clicks: 10850, impressions: 226000 },
  { day: 'Nov 19', clicks: 9800, impressions: 211000 },
  { day: 'Nov 21', clicks: 11600, impressions: 242000 },
  { day: 'Nov 23', clicks: 12480, impressions: 256000 },
  { day: 'Nov 25', clicks: 13900, impressions: 279000 },
  { day: 'Nov 28', clicks: 14650, impressions: 291000 },
  { day: 'Nov 30', clicks: 15210, impressions: 304000 },
]

const statusBadge: Record<BannerStatus, string> = {
  Active: 'bg-emerald-100 text-emerald-800',
  Scheduled: 'bg-amber-100 text-amber-800',
  Inactive: 'bg-slate-200 text-slate-700',
}

interface BannerFormState {
  title: string
  headlineLine2: string
  subtitle: string
  ctaLabel: string
  badgeTop: string
  badgeHighlight: string
  badgeBottom: string
  position: ManagedBanner['position']
  status: BannerStatus
  schedule: string
  link: string
  gradient: string
  bgClassName: string
  imageUrl: string
  cloudinaryPublicId?: string | null
}

const EMPTY_BANNER: BannerFormState = {
  title: '',
  headlineLine2: 'ShopEase Deals!',
  subtitle: '',
  ctaLabel: 'Shop Now',
  badgeTop: 'UP TO',
  badgeHighlight: '50%',
  badgeBottom: 'OFF',
  position: 'Homepage Slider',
  status: 'Active',
  schedule: 'Always Live',
  link: '/deals',
  gradient: GRADIENT_OPTIONS[0].value,
  bgClassName: GRADIENT_OPTIONS[0].bgClassName,
  imageUrl: '',
  cloudinaryPublicId: null,
}

export function AdminBannersPage() {
  const banners = useBannerStore((s) => s.banners)
  const setBanners = useBannerStore((s) => s.setBanners)
  const addBanner = useBannerStore((s) => s.addBanner)
  const updateBanner = useBannerStore((s) => s.updateBanner)
  const deleteBanner = useBannerStore((s) => s.deleteBanner)
  const duplicateBannerStore = useBannerStore((s) => s.duplicateBanner)
  const toggleBannerStatusStore = useBannerStore((s) => s.toggleStatus)

  const [selectedId, setSelectedId] = useState(banners[0]?.id ?? '')
  const [isLoadingBanners, setIsLoadingBanners] = useState(env.isApiMode)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    setIsLoadingBanners(true)
    adminApi
      .listBanners()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as ApiBannerRow[]).map(mapApiBannerToManaged)
        setBanners(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load banners from server.')
      })
      .finally(() => {
        if (active) setIsLoadingBanners(false)
      })
    return () => {
      active = false
    }
  }, [setBanners])
  const [statusFilter, setStatusFilter] = useState('All')
  const [positionFilter, setPositionFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'default' | 'clicks' | 'conversion' | 'title'>('default')
  const [searchQuery, setSearchQuery] = useState('')

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<BannerFormState>(EMPTY_BANNER)
  const [deleteTarget, setDeleteTarget] = useState<ManagedBanner | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const list = banners.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false
      if (positionFilter !== 'All' && b.position !== positionFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          b.title.toLowerCase().includes(q) ||
          b.headlineLine2.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.link.toLowerCase().includes(q)
        )
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'clicks') return b.clicks - a.clicks
      if (sortBy === 'conversion') return b.conversionRate - a.conversionRate
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      return 0
    })
  }, [banners, statusFilter, positionFilter, sortBy, searchQuery])

  const selected = banners.find((b) => b.id === selectedId) ?? banners[0]
  const activeHeroCount = banners.filter(
    (b) => b.position === 'Homepage Slider' && b.status === 'Active'
  ).length

  const openCreateModal = () => {
    setEditingId(null)
    setFormState(EMPTY_BANNER)
    setModalMode('create')
  }

  const openEditModal = (banner: ManagedBanner) => {
    setEditingId(banner.id)
    setFormState({
      title: banner.title,
      headlineLine2: banner.headlineLine2,
      subtitle: banner.subtitle,
      ctaLabel: banner.ctaLabel,
      badgeTop: banner.badgeTop,
      badgeHighlight: banner.badgeHighlight,
      badgeBottom: banner.badgeBottom,
      position: banner.position,
      status: banner.status,
      schedule: banner.schedule,
      link: banner.link,
      gradient: banner.gradient,
      bgClassName: banner.bgClassName,
      imageUrl: banner.imageUrl ?? '',
      cloudinaryPublicId: banner.cloudinaryPublicId ?? null,
    })
    setModalMode('edit')
  }

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (env.isApiMode) {
      setIsUploading(true)
      try {
        const uploaded = await catalogApi.uploadAdminImage(file, 'shopease/banners')
        setFormState((prev) => ({
          ...prev,
          imageUrl: uploaded.url,
          cloudinaryPublicId: uploaded.publicId,
        }))
        toast.success('Banner image uploaded & optimized via Cloudinary!')
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Cloudinary upload failed.')
      } finally {
        setIsUploading(false)
        e.target.value = ''
      }
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, imageUrl: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleModalSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formState.title.trim()) {
      toast.error('Please enter a banner title.')
      return
    }
    if (env.isApiMode && !formState.imageUrl.trim()) {
      toast.error('Please upload or paste a banner image URL.')
      return
    }

    setIsSaving(true)
    try {
      if (modalMode === 'edit' && editingId) {
        if (env.isApiMode) {
          const updated = (await adminApi.updateBanner(editingId, {
            title: formState.title.trim(),
            subtitle: formState.subtitle.trim() || null,
            position: positionToApi(formState.position),
            imageUrl: formState.imageUrl.trim(),
            cloudinaryPublicId: formState.cloudinaryPublicId ?? null,
            linkUrl: formState.link.trim() || '/products',
            ctaLabel: formState.ctaLabel.trim() || 'Shop Now',
            status: statusToApi(formState.status),
          })) as ApiBannerRow
          updateBanner(editingId, mapApiBannerToManaged(updated))
        } else {
          updateBanner(editingId, {
            title: formState.title.trim(),
            headlineLine2: formState.headlineLine2.trim() || 'ShopEase Deals',
            subtitle: formState.subtitle.trim() || 'Shop curated products at unbeatable prices',
            ctaLabel: formState.ctaLabel.trim() || 'Shop Now',
            badgeTop: formState.badgeTop.trim() || 'UP TO',
            badgeHighlight: formState.badgeHighlight.trim() || '50%',
            badgeBottom: formState.badgeBottom.trim() || 'OFF',
            position: formState.position,
            status: formState.status,
            schedule: formState.schedule.trim() || 'Always Live',
            link: formState.link.trim() || '/products',
            gradient: formState.gradient,
            bgClassName: formState.bgClassName,
            imageUrl: formState.imageUrl.trim() || undefined,
          })
        }
        toast.success(`Banner "${formState.title.trim()}" saved & synced to Homepage Hero.`)
      } else {
        if (env.isApiMode) {
          const createdRow = (await adminApi.createBanner({
            title: formState.title.trim(),
            subtitle: formState.subtitle.trim() || null,
            position: positionToApi(formState.position),
            imageUrl: formState.imageUrl.trim(),
            cloudinaryPublicId: formState.cloudinaryPublicId ?? null,
            linkUrl: formState.link.trim() || '/products',
            ctaLabel: formState.ctaLabel.trim() || 'Shop Now',
            status: statusToApi(formState.status),
            sortOrder: banners.length + 1,
          })) as ApiBannerRow
          const mapped = mapApiBannerToManaged(createdRow)
          addBanner(mapped)
          setSelectedId(mapped.id)
          toast.success(`Banner "${mapped.title}" published & synced to Homepage Hero.`)
        } else {
          const created = addBanner({
            title: formState.title.trim(),
            headlineLine2: formState.headlineLine2.trim() || 'ShopEase Deals',
            subtitle: formState.subtitle.trim() || 'Shop curated products at unbeatable prices',
            ctaLabel: formState.ctaLabel.trim() || 'Shop Now',
            badgeTop: formState.badgeTop.trim() || 'UP TO',
            badgeHighlight: formState.badgeHighlight.trim() || '50%',
            badgeBottom: formState.badgeBottom.trim() || 'OFF',
            position: formState.position,
            status: formState.status,
            schedule: formState.schedule.trim() || 'Always Live',
            link: formState.link.trim() || '/products',
            gradient: formState.gradient,
            bgClassName: formState.bgClassName,
            imageUrl: formState.imageUrl.trim() || undefined,
          })
          setSelectedId(created.id)
          toast.success(`Banner "${created.title}" created & synced to Homepage Hero.`)
        }
      }
      setModalMode(null)
      setEditingId(null)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save banner.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDuplicate = async (row: ManagedBanner) => {
    if (env.isApiMode && row.imageUrl) {
      setIsSaving(true)
      try {
        const createdRow = (await adminApi.createBanner({
          title: `${row.title} (Copy)`,
          subtitle: row.subtitle || null,
          position: positionToApi(row.position),
          imageUrl: row.imageUrl,
          cloudinaryPublicId: row.cloudinaryPublicId ?? null,
          linkUrl: row.link || '/products',
          ctaLabel: row.ctaLabel || 'Shop Now',
          status: 'inactive',
          sortOrder: banners.length + 1,
        })) as ApiBannerRow
        const mapped = mapApiBannerToManaged(createdRow)
        addBanner(mapped)
        setSelectedId(mapped.id)
        toast.success(`Duplicated "${row.title}".`)
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Failed to duplicate banner.')
      } finally {
        setIsSaving(false)
      }
      return
    }
    const copy = duplicateBannerStore(row.id)
    if (copy) {
      setSelectedId(copy.id)
      toast.success(`Duplicated "${row.title}".`)
    }
  }

  const handleToggleStatus = async (row: ManagedBanner) => {
    const nextStatus: BannerStatus = row.status === 'Active' ? 'Inactive' : 'Active'
    if (env.isApiMode) {
      setIsSaving(true)
      try {
        await adminApi.updateBanner(row.id, { status: statusToApi(nextStatus) })
        updateBanner(row.id, { status: nextStatus })
        toast.success(`"${row.title}" is now ${nextStatus} (Homepage Hero synced).`)
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Failed to update banner status.')
      } finally {
        setIsSaving(false)
      }
      return
    }
    const next = toggleBannerStatusStore(row.id)
    if (next) {
      toast.success(`"${row.title}" is now ${next} (Homepage Hero synced).`)
    }
  }

  const confirmDeleteBanner = async (row: ManagedBanner) => {
    if (env.isApiMode) {
      setIsSaving(true)
      try {
        await adminApi.deleteBanner(row.id)
        deleteBanner(row.id)
        setDeleteTarget(null)
        toast.success(`Deleted "${row.title}".`)
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Failed to delete banner.')
      } finally {
        setIsSaving(false)
      }
      return
    }
    deleteBanner(row.id)
    setDeleteTarget(null)
    toast.success(`Deleted "${row.title}" from Homepage Hero.`)
  }

  const handleExportCsv = () => {
    exportRowsToCsv(
      'shopease-banners.csv',
      ['ID', 'Headline 1', 'Headline 2', 'Subtitle', 'Position', 'Status', 'Schedule', 'Link', 'Clicks', 'Conversion %'],
      filtered.map((b) => [
        b.id,
        b.title,
        b.headlineLine2,
        b.subtitle,
        b.position,
        b.status,
        b.schedule,
        b.link,
        b.clicks,
        b.conversionRate,
      ])
    )
    toast.success(`Exported ${filtered.length} banner(s) to CSV.`)
  }

  const clearFilters = () => {
    setStatusFilter('All')
    setPositionFilter('All')
    setSortBy('default')
    setSearchQuery('')
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ImageIcon className="h-7 w-7 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Banner Management
            </h1>
            <p className="text-xs text-slate-500">
              Synced live with the storefront homepage hero ({activeHeroCount} active hero slide{activeHeroCount === 1 ? '' : 's'}).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-indigo-600 hover:text-indigo-600"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Homepage</span>
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-indigo-600"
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
            <span>Add Banner</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-slate-300 bg-white p-4">
          <ImageIcon className="h-6 w-6 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Total Banners</p>
            <p className="text-xl font-extrabold text-slate-900">{banners.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-slate-300 bg-white p-4">
          <Eye className="h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Live Hero Slides</p>
            <p className="text-xl font-extrabold text-slate-900">{activeHeroCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-slate-300 bg-white p-4">
          <Clock className="h-6 w-6 shrink-0 text-amber-600" />
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Scheduled</p>
            <p className="text-xl font-extrabold text-slate-900">
              {banners.filter((b) => b.status === 'Scheduled').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-slate-300 bg-white p-4">
          <PauseCircle className="h-6 w-6 shrink-0 text-slate-500" />
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Inactive</p>
            <p className="text-xl font-extrabold text-slate-900">
              {banners.filter((b) => b.status === 'Inactive').length}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_290px]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-none border border-slate-300 bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 p-3">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search headline, subtitle, or link..."
                  className="h-9 w-full rounded-none border border-slate-300 bg-slate-50 pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                aria-label="Filter by position"
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Positions</option>
                <option value="Homepage Slider">Homepage Slider</option>
                <option value="Promo Card">Promo Card (3-Col Row)</option>
                <option value="Top Banner">Top Banner</option>
                <option value="Category Banner">Category Banner</option>
              </select>

              <select
                aria-label="Sort banners"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'clicks' | 'conversion' | 'title')
                }
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="default">Sort: Default</option>
                <option value="clicks">Most Clicks</option>
                <option value="conversion">Highest Conv.</option>
                <option value="title">Title A–Z</option>
              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-9 items-center gap-1 rounded-none border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-indigo-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-800 text-[11px] font-bold tracking-wide text-slate-100 uppercase">
                    <th className="px-4 py-3">Banner</th>
                    <th className="px-3 py-3">Position</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Badge</th>
                    <th className="px-3 py-3">Clicks</th>
                    <th className="px-3 py-3">Conv.</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">
                        No banners match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((banner, index) => {
                      const active = banner.id === selected?.id
                      return (
                        <tr
                          key={banner.id}
                          onClick={() => setSelectedId(banner.id)}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? 'bg-indigo-50'
                              : index % 2 === 0
                                ? 'bg-white hover:bg-slate-50'
                                : 'bg-slate-50/70 hover:bg-slate-100/70'
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {banner.imageUrl ? (
                                <img
                                  src={banner.imageUrl}
                                  alt={banner.title}
                                  className="h-10 w-16 shrink-0 border border-slate-300 object-cover"
                                />
                              ) : (
                                <div
                                  className={`flex h-10 w-16 shrink-0 items-center justify-center bg-gradient-to-r px-1 text-center text-[8px] font-extrabold text-white ${banner.gradient}`}
                                >
                                  {banner.title}
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-slate-900">
                                  {banner.title}{' '}
                                  <span className="font-semibold text-indigo-600">
                                    {banner.headlineLine2}
                                  </span>
                                </p>
                                <p className="text-[10.5px] text-slate-500">{banner.subtitle}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              {banner.position}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex px-2 py-0.5 text-[10.5px] font-bold ${statusBadge[banner.status]}`}
                            >
                              {banner.status}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-[11px] font-bold text-rose-600">
                            {banner.badgeHighlight}
                          </td>
                          <td className="px-3 py-3 font-bold text-slate-900">
                            {banner.clicks.toLocaleString()}
                          </td>
                          <td className="px-3 py-3 font-bold text-emerald-700">
                            {banner.conversionRate.toFixed(1)}%
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1 text-slate-600">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelectedId(banner.id)
                                }}
                                aria-label={`Preview ${banner.title}`}
                                className="p-1 hover:text-indigo-600"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openEditModal(banner)
                                }}
                                aria-label={`Edit ${banner.title}`}
                                className="p-1 hover:text-indigo-600"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setDeleteTarget(banner)
                                }}
                                aria-label={`Delete ${banner.title}`}
                                className="p-1 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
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
          </section>

          {/* Bottom Analytics Row */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.35fr_1fr]">
            <section className="rounded-none border border-slate-300 bg-white p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xs font-extrabold text-slate-900">Banner Performance (15 intervals)</h2>
                  <p className="text-[10.5px] text-slate-500">Clicks, impressions &amp; CTR trend</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-700">
                    15.2k peak
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      exportRowsToCsv(
                        'shopease-banner-performance.csv',
                        ['Date', 'Clicks', 'Impressions', 'CTR %'],
                        bannerPerf.map((d) => [
                          d.day,
                          d.clicks,
                          d.impressions,
                          ((d.clicks / d.impressions) * 100).toFixed(2),
                        ])
                      )
                      toast.success('Exported banner performance CSV.')
                    }}
                    className="inline-flex h-7 items-center gap-1 border border-slate-300 bg-white px-2 text-[10px] font-bold text-slate-700 hover:border-indigo-600 hover:text-indigo-600"
                  >
                    <Download className="h-3 w-3" />
                    CSV
                  </button>
                </div>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={bannerPerf} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="bannerClickFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} minTickGap={16} />
                    <YAxis tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} width={38} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null
                        const d = payload[0].payload as (typeof bannerPerf)[number]
                        return (
                          <div className="border border-slate-300 bg-white p-2 text-[11px] shadow-md">
                            <p className="mb-1 font-extrabold text-slate-900">{label}</p>
                            <p className="text-indigo-700">Clicks: <strong>{d.clicks.toLocaleString()}</strong></p>
                            <p className="text-slate-600">Impressions: <strong>{d.impressions.toLocaleString()}</strong></p>
                            <p className="text-emerald-700">CTR: <strong>{((d.clicks / d.impressions) * 100).toFixed(2)}%</strong></p>
                          </div>
                        )
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="clicks"
                      stroke="#4F46E5"
                      strokeWidth={2.25}
                      fill="url(#bannerClickFill)"
                      dot={{ r: 2, fill: '#4F46E5' }}
                      activeDot={{ r: 4.5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-none border border-slate-300 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  <span>Top Performing Banners</span>
                </h2>
                <span className="text-[10.5px] text-slate-500">Click share</span>
              </div>
              {(() => {
                const totalClicks = banners.reduce((s, b) => s + b.clicks, 0)
                return (
                  <div className="space-y-3 text-xs">
                    {[...banners]
                      .sort((a, b) => b.clicks - a.clicks)
                      .slice(0, 3)
                      .map((item, idx) => {
                        const pct = totalClicks > 0 ? (item.clicks / totalClicks) * 100 : 0
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className="block w-full space-y-1 text-left transition-colors hover:bg-slate-50"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex min-w-0 items-center gap-2 font-bold text-slate-900">
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center bg-indigo-50 text-[10px] font-extrabold text-indigo-700">
                                  {idx + 1}
                                </span>
                                <span className="truncate">{item.title}</span>
                              </span>
                              <span className="shrink-0 text-[11px] font-semibold text-slate-700">
                                {item.clicks.toLocaleString()}{' '}
                                <span className="text-[10px] text-emerald-700">({item.conversionRate.toFixed(1)}% CVR)</span>
                              </span>
                            </div>
                            <div className="h-2 w-full bg-slate-100">
                              <div className="h-full bg-indigo-600" style={{ width: `${Math.min(100, pct)}%` }} />
                            </div>
                          </button>
                        )
                      })}
                  </div>
                )
              })()}
            </section>
          </div>
        </div>

        {/* Right: Live Banner Preview */}
        <aside className="space-y-4">
          {selected && (
            <section className="overflow-hidden rounded-none border border-slate-300 bg-white">
              <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
                <ImageIcon className="h-4 w-4" />
                <span>Live Hero Preview</span>
              </div>

              <div className="space-y-3 p-4">
                <div className={`relative overflow-hidden border border-slate-300 bg-gradient-to-r p-4 text-white ${selected.gradient}`}>
                  {selected.imageUrl && (
                    <img
                      src={selected.imageUrl}
                      alt={selected.title}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-55"
                    />
                  )}
                  <div className="relative z-10">
                    <p className="text-base leading-tight font-extrabold">{selected.title}</p>
                    <p className="text-sm font-extrabold text-amber-300">{selected.headlineLine2}</p>
                    <p className="mt-1 text-[11px] text-white/95">{selected.subtitle}</p>
                    <span className="mt-2.5 inline-flex items-center gap-1 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-900">
                      <span>{selected.ctaLabel}</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>

                <dl className="space-y-1.5 border-t border-slate-200 pt-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Position:</dt>
                    <dd className="font-semibold text-slate-900">{selected.position}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Status:</dt>
                    <dd>
                      <span className={`px-2 py-0.5 text-[10px] font-bold ${statusBadge[selected.status]}`}>
                        {selected.status}
                      </span>
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Badge:</dt>
                    <dd className="font-bold text-rose-600">
                      {selected.badgeTop} {selected.badgeHighlight} {selected.badgeBottom}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Link:</dt>
                    <dd className="truncate font-mono text-[10.5px] text-indigo-700">
                      {selected.link}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2 border-t border-slate-200 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => openEditModal(selected)}
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 bg-indigo-600 font-bold text-white hover:bg-indigo-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Hero Banner</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(selected)}
                    className="inline-flex h-8 w-full items-center justify-center gap-1.5 border border-slate-300 font-semibold text-slate-800 hover:border-indigo-600"
                  >
                    <PauseCircle className="h-3.5 w-3.5" />
                    <span>{selected.status === 'Active' ? 'Set Inactive' : 'Set Active'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(selected)}
                    className="inline-flex h-8 w-full items-center justify-center gap-1.5 border border-slate-300 font-semibold text-slate-800 hover:border-indigo-600"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="inline-flex h-8 w-full items-center justify-center gap-1.5 border border-rose-200 font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Banner</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="border border-amber-200 bg-amber-50 p-4 text-xs">
            <p className="flex items-center gap-1.5 font-extrabold text-amber-900">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span>Pro Tip</span>
            </p>
            <p className="mt-1 leading-relaxed text-amber-800">
              The storefront Hero Slider renders <strong>full-bleed clickable images</strong> (no overlaid HTML text). Upload one <strong>1600 × 600 px</strong> image with key text inside the center safe zone and it scales automatically on desktop, tablet, and mobile.
            </p>
          </div>
        </aside>
      </div>

      {/* Add / Edit Banner Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">
                {modalMode === 'edit' ? 'Edit Banner' : 'Add Banner'}
              </h2>
              <button type="button" onClick={() => setModalMode(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleModalSubmit} className="max-h-[85vh] space-y-3 overflow-y-auto p-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Headline Line 1 *</label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Big Savings."
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Headline Line 2 (Highlight)</label>
                  <input
                    type="text"
                    value={formState.headlineLine2}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, headlineLine2: e.target.value }))
                    }
                    placeholder="e.g. Bigger Smiles!"
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-800">Subtitle</label>
                  <input
                    type="text"
                    value={formState.subtitle}
                    onChange={(e) => setFormState((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">CTA Label</label>
                  <input
                    type="text"
                    value={formState.ctaLabel}
                    onChange={(e) => setFormState((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Badge Highlight</label>
                  <input
                    type="text"
                    value={formState.badgeHighlight}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, badgeHighlight: e.target.value }))
                    }
                    placeholder="e.g. 70%"
                    className="h-9 w-full border border-slate-300 px-3 font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Position</label>
                  <select
                    value={formState.position}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        position: e.target.value as ManagedBanner['position'],
                      }))
                    }
                    className="h-9 w-full border border-slate-300 bg-white px-2.5"
                  >
                    <option value="Homepage Slider">Homepage Slider</option>
                    <option value="Promo Card">Promo Card (3-Col Row)</option>
                    <option value="Top Banner">Top Banner</option>
                    <option value="Category Banner">Category Banner</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, status: e.target.value as BannerStatus }))
                    }
                    className="h-9 w-full border border-slate-300 bg-white px-2.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Schedule</label>
                  <input
                    type="text"
                    value={formState.schedule}
                    onChange={(e) => setFormState((prev) => ({ ...prev, schedule: e.target.value }))}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Target Link</label>
                  <input
                    type="text"
                    value={formState.link}
                    onChange={(e) => setFormState((prev) => ({ ...prev, link: e.target.value }))}
                    className="h-9 w-full border border-slate-300 px-3 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-800">Background Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {GRADIENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            gradient: opt.value,
                            bgClassName: opt.bgClassName,
                          }))
                        }
                        className={`flex h-8 items-center justify-center bg-gradient-to-r text-[10px] font-bold text-white ${opt.value} ${
                          formState.gradient === opt.value ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-800">
                    Banner Image URL or Upload (optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formState.imageUrl}
                      onChange={(e) => setFormState((prev) => ({ ...prev, imageUrl: e.target.value }))}
                      placeholder="https://... (leave empty to use theme gradient)"
                      className="h-9 flex-1 border border-slate-300 px-3"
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
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-9 items-center gap-1 border border-slate-300 bg-slate-50 px-3 font-semibold text-slate-800 disabled:opacity-60"
                    >
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                    </button>
                  </div>
                  <div className="mt-2 space-y-2 border border-slate-200 bg-slate-50 p-2.5 text-[10.5px] text-slate-600">
                    <p>
                      <strong className="text-slate-900">Recommended for {formState.position}:</strong>{' '}
                      {formState.position === 'Top Banner'
                        ? '1440 × 80 px (18:1 strip) · WebP or PNG · Max 300 KB'
                        : formState.position === 'Category Banner'
                          ? '1400 × 300 px (4.7:1 wide) · WebP or JPG · Max 600 KB'
                          : formState.position === 'Promo Card'
                            ? '800 × 450 px (16:9 card) · WebP or JPG · Max 400 KB'
                            : '1600 × 600 px (8:3 wide) · WebP or JPG · Max 800 KB'}
                    </p>
                    {formState.position === 'Homepage Slider' && (
                      <p className="text-amber-800">
                        <strong>Single-image responsive tip:</strong> Keep headlines, prices, and logos inside the central <strong>80% safe zone (1200 × 480 px)</strong> so one image fits desktop, tablet, and mobile without cropping text.
                      </p>
                    )}
                    {formState.imageUrl && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">Responsive Preview</span>
                          <div className="inline-flex border border-slate-300 bg-white">
                            {(['desktop', 'tablet', 'mobile'] as const).map((dev) => (
                              <button
                                key={dev}
                                type="button"
                                onClick={() => setPreviewDevice(dev)}
                                className={`px-2 py-0.5 text-[10px] font-semibold capitalize ${
                                  previewDevice === dev
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                {dev}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-center bg-slate-200/70 p-2">
                          <div
                            className={`relative overflow-hidden rounded-lg border border-slate-300 bg-white ${
                              formState.position === 'Promo Card'
                                ? 'aspect-[16/9] w-3/5'
                                : previewDevice === 'desktop'
                                  ? 'aspect-[8/3] w-full'
                                  : previewDevice === 'tablet'
                                    ? 'aspect-[8/3] w-4/5'
                                    : 'aspect-[8/3] w-3/5'
                            }`}
                          >
                            <img
                              src={formState.imageUrl}
                              alt="Banner responsive preview"
                              className="h-full w-full object-contain object-center"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-[10%] inset-y-[10%] border border-dashed border-white/75"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="h-9 border border-slate-300 px-4 font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {isLoadingBanners
                      ? 'Loading...'
                      : modalMode === 'edit'
                        ? 'Save & Sync'
                        : 'Add Banner'}
                  </span>
                </button>
              </div>
            </form>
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
          <div className="w-full max-w-sm border border-slate-800 bg-white p-5">
            <h2 className="text-sm font-extrabold text-slate-900">Delete Banner</h2>
            <p className="mt-2 text-xs text-slate-600">
              Delete banner <strong>{deleteTarget.title}</strong>? It will also be removed from the homepage hero carousel.
            </p>
            <div className="mt-4 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 border border-slate-300 px-4 font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => confirmDeleteBanner(deleteTarget)}
                className="h-9 bg-rose-600 px-4 font-bold text-white hover:bg-rose-700"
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
