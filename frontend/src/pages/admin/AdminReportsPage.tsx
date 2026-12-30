import { useMemo, useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Download,
  FileBarChart2,
  FileSpreadsheet,
  Filter,
  Lightbulb,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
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

type TimePeriod = '7d' | '30d' | '90d' | '1y'
type ReportType = 'Sales Report' | 'Order Report' | 'Product Report' | 'Customer Report' | 'Inventory Report'

interface SeriesPoint {
  label: string
  current: number
  previous: number
  orders: number
  aov: number
}

function buildSeries(rows: Array<[string, number, number, number]>): SeriesPoint[] {
  return rows.map(([label, current, previous, orders]) => ({
    label,
    current,
    previous,
    orders,
    aov: orders > 0 ? Math.round(current / orders) : 0,
  }))
}

const PERIOD_SERIES: Record<TimePeriod, SeriesPoint[]> = {
  '7d': buildSeries([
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
  '30d': buildSeries([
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
  '90d': buildSeries([
    ['W1', 1520000, 1310000, 224], ['W2', 1640000, 1380000, 241], ['W3', 1710000, 1420000, 253],
    ['W4', 1820000, 1490000, 268], ['W5', 1760000, 1460000, 260], ['W6', 1890000, 1550000, 279],
    ['W7', 1940000, 1610000, 286], ['W8', 2020000, 1670000, 298], ['W9', 1980000, 1640000, 292],
    ['W10', 2110000, 1740000, 312], ['W11', 2180000, 1810000, 322], ['W12', 2090000, 1760000, 309],
    ['W13', 2250000, 2010000, 340],
  ]),
  '1y': buildSeries([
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

const TOP_PRODUCTS = [
  { rank: 1, name: 'Wireless Earbuds', revenue: 289000, sold: '2.8K sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp' },
  { rank: 2, name: 'Smart Watch', revenue: 235000, sold: '2.1K sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/thumbnail.webp' },
  { rank: 3, name: 'Power Bank', revenue: 145000, sold: '1.9K sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp' },
  { rank: 4, name: 'Bluetooth Speaker', revenue: 125000, sold: '1.6K sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/thumbnail.webp' },
  { rank: 5, name: 'Phone Case', revenue: 98000, sold: '1.4K sold', image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/thumbnail.webp' },
]

const RECENT_REPORTS = [
  { id: 'RPT-001', title: 'Sales Report', date: 'Nov 30, 2025 • 10:24 AM', Icon: FileSpreadsheet, iconColor: 'text-emerald-600' },
  { id: 'RPT-002', title: 'Inventory Report', date: 'Nov 29, 2025 • 09:18 AM', Icon: FileBarChart2, iconColor: 'text-indigo-600' },
  { id: 'RPT-003', title: 'Customer Report', date: 'Nov 28, 2025 • 08:32 AM', Icon: Users, iconColor: 'text-amber-600' },
  { id: 'RPT-004', title: 'Order Report', date: 'Nov 27, 2025 • 07:45 AM', Icon: ShoppingCart, iconColor: 'text-sky-600' },
]

export function AdminReportsPage() {
  const [period, setPeriod] = useState<TimePeriod>('30d')
  const [reportType, setReportType] = useState<ReportType>('Sales Report')
  const [compareWith, setCompareWith] = useState<'Previous Period' | 'Last Year'>('Previous Period')

  const chartData = useMemo(() => PERIOD_SERIES[period], [period])
  const totalSales = chartData.reduce((s, p) => s + p.current, 0)
  const prevSales = chartData.reduce((s, p) => s + p.previous, 0)
  const totalOrders = chartData.reduce((s, p) => s + p.orders, 0)
  const growthPct = prevSales > 0 ? (((totalSales - prevSales) / prevSales) * 100).toFixed(1) : '0.0'
  const avgOrderVal = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0
  const peakPoint = chartData.reduce((b, p) => (p.current > b.current ? p : b), chartData[0])

  const handleExportCsv = (name: string) => {
    exportRowsToCsv(
      `shopease-${name.toLowerCase().replace(/\s+/g, '-')}-${period}.csv`,
      ['Interval', 'Current Revenue (NGN)', 'Previous Revenue (NGN)', 'Orders', 'Avg Order Value (NGN)'],
      chartData.map((p) => [p.label, p.current, p.previous, p.orders, p.aov])
    )
    toast.success(`Exported ${name} (${period.toUpperCase()}) to CSV.`)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <BarChart3 className="mt-0.5 h-7 w-7 shrink-0 text-indigo-600" />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Reports &amp; Analytics
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Deep revenue, order fulfilment, category, and product performance analytics.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <select
              aria-label="Time period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as TimePeriod)}
              className="h-10 rounded-none border border-slate-300 bg-white pr-8 pl-9 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">This Year</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => handleExportCsv(reportType)}
            className="inline-flex h-10 items-center gap-2 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Row (Flat crisp cards synced to period & currency) */}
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
          <p className="mt-0.5 text-[11px] text-slate-500">Prev: {formatNaira(prevSales)}</p>
        </div>

        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShoppingBag className="h-4 w-4 text-emerald-600" /> Total Orders
            </span>
            <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              ↑ +14.2%
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalOrders.toLocaleString()}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{chartData.length} tracked intervals</p>
        </div>

        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Users className="h-4 w-4 text-violet-600" /> Peak Interval
            </span>
            <span className="bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
              {peakPoint.label}
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatNaira(peakPoint.current)}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{peakPoint.orders} orders placed</p>
        </div>

        <div className="border border-slate-300 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <TrendingUp className="h-4 w-4 text-amber-600" /> Avg Order Value
            </span>
            <span className="bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              ↑ +4.1%
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatNaira(avgOrderVal)}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Across all channels</p>
        </div>
      </div>

      {/* Main Analytics Row */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Dense Sales Overview */}
        <section className="border border-slate-300 bg-white p-5 xl:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Sales Overview ({chartData.length} points)
              </h2>
              <p className="text-[11px] text-slate-500">Comparison vs {compareWith.toLowerCase()}</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-indigo-600" /> This Period
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-slate-400" /> Previous
              </span>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="reportsSalesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.26} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} minTickGap={14} />
                <YAxis
                  tickFormatter={(v: number) =>
                    v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${(v / 1000).toFixed(0)}K`
                  }
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    const pt = payload[0].payload as SeriesPoint
                    const delta = pt.previous > 0 ? (((pt.current - pt.previous) / pt.previous) * 100).toFixed(1) : '0.0'
                    return (
                      <div className="border border-slate-300 bg-white p-2.5 text-xs shadow-lg">
                        <p className="mb-1 font-extrabold text-slate-900">{label}</p>
                        <p className="text-indigo-700">Current: <strong>{formatNaira(pt.current)}</strong></p>
                        <p className="text-slate-600">Previous: <strong>{formatNaira(pt.previous)}</strong></p>
                        <p className="text-emerald-700">Growth: <strong>+{delta}%</strong></p>
                        <p className="text-slate-700">Orders: <strong>{pt.orders}</strong> · AOV: <strong>{formatNaira(pt.aov)}</strong></p>
                      </div>
                    )
                  }}
                />
                <Area type="monotone" dataKey="previous" stroke="#94A3B8" strokeWidth={1.75} strokeDasharray="4 4" fill="none" dot={false} />
                <Area type="monotone" dataKey="current" stroke="#4F46E5" strokeWidth={2.5} fill="url(#reportsSalesFill)" dot={{ r: 2, fill: '#4F46E5' }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Detailed Order Status Donut */}
        <section className="border border-slate-300 bg-white p-5 xl:col-span-3">
          <h2 className="mb-3 text-sm font-extrabold text-slate-900">Order Status Breakdown</h2>
          <div className="flex flex-col items-center gap-3">
            <div className="relative h-[156px] w-[156px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ORDER_STATUS_DATA} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={2}>
                    {ORDER_STATUS_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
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

        {/* Quick Filters */}
        <section className="border border-slate-300 bg-white p-5 xl:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <Filter className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Quick Filters</h2>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="quick-report-type" className="mb-1 block text-[11px] font-bold text-slate-600">
                Report Type
              </label>
              <select
                id="quick-report-type"
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className="h-9 w-full border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                <option>Sales Report</option>
                <option>Order Report</option>
                <option>Product Report</option>
                <option>Customer Report</option>
                <option>Inventory Report</option>
              </select>
            </div>
            <div>
              <label htmlFor="quick-time-period" className="mb-1 block text-[11px] font-bold text-slate-600">
                Time Period
              </label>
              <select
                id="quick-time-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as TimePeriod)}
                className="h-9 w-full border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="1y">This Year</option>
              </select>
            </div>
            <div>
              <label htmlFor="quick-compare" className="mb-1 block text-[11px] font-bold text-slate-600">
                Compare With
              </label>
              <select
                id="quick-compare"
                value={compareWith}
                onChange={(e) => setCompareWith(e.target.value as 'Previous Period' | 'Last Year')}
                className="h-9 w-full border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900"
              >
                <option>Previous Period</option>
                <option>Last Year</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => handleExportCsv(reportType)}
              className="mt-1 inline-flex h-10 w-full items-center justify-center gap-2 bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Generate &amp; Download CSV</span>
            </button>
          </div>
        </section>
      </div>

      {/* Breakdown Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="border border-slate-300 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Sales by Category</h2>
            <Link to="/admin/reports/sales" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_SALES} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${v / 1000}K`)} tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatNaira(Number(v))} />
                <Bar dataKey="value" maxBarSize={38}>
                  {CATEGORY_SALES.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="border border-slate-300 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Top Products</h2>
            <Link to="/admin/products" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="space-y-3">
            {TOP_PRODUCTS.map((product) => (
              <li key={product.name} className="flex items-center justify-between gap-2.5 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center bg-slate-100 text-[10px] font-bold text-slate-700">
                    {product.rank}
                  </span>
                  <img src={product.image} alt={product.name} className="h-9 w-9 shrink-0 border border-slate-200 bg-slate-50 object-contain p-0.5" />
                  <span className="truncate font-semibold text-slate-900">{product.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-extrabold text-slate-900">{formatNaira(product.revenue)}</span>
                  <span className="w-14 text-right text-[10.5px] text-slate-500">{product.sold}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-slate-300 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Recent Reports</h2>
            <Link to="/admin/reports/sales" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              Sales Reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="space-y-2.5">
            {RECENT_REPORTS.map(({ id, title, date, Icon, iconColor }) => (
              <li key={id} className="flex items-center justify-between gap-2 border border-slate-200 p-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{title}</p>
                    <p className="truncate text-[10px] text-slate-500">{date}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportCsv(title)}
                  className="shrink-0 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50"
                >
                  CSV
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Key Insights */}
      <section className="border border-slate-300 bg-white p-5">
        <div className="mb-3 flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-extrabold text-slate-900">Key Insights</h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-3 text-xs">
          <div className="border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-lg font-extrabold text-emerald-700">+{growthPct}%</p>
            <p className="mt-0.5 font-bold text-slate-900">Revenue Growth</p>
            <p className="text-[11px] text-slate-600">Current period outperformed previous period revenue.</p>
          </div>
          <div className="border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-lg font-extrabold text-indigo-700">{peakPoint.label}</p>
            <p className="mt-0.5 font-bold text-slate-900">Highest Sales Interval</p>
            <p className="text-[11px] text-slate-600">Reached {formatNaira(peakPoint.current)} with {peakPoint.orders} orders.</p>
          </div>
          <div className="border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-lg font-extrabold text-violet-700">{formatNaira(avgOrderVal)}</p>
            <p className="mt-0.5 font-bold text-slate-900">Average Order Value</p>
            <p className="text-[11px] text-slate-600">Calculated across {totalOrders.toLocaleString()} orders in this range.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
