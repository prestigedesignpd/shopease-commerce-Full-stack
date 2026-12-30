import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bell,
  Box,
  Coins,
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Warehouse,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { Pagination } from '../../components/common/Pagination'
import { env } from '../../config/env'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'

type InventoryStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'
type SortOption = 'stock-asc' | 'stock-desc' | 'value-desc' | 'name-asc'

interface InventoryRecord {
  id: string
  productId: string
  name: string
  brand: string
  category: string
  source: 'CHINA' | 'NIGERIA'
  warehouse: string
  stock: number
  reorderLevel: number
  unitPrice: number
  image: string
}

interface MovementRecord {
  id: string
  title: string
  desc: string
  time: string
  type: 'add' | 'remove' | 'adjust'
}

const WAREHOUSES = ['Main Warehouse', 'Lagos Warehouse', 'Abuja Warehouse', 'China Holding']
const WAREHOUSE_COLORS = ['#2563EB', '#16A34A', '#7C3AED', '#FF6B1A']
const PAGE_SIZE = 12

function computeStatus(stock: number, reorderLevel: number): InventoryStatus {
  if (stock <= 0) return 'Out of Stock'
  if (stock <= reorderLevel) return 'Low Stock'
  return 'In Stock'
}

function buildInitialInventory(): InventoryRecord[] {
  return mockProducts.map((p, idx) => ({
    id: `INV-${String(idx + 1).padStart(3, '0')}`,
    productId: p.id,
    name: p.name,
    brand: p.brand ?? 'ShopEase',
    category: p.category,
    source: p.source,
    warehouse:
      p.source === 'CHINA'
        ? idx % 2 === 0
          ? 'China Holding'
          : 'Main Warehouse'
        : idx % 2 === 0
          ? 'Lagos Warehouse'
          : 'Abuja Warehouse',
    stock: idx === 1 ? 0 : idx % 17 === 0 ? 6 : p.stock,
    reorderLevel: 15,
    unitPrice: p.price,
    image: p.image,
  }))
}

const initialMovements: MovementRecord[] = [
  { id: 'm1', title: 'Stock Added', desc: '+50 units – Wireless Earbuds', time: '2h ago', type: 'add' },
  { id: 'm2', title: 'Stock Sold', desc: '-5 units – Smart Watch Gold', time: '3h ago', type: 'remove' },
  { id: 'm3', title: 'Stock Adjusted', desc: '+10 units – Travel Backpack', time: '5h ago', type: 'adjust' },
]

interface ApiInventoryRow {
  id: string
  product_id: string
  on_hand?: number
  reorder_level?: number
  product?: { id?: string; name?: string; sku?: string; source?: 'CHINA' | 'NIGERIA' } | Array<{ id?: string; name?: string; sku?: string; source?: 'CHINA' | 'NIGERIA' }> | null
  warehouse?: { name?: string; country?: string } | Array<{ name?: string; country?: string }> | null
}

function mapApiInventory(row: ApiInventoryRow): InventoryRecord {
  const prod = Array.isArray(row.product) ? row.product[0] : row.product
  const wh = Array.isArray(row.warehouse) ? row.warehouse[0] : row.warehouse
  return {
    id: row.id,
    productId: prod?.sku ?? row.product_id,
    name: prod?.name ?? 'Product',
    brand: 'ShopEase',
    category: 'Inventory',
    source: prod?.source === 'NIGERIA' ? 'NIGERIA' : 'CHINA',
    warehouse: wh?.name ?? 'Main Warehouse',
    stock: Number(row.on_hand ?? 0),
    reorderLevel: Number(row.reorder_level ?? 10),
    unitPrice: 0,
    image: '',
  }
}

export function AdminInventoryPage() {
  const [rows, setRows] = useState<InventoryRecord[]>(
    env.isApiMode ? [] : buildInitialInventory
  )
  const [movements, setMovements] = useState<MovementRecord[]>(
    env.isApiMode ? [] : initialMovements
  )

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listInventory()
      .then((data) => {
        if (!active) return
        setRows((data as ApiInventoryRow[]).map(mapApiInventory))
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load inventory from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [warehouseFilter, setWarehouseFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [brandFilter, setBrandFilter] = useState('All')
  const [sourceFilter, setSourceFilter] = useState<'All' | 'CHINA' | 'NIGERIA'>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | InventoryStatus>('All')
  const [sortBy, setSortBy] = useState<SortOption>('stock-asc')
  const [page, setPage] = useState(1)

  // Stock Adjustment Modal
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [adjustTargetId, setAdjustTargetId] = useState('')
  const [adjustMode, setAdjustMode] = useState<'add' | 'remove' | 'set'>('add')
  const [adjustQty, setAdjustQty] = useState(10)
  const [adjustReason, setAdjustReason] = useState('Restock from supplier')

  const categoryOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.category))).sort(),
    [rows]
  )
  const brandOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.brand))).sort(),
    [rows]
  )

  const summary = useMemo(() => {
    const totalStock = rows.reduce((sum, r) => sum + r.stock, 0)
    const lowStockRows = rows.filter((r) => computeStatus(r.stock, r.reorderLevel) === 'Low Stock')
    const outOfStockRows = rows.filter((r) => r.stock <= 0)
    const totalValue = rows.reduce((sum, r) => sum + r.stock * r.unitPrice, 0)
    return {
      totalStock,
      lowStockCount: lowStockRows.length,
      outOfStockCount: outOfStockRows.length,
      totalValue,
      alerts: [...outOfStockRows, ...lowStockRows].slice(0, 6),
    }
  }, [rows])

  const warehouseBreakdown = useMemo(() => {
    const total = Math.max(1, summary.totalStock)
    return WAREHOUSES.map((name, i) => {
      const value = rows
        .filter((r) => r.warehouse === name)
        .reduce((sum, r) => sum + r.stock, 0)
      return {
        name,
        value,
        share: `${Math.round((value / total) * 100)}%`,
        color: WAREHOUSE_COLORS[i],
      }
    })
  }, [rows, summary.totalStock])

  const filtered = useMemo(() => {
    const list = rows.filter((r) => {
      const status = computeStatus(r.stock, r.reorderLevel)
      if (warehouseFilter !== 'All' && r.warehouse !== warehouseFilter) return false
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false
      if (brandFilter !== 'All' && r.brand !== brandFilter) return false
      if (sourceFilter !== 'All' && r.source !== sourceFilter) return false
      if (statusFilter !== 'All' && status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          r.name.toLowerCase().includes(q) ||
          r.productId.toLowerCase().includes(q) ||
          r.brand.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
        )
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === 'stock-asc') sorted.sort((a, b) => a.stock - b.stock)
    if (sortBy === 'stock-desc') sorted.sort((a, b) => b.stock - a.stock)
    if (sortBy === 'value-desc')
      sorted.sort((a, b) => b.stock * b.unitPrice - a.stock * a.unitPrice)
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [
    rows,
    warehouseFilter,
    categoryFilter,
    brandFilter,
    sourceFilter,
    statusFilter,
    searchQuery,
    sortBy,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleResetFilters = () => {
    setSearchQuery('')
    setWarehouseFilter('All')
    setCategoryFilter('All')
    setBrandFilter('All')
    setSourceFilter('All')
    setStatusFilter('All')
    setSortBy('stock-asc')
    setPage(1)
  }

  const openAdjustModal = (row?: InventoryRecord) => {
    setAdjustTargetId(row?.id ?? rows[0]?.id ?? '')
    setAdjustMode('add')
    setAdjustQty(10)
    setAdjustReason('Restock from supplier')
    setAdjustOpen(true)
  }

  const handleSaveAdjustment = async (e: FormEvent) => {
    e.preventDefault()
    const target = rows.find((r) => r.id === adjustTargetId)
    if (!target) return
    const qty = Math.max(0, Number(adjustQty) || 0)

    const nextStock =
      adjustMode === 'add'
        ? target.stock + qty
        : adjustMode === 'remove'
          ? Math.max(0, target.stock - qty)
          : qty

    const diff = nextStock - target.stock
    if (diff === 0) {
      setAdjustOpen(false)
      return
    }

    try {
      if (env.isApiMode) {
        await adminApi.adjustInventory({
          inventoryId: target.id,
          type: adjustMode === 'add' ? 'stock_in' : 'adjustment',
          delta: diff,
          reason: adjustReason.trim() || 'Admin stock adjustment',
        })
      }

      setRows((prev) =>
        prev.map((r) => (r.id === target.id ? { ...r, stock: nextStock } : r))
      )

      setMovements((prev) => [
        {
          id: `m-${Date.now()}`,
          title:
            adjustMode === 'add'
              ? 'Stock Added'
              : adjustMode === 'remove'
                ? 'Stock Removed'
                : 'Stock Adjusted',
          desc: `${diff >= 0 ? `+${diff}` : diff} units – ${target.name} (${adjustReason})`,
          time: 'Just now',
          type: adjustMode === 'add' ? 'add' : adjustMode === 'remove' ? 'remove' : 'adjust',
        },
        ...prev,
      ])

      toast.success(`Updated stock for ${target.name} to ${nextStock} units`)
      setAdjustOpen(false)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to adjust inventory.')
    }
  }

  const handleExportCsv = () => {
    const header = ['Inventory ID', 'SKU', 'Product', 'Brand', 'Category', 'Source', 'Warehouse', 'Stock', 'Status', 'Stock Value (NGN)']
    const csvRows = filtered.map((r) => [
      r.id,
      r.productId,
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.brand}"`,
      `"${r.category}"`,
      r.source,
      `"${r.warehouse}"`,
      r.stock,
      computeStatus(r.stock, r.reorderLevel),
      r.stock * r.unitPrice,
    ])
    const csv = [header.join(','), ...csvRows.map((c) => c.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shopease-inventory-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} inventory rows to CSV`)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Inventory Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Live product stock across all warehouses connected to your catalogue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-slate-900 hover:border-indigo-600 hover:text-indigo-600"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => openAdjustModal()}
            className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Stock Adjustment</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (sharp edges, clean icons without background boxes) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Box className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Total Stock</p>
            <p className="text-xl font-extrabold text-slate-900">
              {summary.totalStock.toLocaleString()}
            </p>
            <p className="text-[10px] text-[#94A3B8]">Across {rows.length} SKUs</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#D97706]" />
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Low Stock Alerts</p>
            <p className="text-xl font-extrabold text-slate-900">
              {summary.lowStockCount}
            </p>
            <p className="text-[10px] text-[#94A3B8]">At or below 15 units</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Out of Stock</p>
            <p className="text-xl font-extrabold text-slate-900">
              {summary.outOfStockCount}
            </p>
            <p className="text-[10px] text-[#94A3B8]">Immediate restock needed</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Coins className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Total Stock Value</p>
            <p className="text-xl font-extrabold text-slate-900">
              {formatNaira(summary.totalValue)}
            </p>
            <p className="text-[10px] text-[#94A3B8]">Calculated from catalogue</p>
          </div>
        </div>
      </div>

      {/* Row 2: Inventory by Warehouse + Stock Alerts (Stock Overview chart removed) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-none border border-[#CBD5E1] bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Warehouse className="h-4 w-4 text-indigo-600" />
            <span>Inventory by Warehouse</span>
          </h2>
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={warehouseBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={2}
                  >
                    {warehouseBreakdown.map((w) => (
                      <Cell key={w.name} fill={w.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-slate-900">
                  {summary.totalStock.toLocaleString()}
                </span>
                <span className="text-[10px] text-[#64748B]">Units</span>
              </div>
            </div>
            <ul className="w-full space-y-2.5 text-xs">
              {warehouseBreakdown.map((w) => (
                <li
                  key={w.name}
                  className="flex items-center justify-between border-b border-[#F1F5F9] pb-1.5 last:border-b-0"
                >
                  <span className="flex items-center gap-2 font-medium text-[#334155]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-none"
                      style={{ backgroundColor: w.color }}
                    />
                    {w.name}
                  </span>
                  <span className="font-bold text-slate-900">
                    {w.value.toLocaleString()} ({w.share})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          <div className="flex items-center justify-between border-b border-[#FECACA] bg-[#FEF2F2] px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#991B1B]">
              <Bell className="h-4 w-4 text-[#DC2626]" />
              <span>Stock Alerts ({summary.lowStockCount + summary.outOfStockCount})</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('Low Stock')
                setPage(1)
              }}
              className="text-[11px] font-bold text-[#DC2626] hover:underline"
            >
              Filter Low Stock →
            </button>
          </div>
          {summary.alerts.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#64748B]">
              All products are sufficiently stocked.
            </p>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {summary.alerts.map((alert) => {
                const isOut = alert.stock <= 0
                return (
                  <li
                    key={alert.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#F8FAFC]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ImageWithFallback
                        src={alert.image}
                        alt={alert.name}
                        className="h-9 w-9 shrink-0 rounded-none border border-[#E2E8F0] bg-white object-contain p-0.5"
                      />
                      <div className="min-w-0 text-xs">
                        <p className="truncate font-bold text-slate-900">{alert.name}</p>
                        <p
                          className={`text-[10.5px] font-semibold ${
                            isOut ? 'text-[#DC2626]' : 'text-[#B45309]'
                          }`}
                        >
                          {alert.stock} units · {isOut ? 'Out of Stock' : 'Low Stock'} · {alert.warehouse}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openAdjustModal(alert)}
                      className="shrink-0 rounded-none border border-indigo-600 bg-[#EFF6FF] px-2.5 py-1 text-[10.5px] font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white"
                    >
                      Restock
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Row 3: FULL-WIDTH Inventory Table with Rich Filters */}
      <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
        <div className="space-y-2.5 border-b border-[#E2E8F0] p-3">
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
                placeholder="Search product, SKU, brand, or category..."
                className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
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
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <select
              aria-label="Filter by warehouse"
              value={warehouseFilter}
              onChange={(e) => {
                setWarehouseFilter(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
            >
              <option value="All">All Warehouses</option>
              {WAREHOUSES.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
            >
              <option value="All">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              aria-label="Filter by brand"
              value={brandFilter}
              onChange={(e) => {
                setBrandFilter(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
            >
              <option value="All">All Brands</option>
              {brandOptions.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value as 'All' | 'CHINA' | 'NIGERIA')
                setPage(1)
              }}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
            >
              <option value="All">All Sources</option>
              <option value="NIGERIA">Nigeria Stock</option>
              <option value="CHINA">China Source</option>
            </select>

            <select
              aria-label="Filter by stock status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'All' | InventoryStatus)
                setPage(1)
              }}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            <select
              aria-label="Sort inventory"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
            >
              <option value="stock-asc">Sort: Stock Low–High</option>
              <option value="stock-desc">Sort: Stock High–Low</option>
              <option value="value-desc">Sort: Value High–Low</option>
              <option value="name-asc">Sort: Name A–Z</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                <th className="px-4 py-3">Product</th>
                <th className="px-3 py-3">SKU</th>
                <th className="px-3 py-3">Brand</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Warehouse</th>
                <th className="px-3 py-3">Stock</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Stock Value</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState
                      title="No matching inventory items"
                      description="No products matched your current inventory search or stock status filter."
                    />
                  </td>
                </tr>
              ) : pageItems.map((row, idx) => {
                const status = computeStatus(row.stock, row.reorderLevel)
                return (
                  <tr
                    key={row.id}
                    className={`transition-colors hover:bg-[#DBEAFE]/55 ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <ImageWithFallback
                          src={row.image}
                          alt={row.name}
                          className="h-9 w-9 shrink-0 rounded-none border border-[#E2E8F0] bg-white object-contain p-0.5"
                        />
                        <span className="font-bold text-slate-900">{row.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#475569]">
                      {row.productId}
                    </td>
                    <td className="px-3 py-3 font-semibold text-[#1E293B]">
                      {row.brand}
                    </td>
                    <td className="px-3 py-3 text-[#475569]">{row.category}</td>
                    <td className="px-3 py-3 text-[#334155]">{row.warehouse}</td>
                    <td className="px-3 py-3 font-extrabold text-slate-900">
                      {row.stock}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                          status === 'In Stock'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : status === 'Low Stock'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-extrabold text-slate-900">
                      {formatNaira(row.stock * row.unitPrice)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openAdjustModal(row)}
                        className="inline-flex h-7 items-center gap-1 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-bold text-indigo-600 hover:border-indigo-600 hover:bg-[#EFF6FF]"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Adjust</span>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-slate-900">{pageItems.length}</strong> of{' '}
            <strong className="text-slate-900">{filtered.length}</strong> SKUs
          </span>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </section>

      {/* Row 4: Recent Inventory Movements (moved to next line for full table width) */}
      <section className="rounded-none border border-[#CBD5E1] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            Recent Inventory Movements
          </h2>
          <button
            type="button"
            onClick={() => openAdjustModal()}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            + Adjust Stock
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {movements.slice(0, 6).map((m) => (
            <div
              key={m.id}
              className="flex items-start gap-3 rounded-none border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-none ${
                  m.type === 'add'
                    ? 'bg-[#DCFCE7] text-[#16A34A]'
                    : m.type === 'remove'
                      ? 'bg-[#FEE2E2] text-[#DC2626]'
                      : 'bg-[#DBEAFE] text-indigo-600'
                }`}
              >
                {m.type === 'add' ? (
                  <ArrowUp className="h-3.5 w-3.5" />
                ) : m.type === 'remove' ? (
                  <ArrowDown className="h-3.5 w-3.5" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{m.title}</p>
                <p className="text-[11px] text-[#475569]">{m.desc}</p>
                <p className="mt-0.5 text-[10px] text-[#94A3B8]">{m.time}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stock Adjustment Modal */}
      {adjustOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Adjust Product Stock"
        >
          <form
            onSubmit={handleSaveAdjustment}
            className="w-full max-w-md rounded-none border border-[#CBD5E1] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-800 px-5 py-3 text-white">
              <h2 className="text-sm font-extrabold">Stock Adjustment</h2>
              <button
                type="button"
                onClick={() => setAdjustOpen(false)}
                aria-label="Close modal"
                className="text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">Product</label>
                <select
                  value={adjustTargetId}
                  onChange={(e) => setAdjustTargetId(e.target.value)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                >
                  {rows.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.productId}) — {r.stock} units
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Action</label>
                  <select
                    value={adjustMode}
                    onChange={(e) =>
                      setAdjustMode(e.target.value as 'add' | 'remove' | 'set')
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="add">Add Stock (+)</option>
                    <option value="remove">Remove Stock (-)</option>
                    <option value="set">Set Exact Count</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value) || 0)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-2.5 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">Reason</label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Restock, damaged goods, audit count..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-2.5"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
              <button
                type="button"
                onClick={() => setAdjustOpen(false)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Save Adjustment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
