import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Box,
  Calendar,
  Clock,
  MoreVertical,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  Truck,
  UserPlus,
  Users,
  Warehouse,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { env } from '../../config/env'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import { formatNaira } from '../../utils/currency'

type DashboardPeriod = 'today' | '7d' | '30d' | '90d' | '1y'

interface RevenuePoint {
  label: string
  current: number
  previous: number
  orders: number
  aov: number
}

type RevenueMetricMode = 'revenue' | 'orders' | 'aov'

interface PeriodDataset {
  label: string
  kpis: {
    revenue: number
    prevRevenue: number
    revenueTrend: string
    orders: number
    prevOrders: number
    ordersTrend: string
    customers: number
    prevCustomers: number
    customersTrend: string
    productsTrend: string
    productsDetail: string
  }
  operations: {
    pendingOrders: number
    inTransit: number
    inWarehouse: number
    lowStock: number
  }
  revenueSubtitle: string
  revenueSeries: RevenuePoint[]
  orderStats: Array<{ name: string; value: number; color: string }>
  categories: Array<{ name: string; percent: number; image: string }>
}

const CATEGORY_IMAGES = {
  phones: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp',
  electronics: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp',
  fashion: 'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/thumbnail.webp',
  beauty: 'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp',
  home: 'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp',
}

function makePoints(
  rows: Array<[string, number, number, number]>
): RevenuePoint[] {
  return rows.map(([label, current, previous, orders]) => ({
    label,
    current,
    previous,
    orders,
    aov: orders > 0 ? Math.round(current / orders) : 0,
  }))
}

const PERIOD_DATA: Record<DashboardPeriod, PeriodDataset> = {
  today: {
    label: 'Today',
    kpis: {
      revenue: 485200,
      prevRevenue: 412000,
      revenueTrend: '↑ 17.8%',
      orders: 64,
      prevOrders: 52,
      ordersTrend: '↑ 23.1%',
      customers: 19,
      prevCustomers: 15,
      customersTrend: '↑ 26.7%',
      productsTrend: '↑ 2.0%',
      productsDetail: 'Active catalogue',
    },
    operations: {
      pendingOrders: 18,
      inTransit: 42,
      inWarehouse: 6230,
      lowStock: 14,
    },
    revenueSubtitle: 'Hourly breakdown of today vs yesterday (12 intervals)',
    revenueSeries: makePoints([
      ['08:00', 18000, 14500, 3],
      ['09:00', 29500, 24000, 4],
      ['10:00', 38000, 31500, 5],
      ['11:00', 46200, 39000, 6],
      ['12:00', 54000, 46500, 7],
      ['13:00', 49800, 44000, 6],
      ['14:00', 41500, 38200, 5],
      ['15:00', 48700, 41800, 6],
      ['16:00', 56000, 44500, 8],
      ['17:00', 44500, 36000, 6],
      ['18:00', 33000, 29000, 5],
      ['19:00', 26000, 23000, 3],
    ]),
    orderStats: [
      { name: 'Delivered', value: 46.9, color: '#4F46E5' },
      { name: 'Processing', value: 25.0, color: '#10B981' },
      { name: 'Pending', value: 28.1, color: '#F59E0B' },
    ],
    categories: [
      { name: 'Phones & Accessories', percent: 36.2, image: CATEGORY_IMAGES.phones },
      { name: 'Electronics', percent: 25.4, image: CATEGORY_IMAGES.electronics },
      { name: 'Fashion & Clothing', percent: 20.1, image: CATEGORY_IMAGES.fashion },
      { name: 'Beauty & Care', percent: 11.8, image: CATEGORY_IMAGES.beauty },
      { name: 'Home & Living', percent: 6.5, image: CATEGORY_IMAGES.home },
    ],
  },
  '7d': {
    label: 'Last 7 Days',
    kpis: {
      revenue: 2845750,
      prevRevenue: 2529500,
      revenueTrend: '↑ 12.5%',
      orders: 412,
      prevOrders: 348,
      ordersTrend: '↑ 18.4%',
      customers: 184,
      prevCustomers: 161,
      customersTrend: '↑ 14.3%',
      productsTrend: '↑ 4.2%',
      productsDetail: 'Active catalogue',
    },
    operations: {
      pendingOrders: 68,
      inTransit: 94,
      inWarehouse: 6230,
      lowStock: 26,
    },
    revenueSubtitle: 'Half-day comparison of the last 7 days vs prior 7 days (14 intervals)',
    revenueSeries: makePoints([
      ['Mon AM', 142000, 126000, 22],
      ['Mon PM', 168000, 144000, 25],
      ['Tue AM', 175000, 158000, 26],
      ['Tue PM', 205000, 182000, 29],
      ['Wed AM', 198000, 174000, 28],
      ['Wed PM', 227000, 201000, 33],
      ['Thu AM', 184000, 169000, 27],
      ['Thu PM', 208000, 191000, 31],
      ['Fri AM', 219000, 194000, 32],
      ['Fri PM', 249000, 218000, 36],
      ['Sat AM', 212000, 188000, 30],
      ['Sat PM', 240000, 210000, 34],
      ['Sun AM', 194750, 172500, 28],
      ['Sun PM', 224000, 202000, 31],
    ]),
    orderStats: [
      { name: 'Delivered', value: 64.5, color: '#4F46E5' },
      { name: 'Processing', value: 19.0, color: '#10B981' },
      { name: 'Pending', value: 16.5, color: '#F59E0B' },
    ],
    categories: [
      { name: 'Phones & Accessories', percent: 32.8, image: CATEGORY_IMAGES.phones },
      { name: 'Electronics', percent: 28.4, image: CATEGORY_IMAGES.electronics },
      { name: 'Fashion & Clothing', percent: 22.7, image: CATEGORY_IMAGES.fashion },
      { name: 'Beauty & Care', percent: 10.6, image: CATEGORY_IMAGES.beauty },
      { name: 'Home & Living', percent: 5.5, image: CATEGORY_IMAGES.home },
    ],
  },
  '30d': {
    label: 'Last 30 Days',
    kpis: {
      revenue: 8672000,
      prevRevenue: 7120000,
      revenueTrend: '↑ 21.8%',
      orders: 1248,
      prevOrders: 1055,
      ordersTrend: '↑ 18.3%',
      customers: 642,
      prevCustomers: 562,
      customersTrend: '↑ 14.2%',
      productsTrend: '↑ 6.7%',
      productsDetail: 'Active catalogue',
    },
    operations: {
      pendingOrders: 210,
      inTransit: 124,
      inWarehouse: 6230,
      lowStock: 52,
    },
    revenueSubtitle: 'Daily comparison of the last 30 days vs prior 30 days (30 data points)',
    revenueSeries: makePoints([
      ['Day 1', 214000, 185000, 31],
      ['Day 2', 238000, 198000, 34],
      ['Day 3', 226000, 192000, 33],
      ['Day 4', 252000, 211000, 37],
      ['Day 5', 289000, 232000, 42],
      ['Day 6', 274000, 224000, 39],
      ['Day 7', 241000, 206000, 35],
      ['Day 8', 229000, 194000, 33],
      ['Day 9', 261000, 218000, 38],
      ['Day 10', 278000, 226000, 40],
      ['Day 11', 269000, 221000, 39],
      ['Day 12', 312000, 249000, 45],
      ['Day 13', 298000, 241000, 43],
      ['Day 14', 258000, 215000, 37],
      ['Day 15', 342000, 268000, 50],
      ['Day 16', 318000, 254000, 46],
      ['Day 17', 284000, 233000, 41],
      ['Day 18', 296000, 242000, 43],
      ['Day 19', 324000, 259000, 47],
      ['Day 20', 351000, 276000, 51],
      ['Day 21', 292000, 244000, 42],
      ['Day 22', 276000, 229000, 40],
      ['Day 23', 309000, 248000, 44],
      ['Day 24', 334000, 264000, 48],
      ['Day 25', 368000, 289000, 53],
      ['Day 26', 346000, 274000, 49],
      ['Day 27', 305000, 251000, 44],
      ['Day 28', 294000, 246000, 42],
      ['Day 29', 328000, 262000, 47],
      ['Day 30', 348000, 274000, 49],
    ]),
    orderStats: [
      { name: 'Delivered', value: 68.2, color: '#4F46E5' },
      { name: 'Processing', value: 18.6, color: '#10B981' },
      { name: 'Pending', value: 13.2, color: '#F59E0B' },
    ],
    categories: [
      { name: 'Phones & Accessories', percent: 31.5, image: CATEGORY_IMAGES.phones },
      { name: 'Electronics', percent: 29.0, image: CATEGORY_IMAGES.electronics },
      { name: 'Fashion & Clothing', percent: 21.4, image: CATEGORY_IMAGES.fashion },
      { name: 'Beauty & Care', percent: 11.1, image: CATEGORY_IMAGES.beauty },
      { name: 'Home & Living', percent: 7.0, image: CATEGORY_IMAGES.home },
    ],
  },
  '90d': {
    label: 'Last 90 Days',
    kpis: {
      revenue: 24910000,
      prevRevenue: 20850000,
      revenueTrend: '↑ 19.5%',
      orders: 3684,
      prevOrders: 3120,
      ordersTrend: '↑ 18.1%',
      customers: 1895,
      prevCustomers: 1612,
      customersTrend: '↑ 17.6%',
      productsTrend: '↑ 11.3%',
      productsDetail: 'Active catalogue',
    },
    operations: {
      pendingOrders: 192,
      inTransit: 158,
      inWarehouse: 6230,
      lowStock: 48,
    },
    revenueSubtitle: 'Weekly comparison across the last 90 days vs prior quarter (13 weeks)',
    revenueSeries: makePoints([
      ['W1', 1520000, 1310000, 224],
      ['W2', 1640000, 1380000, 241],
      ['W3', 1710000, 1420000, 253],
      ['W4', 1820000, 1490000, 268],
      ['W5', 1760000, 1460000, 260],
      ['W6', 1890000, 1550000, 279],
      ['W7', 1940000, 1610000, 286],
      ['W8', 2020000, 1670000, 298],
      ['W9', 1980000, 1640000, 292],
      ['W10', 2110000, 1740000, 312],
      ['W11', 2180000, 1810000, 322],
      ['W12', 2090000, 1760000, 309],
      ['W13', 2250000, 2010000, 340],
    ]),
    orderStats: [
      { name: 'Delivered', value: 74.1, color: '#4F46E5' },
      { name: 'Processing', value: 15.4, color: '#10B981' },
      { name: 'Pending', value: 10.5, color: '#F59E0B' },
    ],
    categories: [
      { name: 'Phones & Accessories', percent: 30.2, image: CATEGORY_IMAGES.phones },
      { name: 'Electronics', percent: 27.6, image: CATEGORY_IMAGES.electronics },
      { name: 'Fashion & Clothing', percent: 23.1, image: CATEGORY_IMAGES.fashion },
      { name: 'Beauty & Care', percent: 11.4, image: CATEGORY_IMAGES.beauty },
      { name: 'Home & Living', percent: 7.7, image: CATEGORY_IMAGES.home },
    ],
  },
  '1y': {
    label: 'This Year',
    kpis: {
      revenue: 89420000,
      prevRevenue: 71800000,
      revenueTrend: '↑ 24.5%',
      orders: 13840,
      prevOrders: 11290,
      ordersTrend: '↑ 22.6%',
      customers: 12450,
      prevCustomers: 9840,
      customersTrend: '↑ 26.5%',
      productsTrend: '↑ 32.0%',
      productsDetail: 'Active catalogue',
    },
    operations: {
      pendingOrders: 210,
      inTransit: 124,
      inWarehouse: 6230,
      lowStock: 52,
    },
    revenueSubtitle: 'Monthly comparison of this year vs last year (12 months)',
    revenueSeries: makePoints([
      ['Jan', 5120000, 4050000, 790],
      ['Feb', 5280000, 4150000, 815],
      ['Mar', 6180000, 4880000, 956],
      ['Apr', 6620000, 5220000, 1024],
      ['May', 7150000, 5810000, 1106],
      ['Jun', 7450000, 6090000, 1152],
      ['Jul', 7820000, 6280000, 1210],
      ['Aug', 8080000, 6520000, 1250],
      ['Sep', 8420000, 6790000, 1302],
      ['Oct', 8780000, 7110000, 1358],
      ['Nov', 9140000, 7380000, 1414],
      ['Dec', 9380000, 7520000, 1463],
    ]),
    orderStats: [
      { name: 'Delivered', value: 78.9, color: '#4F46E5' },
      { name: 'Processing', value: 13.2, color: '#10B981' },
      { name: 'Pending', value: 7.9, color: '#F59E0B' },
    ],
    categories: [
      { name: 'Phones & Accessories', percent: 33.4, image: CATEGORY_IMAGES.phones },
      { name: 'Electronics', percent: 26.9, image: CATEGORY_IMAGES.electronics },
      { name: 'Fashion & Clothing', percent: 22.0, image: CATEGORY_IMAGES.fashion },
      { name: 'Beauty & Care', percent: 10.9, image: CATEGORY_IMAGES.beauty },
      { name: 'Home & Living', percent: 6.8, image: CATEGORY_IMAGES.home },
    ],
  },
}

const PERIOD_OPTIONS: Array<{ value: DashboardPeriod; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: '1y', label: 'This Year' },
]

const recentOrders = [
  { id: '#SE-1047', customer: 'Adaeze Okafor', items: 2, amount: 48500, status: 'Delivered', date: 'Nov 8, 2:14 PM' },
  { id: '#SE-1046', customer: 'Chinedu Eze', items: 1, amount: 25000, status: 'Processing', date: 'Nov 8, 1:50 PM' },
  { id: '#SE-1045', customer: 'Ibrahim Bello', items: 3, amount: 72000, status: 'Pending', date: 'Nov 8, 1:32 PM' },
  { id: '#SE-1044', customer: 'Faith Adeola', items: 1, amount: 18000, status: 'Delivered', date: 'Nov 8, 12:45 PM' },
  { id: '#SE-1043', customer: 'Oluwaseun Dada', items: 2, amount: 37500, status: 'Processing', date: 'Nov 8, 12:20 PM' },
]

const recentActivities = [
  { id: 'a1', text: 'New order #SE-1047 placed', time: '2 minutes ago', icon: ShoppingCart, bg: 'bg-[#22C55E]' },
  { id: 'a2', text: 'Stock updated: iPhone 13 Pro (128GB)', time: '5 minutes ago', icon: Box, bg: 'bg-[#3B82F6]' },
  { id: 'a3', text: 'New customer registered: Chidinma Nwosu', time: '12 minutes ago', icon: UserPlus, bg: 'bg-[#6366F1]' },
  { id: 'a4', text: 'Shipment dispatched to Lagos', time: '20 minutes ago', icon: Truck, bg: 'bg-[#F59E0B]' },
  { id: 'a5', text: 'Promotion "Flash Deals" activated', time: '1 hour ago', icon: Tag, bg: 'bg-[#10B981]' },
]

const statusStyles: Record<string, string> = {
  Delivered: 'bg-[#DCFCE7] text-[#15803D]',
  Processing: 'bg-[#FEF3C7] text-[#B45309]',
  Pending: 'bg-[#DBEAFE] text-[#1D4ED8]',
}

interface LiveDashboardResponse {
  totalRevenueKobo?: number
  totalOrders?: number
  totalCustomers?: number
  totalProducts?: number
  pendingOrdersCount?: number
  inTransitShipments?: number
  nigeriaStockUnits?: number
  lowStockCount?: number
  orderStatusBreakdown?: Record<string, number>
  revenueSeries?: Array<{ label: string; revenueKobo: number; orders: number; avgOrderKobo: number }>
}

export function AdminDashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>('30d')
  const [metricMode, setMetricMode] = useState<RevenueMetricMode>('revenue')
  const [liveOverview, setLiveOverview] = useState<LiveDashboardResponse | null>(null)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .getDashboard(period)
      .then((res) => {
        if (!active) return
        setLiveOverview(res as LiveDashboardResponse)
      })
      .catch(() => {
        // Keep existing display if request fails temporarily
      })
    return () => {
      active = false
    }
  }, [period])

  const baseData = PERIOD_DATA[period]
  const useLive = env.isApiMode && liveOverview !== null

  const liveOrderStats = (() => {
    if (!liveOverview?.orderStatusBreakdown) return []
    const entries = Object.entries(liveOverview.orderStatusBreakdown)
    const total = Math.max(1, entries.reduce((sum, [, c]) => sum + c, 0))
    const palette: Record<string, string> = {
      delivered: '#4F46E5',
      processing: '#10B981',
      confirmed: '#0EA5E9',
      shipped: '#0284C7',
      pending_payment: '#F59E0B',
      cancelled: '#EF4444',
    }
    return entries.map(([k, count]) => ({
      name: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      value: Math.round((count / total) * 1000) / 10,
      color: palette[k] ?? '#64748B',
    }))
  })()

  const data: PeriodDataset = useLive
    ? {
        ...baseData,
        kpis: {
          ...baseData.kpis,
          revenue: Number(liveOverview.totalRevenueKobo ?? 0) / 100,
          revenueTrend: 'Live',
          orders: Number(liveOverview.totalOrders ?? 0),
          ordersTrend: 'Live',
          customers: Number(liveOverview.totalCustomers ?? 0),
          customersTrend: 'Live',
          productsTrend: 'Live',
          productsDetail: 'Published in Supabase',
        },
        operations: {
          pendingOrders: Number(liveOverview.pendingOrdersCount ?? 0),
          inTransit: Number(liveOverview.inTransitShipments ?? 0),
          inWarehouse: Number(liveOverview.nigeriaStockUnits ?? 0),
          lowStock: Number(liveOverview.lowStockCount ?? 0),
        },
        revenueSubtitle: `Live Supabase revenue & order activity (${baseData.label})`,
        revenueSeries:
          (liveOverview.revenueSeries ?? []).length > 0
            ? (liveOverview.revenueSeries ?? []).map((p) => ({
                label: p.label,
                current: Number(p.revenueKobo ?? 0) / 100,
                previous: 0,
                orders: Number(p.orders ?? 0),
                aov: Number(p.avgOrderKobo ?? 0) / 100,
              }))
            : [{ label: baseData.label, current: 0, previous: 0, orders: 0, aov: 0 }],
        orderStats:
          liveOrderStats.length > 0
            ? liveOrderStats
            : [{ name: 'No orders yet', value: 100, color: '#CBD5E1' }],
      }
    : baseData

  const avgRevenue = Math.round(
    data.revenueSeries.reduce((s, p) => s + p.current, 0) / Math.max(1, data.revenueSeries.length)
  )
  const peakPoint = data.revenueSeries.reduce(
    (best, p) => (p.current > best.current ? p : best),
    data.revenueSeries[0]
  )
  const avgOrderVal =
    data.kpis.orders > 0 ? Math.round(data.kpis.revenue / data.kpis.orders) : 0

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatNaira(data.kpis.revenue),
      trend: data.kpis.revenueTrend,
      detail: useLive ? 'Verified Paystack revenue' : `Prev: ${formatNaira(data.kpis.prevRevenue)}`,
      icon: TrendingUp,
      iconClass: 'text-indigo-600',
    },
    {
      label: 'Total Orders',
      value: data.kpis.orders.toLocaleString(),
      trend: data.kpis.ordersTrend,
      detail: useLive ? `Period: ${baseData.label}` : `Prev: ${data.kpis.prevOrders.toLocaleString()}`,
      icon: ShoppingBag,
      iconClass: 'text-[#16A34A]',
    },
    {
      label: 'Total Customers',
      value: data.kpis.customers.toLocaleString(),
      trend: data.kpis.customersTrend,
      detail: useLive ? 'Registered accounts' : `Prev: ${data.kpis.prevCustomers.toLocaleString()}`,
      icon: Users,
      iconClass: 'text-[#7C3AED]',
    },
    {
      label: 'Total Products',
      value: useLive ? String(liveOverview.totalProducts ?? 0) : String(mockProducts.length),
      trend: data.kpis.productsTrend,
      detail: data.kpis.productsDetail,
      icon: Box,
      iconClass: 'text-[#FF6B1A]',
    },
  ]

  const operationalCards = [
    {
      label: 'Pending Orders',
      value: data.operations.pendingOrders.toLocaleString(),
      icon: Clock,
      iconClass: 'text-[#16A34A]',
      to: '/admin/orders',
    },
    {
      label: 'In Transit',
      value: data.operations.inTransit.toLocaleString(),
      icon: Truck,
      iconClass: 'text-indigo-600',
      to: '/admin/shipments',
    },
    {
      label: 'In Nigeria Warehouse',
      value: data.operations.inWarehouse.toLocaleString(),
      icon: Warehouse,
      iconClass: 'text-[#7C3AED]',
      to: '/admin/warehouses',
    },
    {
      label: 'Low Stock Alerts',
      value: data.operations.lowStock.toLocaleString(),
      icon: AlertTriangle,
      iconClass: 'text-[#EF4444]',
      to: '/admin/inventory',
    },
  ]

  return (
    <div className="space-y-4">
      {/* Header + Dynamic Period Filter */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Dashboard Overview
        </h1>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#475569]" />
            <select
              aria-label="Filter dashboard metrics by period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as DashboardPeriod)}
              className="h-9 rounded-none border border-[#CBD5E1] bg-white pr-8 pl-9 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Row 1: 4 Stat KPI Cards (no background on icons, no sparkline graphs) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-none border border-[#EAECF0] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-5 w-5 shrink-0 ${card.iconClass}`} />
                  <p className="text-xs font-semibold text-[#64748B]">
                    {card.label}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#16A34A]">
                  {card.trend}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                  {card.value}
                </p>
                <p className="text-[11px] font-medium text-[#64748B]">
                  {card.detail}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Row 2: 4 Operational Cards (no background on icons) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {operationalCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.to}
              className="flex items-center justify-between gap-2 rounded-none border border-[#EAECF0] bg-white px-4 py-3.5 transition-colors hover:border-indigo-600"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Icon className={`h-5 w-5 shrink-0 ${card.iconClass}`} />
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-slate-900">
                    {card.value}
                  </p>
                  <p className="truncate text-[11px] text-[#64748B]">
                    {card.label}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" />
            </Link>
          )
        })}
      </div>

      {/* Row 3: Revenue Analytics (Full Width, Dense & Detailed) */}
      <section className="rounded-none border border-slate-300 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-slate-900">
              <BarChart3 className="h-4 w-4 text-indigo-600" />
              <span>Revenue Analytics</span>
              <span className="border border-slate-300 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                {data.label}
              </span>
              <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                {data.kpis.revenueTrend} vs Prior
              </span>
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {data.revenueSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Metric Mode Switcher */}
            <div className="inline-flex border border-slate-300 bg-slate-50 p-0.5 text-[11px] font-bold">
              {(
                [
                  { id: 'revenue', label: 'Revenue' },
                  { id: 'orders', label: 'Orders' },
                  { id: 'aov', label: 'Avg Order' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMetricMode(tab.id)}
                  className={`px-3 py-1 transition-colors ${
                    metricMode === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {metricMode === 'revenue' && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-indigo-600" />
                  This Period ({formatNaira(data.kpis.revenue)})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-slate-400" />
                  Last Period ({formatNaira(data.kpis.prevRevenue)})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Summary Metric Strip */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[10.5px] font-semibold text-slate-500">Current Period</p>
            <p className="font-extrabold text-slate-900">{formatNaira(data.kpis.revenue)}</p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold text-slate-500">Peak ({peakPoint.label})</p>
            <p className="font-extrabold text-indigo-700">{formatNaira(peakPoint.current)}</p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold text-slate-500">Interval Average</p>
            <p className="font-extrabold text-slate-900">{formatNaira(avgRevenue)}</p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold text-slate-500">Avg Order Value</p>
            <p className="font-extrabold text-emerald-700">{formatNaira(avgOrderVal)}</p>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data.revenueSeries}
              margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
            >
              <defs>
                <linearGradient id="revCurrentFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="revPrevFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#94A3B8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: '#475569' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={16}
              />
              <YAxis
                tickFormatter={(v) => {
                  if (metricMode === 'orders') return String(v)
                  return v >= 1000000
                    ? `${(v / 1000000).toFixed(1)}M`
                    : `${(v / 1000).toFixed(0)}K`
                }}
                tick={{ fontSize: 10.5, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null
                  const pt = payload[0].payload as RevenuePoint
                  const deltaPct =
                    pt.previous > 0
                      ? (((pt.current - pt.previous) / pt.previous) * 100).toFixed(1)
                      : '0.0'
                  return (
                    <div className="min-w-[200px] border border-slate-300 bg-white p-3 text-xs shadow-lg">
                      <p className="mb-1.5 border-b border-slate-200 pb-1 font-extrabold text-slate-900">
                        {label}
                      </p>
                      <div className="space-y-1">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">This Period:</span>
                          <strong className="text-indigo-700">{formatNaira(pt.current)}</strong>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Last Period:</span>
                          <strong className="text-slate-700">{formatNaira(pt.previous)}</strong>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Change:</span>
                          <strong className="text-emerald-700">+{deltaPct}%</strong>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-slate-100 pt-1">
                          <span className="text-slate-500">Orders:</span>
                          <strong className="text-slate-900">{pt.orders}</strong>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Avg Order:</span>
                          <strong className="text-slate-900">{formatNaira(pt.aov)}</strong>
                        </div>
                      </div>
                    </div>
                  )
                }}
              />
              {metricMode === 'revenue' && (
                <>
                  <Area
                    type="monotone"
                    dataKey="previous"
                    stroke="#94A3B8"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="url(#revPrevFill)"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="current"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    fill="url(#revCurrentFill)"
                    dot={{ r: 2.5, fill: '#4F46E5', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }}
                  />
                </>
              )}
              {metricMode === 'orders' && (
                <Area
                  type="monotone"
                  dataKey="orders"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="#10B981"
                  fillOpacity={0.18}
                  dot={{ r: 2.5, fill: '#059669', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#059669', stroke: '#fff', strokeWidth: 2 }}
                />
              )}
              {metricMode === 'aov' && (
                <Area
                  type="monotone"
                  dataKey="aov"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fill="#8B5CF6"
                  fillOpacity={0.18}
                  dot={{ r: 2.5, fill: '#7C3AED', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#7C3AED', stroke: '#fff', strokeWidth: 2 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Row 4: Order Statistics & Top Selling Categories */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Order Statistics Donut (Detailed Breakdown) */}
        <section className="rounded-none border border-slate-300 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Order Statistics</h2>
              <p className="text-[11px] text-slate-500">
                Fulfilment distribution for {data.label.toLowerCase()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Fulfilment: {data.orderStats[0]?.value.toFixed(1)}%
              </span>
              <Link to="/admin/orders" className="text-[11px] font-bold text-indigo-600 hover:underline">
                View Details →
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.orderStats}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {data.orderStats.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => {
                      const pct = Number(val)
                      const estCount = Math.round((pct / 100) * data.kpis.orders)
                      return [`${estCount.toLocaleString()} orders (${pct.toFixed(1)}%)`, String(name)]
                    }}
                    contentStyle={{
                      borderRadius: '0px',
                      border: '1px solid #CBD5E1',
                      fontSize: '11.5px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-slate-900">
                  {data.kpis.orders.toLocaleString()}
                </span>
                <span className="text-[10px] font-semibold text-slate-500">Total Orders</span>
              </div>
            </div>

            <div className="w-full space-y-3 text-xs">
              {data.orderStats.map((item) => {
                const count = Math.round((item.value / 100) * data.kpis.orders)
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-bold text-slate-900">
                        <span
                          className="h-2.5 w-2.5 shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="flex items-center gap-2">
                        <strong className="text-slate-900">{count.toLocaleString()}</strong>
                        <span className="w-11 text-right text-[11px] font-semibold text-slate-500">
                          {item.value.toFixed(1)}%
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, item.value)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                )
              })}

              <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2.5 text-[11px]">
                <div className="border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                  <p className="text-slate-500">Avg Order Value</p>
                  <p className="font-extrabold text-slate-900">{formatNaira(avgOrderVal)}</p>
                </div>
                <div className="border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                  <p className="text-slate-500">Prior Orders</p>
                  <p className="font-extrabold text-slate-900">
                    {data.kpis.prevOrders.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Top Selling Categories */}
        <section className="rounded-none border border-[#EAECF0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">
              Top Selling Categories
            </h2>
            <Link to="/admin/categories" className="text-[11px] font-bold text-indigo-600 hover:underline">
              View All →
            </Link>
          </div>

          <ul className="space-y-3">
            {data.categories.map((cat) => (
              <li key={cat.name} className="flex items-center gap-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-9 w-9 shrink-0 rounded-none bg-[#F8FAFC] object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="truncate font-semibold text-[#1E293B]">
                      {cat.name}
                    </span>
                    <span className="font-bold text-slate-900">{cat.percent}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-none bg-[#E2E8F0]">
                    <div
                      className="h-full rounded-none bg-indigo-600"
                      style={{ width: `${cat.percent * 2.5}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Row 5: Recent Orders Table + Recent Activities */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
        {/* Recent Orders */}
        <section className="overflow-hidden rounded-none border border-[#EAECF0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-[11px] font-bold text-indigo-600 hover:underline">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#F1F5F9] text-[11px] text-[#64748B]">
                  <th className="py-2 font-semibold">#</th>
                  <th className="py-2 font-semibold">Customer</th>
                  <th className="py-2 font-semibold">Items</th>
                  <th className="py-2 font-semibold">Amount</th>
                  <th className="py-2 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Date</th>
                  <th className="py-2 text-right font-semibold" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 font-bold text-slate-900">{ord.id}</td>
                    <td className="py-2.5 font-medium text-[#1E293B]">{ord.customer}</td>
                    <td className="py-2.5 text-[#475569]">{ord.items}</td>
                    <td className="py-2.5 font-bold text-slate-900">
                      {formatNaira(ord.amount)}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                          statusStyles[ord.status]
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-[#64748B]">{ord.date}</td>
                    <td className="py-2.5 text-right text-[#64748B]">
                      <MoreVertical className="inline h-4 w-4" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activities */}
        <section className="rounded-none border border-[#EAECF0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Recent Activities</h2>
            <Link to="/admin/orders" className="text-[11px] font-bold text-indigo-600 hover:underline">
              View Orders →
            </Link>
          </div>

          <ul className="space-y-3.5">
            {recentActivities.map((act) => {
              const Icon = act.icon
              return (
                <li key={act.id} className="flex items-center gap-3 text-xs">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-none text-white ${act.bg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium text-[#1E293B]">
                    {act.text}
                  </span>
                  <span className="shrink-0 text-[10.5px] text-[#64748B]">
                    {act.time}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
