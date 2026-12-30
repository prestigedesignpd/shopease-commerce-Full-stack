import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Download,
  MapPin,
  PauseCircle,
  Phone,
  Search,
  SlidersHorizontal,
  Star,
  UserCheck,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'

interface AdminCustomerRow {
  id: string
  name: string
  email: string
  phone: string
  city: string
  orders: number
  totalSpent: number
  lastOrder: string
  status: 'Active' | 'Inactive'
  segment: 'VIP' | 'Regular'
}

const initialCustomers: AdminCustomerRow[] = [
  { id: 'CUS-001', name: 'Chioma Okafor', email: 'chioma@example.com', phone: '+234 801 234 5678', city: 'Lagos', orders: 12, totalSpent: 245000, lastOrder: 'Nov 3, 2025', status: 'Active', segment: 'VIP' },
  { id: 'CUS-002', name: 'Adekunle James', email: 'adejames@example.com', phone: '+234 809 876 5432', city: 'Abuja', orders: 8, totalSpent: 189000, lastOrder: 'Nov 2, 2025', status: 'Active', segment: 'Regular' },
  { id: 'CUS-003', name: 'Zainab Mohammed', email: 'zainab@example.com', phone: '+234 812 345 6789', city: 'Kaduna', orders: 15, totalSpent: 312500, lastOrder: 'Nov 4, 2025', status: 'Active', segment: 'VIP' },
  { id: 'CUS-004', name: 'Emeka Nwosu', email: 'emeka@example.com', phone: '+234 803 765 4321', city: 'Port Harcourt', orders: 6, totalSpent: 125000, lastOrder: 'Oct 29, 2025', status: 'Active', segment: 'Regular' },
  { id: 'CUS-005', name: 'Ifeoma Daniels', email: 'ifeoma@example.com', phone: '+234 817 987 6543', city: 'Lagos', orders: 9, totalSpent: 178000, lastOrder: 'Nov 1, 2025', status: 'Active', segment: 'Regular' },
  { id: 'CUS-006', name: 'Tunde Adebayo', email: 'tunde@example.com', phone: '+234 811 111 2222', city: 'Ibadan', orders: 11, totalSpent: 210000, lastOrder: 'Oct 18, 2025', status: 'Inactive', segment: 'Regular' },
  { id: 'CUS-007', name: 'Ruth Okoro', email: 'ruth@example.com', phone: '+234 806 222 3333', city: 'Enugu', orders: 7, totalSpent: 142000, lastOrder: 'Oct 26, 2025', status: 'Active', segment: 'Regular' },
  { id: 'CUS-008', name: 'David Musa', email: 'david@example.com', phone: '+234 805 444 5566', city: 'Kano', orders: 10, totalSpent: 195000, lastOrder: 'Nov 3, 2025', status: 'Active', segment: 'VIP' },
]

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

interface ApiCustomerRow {
  id: string
  full_name: string
  email: string
  phone?: string | null
  is_active?: boolean
  created_at?: string | null
}

function mapApiCustomer(row: ApiCustomerRow): AdminCustomerRow {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone ?? '—',
    city: 'Nigeria',
    orders: 0,
    totalSpent: 0,
    lastOrder: row.created_at
      ? new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : '—',
    status: row.is_active === false ? 'Inactive' : 'Active',
    segment: 'Regular',
  }
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomerRow[]>(
    env.isApiMode ? [] : initialCustomers
  )
  const [selectedId, setSelectedId] = useState(env.isApiMode ? '' : initialCustomers[0].id)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listCustomers()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as ApiCustomerRow[]).map(mapApiCustomer)
        setCustomers(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load customers from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [segmentFilter, setSegmentFilter] = useState<'All' | 'VIP' | 'Regular'>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All')
  const [cityFilter, setCityFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'spent-desc' | 'orders-desc' | 'name-asc'>('spent-desc')
  const [searchQuery, setSearchQuery] = useState('')

  const cities = useMemo(
    () => Array.from(new Set(customers.map((c) => c.city))).sort(),
    [customers]
  )

  const filtered = useMemo(() => {
    const list = customers.filter((c) => {
      if (segmentFilter !== 'All' && c.segment !== segmentFilter) return false
      if (statusFilter !== 'All' && c.status !== statusFilter) return false
      if (cityFilter !== 'All' && c.city !== cityFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
        )
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === 'spent-desc') sorted.sort((a, b) => b.totalSpent - a.totalSpent)
    if (sortBy === 'orders-desc') sorted.sort((a, b) => b.orders - a.orders)
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [customers, segmentFilter, statusFilter, cityFilter, sortBy, searchQuery])

  const selected = customers.find((c) => c.id === selectedId) ?? customers[0]

  const toggleStatus = async (cust: AdminCustomerRow) => {
    const next = cust.status === 'Active' ? 'Inactive' : 'Active'
    try {
      if (env.isApiMode) {
        await adminApi.updateCustomerStatus(cust.id, next === 'Active')
      }
      setCustomers((prev) =>
        prev.map((c) => (c.id === cust.id ? { ...c, status: next } : c))
      )
      toast.success(`${cust.name} marked as ${next}`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update customer status.')
    }
  }

  const handleExportCsv = () => {
    const header = ['ID', 'Name', 'Email', 'Phone', 'City', 'Orders', 'Total Spent (NGN)', 'Segment', 'Status']
    const rows = filtered.map((c) => [c.id, `"${c.name}"`, c.email, c.phone, c.city, c.orders, c.totalSpent, c.segment, c.status])
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shopease-customers-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} customers to CSV`)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Customer Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Search, filter, and inspect customer accounts and order history.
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

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Users className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] text-[#64748B]">Total Customers</p>
            <p className="text-xl font-extrabold text-slate-900">{customers.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Active</p>
            <p className="text-xl font-extrabold text-slate-900">
              {customers.filter((c) => c.status === 'Active').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <PauseCircle className="h-5 w-5 shrink-0 text-[#D97706]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Inactive</p>
            <p className="text-xl font-extrabold text-slate-900">
              {customers.filter((c) => c.status === 'Inactive').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Star className="h-5 w-5 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-[11px] text-[#64748B]">VIP Customers</p>
            <p className="text-xl font-extrabold text-slate-900">
              {customers.filter((c) => c.segment === 'VIP').length}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          <div className="space-y-2.5 border-b border-[#E2E8F0] p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, phone, or ID..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSegmentFilter('All')
                  setStatusFilter('All')
                  setCityFilter('All')
                  setSortBy('spent-desc')
                  setSearchQuery('')
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600 hover:text-indigo-600"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <select
                aria-label="Filter by segment"
                value={segmentFilter}
                onChange={(e) => setSegmentFilter(e.target.value as 'All' | 'VIP' | 'Regular')}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Segments</option>
                <option value="VIP">VIP</option>
                <option value="Regular">Regular</option>
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive')}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                aria-label="Filter by city"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>

              <select
                aria-label="Sort customers"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'spent-desc' | 'orders-desc' | 'name-asc')
                }
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="spent-desc">Spent: High–Low</option>
                <option value="orders-desc">Orders: High–Low</option>
                <option value="name-asc">Name: A–Z</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-3 py-3">City</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Orders</th>
                  <th className="px-3 py-3">Total Spent</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Segment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No matching customers"
                        description="No customers matched your current search or filter criteria."
                      />
                    </td>
                  </tr>
                ) : filtered.map((cust, idx) => {
                  const active = cust.id === selected.id
                  return (
                    <tr
                      key={cust.id}
                      onClick={() => setSelectedId(cust.id)}
                      className={`cursor-pointer transition-colors hover:bg-[#DBEAFE]/55 ${
                        active
                          ? 'bg-[#DBEAFE]/50'
                          : idx % 2 === 0
                            ? 'bg-white'
                            : 'bg-[#F1F5F9]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none bg-slate-800 text-[10px] font-extrabold text-white">
                            {initials(cust.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-slate-900">{cust.name}</p>
                            <p className="truncate text-[10.5px] text-[#64748B]">{cust.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[#334155]">{cust.city}</td>
                      <td className="px-3 py-3 text-[#334155]">{cust.phone}</td>
                      <td className="px-3 py-3 font-bold text-slate-900">{cust.orders}</td>
                      <td className="px-3 py-3 font-extrabold text-slate-900">
                        {formatNaira(cust.totalSpent)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                            cust.status === 'Active'
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          {cust.status}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                            cust.segment === 'VIP'
                              ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                              : 'bg-[#E2E8F0] text-[#475569]'
                          }`}
                        >
                          {cust.segment}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            <strong className="text-slate-900">{customers.length}</strong> customers
          </div>
        </section>

        {/* Right: Customer Profile Inspector */}
        <aside className="h-fit space-y-4 rounded-none border border-[#CBD5E1] bg-white p-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <UserCheck className="h-4 w-4 text-indigo-600" />
              <span>Customer Profile</span>
            </h2>
            <span
              className={`rounded-none px-2 py-0.5 text-[10px] font-bold ${
                selected.status === 'Active'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {selected.status}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-none bg-slate-800 text-sm font-extrabold text-white">
              {initials(selected.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-900">{selected.name}</p>
              <p className="truncate text-[11px] text-[#64748B]">{selected.email}</p>
            </div>
          </div>

          <dl className="space-y-1.5 border-t border-[#F1F5F9] pt-3 text-xs text-[#475569]">
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#64748B]" />
              <dd>{selected.phone}</dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#64748B]" />
              <dd>{selected.city}, Nigeria</dd>
            </div>
          </dl>

          <div className="space-y-2 border-t border-[#F1F5F9] pt-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Customer ID</span>
              <span className="font-mono font-bold text-slate-900">{selected.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Segment</span>
              <span className="font-bold text-indigo-600">{selected.segment}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Total Orders</span>
              <span className="font-extrabold text-slate-900">{selected.orders}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Total Spent</span>
              <span className="font-extrabold text-slate-900">
                {formatNaira(selected.totalSpent)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Last Order</span>
              <span className="font-semibold text-slate-900">{selected.lastOrder}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleStatus(selected)}
            className="inline-flex h-9 w-full items-center justify-center rounded-none border border-indigo-600 bg-[#EFF6FF] text-xs font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white"
          >
            {selected.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
          </button>
        </aside>
      </div>
    </div>
  )
}
