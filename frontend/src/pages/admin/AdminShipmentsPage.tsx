import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Package,
  Plane,
  Plus,
  Search,
  Ship,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { exportRowsToCsv } from '../../utils/csv'

type ShipmentStatus = 'Pending' | 'Customs Clearance' | 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Delayed'
type Carrier = 'DHL' | 'FedEx' | 'Aramex' | 'Speedaf'
type FreightMode = 'Air Freight' | 'Sea Freight' | 'Local Dispatch'

interface ShipmentRow {
  id: string
  orderId: string
  customer: string
  carrier: Carrier
  mode: FreightMode
  originHub: string
  destinationHub: string
  trackingNumber: string
  weightKg: number
  status: ShipmentStatus
  location: string
  eta: string
  address: string
}

const ALL_STATUSES: ShipmentStatus[] = [
  'Pending',
  'Customs Clearance',
  'In Transit',
  'Out for Delivery',
  'Delayed',
  'Delivered',
]

const initialShipments: ShipmentRow[] = [
  { id: 'SHP-1001', orderId: '#SH-1001', customer: 'Chinelo Okafor', carrier: 'DHL', mode: 'Air Freight', originHub: 'Guangzhou, CN', destinationHub: 'Lagos Hub, NG', trackingNumber: 'DHL78451236', weightKg: 2.4, status: 'In Transit', location: 'Lagos', eta: 'Nov 7', address: '123 Commerce Way, Lagos, Nigeria' },
  { id: 'SHP-1002', orderId: '#SH-1002', customer: 'Adekunle James', carrier: 'FedEx', mode: 'Local Dispatch', originHub: 'Lagos Warehouse', destinationHub: 'Abuja Hub', trackingNumber: 'FX98765432', weightKg: 1.1, status: 'Delivered', location: 'Abuja', eta: 'Nov 4', address: '25 Wuse Zone 5, Abuja, Nigeria' },
  { id: 'SHP-1003', orderId: '#SH-1003', customer: 'Zainab Mohammed', carrier: 'Aramex', mode: 'Air Freight', originHub: 'Yiwu, CN', destinationHub: 'Kaduna Depot', trackingNumber: 'AR56789012', weightKg: 3.8, status: 'Customs Clearance', location: 'Kaduna', eta: 'Nov 8', address: '8 Ahmadu Bello Way, Kaduna' },
  { id: 'SHP-1004', orderId: '#SH-1004', customer: 'Emeka Nwosu', carrier: 'Speedaf', mode: 'Sea Freight', originHub: 'Shenzhen, CN', destinationHub: 'PH Depot, NG', trackingNumber: 'SF20251107745NG', weightKg: 8.5, status: 'In Transit', location: 'Port Harcourt', eta: 'Nov 9', address: '14 Aba Road, Port Harcourt' },
  { id: 'SHP-1005', orderId: '#SH-1005', customer: 'Ifeoma Daniels', carrier: 'FedEx', mode: 'Local Dispatch', originHub: 'Lagos Warehouse', destinationHub: 'Lekki Zone', trackingNumber: 'FX32109876', weightKg: 0.9, status: 'Out for Delivery', location: 'Lagos', eta: 'Today', address: '9 Admiralty Way, Lekki, Lagos' },
  { id: 'SHP-1006', orderId: '#SH-1006', customer: 'Tunde Adebayo', carrier: 'Aramex', mode: 'Local Dispatch', originHub: 'Lagos Warehouse', destinationHub: 'Ibadan Depot', trackingNumber: 'AR87654321', weightKg: 1.6, status: 'Pending', location: 'Ibadan', eta: 'Nov 8', address: '3 Bodija Estate, Ibadan' },
  { id: 'SHP-1007', orderId: '#SH-1007', customer: 'Ruth Okoro', carrier: 'DHL', mode: 'Air Freight', originHub: 'Guangzhou, CN', destinationHub: 'Kano Hub', trackingNumber: 'DHL65432109', weightKg: 4.2, status: 'Delayed', location: 'Kano', eta: 'Nov 10', address: '22 Zoo Road, Kano' },
]

const statusStyles: Record<ShipmentStatus, string> = {
  Pending: 'border border-amber-300 bg-amber-50 text-amber-800',
  'Customs Clearance': 'border border-violet-300 bg-violet-50 text-violet-800',
  'In Transit': 'border border-indigo-400 bg-indigo-600 text-white shadow-2xs',
  'Out for Delivery': 'border border-sky-300 bg-sky-100 text-sky-900',
  Delivered: 'border border-emerald-300 bg-emerald-100 text-emerald-800',
  Delayed: 'border border-rose-300 bg-rose-100 text-rose-800',
}

const statusSelectStyles: Record<ShipmentStatus, string> = {
  Pending: 'border-amber-400 bg-amber-50 text-amber-900',
  'Customs Clearance': 'border-violet-400 bg-violet-50 text-violet-900',
  'In Transit': 'border-indigo-700 bg-indigo-600 text-white',
  'Out for Delivery': 'border-sky-400 bg-sky-50 text-sky-900',
  Delivered: 'border-emerald-400 bg-emerald-50 text-emerald-900',
  Delayed: 'border-rose-400 bg-rose-50 text-rose-900',
}

const carrierBadge: Record<Carrier, string> = {
  DHL: 'bg-[#FFCC00] text-[#D40511]',
  FedEx: 'bg-[#4D148C] text-white',
  Aramex: 'bg-[#DC2626] text-white',
  Speedaf: 'bg-slate-800 text-white',
}

function getStageIndex(status: ShipmentStatus): number {
  if (status === 'Pending') return 0
  if (status === 'Customs Clearance') return 1
  if (status === 'In Transit' || status === 'Delayed') return 2
  if (status === 'Out for Delivery') return 3
  return 4
}

function mapShipmentStatusToApi(status: ShipmentStatus): string {
  if (status === 'Customs Clearance') return 'customs_clearance'
  if (status === 'In Transit') return 'in_transit'
  if (status === 'Out for Delivery') return 'out_for_delivery'
  if (status === 'Delivered') return 'delivered'
  if (status === 'Delayed') return 'delayed'
  return 'preparing'
}

function mapShipmentStatusFromApi(raw?: string | null): ShipmentStatus {
  if (raw === 'customs_clearance') return 'Customs Clearance'
  if (raw === 'in_transit') return 'In Transit'
  if (raw === 'out_for_delivery' || raw === 'arrived_nigeria') return 'Out for Delivery'
  if (raw === 'delivered') return 'Delivered'
  if (raw === 'delayed') return 'Delayed'
  return 'Pending'
}

interface ApiShipmentRow {
  id: string
  shipment_ref: string
  carrier?: string | null
  mode?: string | null
  weight_kg?: number | null
  status?: string | null
  estimated_arrival_at?: string | null
  origin?: { name?: string; country?: string } | Array<{ name?: string; country?: string }> | null
  destination?: { name?: string; country?: string } | Array<{ name?: string; country?: string }> | null
}

function mapApiShipment(row: ApiShipmentRow): ShipmentRow {
  const origin = Array.isArray(row.origin) ? row.origin[0] : row.origin
  const dest = Array.isArray(row.destination) ? row.destination[0] : row.destination
  const rawCarrier = String(row.carrier ?? 'Speedaf')
  const carrier: Carrier =
    rawCarrier === 'DHL' || rawCarrier === 'FedEx' || rawCarrier === 'Aramex' || rawCarrier === 'Speedaf'
      ? rawCarrier
      : 'Speedaf'
  const mode: FreightMode =
    row.mode === 'sea' ? 'Sea Freight' : row.mode === 'local' ? 'Local Dispatch' : 'Air Freight'
  return {
    id: row.id,
    orderId: row.shipment_ref,
    customer: 'Consolidated Batch',
    carrier,
    mode,
    originHub: origin?.name ?? 'Guangzhou, CN',
    destinationHub: dest?.name ?? 'Lagos Hub',
    trackingNumber: row.shipment_ref,
    weightKg: Number(row.weight_kg ?? 1),
    status: mapShipmentStatusFromApi(row.status),
    location: dest?.name ?? 'Lagos',
    eta: row.estimated_arrival_at
      ? new Date(row.estimated_arrival_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : 'TBD',
    address: dest?.name ?? 'Lagos, Nigeria',
  }
}

export function AdminShipmentsPage() {
  const [shipments, setShipments] = useState<ShipmentRow[]>(
    env.isApiMode ? [] : initialShipments
  )
  const [selectedId, setSelectedId] = useState(env.isApiMode ? '' : initialShipments[0].id)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listShipments()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as ApiShipmentRow[]).map(mapApiShipment)
        setShipments(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load shipments from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [statusFilter, setStatusFilter] = useState<'All' | ShipmentStatus>('All')
  const [carrierFilter, setCarrierFilter] = useState<'All' | Carrier>('All')
  const [modeFilter, setModeFilter] = useState<'All' | FreightMode>('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  // New shipment form
  const [newOrderId, setNewOrderId] = useState('#SH-1008')
  const [newCustomer, setNewCustomer] = useState('')
  const [newCarrier, setNewCarrier] = useState<Carrier>('DHL')
  const [newMode, setNewMode] = useState<FreightMode>('Air Freight')
  const [newOrigin, setNewOrigin] = useState('Guangzhou, CN')
  const [newLocation, setNewLocation] = useState('Lagos')
  const [newEta, setNewEta] = useState('Nov 15')
  const [newWeight, setNewWeight] = useState('1.5')

  const locations = useMemo(
    () => Array.from(new Set(shipments.map((s) => s.location))).sort(),
    [shipments]
  )

  const filtered = useMemo(() => {
    return shipments.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false
      if (carrierFilter !== 'All' && s.carrier !== carrierFilter) return false
      if (modeFilter !== 'All' && s.mode !== modeFilter) return false
      if (locationFilter !== 'All' && s.location !== locationFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          s.id.toLowerCase().includes(q) ||
          s.orderId.toLowerCase().includes(q) ||
          s.trackingNumber.toLowerCase().includes(q) ||
          s.customer.toLowerCase().includes(q) ||
          s.originHub.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [shipments, statusFilter, carrierFilter, modeFilter, locationFilter, searchQuery])

  const selected = shipments.find((s) => s.id === selectedId) ?? shipments[0]

  const counts = useMemo(
    () => ({
      total: shipments.length,
      inTransit: shipments.filter((s) => s.status === 'In Transit').length,
      delivered: shipments.filter((s) => s.status === 'Delivered').length,
      pending: shipments.filter((s) => s.status === 'Pending' || s.status === 'Customs Clearance').length,
      delayed: shipments.filter((s) => s.status === 'Delayed').length,
    }),
    [shipments]
  )

  const updateStatus = async (id: string, nextStatus: ShipmentStatus) => {
    try {
      if (env.isApiMode) {
        await adminApi.updateShipmentStatus(id, { status: mapShipmentStatusToApi(nextStatus) })
      }
      setShipments((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s))
      )
      toast.success(`Shipment status updated to ${nextStatus}`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update shipment status.')
    }
  }

  const handleCreateShipment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!newCustomer.trim()) {
      toast.error('Please enter customer name.')
      return
    }
    const trackingRef = `${newCarrier.slice(0, 2).toUpperCase()}${Math.floor(10000000 + Math.random() * 89999999)}`
    try {
      if (env.isApiMode) {
        const created = (await adminApi.createShipment({
          shipmentRef: trackingRef,
          carrier: newCarrier,
          mode: newMode === 'Sea Freight' ? 'sea' : newMode === 'Local Dispatch' ? 'local' : 'air',
          weightKg: Math.max(0.1, Number(newWeight) || 1),
        })) as ApiShipmentRow
        const mapped = mapApiShipment(created)
        setShipments((prev) => [mapped, ...prev])
        setSelectedId(mapped.id)
        setNewCustomer('')
        setCreateOpen(false)
        toast.success(`Created shipment ${mapped.trackingNumber}`)
        return
      }
      const nextNum = 1001 + shipments.length
      const created: ShipmentRow = {
        id: `SHP-${nextNum}`,
        orderId: newOrderId.trim() || `#SH-${nextNum}`,
        customer: newCustomer.trim(),
        carrier: newCarrier,
        mode: newMode,
        originHub: newOrigin.trim() || 'Lagos Warehouse',
        destinationHub: `${newLocation} Hub`,
        trackingNumber: trackingRef,
        weightKg: Math.max(0.1, Number(newWeight) || 1),
        status: 'In Transit',
        location: newLocation,
        eta: newEta.trim() || 'TBD',
        address: `${newLocation}, Nigeria`,
      }
      setShipments((prev) => [created, ...prev])
      setSelectedId(created.id)
      setNewCustomer('')
      setCreateOpen(false)
      toast.success(`Created shipment ${created.id} (${created.trackingNumber})`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to create shipment.')
    }
  }

  const handleExportCsv = () => {
    exportRowsToCsv(
      `shopease-shipments-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Shipment #', 'Order #', 'Customer', 'Carrier', 'Mode', 'Origin', 'Destination', 'Tracking #', 'Weight (kg)', 'Status', 'ETA'],
      filtered.map((s) => [
        s.id,
        s.orderId,
        s.customer,
        s.carrier,
        s.mode,
        s.originHub,
        s.destinationHub,
        s.trackingNumber,
        s.weightKg,
        s.status,
        s.eta,
      ])
    )
    toast.success(`Exported ${filtered.length} shipments to CSV`)
  }

  const activeStage = getStageIndex(selected.status)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Shipments &amp; Fulfilment
          </h1>
          <p className="text-xs text-slate-500">
            Coordinate China-to-Nigeria consolidated freight, customs clearance, and local dispatch.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-indigo-600"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Create Shipment</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {[
          { label: 'Total Shipments', value: counts.total, icon: Package, color: 'text-slate-700' },
          { label: 'In Transit', value: counts.inTransit, icon: Truck, color: 'text-indigo-600' },
          { label: 'Delivered', value: counts.delivered, icon: CheckCircle2, color: 'text-emerald-600' },
          { label: 'Pending / Customs', value: counts.pending, icon: Clock, color: 'text-amber-600' },
          { label: 'Delayed', value: counts.delayed, icon: AlertCircle, color: 'text-rose-600' },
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
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <section className="overflow-hidden rounded-none border border-slate-300 bg-white">
          <div className="space-y-2.5 border-b border-slate-200 p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search shipment, order, tracking #, hub, or customer..."
                  className="h-9 w-full rounded-none border border-slate-300 bg-slate-50 pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All')
                  setCarrierFilter('All')
                  setModeFilter('All')
                  setLocationFilter('All')
                  setSearchQuery('')
                }}
                className="inline-flex h-9 items-center gap-1.5 border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-indigo-600"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ShipmentStatus)}
                className="h-9 border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Statuses</option>
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by freight mode"
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'All' | FreightMode)}
                className="h-9 border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Modes</option>
                <option value="Air Freight">Air Freight</option>
                <option value="Sea Freight">Sea Freight</option>
                <option value="Local Dispatch">Local Dispatch</option>
              </select>

              <select
                aria-label="Filter by carrier"
                value={carrierFilter}
                onChange={(e) => setCarrierFilter(e.target.value as 'All' | Carrier)}
                className="h-9 border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Carriers</option>
                <option value="DHL">DHL</option>
                <option value="FedEx">FedEx</option>
                <option value="Aramex">Aramex</option>
                <option value="Speedaf">Speedaf</option>
              </select>

              <select
                aria-label="Filter by destination city"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="h-9 border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Destinations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-800 text-[11px] font-bold tracking-wide text-slate-100 uppercase">
                  <th className="px-4 py-3">Shipment</th>
                  <th className="px-3 py-3">Route &amp; Mode</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Carrier</th>
                  <th className="px-3 py-3">Tracking #</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">ETA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No matching shipments"
                        description="Try clearing your status, carrier, mode, or location filters."
                        actionLabel="Reset Filters"
                        onAction={() => {
                          setStatusFilter('All')
                          setCarrierFilter('All')
                          setModeFilter('All')
                          setLocationFilter('All')
                          setSearchQuery('')
                        }}
                      />
                    </td>
                  </tr>
                ) : filtered.map((row, idx) => {
                  const active = row.id === selected.id
                  const ModeIcon =
                    row.mode === 'Air Freight'
                      ? Plane
                      : row.mode === 'Sea Freight'
                        ? Ship
                        : Truck
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition-colors hover:bg-indigo-50/70 ${
                        active
                          ? 'bg-indigo-50'
                          : idx % 2 === 0
                            ? 'bg-white'
                            : 'bg-slate-50/80'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-indigo-700">{row.id}</p>
                        <p className="text-[10.5px] text-slate-500">{row.orderId} · {row.weightKg}kg</p>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <ModeIcon className="h-3.5 w-3.5 text-indigo-600" />
                          <span>{row.mode}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                          {row.originHub} → {row.destinationHub}
                        </p>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-900">{row.customer}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 text-[10px] font-extrabold ${carrierBadge[row.carrier]}`}
                        >
                          {row.carrier}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-slate-700">
                        {row.trackingNumber}
                      </td>
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Status for ${row.id}`}
                          value={row.status}
                          onChange={(e) => updateStatus(row.id, e.target.value as ShipmentStatus)}
                          className={`h-7 border px-2 text-[10.5px] font-bold focus:outline-none ${statusSelectStyles[row.status]}`}
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3 font-bold text-slate-900">{row.eta}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            <strong className="text-slate-900">{shipments.length}</strong> shipments
          </div>
        </section>

        {/* Right: Fulfilment Inspector */}
        <aside className="h-fit overflow-hidden rounded-none border border-slate-300 bg-white">
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
            <Truck className="h-4 w-4" />
            <span>Fulfilment Details</span>
          </div>

          <div className="space-y-4 p-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">{selected.id}</h2>
                <p className="text-[11px] text-slate-500">
                  Order {selected.orderId} · {selected.mode}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10.5px] font-bold ${statusStyles[selected.status]}`}>
                {selected.status === 'In Transit' && (
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                )}
                {selected.status}
              </span>
            </div>

            {/* 5-step milestone bar */}
            <div className="space-y-2 border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                <span>{selected.originHub}</span>
                <span>{selected.destinationHub}</span>
              </div>
              <div className="h-2 w-full bg-slate-200">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, ((activeStage + 1) / 5) * 100)}%` }}
                />
              </div>
              <div className="grid grid-cols-5 text-center text-[9.5px]">
                {['Packed', 'Customs', 'In Transit', 'Out', 'Delivered'].map((stage, idx) => {
                  const done = idx <= activeStage
                  return (
                    <div key={stage} className="flex flex-col items-center gap-1">
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center ${
                          done ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-white text-slate-400'
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={2.75} />
                      </span>
                      <span className={done ? 'font-bold text-slate-900' : 'text-slate-400'}>
                        {stage}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2 border border-slate-200 bg-white p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 text-[10px] font-extrabold ${carrierBadge[selected.carrier]}`}>
                  {selected.carrier}
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {selected.trackingNumber}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600">
                <span>Parcel Weight</span>
                <strong className="text-slate-900">{selected.weightKg} kg</strong>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600">
                <span>Estimated Arrival</span>
                <strong className="text-slate-900">{selected.eta}</strong>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                Update Fulfilment Stage
              </label>
              <select
                value={selected.status}
                onChange={(e) => updateStatus(selected.id, e.target.value as ShipmentStatus)}
                className={`h-9 w-full border px-3 text-xs font-bold focus:outline-none ${statusSelectStyles[selected.status]}`}
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-white text-slate-900">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-slate-200 pt-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-slate-900">
                <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                <span>Recipient Address</span>
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                <strong className="text-slate-800">{selected.customer}</strong>
                <span className="block">{selected.address}</span>
              </p>
            </div>

            <Link
              to="/track-order"
              className="inline-flex h-9 w-full items-center justify-center gap-1 border border-slate-300 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
            >
              <span>View Public Tracking Page</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      </div>

      {/* Create Shipment Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">Create Shipment</h2>
              <button type="button" onClick={() => setCreateOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateShipment} className="space-y-3 p-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Order #</label>
                  <input
                    type="text"
                    value={newOrderId}
                    onChange={(e) => setNewOrderId(e.target.value)}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block font-bold text-slate-800">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Carrier</label>
                  <select
                    value={newCarrier}
                    onChange={(e) => setNewCarrier(e.target.value as Carrier)}
                    className="h-9 w-full border border-slate-300 bg-white px-2.5"
                  >
                    <option value="DHL">DHL</option>
                    <option value="FedEx">FedEx</option>
                    <option value="Aramex">Aramex</option>
                    <option value="Speedaf">Speedaf</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Freight Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as FreightMode)}
                    className="h-9 w-full border border-slate-300 bg-white px-2.5"
                  >
                    <option value="Air Freight">Air Freight</option>
                    <option value="Sea Freight">Sea Freight</option>
                    <option value="Local Dispatch">Local Dispatch</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Origin Hub</label>
                  <input
                    type="text"
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value)}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-800">Destination City</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block font-bold text-slate-800">ETA</label>
                  <input
                    type="text"
                    value={newEta}
                    onChange={(e) => setNewEta(e.target.value)}
                    className="h-9 w-full border border-slate-300 px-3"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-9 border border-slate-300 px-4 font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700"
                >
                  Create Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
