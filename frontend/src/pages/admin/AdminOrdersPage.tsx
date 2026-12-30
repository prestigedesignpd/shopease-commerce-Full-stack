import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  Printer,
  Search,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import { env } from '../../config/env'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'
import { escapeHtml } from '../../utils/security'
import { exportRowsToCsv } from '../../utils/csv'

type AdminOrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Pending' | 'Cancelled'
type PaymentStatus = 'Paid' | 'Pending' | 'Failed'
type SortOption = 'date-desc' | 'total-desc' | 'total-asc'

interface AdminOrderRow {
  id: string
  apiId?: string
  customer: string
  email: string
  phone: string
  city: string
  address: string
  date: string
  timestamp: number
  total: number
  payment: 'Card' | 'Paystack' | 'Bank Transfer'
  paymentStatus: PaymentStatus
  source: 'Nigeria' | 'China' | 'Mixed'
  status: AdminOrderStatus
  invoiceSentAt?: string
  items: { name: string; variant: string; qty: number; price: number; image: string }[]
}

const initialOrders: AdminOrderRow[] = [
  {
    id: '#SHP-1001',
    customer: 'Chinelo Okafor',
    email: 'chinelo@gmail.com',
    phone: '+234 701 234 5678',
    city: 'Lagos',
    address: '12 Freedom Way, Victoria Island, Lagos, Nigeria',
    date: 'Nov 4, 2025 · 08:45 PM',
    timestamp: 1762289100000,
    total: 75500,
    payment: 'Card',
    paymentStatus: 'Paid',
    source: 'Nigeria',
    status: 'Delivered',
    items: [
      { name: "Men's Running Sneakers", variant: 'White, Size 42', qty: 1, price: 45000, image: mockProducts[30].image },
      { name: 'Smart Watch Tracker', variant: 'Black', qty: 1, price: 30500, image: mockProducts[1].image },
    ],
  },
  {
    id: '#SHP-1002',
    customer: 'Adekunle James',
    email: 'james@gmail.com',
    phone: '+234 802 345 6789',
    city: 'Abuja',
    address: '25 Wuse Zone 5, Abuja, Nigeria',
    date: 'Nov 4, 2025 · 07:32 PM',
    timestamp: 1762284720000,
    total: 42000,
    payment: 'Paystack',
    paymentStatus: 'Paid',
    source: 'China',
    status: 'Shipped',
    items: [
      { name: 'Wireless Earbuds Pro', variant: 'White', qty: 2, price: 21000, image: mockProducts[0].image },
    ],
  },
  {
    id: '#SHP-1003',
    customer: 'Zainab Mohammed',
    email: 'zainab@gmail.com',
    phone: '+234 803 456 7890',
    city: 'Kaduna',
    address: '8 Ahmadu Bello Way, Kaduna, Nigeria',
    date: 'Nov 4, 2025 · 06:20 PM',
    timestamp: 1762280400000,
    total: 68750,
    payment: 'Card',
    paymentStatus: 'Paid',
    source: 'Mixed',
    status: 'Processing',
    items: [
      { name: 'Over-Ear Headset', variant: 'Silver', qty: 1, price: 34999, image: mockProducts[6].image },
      { name: 'White Backpack', variant: 'Standard', qty: 1, price: 33751, image: mockProducts[7].image },
    ],
  },
  {
    id: '#SHP-1004',
    customer: 'Emeka Nwosu',
    email: 'emeka@gmail.com',
    phone: '+234 805 678 9012',
    city: 'Port Harcourt',
    address: '14 Aba Road, Port Harcourt, Nigeria',
    date: 'Nov 4, 2025 · 05:17 PM',
    timestamp: 1762276620000,
    total: 39990,
    payment: 'Bank Transfer',
    paymentStatus: 'Pending',
    source: 'China',
    status: 'Pending',
    items: [
      { name: 'Countertop Blender 2L', variant: 'Black', qty: 1, price: 39990, image: mockProducts[4].image },
    ],
  },
  {
    id: '#SHP-1005',
    customer: 'Ifeoma Daniels',
    email: 'ifeoma@gmail.com',
    phone: '+234 809 111 2233',
    city: 'Lagos',
    address: '9 Admiralty Way, Lekki, Lagos, Nigeria',
    date: 'Nov 4, 2025 · 04:12 PM',
    timestamp: 1762272720000,
    total: 120000,
    payment: 'Card',
    paymentStatus: 'Paid',
    source: 'Nigeria',
    status: 'Delivered',
    items: [
      { name: 'Smartphone 128GB', variant: 'Blue', qty: 1, price: 120000, image: mockProducts[8].image },
    ],
  },
  {
    id: '#SHP-1006',
    customer: 'Tunde Adebayo',
    email: 'tunde@gmail.com',
    phone: '+234 806 222 3344',
    city: 'Ibadan',
    address: '3 Bodija Estate, Ibadan, Nigeria',
    date: 'Nov 4, 2025 · 03:25 PM',
    timestamp: 1762269900000,
    total: 53200,
    payment: 'Paystack',
    paymentStatus: 'Paid',
    source: 'China',
    status: 'Shipped',
    items: [
      { name: 'Luxury Perfume EDP', variant: '100ml', qty: 2, price: 26600, image: mockProducts[10].image },
    ],
  },
  {
    id: '#SHP-1007',
    customer: 'Ruth Okoro',
    email: 'ruth@gmail.com',
    phone: '+234 810 444 5566',
    city: 'Enugu',
    address: '21 Ogui Road, Enugu, Nigeria',
    date: 'Nov 3, 2025 · 02:10 PM',
    timestamp: 1762179000000,
    total: 28500,
    payment: 'Paystack',
    paymentStatus: 'Failed',
    source: 'Nigeria',
    status: 'Cancelled',
    items: [
      { name: 'Phone Case MagSafe', variant: 'Clear', qty: 2, price: 14250, image: mockProducts[3].image },
    ],
  },
]

const ORDER_STATUSES: AdminOrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const statusBadge: Record<AdminOrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-300',
  Processing: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  Shipped: 'bg-sky-100 text-sky-800 border-sky-300',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-300',
}

const statusSelectColors: Record<AdminOrderStatus, string> = {
  Pending: 'bg-amber-50 text-amber-900 border-amber-400',
  Processing: 'bg-indigo-50 text-indigo-900 border-indigo-400',
  Shipped: 'bg-sky-50 text-sky-900 border-sky-400',
  Delivered: 'bg-emerald-50 text-emerald-900 border-emerald-400',
  Cancelled: 'bg-rose-50 text-rose-900 border-rose-400',
}

const paymentBadge: Record<PaymentStatus, string> = {
  Paid: 'bg-emerald-100 text-emerald-800',
  Pending: 'bg-amber-100 text-amber-800',
  Failed: 'bg-rose-100 text-rose-800',
}

function mapStatusToApi(status: AdminOrderStatus): string {
  if (status === 'Pending') return 'pending_payment'
  if (status === 'Processing') return 'processing'
  if (status === 'Shipped') return 'shipped'
  if (status === 'Delivered') return 'delivered'
  return 'cancelled'
}

function mapStatusFromApi(raw?: string | null): AdminOrderStatus {
  if (raw === 'delivered') return 'Delivered'
  if (raw === 'shipped' || raw === 'partially_shipped') return 'Shipped'
  if (raw === 'processing' || raw === 'confirmed') return 'Processing'
  if (raw === 'cancelled' || raw === 'refunded') return 'Cancelled'
  return 'Pending'
}

interface ApiOrderRow {
  id: string
  order_number: string
  status?: string | null
  payment_status?: string | null
  total_kobo?: number | null
  placed_at?: string | null
  shipping_address_snapshot?: { fullName?: string; phone?: string; street?: string; city?: string; state?: string } | null
  customer?: { full_name?: string; email?: string; phone?: string } | Array<{ full_name?: string; email?: string; phone?: string }> | null
  items?: Array<{ name_snapshot?: string; variant_snapshot?: string | null; quantity?: number; unit_price_kobo?: number; image_snapshot?: string | null; source?: string }> | null
}

function mapApiOrder(row: ApiOrderRow): AdminOrderRow {
  const cust = Array.isArray(row.customer) ? row.customer[0] : row.customer
  const addr = row.shipping_address_snapshot ?? {}
  const items = (row.items ?? []).map((i) => ({
    name: i.name_snapshot ?? 'Product',
    variant: i.variant_snapshot ?? 'Default',
    qty: Number(i.quantity ?? 1),
    price: Number(i.unit_price_kobo ?? 0) / 100,
    image: i.image_snapshot ?? '',
  }))
  const sources = new Set((row.items ?? []).map((i) => i.source ?? 'CHINA'))
  const source: AdminOrderRow['source'] =
    sources.size > 1 ? 'Mixed' : sources.has('NIGERIA') ? 'Nigeria' : 'China'
  const placed = row.placed_at ? new Date(row.placed_at) : new Date()
  return {
    id: `#${row.order_number}`,
    apiId: row.id,
    customer: cust?.full_name ?? addr.fullName ?? 'Customer',
    email: cust?.email ?? '—',
    phone: cust?.phone ?? addr.phone ?? '—',
    city: addr.city ?? addr.state ?? 'Nigeria',
    address: [addr.street, addr.city, addr.state].filter(Boolean).join(', ') || 'Nigeria',
    date: placed.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    timestamp: placed.getTime(),
    total: Number(row.total_kobo ?? 0) / 100,
    payment: 'Paystack',
    paymentStatus: row.payment_status === 'success' ? 'Paid' : row.payment_status === 'failed' ? 'Failed' : 'Pending',
    source,
    status: mapStatusFromApi(row.status),
    items,
  }
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>(env.isApiMode ? [] : initialOrders)
  const [selectedId, setSelectedId] = useState(env.isApiMode ? '' : initialOrders[0].id)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listOrders()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as ApiOrderRow[]).map(mapApiOrder)
        setOrders(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load orders from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [statusFilter, setStatusFilter] = useState<'All' | AdminOrderStatus>('All')
  const [paymentFilter, setPaymentFilter] = useState('All')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'All' | PaymentStatus>('All')
  const [sourceFilter, setSourceFilter] = useState<'All' | 'Nigeria' | 'China' | 'Mixed'>('All')
  const [sortBy, setSortBy] = useState<SortOption>('date-desc')
  const [searchQuery, setSearchQuery] = useState('')

  // Send Invoice Modal
  const [sendModalOpen, setSendModalOpen] = useState(false)
  const [invoiceRecipient, setInvoiceRecipient] = useState('')
  const [invoiceNote, setInvoiceNote] = useState('Thank you for shopping with ShopEase! Please find your invoice summary attached.')
  const [isSendingInvoice, setIsSendingInvoice] = useState(false)

  const filtered = useMemo(() => {
    const list = orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false
      if (paymentFilter !== 'All' && o.payment !== paymentFilter) return false
      if (paymentStatusFilter !== 'All' && o.paymentStatus !== paymentStatusFilter) return false
      if (sourceFilter !== 'All' && o.source !== sourceFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          o.id.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
        )
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === 'date-desc') sorted.sort((a, b) => b.timestamp - a.timestamp)
    if (sortBy === 'total-desc') sorted.sort((a, b) => b.total - a.total)
    if (sortBy === 'total-asc') sorted.sort((a, b) => a.total - b.total)
    return sorted
  }, [orders, statusFilter, paymentFilter, paymentStatusFilter, sourceFilter, sortBy, searchQuery])

  const selected = orders.find((o) => o.id === selectedId) ?? orders[0]

  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === 'Pending').length,
      processing: orders.filter((o) => o.status === 'Processing').length,
      shipped: orders.filter((o) => o.status === 'Shipped').length,
      delivered: orders.filter((o) => o.status === 'Delivered').length,
    }),
    [orders]
  )

  const handleResetFilters = () => {
    setStatusFilter('All')
    setPaymentFilter('All')
    setPaymentStatusFilter('All')
    setSourceFilter('All')
    setSortBy('date-desc')
    setSearchQuery('')
  }

  const updateOrderStatus = async (orderId: string, nextStatus: AdminOrderStatus) => {
    const target = orders.find((o) => o.id === orderId)
    if (!target) return
    try {
      if (env.isApiMode && target.apiId) {
        await adminApi.updateOrderStatus(target.apiId, mapStatusToApi(nextStatus))
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      )
      toast.success(`Order ${orderId} status updated to ${nextStatus}`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update order status.')
    }
  }

  const handlePrintInvoice = (order: AdminOrderRow) => {
    const win = window.open('', '_blank', 'width=820,height=900')
    if (!win) {
      toast.error('Pop-up blocked. Please allow pop-ups to print invoices.')
      return
    }
    const itemsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;">
            <strong>${escapeHtml(item.name)}</strong><br />
            <span style="color:#64748b;font-size:12px;">${escapeHtml(item.variant)}</span>
          </td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${escapeHtml(item.qty)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;">${escapeHtml(formatNaira(item.price))}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;"><strong>${escapeHtml(formatNaira(item.price * item.qty))}</strong></td>
        </tr>`
      )
      .join('')

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Invoice ${escapeHtml(order.id)} — ShopEase</title>
        </head>
        <body style="font-family:Arial,sans-serif;color:#0f172a;padding:32px;max-width:760px;margin:0 auto;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1e293b;padding-bottom:16px;margin-bottom:20px;">
            <div>
              <h1 style="margin:0;font-size:24px;color:#1e293b;">ShopEase</h1>
              <p style="margin:4px 0 0;color:#64748b;font-size:12px;">Shop Smarter. Live Better. · Lagos, Nigeria</p>
            </div>
            <div style="text-align:right;">
              <h2 style="margin:0;font-size:18px;text-transform:uppercase;color:#4f46e5;">Invoice</h2>
              <p style="margin:4px 0 0;font-size:13px;"><strong>${escapeHtml(order.id)}</strong></p>
              <p style="margin:2px 0 0;color:#64748b;font-size:12px;">${escapeHtml(order.date)}</p>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;margin-bottom:24px;font-size:13px;">
            <div>
              <p style="margin:0 0 4px;font-weight:bold;color:#475569;text-transform:uppercase;font-size:11px;">Bill To</p>
              <p style="margin:0;"><strong>${escapeHtml(order.customer)}</strong></p>
              <p style="margin:2px 0 0;color:#475569;">${escapeHtml(order.email)}</p>
              <p style="margin:2px 0 0;color:#475569;">${escapeHtml(order.phone)}</p>
              <p style="margin:2px 0 0;color:#475569;">${escapeHtml(order.address)}</p>
            </div>
            <div style="text-align:right;">
              <p style="margin:0 0 4px;font-weight:bold;color:#475569;text-transform:uppercase;font-size:11px;">Order Info</p>
              <p style="margin:0;">Status: <strong>${escapeHtml(order.status)}</strong></p>
              <p style="margin:2px 0 0;">Payment: <strong>${escapeHtml(order.payment)} (${escapeHtml(order.paymentStatus)})</strong></p>
              <p style="margin:2px 0 0;">Fulfilment Source: <strong>${escapeHtml(order.source)}</strong></p>
            </div>
          </div>

          <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
            <thead>
              <tr style="background:#1e293b;color:#fff;text-transform:uppercase;font-size:11px;">
                <th style="padding:10px;text-align:left;">Item</th>
                <th style="padding:10px;text-align:center;">Qty</th>
                <th style="padding:10px;text-align:right;">Unit Price</th>
                <th style="padding:10px;text-align:right;">Line Total</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>

          <div style="margin-left:auto;width:280px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;padding:4px 0;">
              <span style="color:#64748b;">Subtotal</span>
              <span>${formatNaira(order.total)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:4px 0;">
              <span style="color:#64748b;">Shipping</span>
              <span>${formatNaira(2000)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:10px 0 0;margin-top:6px;border-top:2px solid #1e293b;font-size:16px;font-weight:bold;">
              <span>Grand Total</span>
              <span>${formatNaira(order.total + 2000)}</span>
            </div>
          </div>
          <p style="margin-top:32px;font-size:11px;color:#64748b;text-align:center;">
            Thank you for shopping with ShopEase. This invoice was generated from the Admin Portal.
          </p>
        </body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 250)
    toast.success(`Opened printable invoice for ${order.id}`)
  }

  const openSendInvoiceModal = (order: AdminOrderRow) => {
    setInvoiceRecipient(order.email)
    setSendModalOpen(true)
  }

  const handleSendInvoiceSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!invoiceRecipient.trim()) {
      toast.error('Please enter a recipient email.')
      return
    }
    setIsSendingInvoice(true)
    try {
      if (env.isApiMode && selected.apiId) {
        await adminApi.sendOrderInvoice(selected.apiId)
      }
      const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selected.id
            ? { ...o, invoiceSentAt: `Sent today at ${stamp} to ${invoiceRecipient.trim()}` }
            : o
        )
      )
      setSendModalOpen(false)
      toast.success(
        env.isApiMode && !selected.apiId
          ? `Preview invoice logged for ${selected.id} (seed live orders to send real SMTP emails)`
          : `Invoice for ${selected.id} sent to ${invoiceRecipient.trim()}`
      )
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to send invoice email.')
    } finally {
      setIsSendingInvoice(false)
    }
  }

  const handleExportCsv = () => {
    exportRowsToCsv(
      `shopease-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Customer', 'Email', 'City', 'Source', 'Payment Method', 'Payment Status', 'Order Status', 'Total', 'Date'],
      filtered.map((o) => [
        o.id,
        o.customer,
        o.email,
        o.city,
        o.source,
        o.payment,
        o.paymentStatus,
        o.status,
        o.total,
        o.date,
      ])
    )
    toast.success(`Exported ${filtered.length} orders to CSV`)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Orders Management
          </h1>
          <p className="text-xs text-slate-500">
            View, filter, update order statuses inline, print or send customer invoices.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {[
          { label: 'Total Orders', value: counts.total, icon: ShoppingBag, color: 'text-indigo-600' },
          { label: 'Pending', value: counts.pending, icon: Clock, color: 'text-amber-600' },
          { label: 'Processing', value: counts.processing, icon: ShoppingBag, color: 'text-indigo-500' },
          { label: 'Shipped', value: counts.shipped, icon: Truck, color: 'text-sky-600' },
          { label: 'Delivered', value: counts.delivered, icon: CheckCircle2, color: 'text-emerald-600' },
        ].map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="flex items-center gap-3 rounded-none border border-slate-300 bg-white p-3.5"
            >
              <Icon className={`h-5 w-5 shrink-0 ${kpi.color}`} />
              <div className="min-w-0">
                <p className="truncate text-[11px] text-slate-500">{kpi.label}</p>
                <p className="text-xl font-extrabold text-slate-900">{kpi.value}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_330px]">
        <section className="overflow-hidden rounded-none border border-slate-300 bg-white">
          <div className="space-y-2.5 border-b border-slate-200 p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order #, customer, email, or city..."
                  className="h-9 w-full rounded-none border border-slate-300 bg-slate-50 pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-9 items-center gap-1.5 rounded-none border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-indigo-600 hover:text-indigo-600"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              <select
                aria-label="Filter by order status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | AdminOrderStatus)}
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by payment method"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Methods</option>
                <option value="Card">Card</option>
                <option value="Paystack">Paystack</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>

              <select
                aria-label="Filter by payment status"
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value as 'All' | PaymentStatus)}
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">Payment: All</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>

              <select
                aria-label="Filter by fulfilment source"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as 'All' | 'Nigeria' | 'China' | 'Mixed')
                }
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">Source: All</option>
                <option value="Nigeria">Nigeria Stock</option>
                <option value="China">China Source</option>
                <option value="Mixed">Mixed Order</option>
              </select>

              <select
                aria-label="Sort orders"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="date-desc">Sort: Newest</option>
                <option value="total-desc">Total: High–Low</option>
                <option value="total-asc">Total: Low–High</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-800 text-[11px] font-bold tracking-wide text-slate-100 uppercase">
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Source</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Payment</th>
                  <th className="px-3 py-3">Status (Update Inline)</th>
                  <th className="px-3 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No matching orders"
                        description="No orders matched your current search or filter criteria."
                        actionLabel="Reset Filters"
                        onAction={handleResetFilters}
                      />
                    </td>
                  </tr>
                ) : filtered.map((order, idx) => {
                  const active = order.id === selected.id
                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedId(order.id)}
                      className={`cursor-pointer transition-colors hover:bg-indigo-50/70 ${
                        active
                          ? 'bg-indigo-50'
                          : idx % 2 === 0
                            ? 'bg-white'
                            : 'bg-slate-50/80'
                      }`}
                    >
                      <td className="px-4 py-3 font-extrabold text-indigo-700">{order.id}</td>
                      <td className="px-3 py-3">
                        <p className="font-bold text-slate-900">{order.customer}</p>
                        <p className="text-[10.5px] text-slate-500">
                          {order.city} · {order.email}
                        </p>
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-700">{order.source}</td>
                      <td className="px-3 py-3 font-extrabold text-slate-900">
                        {formatNaira(order.total)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            {order.payment === 'Bank Transfer' ? (
                              <Landmark className="h-3.5 w-3.5 text-slate-500" />
                            ) : (
                              <CreditCard className="h-3.5 w-3.5 text-indigo-600" />
                            )}
                            {order.payment}
                          </span>
                          <div>
                            <span
                              className={`inline-flex px-1.5 py-0.5 text-[9.5px] font-bold ${paymentBadge[order.paymentStatus]}`}
                            >
                              {order.paymentStatus}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Order status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as AdminOrderStatus)
                          }
                          className={`h-8 rounded-none border px-2 text-[11px] font-bold focus:outline-none ${statusSelectColors[order.status]}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3 text-[11px] text-slate-600">{order.date}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            <strong className="text-slate-900">{orders.length}</strong> orders
          </div>
        </section>

        {/* Right: Order Details Inspector */}
        <aside className="h-fit space-y-3 rounded-none border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Order Details</h2>
              <p className="font-mono text-xs font-bold text-indigo-700">{selected.id}</p>
            </div>
            <span
              className={`border px-2.5 py-0.5 text-[10.5px] font-bold ${statusBadge[selected.status]}`}
            >
              {selected.status}
            </span>
          </div>

          <div className="text-xs">
            <p className="font-bold text-slate-900">{selected.customer}</p>
            <p className="text-slate-500">{selected.email}</p>
            <p className="text-slate-500">{selected.phone}</p>
          </div>

          <div className="flex items-start gap-2 border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <p className="font-bold text-slate-900">Shipping Address</p>
              <p className="text-[11px]">{selected.address}</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-slate-900">
              Order Items ({selected.items.length})
            </p>
            <ul className="space-y-2">
              {selected.items.map((item) => (
                <li key={item.name} className="flex items-center gap-2.5 text-xs">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-10 w-10 border border-slate-200 bg-slate-50 object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-slate-900">{item.name}</p>
                    <p className="text-[10.5px] text-slate-500">
                      {item.variant} · Qty: {item.qty}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">{formatNaira(item.price)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatNaira(selected.total)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Shipping</span>
              <span>{formatNaira(2000)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
              <span>Total</span>
              <span>{formatNaira(selected.total + 2000)}</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              Update Order Status
            </label>
            <select
              value={selected.status}
              onChange={(e) =>
                updateOrderStatus(selected.id, e.target.value as AdminOrderStatus)
              }
              className={`h-9 w-full rounded-none border px-3 text-xs font-bold focus:outline-none ${statusSelectColors[selected.status]}`}
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st} className="bg-white text-slate-900">
                  {st}
                </option>
              ))}
            </select>
          </div>

          {selected.invoiceSentAt && (
            <p className="border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-emerald-800">
              {selected.invoiceSentAt}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePrintInvoice(selected)}
              className="inline-flex h-9 items-center justify-center gap-1.5 border border-slate-300 text-[11px] font-bold text-slate-800 hover:border-indigo-600 hover:text-indigo-600"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={() => openSendInvoiceModal(selected)}
              className="inline-flex h-9 items-center justify-center gap-1.5 bg-indigo-600 text-[11px] font-bold text-white hover:bg-indigo-700"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Send Invoice</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => updateOrderStatus(selected.id, 'Cancelled')}
            className="inline-flex h-8 w-full items-center justify-center gap-1 border border-rose-200 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
          >
            <Ban className="h-3.5 w-3.5" />
            <span>Cancel Order</span>
          </button>
        </aside>
      </div>

      {/* Send Invoice Modal */}
      {sendModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">Send Invoice — {selected.id}</h2>
              <button type="button" onClick={() => setSendModalOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSendInvoiceSubmit} className="space-y-3 p-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-800">Recipient Email *</label>
                <input
                  type="email"
                  required
                  value={invoiceRecipient}
                  onChange={(e) => setInvoiceRecipient(e.target.value)}
                  className="h-9 w-full border border-slate-300 px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-800">Invoice Summary</label>
                <div className="border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700">
                  <p>Customer: <strong>{selected.customer}</strong></p>
                  <p>Items: <strong>{selected.items.length}</strong></p>
                  <p>Total Payable: <strong>{formatNaira(selected.total + 2000)}</strong></p>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-800">Message Note</label>
                <textarea
                  rows={3}
                  value={invoiceNote}
                  onChange={(e) => setInvoiceNote(e.target.value)}
                  className="w-full border border-slate-300 p-2.5"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setSendModalOpen(false)}
                  className="h-9 border border-slate-300 px-4 font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingInvoice}
                  className="inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {isSendingInvoice ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{isSendingInvoice ? 'Sending...' : 'Send Invoice'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
