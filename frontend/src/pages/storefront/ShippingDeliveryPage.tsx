import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  MapPin,
  Package,
  Plane,
  ShieldCheck,
  Ship,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { SupportSubNav } from '../../components/support/SupportSubNav'
import {
  FREIGHT_TIMELINE_STEPS,
  SHIPPING_ZONES,
} from '../../data/mock/support.mock'
import { formatNaira } from '../../utils/currency'

export function ShippingDeliveryPage() {
  const [selectedZoneId, setSelectedZoneId] = useState(SHIPPING_ZONES[0].id)
  const [weightKg, setWeightKg] = useState(1)
  const [mode, setMode] = useState<'local' | 'air'>('air')

  const selectedZone = useMemo(
    () => SHIPPING_ZONES.find((z) => z.id === selectedZoneId) ?? SHIPPING_ZONES[0],
    [selectedZoneId]
  )

  const estimatedFee =
    mode === 'local'
      ? selectedZone.localFeeNgn
      : Math.round(selectedZone.airFeePerKgNgn * Math.max(0.5, weightKg))

  return (
    <div className="min-h-screen w-full bg-white pb-16">
      <SupportSubNav />

      <Container className="py-8 sm:py-12">
        {/* Intro */}
        <div className="mb-10 max-w-3xl">
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#151B26] sm:text-3xl">
            Shipping &amp; Delivery Information
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
            ShopEase connects direct sourcing from China with local Nigerian fulfilment.
            Every product clearly displays its origin, freight mode, and estimated
            delivery window. Final shipping fees are confirmed server-side at checkout.
          </p>
        </div>

        {/* 3 Mode Comparison Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: Truck,
              title: 'Nigeria Warehouse Stock',
              eta: '1–4 business days',
              badge: 'Fastest',
              accent: 'bg-[#ECFDF5] text-[#047857]',
              points: [
                'Dispatched locally from Lagos fulfilment hub',
                'Same-day processing for orders before 2:00 PM',
                'Ideal for everyday essentials & urgent gifts',
              ],
            },
            {
              icon: Plane,
              title: 'China Air Freight',
              eta: '7–21 days',
              badge: 'Most Popular',
              accent: 'bg-[#FFF4EC] text-[#FF6B1A]',
              points: [
                'Consolidated weekly flights from Guangzhou/Yiwu',
                'Customs clearance handled end-to-end',
                'Best for gadgets, fashion, beauty & accessories',
              ],
            },
            {
              icon: Ship,
              title: 'China Sea Freight',
              eta: '35–55 days',
              badge: 'Heavy Cargo',
              accent: 'bg-[#EEF2FF] text-[#4338CA]',
              points: [
                'Economical shipping for bulky home & kitchen items',
                'Full container consolidation with port clearing',
                'Tracked milestones until Lagos hub arrival',
              ],
            },
          ].map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="flex flex-col rounded-2xl border border-[#EAECF0] bg-white p-5"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${card.accent}`}>
                    {card.badge}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#151B26]">{card.title}</h2>
                <p className="mt-1 text-lg font-bold text-[#111827]">{card.eta}</p>
                <ul className="mt-3 space-y-2 text-xs text-[#4B5563]">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        {/* Interactive Estimator */}
        <section className="mt-10 rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-4">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26]">
                  Delivery Fee &amp; ETA Estimator
                </h2>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Preview indicative estimates by Nigerian region and weight (actual
                  checkout total confirmed by backend).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="ship-zone" className="mb-1.5 block text-xs font-medium text-[#374151]">
                    Destination Zone
                  </label>
                  <select
                    id="ship-zone"
                    value={selectedZoneId}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
                  >
                    {SHIPPING_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.zone}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ship-mode" className="mb-1.5 block text-xs font-medium text-[#374151]">
                    Fulfilment Mode
                  </label>
                  <select
                    id="ship-mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as 'local' | 'air')}
                    className="h-10 w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:outline-none"
                  >
                    <option value="local">Nigeria Stock (Local)</option>
                    <option value="air">China Air Freight</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ship-weight" className="mb-1.5 block text-xs font-medium text-[#374151]">
                    Est. Weight (kg)
                  </label>
                  <input
                    id="ship-weight"
                    type="number"
                    min={0.5}
                    max={50}
                    step={0.5}
                    disabled={mode === 'local'}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 0.5)}
                    className="h-10 w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-xs text-[#1F242D] disabled:bg-[#F3F4F6] disabled:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>

              <p className="flex items-start gap-1.5 text-[11px] text-[#6B7280]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" />
                <span>States covered: {selectedZone.states.join(', ')}</span>
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#EAECF0] bg-white p-5">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] uppercase">
                  Estimated Shipping Fee
                </p>
                <p className="mt-1 text-3xl font-bold text-[#111827]">
                  {formatNaira(estimatedFee)}
                </p>
                <p className="mt-2 text-xs text-[#4B5563]">
                  Estimated arrival:{' '}
                  <strong className="text-[#151B26]">
                    {mode === 'local' ? selectedZone.localEta : selectedZone.airEta}
                  </strong>
                </p>
              </div>
              <Link
                to="/track-order"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#111827] text-xs font-semibold text-white hover:bg-[#1F2937]"
              >
                <Package className="h-4 w-4" />
                <span>Track an Existing Order</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Freight Milestone Flow */}
        <section className="mt-12">
          <h2 className="mb-5 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            How China-to-Nigeria Fulfilment Works
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FREIGHT_TIMELINE_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex gap-3 rounded-2xl border border-[#EAECF0] bg-white p-4"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF4EC] text-xs font-bold text-[#FF6B1A]">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#151B26]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Regional Rate Table */}
        <section className="mt-12">
          <h2 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            Delivery Zones &amp; Indicative Rates
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-[#EAECF0]">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Zone</th>
                  <th className="px-4 py-3 font-semibold">Nigeria Stock ETA</th>
                  <th className="px-4 py-3 font-semibold">China Air ETA</th>
                  <th className="px-4 py-3 font-semibold">China Sea ETA</th>
                  <th className="px-4 py-3 font-semibold">Local Fee (from)</th>
                  <th className="px-4 py-3 font-semibold">Air Rate / kg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] bg-white text-[#1F242D]">
                {SHIPPING_ZONES.map((z) => (
                  <tr key={z.id} className="hover:bg-[#FFFBF8]">
                    <td className="px-4 py-3 font-semibold">{z.zone}</td>
                    <td className="px-4 py-3">{z.localEta}</td>
                    <td className="px-4 py-3">{z.airEta}</td>
                    <td className="px-4 py-3">{z.seaEta}</td>
                    <td className="px-4 py-3 font-medium">{formatNaira(z.localFeeNgn)}</td>
                    <td className="px-4 py-3 font-medium">{formatNaira(z.airFeePerKgNgn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#E0E7FF] bg-[#EEF2FF]/60 p-4 text-xs text-[#312E81]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4338CA]" />
          <p>
            <strong>Partial Fulfilment Notice:</strong> Orders containing both
            Nigeria-stocked and China-sourced items may arrive in separate deliveries so
            you receive locally available items faster at no extra surprise charge.
          </p>
        </div>
      </Container>
    </div>
  )
}
