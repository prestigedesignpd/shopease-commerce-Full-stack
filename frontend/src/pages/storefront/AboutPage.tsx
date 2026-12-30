import {
  ArrowRight,
  Globe2,
  MapPin,
  PackageCheck,
  Plane,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { SUPPORT_HUBS } from '../../data/mock/support.mock'

const pillars = [
  {
    icon: Globe2,
    title: 'Direct China Sourcing',
    desc: 'Affordable products sourced directly from vetted suppliers in Guangzhou and Yiwu, consolidated for reliable air and sea freight.',
  },
  {
    icon: Truck,
    title: 'Local Nigeria Fulfilment',
    desc: 'Fast-moving essentials stocked in our Lagos fulfilment hub for 1–4 business day delivery across major Nigerian cities.',
  },
  {
    icon: ShieldCheck,
    title: 'Pay in Naira, Server-Verified',
    desc: 'Checkout safely in Nigerian Naira (NGN) via Paystack. Every payment and exchange rate is verified and locked on order confirmation.',
  },
  {
    icon: PackageCheck,
    title: 'End-to-End Traceability',
    desc: 'From supplier purchasing and warehouse QC to customs clearance and doorstep drop-off, every milestone stays traceable.',
  },
] as const

const stats = [
  { value: '36 + FCT', label: 'States Covered Nationwide' },
  { value: '1–4 Days', label: 'Local Nigeria Stock ETA' },
  { value: '7–21 Days', label: 'China Air Freight ETA' },
  { value: '7-Day', label: 'Return Policy Window' },
] as const

export function AboutPage() {
  return (
    <div className="min-h-screen w-full bg-white pb-16">
      {/* Hero */}
      <section className="border-b border-[#EAECF0] bg-gradient-to-br from-[#FFF7F2] via-white to-[#F8FAFC] py-12 sm:py-16">
        <Container className="max-w-5xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4EC] px-3 py-1 text-xs font-semibold text-[#FF6B1A]">
            <Plane className="h-3.5 w-3.5" aria-hidden="true" />
            <span>China-to-Nigeria Cross-Border Commerce</span>
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#151B26] sm:text-4xl">
            About ShopEase
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
            ShopEase bridges trusted global sourcing from China with fast local Nigerian
            delivery — making quality electronics, fashion, home essentials, and everyday
            goods accessible in Nigerian Naira with transparent pricing and tracking.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/products"
              className="inline-flex h-10 items-center gap-1.5 rounded-sm bg-[#FF6B1A] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#E85A0D]"
            >
              <span>Shop All Products</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/shipping"
              className="inline-flex h-10 items-center rounded-sm border border-[#D1D5DB] bg-white px-5 text-xs font-semibold text-[#151B26] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
            >
              How Shipping Works
            </Link>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        {/* Stats Row */}
        <div className="mb-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-md border border-[#EAECF0] bg-[#F8FAFC] p-4 text-center"
            >
              <p className="text-xl font-bold text-[#151B26] sm:text-2xl">{s.value}</p>
              <p className="mt-1 text-xs text-[#6B7280]">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Core Pillars */}
        <section className="mb-12">
          <h2 className="mb-5 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            How We Serve Nigerian Shoppers
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {pillars.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-md border border-[#EAECF0] bg-white p-5"
              >
                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[#FFF4EC] text-[#FF6B1A]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-sm font-semibold text-[#151B26]">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Hubs */}
        <section className="mb-12">
          <h2 className="mb-5 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            Our Logistics &amp; Support Hubs
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {SUPPORT_HUBS.map((hub) => (
              <div
                key={hub.name}
                className="rounded-md border border-[#EAECF0] bg-[#F8FAFC] p-5"
              >
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#151B26]">{hub.name}</h3>
                    <p className="mt-1 text-xs text-[#374151]">{hub.address}</p>
                    <p className="mt-1 text-[11px] font-medium text-[#6B7280]">{hub.hours}</p>
                    <p className="mt-1 text-[11px] text-[#6B7280]">{hub.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-md border border-[#EAECF0] bg-[#111827] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold">Have questions or bulk sourcing needs?</h2>
            <p className="mt-1 text-xs text-white/75">
              Reach our support team or browse our Help Centre for shipping, customs, and return guides.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/help"
              className="inline-flex h-9 items-center rounded-sm border border-white/25 px-4 text-xs font-medium text-white hover:bg-white/10"
            >
              Help Centre
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-9 items-center rounded-sm bg-[#FF6B1A] px-4 text-xs font-semibold text-white hover:bg-[#E85A0D]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </Container>
    </div>
  )
}
