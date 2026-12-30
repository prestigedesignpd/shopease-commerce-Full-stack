import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  Gift,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Ticket,
  Trash2,
  Trophy,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatNaira } from '../../utils/currency'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { exportRowsToCsv } from '../../utils/csv'

type CouponStatus = 'Active' | 'Expired' | 'Scheduled'
type CouponType = 'Percentage' | 'Fixed Amount' | 'Free Shipping'

interface CouponRow {
  id: string
  code: string
  description: string
  type: CouponType
  discountValue: number
  discount: string
  minOrder: number
  usageLimit: string
  used: number
  status: CouponStatus
  validUntil: string
}

const initialCoupons: CouponRow[] = [
  { id: 'c1', code: 'SAVE10', description: '10% off orders above ₦10,000', type: 'Percentage', discountValue: 10, discount: '10%', minOrder: 10000, usageLimit: '1,000', used: 672, status: 'Active', validUntil: 'Nov 30, 2025' },
  { id: 'c2', code: 'WELCOME5', description: 'First-order flat discount', type: 'Fixed Amount', discountValue: 5000, discount: '₦5,000', minOrder: 15000, usageLimit: '5,000', used: 2145, status: 'Active', validUntil: 'Dec 31, 2025' },
  { id: 'c3', code: 'FLASH20', description: 'Flash sale 20% discount', type: 'Percentage', discountValue: 20, discount: '20%', minOrder: 20000, usageLimit: '2,000', used: 1234, status: 'Expired', validUntil: 'Nov 10, 2025' },
  { id: 'c4', code: 'NEWUSER10', description: 'New customer signup voucher', type: 'Percentage', discountValue: 10, discount: '10%', minOrder: 5000, usageLimit: '2,000', used: 987, status: 'Active', validUntil: 'Dec 15, 2025' },
  { id: 'c5', code: 'VIP15', description: 'VIP loyalty member perk', type: 'Percentage', discountValue: 15, discount: '15%', minOrder: 20000, usageLimit: '1,500', used: 743, status: 'Active', validUntil: 'Dec 20, 2025' },
  { id: 'c6', code: 'FREESHIP', description: 'Waived local delivery fee', type: 'Free Shipping', discountValue: 0, discount: '—', minOrder: 0, usageLimit: 'NA', used: 3210, status: 'Active', validUntil: 'Dec 31, 2025' },
  { id: 'c7', code: 'BFCM25', description: 'Black Friday & Cyber Monday', type: 'Percentage', discountValue: 25, discount: '25%', minOrder: 50000, usageLimit: '1,000', used: 521, status: 'Scheduled', validUntil: 'Nov 28, 2025' },
  { id: 'c8', code: 'SAVE5000', description: '₦5k off orders over ₦30k', type: 'Fixed Amount', discountValue: 5000, discount: '₦5,000', minOrder: 30000, usageLimit: '800', used: 420, status: 'Active', validUntil: 'Dec 12, 2025' },
]

const couponPerf = [
  { day: 'Nov 17', uses: 490, savings: 42500 },
  { day: 'Nov 18', uses: 540, savings: 48200 },
  { day: 'Nov 19', uses: 515, savings: 46100 },
  { day: 'Nov 20', uses: 610, savings: 54800 },
  { day: 'Nov 21', uses: 685, savings: 61900 },
  { day: 'Nov 22', uses: 720, savings: 64200 },
  { day: 'Nov 23', uses: 640, savings: 57600 },
  { day: 'Nov 24', uses: 695, savings: 62100 },
  { day: 'Nov 25', uses: 760, savings: 69400 },
  { day: 'Nov 26', uses: 810, savings: 73200 },
  { day: 'Nov 27', uses: 790, savings: 70800 },
  { day: 'Nov 28', uses: 865, savings: 78500 },
  { day: 'Nov 29', uses: 912, savings: 82400 },
  { day: 'Nov 30', uses: 890, savings: 80800 },
]

const typeBadge: Record<CouponType, string> = {
  Percentage: 'bg-[#DBEAFE] text-[#1D4ED8]',
  'Fixed Amount': 'bg-[#DCFCE7] text-[#15803D]',
  'Free Shipping': 'bg-[#FFF4EC] text-[#C24405]',
}

const statusBadge: Record<CouponStatus, string> = {
  Active: 'bg-[#DCFCE7] text-[#15803D]',
  Expired: 'bg-[#FEF3C7] text-[#B45309]',
  Scheduled: 'bg-[#EDE9FE] text-[#6D28D9]',
}

function formatCouponDiscount(type: CouponType, value: number): string {
  if (type === 'Free Shipping') return '—'
  if (type === 'Fixed Amount') return formatNaira(value)
  return `${value}%`
}

function generateCode(): string {
  return `SE${Math.floor(1000 + Math.random() * 8999)}`
}

interface CouponFormState {
  code: string
  description: string
  type: CouponType
  discountValue: string
  minOrder: string
  usageLimit: string
  status: CouponStatus
  validUntil: string
}

const EMPTY_COUPON_FORM: CouponFormState = {
  code: '',
  description: '',
  type: 'Percentage',
  discountValue: '10',
  minOrder: '10000',
  usageLimit: '1,000',
  status: 'Active',
  validUntil: 'Dec 31, 2025',
}

interface ApiCouponRow {
  id: string
  code: string
  description?: string | null
  discount_type?: 'percentage' | 'fixed' | 'free_shipping'
  discount_value?: number
  min_order_kobo?: number
  usage_limit?: number | null
  usage_count?: number
  status?: 'active' | 'scheduled' | 'expired' | 'disabled'
  valid_until?: string | null
}

function couponTypeFromApi(t?: string): CouponType {
  if (t === 'fixed') return 'Fixed Amount'
  if (t === 'free_shipping') return 'Free Shipping'
  return 'Percentage'
}

function couponTypeToApi(t: CouponType): 'percentage' | 'fixed' | 'free_shipping' {
  if (t === 'Fixed Amount') return 'fixed'
  if (t === 'Free Shipping') return 'free_shipping'
  return 'percentage'
}

function couponStatusFromApi(s?: string): CouponStatus {
  if (s === 'scheduled') return 'Scheduled'
  if (s === 'expired' || s === 'disabled') return 'Expired'
  return 'Active'
}

function couponStatusToApi(s: CouponStatus): 'active' | 'scheduled' | 'expired' | 'disabled' {
  if (s === 'Scheduled') return 'scheduled'
  if (s === 'Expired') return 'expired'
  return 'active'
}

function mapApiCoupon(row: ApiCouponRow): CouponRow {
  const type = couponTypeFromApi(row.discount_type)
  const val = Number(row.discount_value ?? 0)
  return {
    id: row.id,
    code: row.code,
    description: row.description ?? '',
    type,
    discountValue: val,
    discount: formatCouponDiscount(type, val),
    minOrder: Number(row.min_order_kobo ?? 0) / 100,
    usageLimit: row.usage_limit ? row.usage_limit.toLocaleString() : 'NA',
    used: Number(row.usage_count ?? 0),
    status: couponStatusFromApi(row.status),
    validUntil: row.valid_until
      ? new Date(row.valid_until).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'No Expiry',
  }
}

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>(
    env.isApiMode ? [] : initialCoupons
  )

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listCoupons()
      .then((rows) => {
        if (!active) return
        setCoupons((rows as ApiCouponRow[]).map(mapApiCoupon))
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load coupons from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [minOrderFilter, setMinOrderFilter] = useState<'All' | '0' | 'under15k' | '15kplus'>('All')
  const [sortBy, setSortBy] = useState<'default' | 'used' | 'code' | 'minOrder'>('default')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // Quick Create sidebar state
  const [formType, setFormType] = useState<CouponType>('Percentage')
  const [discountVal, setDiscountVal] = useState('10')
  const [minOrderVal, setMinOrderVal] = useState('10000')
  const [limitVal, setLimitVal] = useState('1,000')
  const [validUntil, setValidUntil] = useState('Dec 31, 2025')

  // CRUD modals
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [modalForm, setModalForm] = useState<CouponFormState>(EMPTY_COUPON_FORM)
  const [viewingCoupon, setViewingCoupon] = useState<CouponRow | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CouponRow | null>(null)

  const filtered = useMemo(() => {
    const list = coupons.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false
      if (typeFilter !== 'All' && c.type !== typeFilter) return false
      if (minOrderFilter === '0' && c.minOrder !== 0) return false
      if (minOrderFilter === 'under15k' && c.minOrder >= 15000) return false
      if (minOrderFilter === '15kplus' && c.minOrder < 15000) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          c.code.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q)
        )
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'used') return b.used - a.used
      if (sortBy === 'code') return a.code.localeCompare(b.code)
      if (sortBy === 'minOrder') return b.minOrder - a.minOrder
      return 0
    })
  }, [coupons, statusFilter, typeFilter, minOrderFilter, sortBy, searchQuery])

  const allSelected = filtered.length > 0 && filtered.every((c) => selectedIds.includes(c.id))

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filtered.some((c) => c.id === id)))
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filtered.map((c) => c.id)])))
    }
  }

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Copied ${code} to clipboard.`)
    } catch {
      toast.info(`Coupon code: ${code}`)
    }
  }

  const openCreateModal = () => {
    setEditingId(null)
    setModalForm({ ...EMPTY_COUPON_FORM, code: generateCode() })
    setModalMode('create')
  }

  const openEditModal = (coupon: CouponRow) => {
    setEditingId(coupon.id)
    setModalForm({
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      discountValue: String(coupon.discountValue),
      minOrder: String(coupon.minOrder),
      usageLimit: coupon.usageLimit,
      status: coupon.status,
      validUntil: coupon.validUntil,
    })
    setModalMode('edit')
  }

  const handleModalSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const cleanCode = modalForm.code.trim().toUpperCase()
    if (!cleanCode) {
      toast.error('Please provide a coupon code.')
      return
    }
    const numericVal = modalForm.type === 'Free Shipping' ? 0 : Math.max(1, Number(modalForm.discountValue) || 1)
    const minOrderNum = Math.max(0, Number(modalForm.minOrder) || 0)

    try {
      if (modalMode === 'edit' && editingId) {
        if (env.isApiMode) {
          await adminApi.updateCoupon(editingId, {
            code: cleanCode,
            description: modalForm.description.trim() || null,
            discountType: couponTypeToApi(modalForm.type),
            discountValue: numericVal,
            minOrderKobo: Math.round(minOrderNum * 100),
            status: couponStatusToApi(modalForm.status),
          })
        }
        setCoupons((prev) =>
          prev.map((c) =>
            c.id === editingId
              ? {
                  ...c,
                  code: cleanCode,
                  description: modalForm.description.trim() || 'Discount voucher',
                  type: modalForm.type,
                  discountValue: numericVal,
                  discount: formatCouponDiscount(modalForm.type, numericVal),
                  minOrder: minOrderNum,
                  usageLimit: modalForm.usageLimit.trim() || 'NA',
                  status: modalForm.status,
                  validUntil: modalForm.validUntil.trim() || 'Dec 31, 2025',
                }
              : c
          )
        )
        toast.success(`Coupon ${cleanCode} updated.`)
      } else {
        if (env.isApiMode) {
          const created = (await adminApi.createCoupon({
            code: cleanCode,
            description: modalForm.description.trim() || 'Discount voucher',
            discountType: couponTypeToApi(modalForm.type),
            discountValue: numericVal,
            minOrderKobo: Math.round(minOrderNum * 100),
            status: couponStatusToApi(modalForm.status),
          })) as ApiCouponRow
          setCoupons((prev) => [mapApiCoupon(created), ...prev])
        } else {
          const created: CouponRow = {
            id: `c-${Date.now()}`,
            code: cleanCode,
            description: modalForm.description.trim() || 'Discount voucher',
            type: modalForm.type,
            discountValue: numericVal,
            discount: formatCouponDiscount(modalForm.type, numericVal),
            minOrder: minOrderNum,
            usageLimit: modalForm.usageLimit.trim() || 'NA',
            used: 0,
            status: modalForm.status,
            validUntil: modalForm.validUntil.trim() || 'Dec 31, 2025',
          }
          setCoupons((prev) => [created, ...prev])
        }
        toast.success(`Coupon ${cleanCode} created.`)
      }
      setModalMode(null)
      setEditingId(null)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save coupon.')
    }
  }

  const handleQuickCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = generateCode()
    const numericVal = formType === 'Free Shipping' ? 0 : Math.max(1, Number(discountVal) || 1)
    const minOrderNum = Math.max(0, Number(minOrderVal) || 0)
    try {
      if (env.isApiMode) {
        const created = (await adminApi.createCoupon({
          code,
          description: `Quick ${formType.toLowerCase()} coupon`,
          discountType: couponTypeToApi(formType),
          discountValue: numericVal,
          minOrderKobo: Math.round(minOrderNum * 100),
          status: 'active',
        })) as ApiCouponRow
        setCoupons((prev) => [mapApiCoupon(created), ...prev])
      } else {
        const newRow: CouponRow = {
          id: `c-${Date.now()}`,
          code,
          description: `Quick ${formType.toLowerCase()} coupon`,
          type: formType,
          discountValue: numericVal,
          discount: formatCouponDiscount(formType, numericVal),
          minOrder: minOrderNum,
          usageLimit: limitVal.trim() || '1,000',
          used: 0,
          status: 'Active',
          validUntil,
        }
        setCoupons((prev) => [newRow, ...prev])
      }
      toast.success(`Coupon ${code} created.`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to create coupon.')
    }
  }

  const handleDelete = async (coupon: CouponRow) => {
    try {
      if (env.isApiMode) {
        await adminApi.deleteCoupon(coupon.id)
      }
      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id))
      setSelectedIds((prev) => prev.filter((id) => id !== coupon.id))
      if (viewingCoupon?.id === coupon.id) setViewingCoupon(null)
      setDeleteTarget(null)
      toast.success(`Deleted coupon ${coupon.code}.`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete coupon.')
    }
  }

  const handleBulkStatus = (status: CouponStatus) => {
    setCoupons((prev) =>
      prev.map((c) => (selectedIds.includes(c.id) ? { ...c, status } : c))
    )
    toast.success(`Updated ${selectedIds.length} coupon(s) to ${status}.`)
    setSelectedIds([])
  }

  const handleBulkDelete = () => {
    const count = selectedIds.length
    setCoupons((prev) => prev.filter((c) => !selectedIds.includes(c.id)))
    setSelectedIds([])
    toast.success(`Deleted ${count} coupon(s).`)
  }

  const handleExportCsv = () => {
    exportRowsToCsv(
      'shopease-coupons.csv',
      ['ID', 'Code', 'Description', 'Type', 'Discount', 'Min Order (NGN)', 'Limit', 'Used', 'Status', 'Valid Until'],
      filtered.map((c) => [
        c.id,
        c.code,
        c.description,
        c.type,
        c.discount,
        c.minOrder,
        c.usageLimit,
        c.used,
        c.status,
        c.validUntil,
      ])
    )
    toast.success(`Exported ${filtered.length} coupon(s) to CSV.`)
  }

  const clearFilters = () => {
    setStatusFilter('All')
    setTypeFilter('All')
    setMinOrderFilter('All')
    setSortBy('default')
    setSearchQuery('')
  }

  const totalUsed = coupons.reduce((sum, c) => sum + c.used, 0)
  const popularCoupons = useMemo(
    () => [...coupons].sort((a, b) => b.used - a.used).slice(0, 3),
    [coupons]
  )

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Ticket className="h-7 w-7 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Coupons Management
            </h1>
            <p className="text-xs text-[#64748B]">
              Create and manage discount coupons for your customers.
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
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (no icon backgrounds) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Ticket className="h-6 w-6 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Total Coupons</p>
            <p className="text-xl font-extrabold text-slate-900">{coupons.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Active Coupons</p>
            <p className="text-xl font-extrabold text-slate-900">
              {coupons.filter((c) => c.status === 'Active').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Clock className="h-6 w-6 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Total Redemptions</p>
            <p className="text-xl font-extrabold text-slate-900">
              {totalUsed.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Gift className="h-6 w-6 shrink-0 text-[#FF6B1A]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Total Savings</p>
            <p className="text-xl font-extrabold text-slate-900">₦892,500</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs">
              <span className="font-bold text-slate-900">{selectedIds.length} selected</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleBulkStatus('Active')}
                  className="border border-[#16A34A] bg-white px-2.5 py-1 font-bold text-[#15803D] hover:bg-[#DCFCE7]"
                >
                  Activate
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatus('Expired')}
                  className="border border-[#B45309] bg-white px-2.5 py-1 font-bold text-[#B45309] hover:bg-[#FEF3C7]"
                >
                  Expire
                </button>
                <button
                  type="button"
                  onClick={handleBulkDelete}
                  className="border border-[#DC2626] bg-white px-2.5 py-1 font-bold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  Delete
                </button>
              </div>
            </div>
          )}

          {/* Coupons Table */}
          <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#CBD5E1] p-3">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search code or description..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Expired">Expired</option>
              </select>

              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Types</option>
                <option value="Percentage">Percentage</option>
                <option value="Fixed Amount">Fixed Amount</option>
                <option value="Free Shipping">Free Shipping</option>
              </select>

              <select
                aria-label="Filter by minimum order"
                value={minOrderFilter}
                onChange={(e) =>
                  setMinOrderFilter(e.target.value as 'All' | '0' | 'under15k' | '15kplus')
                }
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">Any Min Order</option>
                <option value="0">No Minimum</option>
                <option value="under15k">Under ₦15,000</option>
                <option value="15kplus">₦15,000+</option>
              </select>

              <select
                aria-label="Sort coupons"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'used' | 'code' | 'minOrder')
                }
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="default">Sort: Default</option>
                <option value="used">Most Used</option>
                <option value="code">Code A–Z</option>
                <option value="minOrder">Highest Min Order</option>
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
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                    <th className="w-9 px-3 py-3">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all coupons"
                        className="h-3.5 w-3.5 accent-indigo-600"
                      />
                    </th>
                    <th className="px-3 py-3">Coupon Code</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Discount</th>
                    <th className="px-3 py-3">Min Order</th>
                    <th className="px-3 py-3">Limit</th>
                    <th className="px-3 py-3">Used</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Valid Until</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-10 text-center text-xs text-[#64748B]">
                        No coupons match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((coupon, index) => (
                      <tr
                        key={coupon.id}
                        className={`${index % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'} hover:bg-[#EFF6FF]`}
                      >
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(coupon.id)}
                            onChange={() => toggleSelectOne(coupon.id)}
                            aria-label={`Select ${coupon.code}`}
                            className="h-3.5 w-3.5 accent-indigo-600"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-extrabold text-indigo-600">
                              {coupon.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyCode(coupon.code)}
                              aria-label={`Copy ${coupon.code}`}
                              className="text-[#64748B] hover:text-indigo-600"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                          <p className="text-[10px] text-[#64748B]">{coupon.description}</p>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-none px-2 py-0.5 text-[10px] font-bold ${typeBadge[coupon.type]}`}>
                            {coupon.type}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-extrabold text-slate-900">
                          {coupon.discount}
                        </td>
                        <td className="px-3 py-3 text-[#334155]">
                          {formatNaira(coupon.minOrder)}
                        </td>
                        <td className="px-3 py-3 text-[#475569]">{coupon.usageLimit}</td>
                        <td className="px-3 py-3 font-bold text-slate-900">
                          {coupon.used.toLocaleString()}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-none px-2 py-0.5 text-[10.5px] font-bold ${statusBadge[coupon.status]}`}>
                            {coupon.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-[11px] text-[#475569]">
                          {coupon.validUntil}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1 text-[#475569]">
                            <button
                              type="button"
                              onClick={() => setViewingCoupon(coupon)}
                              aria-label={`View ${coupon.code}`}
                              className="p-1 hover:text-indigo-600"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(coupon)}
                              aria-label={`Edit ${coupon.code}`}
                              className="p-1 hover:text-indigo-600"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(coupon)}
                              aria-label={`Delete ${coupon.code}`}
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

          {/* Bottom Analytics Row */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className="rounded-none border border-slate-300 bg-white p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xs font-extrabold text-slate-900">Coupon Performance</h2>
                  <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                    {totalUsed.toLocaleString()}{' '}
                    <span className="bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      ↑ +18%
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    exportRowsToCsv(
                      'shopease-coupon-performance.csv',
                      ['Date', 'Redemptions', 'Savings (NGN)'],
                      couponPerf.map((d) => [d.day, d.uses, d.savings])
                    )
                    toast.success('Exported coupon performance CSV.')
                  }}
                  className="inline-flex h-7 items-center gap-1 border border-slate-300 bg-white px-2 text-[10px] font-bold text-slate-700 hover:border-indigo-600 hover:text-indigo-600"
                >
                  <Download className="h-3 w-3" />
                  CSV
                </button>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={couponPerf} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="couponUseFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} minTickGap={16} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null
                        const d = payload[0].payload as (typeof couponPerf)[number]
                        return (
                          <div className="border border-slate-300 bg-white p-2 text-[11px] shadow-md">
                            <p className="mb-1 font-extrabold text-slate-900">{label}</p>
                            <p className="text-indigo-700">Redemptions: <strong>{d.uses.toLocaleString()}</strong></p>
                            <p className="text-emerald-700">Savings: <strong>{formatNaira(d.savings)}</strong></p>
                          </div>
                        )
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="uses"
                      stroke="#4F46E5"
                      strokeWidth={2.25}
                      fill="url(#couponUseFill)"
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
                  <span>Popular Coupons</span>
                </h2>
                <span className="text-[10.5px] font-semibold text-slate-500">Share of total uses</span>
              </div>
              <div className="space-y-3 text-xs">
                {popularCoupons.map((pop, idx) => {
                  const pct = totalUsed > 0 ? (pop.used / totalUsed) * 100 : 0
                  return (
                    <button
                      key={pop.id}
                      type="button"
                      onClick={() => setViewingCoupon(pop)}
                      className="block w-full space-y-1 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-bold text-slate-900">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center text-[10px] font-extrabold ${
                              idx === 0
                                ? 'bg-amber-100 text-amber-800'
                                : idx === 1
                                  ? 'bg-slate-200 text-slate-700'
                                  : 'bg-orange-100 text-orange-800'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-mono">{pop.code}</span>
                          <span className="text-[10px] font-medium text-slate-500">{pop.discount}</span>
                        </span>
                        <span className="font-semibold text-slate-700">
                          {pop.used.toLocaleString()} <span className="text-[10px] text-slate-500">({pct.toFixed(1)}%)</span>
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100">
                        <div
                          className="h-full bg-indigo-600"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Right Sidebar: Quick Create Coupon */}
        <aside id="create-coupon-card" className="space-y-4">
          <form
            onSubmit={handleQuickCreate}
            className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white"
          >
            <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
              <Ticket className="h-4 w-4" />
              <span>Quick Create Coupon</span>
            </div>
            <div className="space-y-3 p-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">Coupon Type</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as CouponType)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs"
                >
                  <option value="Percentage">Percentage Discount</option>
                  <option value="Fixed Amount">Fixed Amount</option>
                  <option value="Free Shipping">Free Shipping</option>
                </select>
              </div>
              {formType !== 'Free Shipping' && (
                <div>
                  <label className="mb-1 block font-bold text-slate-900">
                    Discount Value ({formType === 'Fixed Amount' ? '₦' : '%'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={discountVal}
                    onChange={(e) => setDiscountVal(e.target.value)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 text-xs font-bold"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block font-bold text-slate-900">Minimum Order (₦)</label>
                <input
                  type="number"
                  min={0}
                  value={minOrderVal}
                  onChange={(e) => setMinOrderVal(e.target.value)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Usage Limit</label>
                <input
                  type="text"
                  value={limitVal}
                  onChange={(e) => setLimitVal(e.target.value)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Valid Until</label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] pr-2 pl-8 text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="h-9 w-full rounded-none bg-indigo-600 font-bold text-white hover:bg-indigo-700"
              >
                Generate &amp; Create
              </button>
            </div>
          </form>

          <section className="rounded-none border border-[#CBD5E1] bg-white p-4">
            <h3 className="mb-3 text-xs font-extrabold text-slate-900">Recent Coupon Activity</h3>
            <ul className="space-y-3 text-[11px]">
              <li className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">SAVE10 used</p>
                  <p className="text-[#64748B]">Chinedu Okafor · 2 mins ago</p>
                </div>
                <span className="font-bold text-[#16A34A]">₦10,000</span>
              </li>
              <li className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">WELCOME5 used</p>
                  <p className="text-[#64748B]">Ada James · 5 mins ago</p>
                </div>
                <span className="font-bold text-[#16A34A]">₦5,000</span>
              </li>
              <li className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">FLASH20 expired</p>
                  <p className="text-[#64748B]">1 day ago</p>
                </div>
              </li>
            </ul>
          </section>
        </aside>
      </div>

      {/* Create / Edit Coupon Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">
                {modalMode === 'edit' ? 'Edit Coupon' : 'Create Coupon'}
              </h2>
              <button type="button" onClick={() => setModalMode(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleModalSubmit} className="space-y-3 p-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-900">Coupon Code *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={modalForm.code}
                      onChange={(e) =>
                        setModalForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))
                      }
                      className="h-9 flex-1 rounded-none border border-[#CBD5E1] px-3 font-mono font-bold uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => setModalForm((prev) => ({ ...prev, code: generateCode() }))}
                      className="h-9 rounded-none border border-[#CBD5E1] bg-[#F8FAFC] px-3 font-bold text-slate-900 hover:border-indigo-600"
                    >
                      Auto
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-900">Description</label>
                  <input
                    type="text"
                    value={modalForm.description}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Type</label>
                  <select
                    value={modalForm.type}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, type: e.target.value as CouponType }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Percentage">Percentage</option>
                    <option value="Fixed Amount">Fixed Amount</option>
                    <option value="Free Shipping">Free Shipping</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">
                    Discount Value ({modalForm.type === 'Fixed Amount' ? '₦' : '%'})
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={modalForm.type === 'Free Shipping'}
                    value={modalForm.type === 'Free Shipping' ? '0' : modalForm.discountValue}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, discountValue: e.target.value }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 font-bold disabled:bg-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Min Order (₦)</label>
                  <input
                    type="number"
                    min={0}
                    value={modalForm.minOrder}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, minOrder: e.target.value }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Usage Limit</label>
                  <input
                    type="text"
                    value={modalForm.usageLimit}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, usageLimit: e.target.value }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Status</label>
                  <select
                    value={modalForm.status}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, status: e.target.value as CouponStatus }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Valid Until</label>
                  <input
                    type="text"
                    value={modalForm.validUntil}
                    onChange={(e) =>
                      setModalForm((prev) => ({ ...prev, validUntil: e.target.value }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700"
                >
                  {modalMode === 'edit' ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Coupon Modal */}
      {viewingCoupon && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">Coupon Details</h2>
              <button type="button" onClick={() => setViewingCoupon(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-4 text-xs">
              <div className="flex items-center justify-between border border-[#CBD5E1] bg-[#F8FAFC] p-3">
                <div>
                  <p className="font-mono text-lg font-extrabold text-indigo-600">
                    {viewingCoupon.code}
                  </p>
                  <p className="text-[#64748B]">{viewingCoupon.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyCode(viewingCoupon.code)}
                  className="inline-flex h-8 items-center gap-1 border border-[#CBD5E1] bg-white px-2.5 font-bold text-slate-900"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
              </div>
              <dl className="grid grid-cols-2 gap-2">
                <div>
                  <dt className="text-[#64748B]">Type</dt>
                  <dd className="font-bold text-slate-900">{viewingCoupon.type}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Discount</dt>
                  <dd className="font-extrabold text-slate-900">{viewingCoupon.discount}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Min Order</dt>
                  <dd className="font-bold text-slate-900">{formatNaira(viewingCoupon.minOrder)}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Used / Limit</dt>
                  <dd className="font-bold text-slate-900">
                    {viewingCoupon.used.toLocaleString()} / {viewingCoupon.usageLimit}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Status</dt>
                  <dd>
                    <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold ${statusBadge[viewingCoupon.status]}`}>
                      {viewingCoupon.status}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Valid Until</dt>
                  <dd className="font-semibold text-slate-900">{viewingCoupon.validUntil}</dd>
                </div>
              </dl>
              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingCoupon
                    setViewingCoupon(null)
                    openEditModal(target)
                  }}
                  className="inline-flex h-9 items-center gap-1.5 bg-slate-800 px-4 font-bold text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingCoupon(null)}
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
            <h2 className="text-sm font-extrabold text-slate-900">Delete Coupon</h2>
            <p className="mt-2 text-xs text-[#475569]">
              Delete coupon <strong className="font-mono">{deleteTarget.code}</strong>?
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
