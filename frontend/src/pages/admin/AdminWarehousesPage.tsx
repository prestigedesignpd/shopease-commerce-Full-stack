import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Box,
  FileText,
  Info,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Warehouse,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

type WarehouseStatus = 'Active' | 'Maintenance' | 'Inactive'

interface WarehouseRecord {
  id: string
  name: string
  isPrimary?: boolean
  region: 'Nigeria' | 'China'
  city: string
  address: string
  phone: string
  email: string
  totalStock: number
  capacityUsed: number
  status: WarehouseStatus
  color: string
}

const initialWarehouses: WarehouseRecord[] = [
  {
    id: 'WH-001',
    name: 'Main Warehouse',
    isPrimary: true,
    region: 'Nigeria',
    city: 'Lagos, Nigeria',
    address: '123 Commerce Way, Ikeja, Lagos',
    phone: '+234 801 234 5678',
    email: 'warehouse@shopease.ng',
    totalStock: 45320,
    capacityUsed: 82,
    status: 'Active',
    color: '#2563EB',
  },
  {
    id: 'WH-002',
    name: 'Abuja Warehouse',
    region: 'Nigeria',
    city: 'Abuja, Nigeria',
    address: '45 Market Road, Wuse, Abuja',
    phone: '+234 802 345 6789',
    email: 'abuja.wh@shopease.ng',
    totalStock: 38760,
    capacityUsed: 71,
    status: 'Active',
    color: '#16A34A',
  },
  {
    id: 'WH-003',
    name: 'Port Harcourt Depot',
    region: 'Nigeria',
    city: 'Port Harcourt, Nigeria',
    address: '8 Logistics Ave, Port Harcourt',
    phone: '+234 803 456 7890',
    email: 'ph.depot@shopease.ng',
    totalStock: 41700,
    capacityUsed: 87,
    status: 'Active',
    color: '#7C3AED',
  },
  {
    id: 'WH-004',
    name: 'Guangzhou Holding Hub',
    region: 'China',
    city: 'Guangzhou, China',
    address: '18 Baiyun Trade Zone, Guangzhou',
    phone: '+86 20 8888 1234',
    email: 'china.hub@shopease.ng',
    totalStock: 26450,
    capacityUsed: 64,
    status: 'Active',
    color: '#FF6B1A',
  },
]

const STATUS_BADGE: Record<WarehouseStatus, string> = {
  Active: 'bg-[#DCFCE7] text-[#15803D]',
  Maintenance: 'bg-[#FEF3C7] text-[#B45309]',
  Inactive: 'bg-[#E2E8F0] text-[#475569]',
}

const WH_PALETTE = ['#2563EB', '#16A34A', '#7C3AED', '#FF6B1A', '#0F766E']

interface ApiWarehouseRow {
  id: string
  code?: string
  name: string
  country?: string
  city: string
  address: string
  contact_phone?: string | null
  is_active?: boolean
}

function mapApiWarehouse(row: ApiWarehouseRow, idx: number): WarehouseRecord {
  const isChina = row.country === 'CN'
  return {
    id: row.id,
    name: row.name,
    isPrimary: idx === 0,
    region: isChina ? 'China' : 'Nigeria',
    city: `${row.city}, ${isChina ? 'China' : 'Nigeria'}`,
    address: row.address,
    phone: row.contact_phone ?? '—',
    email: 'warehouse@shopease.ng',
    totalStock: 0,
    capacityUsed: 50,
    status: row.is_active === false ? 'Inactive' : 'Active',
    color: WH_PALETTE[idx % WH_PALETTE.length],
  }
}

export function AdminWarehousesPage() {
  const [warehouses, setWarehouses] = useState<WarehouseRecord[]>(
    env.isApiMode ? [] : initialWarehouses
  )
  const [selectedId, setSelectedId] = useState(env.isApiMode ? '' : initialWarehouses[0].id)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listWarehouses()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as ApiWarehouseRow[]).map(mapApiWarehouse)
        setWarehouses(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load warehouses from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [searchQuery, setSearchQuery] = useState('')
  const [regionFilter, setRegionFilter] = useState<'All' | 'Nigeria' | 'China'>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | WarehouseStatus>('All')

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formName, setFormName] = useState('')
  const [formRegion, setFormRegion] = useState<'Nigeria' | 'China'>('Nigeria')
  const [formCity, setFormCity] = useState('')
  const [formAddress, setFormAddress] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formStock, setFormStock] = useState(0)
  const [formCapacity, setFormCapacity] = useState(50)
  const [formStatus, setFormStatus] = useState<WarehouseStatus>('Active')

  const filtered = useMemo(() => {
    return warehouses.filter((w) => {
      if (regionFilter !== 'All' && w.region !== regionFilter) return false
      if (statusFilter !== 'All' && w.status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          w.name.toLowerCase().includes(q) ||
          w.city.toLowerCase().includes(q) ||
          w.address.toLowerCase().includes(q) ||
          w.id.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [warehouses, regionFilter, statusFilter, searchQuery])

  const selected = warehouses.find((w) => w.id === selectedId) ?? warehouses[0]
  const totalStockAll = warehouses.reduce((sum, w) => sum + w.totalStock, 0)
  const avgCapacity =
    warehouses.length > 0
      ? Math.round(warehouses.reduce((s, w) => s + w.capacityUsed, 0) / warehouses.length)
      : 0

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormRegion('Nigeria')
    setFormCity('')
    setFormAddress('')
    setFormPhone('')
    setFormEmail('')
    setFormStock(0)
    setFormCapacity(40)
    setFormStatus('Active')
    setModalOpen(true)
  }

  const openEditModal = (wh: WarehouseRecord) => {
    setEditingId(wh.id)
    setFormName(wh.name)
    setFormRegion(wh.region)
    setFormCity(wh.city)
    setFormAddress(wh.address)
    setFormPhone(wh.phone)
    setFormEmail(wh.email)
    setFormStock(wh.totalStock)
    setFormCapacity(wh.capacityUsed)
    setFormStatus(wh.status)
    setModalOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!formName.trim() || !formCity.trim()) {
      toast.error('Warehouse name and city are required.')
      return
    }
    const country = formRegion === 'China' ? 'CN' : 'NG'
    const cityOnly = formCity.trim().split(',')[0].trim()
    try {
      if (editingId) {
        if (env.isApiMode) {
          await adminApi.updateWarehouse(editingId, {
            name: formName.trim(),
            country,
            city: cityOnly,
            address: formAddress.trim() || formCity.trim(),
            contactPhone: formPhone.trim() || null,
            isActive: formStatus === 'Active',
          })
        }
        setWarehouses((prev) =>
          prev.map((w) =>
            w.id === editingId
              ? {
                  ...w,
                  name: formName.trim(),
                  region: formRegion,
                  city: formCity.trim(),
                  address: formAddress.trim(),
                  phone: formPhone.trim(),
                  email: formEmail.trim(),
                  totalStock: Math.max(0, Number(formStock) || 0),
                  capacityUsed: Math.min(100, Math.max(0, Number(formCapacity) || 0)),
                  status: formStatus,
                }
              : w
          )
        )
        toast.success(`Updated "${formName.trim()}"`)
      } else {
        if (env.isApiMode) {
          const code = `${country}-${cityOnly.slice(0, 3).toUpperCase()}-${String(
            warehouses.length + 1
          ).padStart(2, '0')}`
          const created = (await adminApi.createWarehouse({
            code,
            name: formName.trim(),
            country,
            city: cityOnly,
            address: formAddress.trim() || formCity.trim(),
            contactPhone: formPhone.trim() || null,
            isActive: formStatus === 'Active',
          })) as ApiWarehouseRow
          const mapped = mapApiWarehouse(created, warehouses.length)
          setWarehouses((prev) => [...prev, mapped])
          setSelectedId(mapped.id)
          toast.success(`Added warehouse "${mapped.name}"`)
        } else {
          const next: WarehouseRecord = {
            id: `WH-${String(warehouses.length + 1).padStart(3, '0')}`,
            name: formName.trim(),
            region: formRegion,
            city: formCity.trim(),
            address: formAddress.trim() || formCity.trim(),
            phone: formPhone.trim() || '+234 800 000 0000',
            email: formEmail.trim() || 'warehouse@shopease.ng',
            totalStock: Math.max(0, Number(formStock) || 0),
            capacityUsed: Math.min(100, Math.max(0, Number(formCapacity) || 0)),
            status: formStatus,
            color: WH_PALETTE[warehouses.length % WH_PALETTE.length],
          }
          setWarehouses((prev) => [...prev, next])
          setSelectedId(next.id)
          toast.success(`Added warehouse "${next.name}"`)
        }
      }
      setModalOpen(false)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save warehouse.')
    }
  }

  const handleDelete = async (wh: WarehouseRecord) => {
    if (warehouses.length <= 1) {
      toast.error('At least one warehouse must remain.')
      return
    }
    if (!window.confirm(`Delete warehouse "${wh.name}" from the database?`)) return
    try {
      if (env.isApiMode) {
        await adminApi.deleteWarehouse(wh.id)
      }
      const next = warehouses.filter((w) => w.id !== wh.id)
      setWarehouses(next)
      if (selectedId === wh.id && next[0]) setSelectedId(next[0].id)
      toast.success(`Deleted "${wh.name}"`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete warehouse.')
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Warehouse Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Manage Nigeria fulfilment depots and China holding hubs.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Warehouse</span>
        </button>
      </div>

      {/* 4 KPI Cards (sharp edges, clean icons without background boxes) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Warehouse className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] text-[#64748B]">Total Warehouses</p>
            <p className="text-xl font-extrabold text-slate-900">{warehouses.length}</p>
            <p className="text-[10px] text-[#94A3B8]">
              {warehouses.filter((w) => w.status === 'Active').length} active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Box className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Total Stock</p>
            <p className="text-xl font-extrabold text-slate-900">
              {totalStockAll.toLocaleString()}
            </p>
            <p className="text-[10px] font-bold text-[#16A34A]">Units stored</p>
          </div>
        </div>

        <div className="rounded-none border border-[#EAECF0] bg-white p-4">
          <p className="text-[11px] text-[#64748B]">Avg. Capacity Used</p>
          <div className="mt-1 flex items-center gap-3">
            <p className="text-xl font-extrabold text-slate-900">{avgCapacity}%</p>
            <div className="h-2.5 flex-1 overflow-hidden rounded-none bg-[#E2E8F0]">
              <div
                className="h-full rounded-none bg-indigo-600"
                style={{ width: `${avgCapacity}%` }}
              />
            </div>
          </div>
          <p className="mt-1 text-[10px] text-[#94A3B8]">Across all depots</p>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <MapPin className="h-5 w-5 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Regions Covered</p>
            <p className="text-xl font-extrabold text-slate-900">
              {new Set(warehouses.map((w) => w.city)).size}
            </p>
            <p className="text-[10px] text-[#94A3B8]">Nigeria &amp; China</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        {/* Left: Table + Stock Distribution */}
        <div className="space-y-4">
          <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
            <div className="flex flex-wrap items-center gap-2.5 border-b border-[#E2E8F0] p-3">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search warehouse, city, or ID..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-8 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by region"
                value={regionFilter}
                onChange={(e) =>
                  setRegionFilter(e.target.value as 'All' | 'Nigeria' | 'China')
                }
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Regions</option>
                <option value="Nigeria">Nigeria</option>
                <option value="China">China</option>
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | WarehouseStatus)
                }
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                    <th className="px-4 py-3">Warehouse</th>
                    <th className="px-3 py-3">Region</th>
                    <th className="px-3 py-3">Location</th>
                    <th className="px-3 py-3">Total Stock</th>
                    <th className="px-3 py-3">Capacity</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <EmptyState
                          title="No matching warehouses"
                          description="No warehouses matched your current region, status, or search filter."
                        />
                      </td>
                    </tr>
                  ) : filtered.map((wh, idx) => {
                    const isSelected = wh.id === selected.id
                    return (
                      <tr
                        key={wh.id}
                        onClick={() => setSelectedId(wh.id)}
                        className={`cursor-pointer transition-colors hover:bg-[#DBEAFE]/55 ${
                          isSelected
                            ? 'bg-[#DBEAFE]/45'
                            : idx % 2 === 0
                              ? 'bg-white'
                              : 'bg-[#F1F5F9]'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-bold text-slate-900">{wh.name}</p>
                            <p className="font-mono text-[10px] text-[#64748B]">
                              {wh.id}
                              {wh.isPrimary ? ' · Primary' : ''}
                            </p>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#334155]">
                          {wh.region}
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-medium text-[#1E293B]">{wh.city}</p>
                          <p className="text-[10.5px] text-[#64748B]">{wh.address}</p>
                        </td>
                        <td className="px-3 py-3 font-extrabold text-slate-900">
                          {wh.totalStock.toLocaleString()}
                        </td>
                        <td className="px-3 py-3">
                          <div className="w-24">
                            <span className="text-[11px] font-bold text-slate-900">
                              {wh.capacityUsed}%
                            </span>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-none bg-[#E2E8F0]">
                              <div
                                className={`h-full rounded-none ${
                                  wh.capacityUsed >= 85 ? 'bg-[#EF4444]' : 'bg-[#22C55E]'
                                }`}
                                style={{ width: `${wh.capacityUsed}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${STATUS_BADGE[wh.status]}`}
                          >
                            {wh.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div
                            className="inline-flex items-center gap-1 text-[#475569]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => openEditModal(wh)}
                              aria-label={`Edit ${wh.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(wh)}
                              aria-label={`Delete ${wh.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Stock Distribution Donut */}
          <section className="rounded-none border border-[#CBD5E1] bg-white p-5">
            <h2 className="mb-4 text-sm font-extrabold text-slate-900">
              Stock Distribution by Warehouse
            </h2>

            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={warehouses}
                      dataKey="totalStock"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={2}
                    >
                      {warehouses.map((w) => (
                        <Cell key={w.id} fill={w.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-extrabold text-slate-900">
                    {totalStockAll.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-[#64748B]">Total Stock</span>
                </div>
              </div>

              <ul className="w-full flex-1 space-y-3 text-xs">
                {warehouses.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-center justify-between border-b border-[#F1F5F9] pb-1.5 last:border-b-0"
                  >
                    <span className="flex items-center gap-2 font-semibold text-[#1E293B]">
                      <span
                        className="h-2.5 w-2.5 rounded-none"
                        style={{ backgroundColor: w.color }}
                      />
                      {w.name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {w.totalStock.toLocaleString()}{' '}
                      <span className="text-[#64748B]">
                        ({totalStockAll ? Math.round((w.totalStock / totalStockAll) * 100) : 0}%)
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Right: Selected Warehouse Details + Quick Actions */}
        <aside className="space-y-4">
          <section className="rounded-none border border-[#CBD5E1] bg-white p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Info className="h-4 w-4 text-indigo-600" />
              <span>Warehouse Details</span>
            </h2>

            <div className="flex h-24 items-center justify-center border border-[#DBEAFE] bg-[#EFF6FF] text-indigo-600">
              <Warehouse className="h-12 w-12" />
            </div>

            <div className="mt-3">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900">
                  {selected.name}
                </h3>
                {selected.isPrimary && (
                  <span className="rounded-none bg-[#DBEAFE] px-1.5 py-0.5 text-[9.5px] font-bold text-[#1D4ED8]">
                    Primary
                  </span>
                )}
              </div>
              <span
                className={`mt-1 inline-flex rounded-none px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[selected.status]}`}
              >
                {selected.status}
              </span>
            </div>

            <dl className="mt-3 space-y-2 border-t border-[#F1F5F9] pt-3 text-xs text-[#475569]">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                <div>
                  <dd className="font-semibold text-slate-900">{selected.city}</dd>
                  <dd className="text-[11px]">{selected.address}</dd>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#64748B]" />
                <dd>{selected.phone}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#64748B]" />
                <dd className="truncate">{selected.email}</dd>
              </div>
            </dl>

            <div className="mt-3 space-y-2 border-t border-[#F1F5F9] pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total Stock</span>
                <span className="font-extrabold text-slate-900">
                  {selected.totalStock.toLocaleString()}
                </span>
              </div>
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="text-[#64748B]">Capacity Used</span>
                  <span className="font-bold text-slate-900">
                    {selected.capacityUsed}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-none bg-[#E2E8F0]">
                  <div
                    className={`h-full rounded-none ${
                      selected.capacityUsed >= 85 ? 'bg-[#EF4444]' : 'bg-[#22C55E]'
                    }`}
                    style={{ width: `${selected.capacityUsed}%` }}
                  />
                </div>
              </div>
            </div>

            <Link
              to="/admin/inventory"
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1 rounded-none border border-[#CBD5E1] text-xs font-bold text-slate-900 hover:border-indigo-600 hover:text-indigo-600"
            >
              <span>View Warehouse Inventory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section className="rounded-none border border-[#CBD5E1] bg-white p-4">
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <Zap className="h-4 w-4 text-indigo-600" />
              <span>Quick Actions</span>
            </h3>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => openEditModal(selected)}
                className="flex w-full items-center gap-2 rounded-none border border-[#E2E8F0] px-3 py-2 font-semibold text-[#1E293B] hover:border-indigo-600 hover:text-indigo-600"
              >
                <Pencil className="h-3.5 w-3.5 text-indigo-600" />
                <span>Edit Selected Warehouse</span>
              </button>
              <Link
                to="/admin/inventory"
                className="flex items-center gap-2 rounded-none border border-[#E2E8F0] px-3 py-2 font-semibold text-[#1E293B] hover:border-indigo-600 hover:text-indigo-600"
              >
                <FileText className="h-3.5 w-3.5 text-indigo-600" />
                <span>Manage Stock Levels</span>
              </Link>
            </div>
          </section>
        </aside>
      </div>

      {/* Add / Edit Warehouse Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Warehouse' : 'Add Warehouse'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-none border border-[#CBD5E1] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-800 px-5 py-3 text-white">
              <h2 className="text-sm font-extrabold">
                {editingId ? 'Edit Warehouse' : 'Add Warehouse'}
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

            <div className="space-y-3.5 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Warehouse Name *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Kano Distribution Hub"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Region</label>
                  <select
                    value={formRegion}
                    onChange={(e) => setFormRegion(e.target.value as 'Nigeria' | 'China')}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Nigeria">Nigeria</option>
                    <option value="China">China</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as WarehouseStatus)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">City / Country *</label>
                <input
                  type="text"
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  placeholder="Kano, Nigeria"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Street address"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+234..."
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="hub@shopease.ng"
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Total Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value) || 0)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Capacity Used (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formCapacity}
                    onChange={(e) => setFormCapacity(Number(e.target.value) || 0)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 font-bold"
                  />
                </div>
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
                {editingId ? 'Save Changes' : 'Create Warehouse'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
