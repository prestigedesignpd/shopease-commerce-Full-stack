import { useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Lightbulb,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { formatNaira } from '../../utils/currency'
import { exportRowsToCsv } from '../../utils/csv'

type TrendMetric = 'sales' | 'orders' | 'aov'
type SalesRange = '7d' | '30d' | '90d' | '1y'

interface TrendPoint {
  label: string
  sales: number
  prevSales: number
  orders: number
  aov: number
}

function makeTrend(rows: Array<[string, number, number, number]>): TrendPoint[] {
  return rows.map(([label, sales, prevSales, orders]) => ({
    label,
    sales,
    prevSales,
    orders,
    aov: orders > 0 ? Math.round(sales / orders) : 0,
  }))
}

const RANGE_TRENDS: Record<SalesRange, TrendPoint[]> = {
  '7d': makeTrend([
    ['Mon AM', 142000, 126000, 22], ['Mon PM', 168000, 144000, 25],
    ['Tue AM', 175000, 158000, 26], ['Tue PM', 205000, 182000, 29],
    ['Wed AM', 198000, 174000, 28], ['Wed PM', 227000, 201000, 33],
    ['Thu AM', 184000, 169000, 27], ['Thu PM', 208000, 191000, 31],
    ['Fri AM', 219000, 194000, 32], ['Fri PM', 249000, 218000, 36],
    ['Sat AM', 212000, 188000, 30], ['Sat PM', 240000, 210000, 34],
    ['Sun AM', 194750, 172500, 28], ['Sun PM', 224000, 202000, 31],
  ]),
  '30d': makeTrend([
    ['D1', 214000, 185000, 31], ['D2', 238000, 198000, 34], ['D3', 226000, 192000, 33],
    ['D4', 252000, 211000, 37], ['D5', 289000, 232000, 42], ['D6', 274000, 224000, 39],
    ['D7', 241000, 206000, 35], ['D8', 229000, 194000, 33], ['D9', 261000, 218000, 38],
    ['D10', 278000, 226000, 40], ['D11', 269000, 221000, 39], ['D12', 312000, 249000, 45],
    ['D13', 298000, 241000, 43], ['D14', 258000, 215000, 37], ['D15', 342000, 268000, 50],
    ['D16', 318000, 254000, 46], ['D17', 284000, 233000, 41], ['D18', 296000, 242000, 43],
    ['D19', 324000, 259000, 47], ['D20', 351000, 276000, 51], ['D21', 292000, 244000, 42],
    ['D22', 276000, 229000, 40], ['D23', 309000, 248000, 44], ['D24', 334000, 264000, 48],
    ['D25', 368000, 289000, 53], ['D26', 346000, 274000, 49], ['D27', 305000, 251000, 44],
    ['D28', 294000, 246000, 42], ['D29', 328000, 262000, 47], ['D30', 348000, 274000, 49],
  ]),
  '90d': makeTrend([
    ['W1', 1520000, 1310000, 224], ['W2', 1640000, 1380000, 241], ['W3', 1710000, 1420000, 253],
    ['W4', 1820000, 1490000, 268], ['W5', 1760000, 1460000, 260], ['W6', 1890000, 1550000, 279],
    ['W7', 1940000, 1610000, 286], ['W8', 2020000, 1670000, 298], ['W9', 1980000, 1640000, 292],
    ['W10', 2110000, 1740000, 312], ['W11', 2180000, 1810000, 322], ['W12', 2090000, 1760000, 309],
    ['W13', 2250000, 2010000, 340],
  ]),
  '1y': makeTrend([
    ['Jan', 5120000, 4050000, 790], ['Feb', 5280000, 4150000, 815], ['Mar', 6180000, 4880000, 956],
    ['Apr', 6620000, 5220000, 1024], ['May', 7150000, 5810000, 1106], ['Jun', 7450000, 6090000, 1152],
    ['Jul', 7820000, 6280000, 1210], ['Aug', 8080000, 6520000, 1250], ['Sep', 8420000, 6790000, 1302],
    ['Oct', 8780000, 7110000, 1358], ['Nov', 9140000, 7380000, 1414], ['Dec', 9380000, 7520000, 1463],
  ]),
}

const ORDER_STATUS_DATA = [
  { name: 'Delivered', value: 62.3, color: '#10B981' },
  { name: 'Processing', value: 18.7, color: '#4F46E5' },
  { name: 'Shipped', value: 11.9, color: '#0EA5E9' },
  { name: 'Pending', value: 7.1, color: '#F59E0B' },
]

const CATEGORY_SALES = [
  { name: 'Electronics', value: 1200000, color: '#4F46E5' },
  { name: 'Fashion', value: 980000, color: '#8B5CF6' },
  { name: 'Home & Living', value: 720000, color: '#10B981' },
  { name: 'Beauty', value: 560000, color: '#F59E0B' },
  { name: 'Sports', value: 420000, color: '#0EA5E9' },
]

const TOP_SELLING = [
  { rank: 1, name: 'Wireless Earbuds', revenue: 289000, sold: '1.2K sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp' },
  { rank: 2, name: 'Smart Watch', revenue: 235000, sold: '980 sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/thumbnail.webp' },
  { rank: 3, name: 'Power Bank', revenue: 145000, sold: '760 sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp' },
  { rank: 4, name: 'Bluetooth Speaker', revenue: 125000, sold: '640 sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/thumbnail.webp' },
  { rank: 5, name: 'Phone Case', revenue: 98000, sold: '580 sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/thumbnail.webp' },
]

const RECENT_SALES = [
  { id: 1, orderId: '#SE-10048', customer: 'Jane Doe', products: 'Wireless Earbuds (×1)', amount: 289000, payment: 'Card', status: 'Paid', date: 'Nov 30, 2025 01:24 PM' },
  { id: 2, orderId: '#SE-10047', customer: 'David Okafor', products: 'Smart Watch (×1)', amount: 235000, payment: 'Bank Transfer', status: 'Paid', date: 'Nov 30, 2025 12:50 PM' },
  { id: 3, orderId: '#SE-10046', customer: 'Mary Johnson', products: 'Power Bank (×2)', amount: 290000, payment: 'Wallet', status: 'Paid', date: 'Nov 30, 2025 11:28 AM' },
  { id: 4, orderId: '#SE-10045', customer: 'Emeka Nwosu', products: 'Bluetooth Speaker (×1)', amount: 125000, payment: 'Paystack', status: 'Paid', date: 'Nov 30, 2025 10:05 AM' },
]

export function AdminSalesReportsPage() {
  const [range, setRange] = useState<SalesRange>('30d')
  const [comparePeriod, setComparePeriod] = useState('Previous Period')
  const [metric, setMetric] = useState<TrendMetric>('sales')

  const points = useMemo(() => RANGE_TRENDS[range], [range])
  const totalSales = points.reduce((s, p) => s + p.sales, 0)
  const totalPrevSales = points.reduce((s, p) => s + p.prevSales, 0)
  const totalOrders = points.reduce((s, p) => s + p.orders, 0)
  const growthPct = totalPrevSales > 0 ? (((totalSales - totalPrevSales) / totalPrevSales) * 100).toFixed(1) : '0.0'
  const avgOrderVal = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0

  const handleExportCsv = () => {
    exportRowsToCsv(
      `shopease-sales-report-${range}.csv`,
      ['Interval', 'Sales (NGN)', 'Previous Sales (NGN)', 'Orders', 'Avg Order Value (NGN)'],
      points.map((p) => [p.label, p.sales, p.prevSales, p.orders, p.aov])
    )
    toast.success(`Exported Sales Report (${range.toUpperCase()}) to CSV.`)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <BarChart3 className="mt-0.5 h-7 w-7 shrink-0 text-indigo-600" />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Sales Reports
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Detailed sales performance, order fulfilment, and category revenue analytics.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <select
              aria-label="Date range"
              value={range}
              onChange={(e) => setRange(e.target.value as SalesRange)}
              className="h-10 border border-slate-300 bg-white pr-8 pl-9 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">This Year</option>
            </select>
          </div>

          <div className="relative">
            <ArrowLeftRight className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <select
              aria-label="Compare period"
              value={comparePeriod}
              onChange={(e) => setComparePeriod(e.target.value)}
              className="h-10 border border-slate-300 bg-white pr-8 pl-9 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              <option>Previous Period</option>
              <option>Same Period Last Year</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-2 bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShoppingCart className="h-4 w-4 text-indigo-600" /> Total Sales
            </span>
            <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              ↑ +{growthPct}%
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatNaira(totalSales)}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">vs {comparePeriod.toLowerCase()}: {formatNaira(totalPrevSales)}</p>
        </div>

        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShoppingBag className="h-4 w-4 text-emerald-600" /> Total Orders
            </span>
            <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              ↑ +14%
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalOrders.toLocaleString()}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{points.length} data intervals</p>
        </div>

        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Users className="h-4 w-4 text-violet-600" /> Total Customers
            </span>
            <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              ↑ +12%
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{Math.round(totalOrders * 0.72).toLocaleString()}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Active unique buyers</p>
        </div>

        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <TrendingUp className="h-4 w-4 text-amber-600" /> Average Order Value
            </span>
            <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              ↑ +4%
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatNaira(avgOrderVal)}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Calculated from range total</p>
        </div>
      </div>

      {/* Trend + Status + Insights */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="border border-slate-300 bg-white p-5 xl:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              Sales Trend ({points.length} intervals)
            </h2>
            <div className="inline-flex border border-slate-300 bg-slate-50 p-0.5 text-xs">
              {(
                [
                  { id: 'sales', label: 'Sales' },
                  { id: 'orders', label: 'Orders' },
                  { id: 'aov', label: 'Avg Order' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMetric(tab.id)}
                  className={`px-3 py-1 font-bold transition-colors ${
                    metric === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} minTickGap={14} />
                <YAxis
                  tickFormatter={(v: number) =>
                    metric === 'orders'
                      ? String(v)
                      : v >= 1000000
                        ? `${(v / 1000000).toFixed(1)}M`
                        : `${(v / 1000).toFixed(0)}K`
                  }
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    const pt = payload[0].payload as TrendPoint
                    const delta = pt.prevSales > 0 ? (((pt.sales - pt.prevSales) / pt.prevSales) * 100).toFixed(1) : '0.0'
                    return (
                      <div className="border border-slate-300 bg-white p-2.5 text-xs shadow-lg">
                        <p className="mb-1 font-extrabold text-slate-900">{label}</p>
                        <p className="text-indigo-700">Sales: <strong>{formatNaira(pt.sales)}</strong></p>
                        <p className="text-slate-600">Previous: <strong>{formatNaira(pt.prevSales)}</strong></p>
                        <p className="text-emerald-700">Delta: <strong>+{delta}%</strong></p>
                        <p className="text-slate-700">Orders: <strong>{pt.orders}</strong> · AOV: <strong>{formatNaira(pt.aov)}</strong></p>
                      </div>
                    )
                  }}
                />
                {metric === 'sales' && (
                  <>
                    <Area type="monotone" dataKey="prevSales" stroke="#94A3B8" strokeWidth={1.75} strokeDasharray="4 4" fill="none" dot={false} />
                    <Area type="monotone" dataKey="sales" stroke="#4F46E5" strokeWidth={2.5} fill="url(#salesTrendFill)" dot={{ r: 2, fill: '#4F46E5' }} activeDot={{ r: 5 }} />
                  </>
                )}
                {metric === 'orders' && (
                  <Area type="monotone" dataKey="orders" stroke="#059669" strokeWidth={2.5} fill="#10B981" fillOpacity={0.18} dot={{ r: 2, fill: '#059669' }} activeDot={{ r: 5 }} />
                )}
                {metric === 'aov' && (
                  <Area type="monotone" dataKey="aov" stroke="#7C3AED" strokeWidth={2.5} fill="#8B5CF6" fillOpacity={0.18} dot={{ r: 2, fill: '#7C3AED' }} activeDot={{ r: 5 }} />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="border border-slate-300 bg-white p-5 xl:col-span-3">
          <h2 className="mb-3 text-sm font-extrabold text-slate-900">Order Status</h2>
          <div className="flex flex-col items-center gap-3">
            <div className="relative h-[156px] w-[156px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ORDER_STATUS_DATA} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={2}>
                    {ORDER_STATUS_DATA.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => {
                      const pct = Number(val)
                      return [`${Math.round((pct / 100) * totalOrders).toLocaleString()} orders (${pct}%)`, String(name)]
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-lg font-extrabold text-slate-900">{totalOrders.toLocaleString()}</p>
                <p className="text-[10px] text-slate-500">Orders</p>
              </div>
            </div>

            <div className="w-full space-y-2 text-xs">
              {ORDER_STATUS_DATA.map((item) => {
                const count = Math.round((item.value / 100) * totalOrders)
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                        <span className="h-2 w-2" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </span>
                      <span className="font-bold text-slate-900">
                        {count.toLocaleString()} <span className="text-[10.5px] font-normal text-slate-500">({item.value}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100">
                      <div className="h-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="border border-slate-300 bg-white p-5 xl:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Sales Insights</h2>
          </div>
          <ul className="space-y-3.5 text-xs text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>Sales increased by <strong>+{growthPct}%</strong> compared to {comparePeriod.toLowerCase()}.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span><strong>Electronics</strong> is your top category (36.2% of total revenue).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>Average order value reached <strong>{formatNaira(avgOrderVal)}</strong> across {totalOrders.toLocaleString()} orders.</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Category + Top Products + Downloads */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="border border-slate-300 bg-white p-5 xl:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Sales by Category</h2>
            <Link to="/admin/reports" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              Overview <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_SALES} margin={{ top: 10, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${v / 1000}K`)} tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatNaira(Number(v))} />
                <Bar dataKey="value" maxBarSize={36}>
                  {CATEGORY_SALES.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="border border-slate-300 bg-white p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Trophy className="h-4 w-4 text-amber-500" />
              Top Selling Products
            </h2>
            <Link to="/admin/products" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="space-y-3">
            {TOP_SELLING.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center bg-slate-100 text-[10px] font-bold text-slate-700">
                    {item.rank}
                  </span>
                  <img src={item.image} alt={item.name} className="h-9 w-9 shrink-0 border border-slate-200 bg-slate-50 object-contain p-0.5" />
                  <span className="truncate font-semibold text-slate-900">{item.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-extrabold text-slate-900">{formatNaira(item.revenue)}</span>
                  <span className="w-14 text-right text-[10.5px] text-slate-500">{item.sold}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-slate-300 bg-white p-5 xl:col-span-3">
          <div className="mb-1 flex items-center gap-2">
            <Download className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Download Reports</h2>
          </div>
          <p className="mb-4 text-[11px] text-slate-500">Export detailed sales datasets.</p>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex w-full items-center justify-between border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-900 hover:border-indigo-600 hover:bg-indigo-50"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-indigo-600" />
                Export to CSV (.csv)
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex w-full items-center justify-between border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-900 hover:border-emerald-600 hover:bg-emerald-50"
            >
              <span className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Export for Excel (.csv)
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex w-full items-center justify-between border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-900 hover:border-rose-500 hover:bg-rose-50"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-rose-600" />
                Print / Save PDF
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            </button>
          </div>
        </section>
      </div>

      {/* Recent Sales Table */}
      <section className="overflow-hidden border border-slate-300 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Clock className="h-4 w-4 text-indigo-600" />
            Recent Sales
          </h2>
          <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-800 text-[11px] font-bold tracking-wide text-slate-100 uppercase">
                <th className="px-4 py-2.5">#</th>
                <th className="px-3 py-2.5">Order ID</th>
                <th className="px-3 py-2.5">Customer</th>
                <th className="px-3 py-2.5">Products</th>
                <th className="px-3 py-2.5">Amount</th>
                <th className="px-3 py-2.5">Payment</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {RECENT_SALES.map((row, idx) => (
                <tr key={row.orderId} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/80'} hover:bg-indigo-50/60`}>
                  <td className="px-4 py-3 text-slate-500">{row.id}</td>
                  <td className="px-3 py-3 font-bold text-indigo-700">{row.orderId}</td>
                  <td className="px-3 py-3 font-semibold text-slate-900">{row.customer}</td>
                  <td className="px-3 py-3 text-slate-600">{row.products}</td>
                  <td className="px-3 py-3 font-extrabold text-slate-900">{formatNaira(row.amount)}</td>
                  <td className="px-3 py-3 text-slate-600">{row.payment}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800">
                      {row.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-500">{row.date}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to="/admin/orders"
                      className="inline-flex border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:border-indigo-600 hover:bg-indigo-50"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
