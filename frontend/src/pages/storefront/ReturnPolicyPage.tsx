import { CheckCircle2, Clock, PackageCheck, RotateCcw, ShieldAlert, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { SupportSubNav } from '../../components/support/SupportSubNav'
import {
  REFUND_TIMELINES,
  RETURN_ELIGIBILITY_ROWS,
} from '../../data/mock/support.mock'

export function ReturnPolicyPage() {
  return (
    <div className="min-h-screen w-full bg-white pb-16">
      <SupportSubNav />

      <Container className="py-8 sm:py-12">
        <div className="mb-10 max-w-3xl">
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#151B26] sm:text-3xl">
            Return &amp; Refund Policy
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
            Shop with confidence. Eligible unused items may be returned within{' '}
            <strong className="text-[#151B26]">7 calendar days of delivery</strong> for a
            replacement, store credit, or refund. Items arriving damaged, defective, or
            materially different from their listing are always covered.
          </p>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: RotateCcw, title: '7-Day Return Window', desc: 'Request a return within 7 days of confirmed doorstep delivery.' },
            { icon: PackageCheck, title: '1–2 Day QC Inspection', desc: 'Returned packages are inspected promptly at our Lagos fulfilment hub.' },
            { icon: Clock, title: 'Fast Refunds', desc: 'Instant wallet credits, 1–3 days bank transfer, or 3–7 days card reversal.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-5">
              <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#FF6B1A]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="text-sm font-semibold text-[#151B26]">{title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{desc}</p>
            </div>
          ))}
        </div>

        {/* How It Works */}
        <section className="mt-12">
          <h2 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            How to Request a Return
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Submit Request', desc: 'Open Account → My Orders or Contact Us with your order number and photos.' },
              { step: '02', title: 'Return Approval', desc: 'Our team confirms eligibility and sends drop-off or pickup instructions.' },
              { step: '03', title: 'Hub Inspection', desc: 'Return item in original packaging. QC is completed within 1–2 business days.' },
              { step: '04', title: 'Refund Issued', desc: 'Receive a replacement, instant wallet credit, or refund to your payment method.' },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-[#EAECF0] bg-white p-4">
                <p className="text-xs font-bold text-[#FF6B1A]">STEP {item.step}</p>
                <h3 className="mt-1 text-sm font-semibold text-[#151B26]">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Eligibility Matrix */}
        <section className="mt-12">
          <h2 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            Return Eligibility by Category
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-[#EAECF0]">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product Category</th>
                  <th className="px-4 py-3 font-semibold">Eligible?</th>
                  <th className="px-4 py-3 font-semibold">Window</th>
                  <th className="px-4 py-3 font-semibold">Condition Requirements</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] bg-white text-[#1F242D]">
                {RETURN_ELIGIBILITY_ROWS.map((row) => (
                  <tr key={row.category}>
                    <td className="px-4 py-3 font-semibold">{row.category}</td>
                    <td className="px-4 py-3">
                      {row.eligible ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-medium text-[#047857]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Eligible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2.5 py-0.5 font-medium text-[#B91C1C]">
                          <XCircle className="h-3.5 w-3.5" /> Non-returnable
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{row.window}</td>
                    <td className="px-4 py-3 text-[#4B5563]">{row.condition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Refund Timelines */}
        <section className="mt-12">
          <h2 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
            Refund Processing Timelines
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {REFUND_TIMELINES.map((r) => (
              <div key={r.method} className="rounded-2xl border border-[#EAECF0] bg-white p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#151B26]">{r.method}</h3>
                  <span className="text-xs font-bold text-[#FF6B1A]">{r.timeline}</span>
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">{r.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Note + CTA */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#EA580C]" />
            <div>
              <p className="text-sm font-semibold text-[#151B26]">
                Received a damaged or incorrect item?
              </p>
              <p className="text-xs text-[#6B7280]">
                Report it within 48 hours of delivery with photos or a short unboxing
                video so we can fast-track your free replacement or refund.
              </p>
            </div>
          </div>
          <Link
            to="/contact?topic=return"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B1A] px-5 text-xs font-semibold text-white hover:bg-[#E85A0D]"
          >
            Start Return Request
          </Link>
        </div>
      </Container>
    </div>
  )
}
