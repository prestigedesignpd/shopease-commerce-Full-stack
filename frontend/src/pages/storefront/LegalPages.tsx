import { FileText, Printer, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { SupportSubNav } from '../../components/support/SupportSubNav'

interface LegalSection {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

const termsSections: LegalSection[] = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    paragraphs: [
      'By accessing or using the ShopEase platform (website, storefront, or account services), you agree to be bound by these Terms of Service and all applicable Nigerian laws and regulations. If you do not agree with any part of these terms, please do not use our services.',
    ],
  },
  {
    id: 'account',
    title: '2. Your Account & Security',
    paragraphs: [
      'To place orders or track deliveries, you may create a ShopEase customer account. You are responsible for maintaining the confidentiality of your login credentials and for all activities occurring under your account.',
    ],
    bullets: [
      'Provide accurate, current, and complete contact and delivery information.',
      'Notify ShopEase immediately of any unauthorized access or security breach.',
      'ShopEase reserves the right to suspend accounts involved in fraud or policy abuse.',
    ],
  },
  {
    id: 'sourcing',
    title: '3. Cross-Border Sourcing & Product Origins',
    paragraphs: [
      'ShopEase offers both locally stocked products held in Nigeria and cross-border products sourced from suppliers in China. Each product listing displays its source and estimated delivery window.',
      'Customer orders and supplier purchasing orders are processed separately. One consolidated international shipment may carry items for multiple customer orders, and a single customer order may be fulfilled in partial shipments.',
    ],
  },
  {
    id: 'pricing',
    title: '4. Pricing, Currency & Exchange Rates',
    paragraphs: [
      'All displayed prices are in Nigerian Naira (NGN ₦). Prices for China-sourced items incorporate reference exchange rates recorded at the time of checkout. Once an order is paid and confirmed, the applied exchange rate and order total are locked and will not change retroactively.',
      'Final order totals—including shipping fees, applicable discounts, and promo codes—are always calculated and verified by the ShopEase backend server.',
    ],
  },
  {
    id: 'payments',
    title: '5. Payments via Paystack',
    paragraphs: [
      'Online payments are processed securely through Paystack. A browser redirect or confirmation screen alone does not constitute proof of payment; orders are confirmed only after server-side verification and idempotent webhook confirmation.',
    ],
  },
  {
    id: 'shipping',
    title: '6. Shipping, Customs & Delivery Estimates',
    paragraphs: [
      'Nigeria-stocked items typically deliver within 1–4 business days depending on your city. China-sourced items typically arrive within 7–21 days (air freight) or longer for sea freight, subject to customs clearance and carrier transit schedules.',
      'Delivery estimates are provided in good faith and are not guaranteed exact arrival dates. You can track milestones from your ShopEase account.',
    ],
  },
  {
    id: 'returns',
    title: '7. Returns, Refunds & Cancellations',
    paragraphs: [
      'Eligible unused items in original packaging may be requested for return within 7 days of delivery. Items damaged in transit or materially different from their listing qualify for replacement or refund after inspection.',
    ],
    bullets: [
      'Refunds are returned to the original payment method or agreed wallet balance.',
      'Custom-sourced or hygiene-sensitive items may be non-returnable unless defective.',
      'Orders already dispatched internationally may not be cancelled mid-transit.',
    ],
  },
  {
    id: 'liability',
    title: '8. Limitation of Liability & Governing Law',
    paragraphs: [
      'To the fullest extent permitted by law, ShopEase is not liable for indirect, incidental, or consequential losses arising from carrier delays, customs inspections, or third-party service outages. These Terms are governed by the laws of the Federal Republic of Nigeria.',
    ],
  },
]

const privacySections: LegalSection[] = [
  {
    id: 'overview',
    title: '1. Overview & Commitment',
    paragraphs: [
      'ShopEase respects your privacy and is committed to protecting personal information collected when you browse our catalog, create an account, place orders, or contact customer support. This policy aligns with applicable Nigerian data protection principles (including the Nigeria Data Protection Act / NDPR framework).',
    ],
  },
  {
    id: 'collected',
    title: '2. Information We Collect',
    paragraphs: [
      'We collect only the information needed to operate a safe, reliable cross-border shopping experience.',
    ],
    bullets: [
      'Account data: full name, email address, phone number, and securely hashed password.',
      'Order & delivery data: recipient name, shipping address, state/city, and order history.',
      'Payment metadata: Paystack transaction reference and payment status (we do not store full card numbers or CVVs).',
      'Usage & device data: browser type, session cookies, and anonymized performance logs.',
    ],
  },
  {
    id: 'usage',
    title: '3. How We Use Your Information',
    paragraphs: ['We use your personal information to:'],
    bullets: [
      'Process, verify, consolidate, and deliver Nigeria-stocked and China-sourced orders.',
      'Send order confirmations, shipping milestones, and essential account security alerts.',
      'Verify payments and prevent fraudulent transactions or unauthorized access.',
      'Respond to customer support requests, returns, and warranty inquiries.',
      'Improve site performance, search relevance, and product selection.',
    ],
  },
  {
    id: 'sharing',
    title: '4. When We Share Information',
    paragraphs: [
      'ShopEase never sells your personal data. We share information strictly on a need-to-know basis with trusted service providers who help operate our platform:',
    ],
    bullets: [
      'Payment processors (Paystack) to verify NGN payments.',
      'Freight forwarders, customs brokers, and last-mile delivery partners to fulfil your order.',
      'Cloud hosting and media infrastructure providers bound by confidentiality obligations.',
      'Regulators or law enforcement when legally required.',
    ],
  },
  {
    id: 'security',
    title: '5. Data Security & Retention',
    paragraphs: [
      'We protect sensitive data using encrypted HTTPS transport, secure password hashing, role-based admin access controls, and auditable admin action logs. Order and financial records are retained as required for accounting, tax, and dispute resolution obligations.',
    ],
  },
  {
    id: 'rights',
    title: '6. Your Privacy Rights',
    paragraphs: [
      'Subject to applicable law, you may request access to, correction of, or deletion of your personal data, or opt out of marketing communications at any time via your Account Notification Preferences or by contacting support@shopease.ng.',
    ],
  },
  {
    id: 'cookies',
    title: '7. Cookies & Local Storage',
    paragraphs: [
      'ShopEase uses essential cookies and browser storage to keep your shopping cart, wishlist, preferences, and authenticated session working properly. You can manage cookie settings in your browser at any time.',
    ],
  },
]

function LegalDocumentLayout({
  badge,
  title,
  updatedDate,
  icon,
  sections,
  crossLink,
}: {
  badge: string
  title: string
  updatedDate: string
  icon: React.ReactNode
  sections: LegalSection[]
  crossLink: { label: string; to: string }
}) {
  return (
    <div className="min-h-screen w-full bg-white pb-16">
      <SupportSubNav />
      <Container className="py-6 sm:py-8">
        {/* Breadcrumb + Print */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
          <div>
            <Link to="/" className="hover:text-[#FF6B1A]">Home</Link>
            <span className="mx-1.5">/</span>
            <Link to="/help" className="hover:text-[#FF6B1A]">Help Centre</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-[#1F242D]">{title}</span>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] print:hidden"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>

        {/* Header Banner */}
        <div className="mb-6 rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#FF6B1A]">
            {icon}
          </span>
          <div>
            <p className="text-xs font-bold tracking-wide text-[#FF6B1A] uppercase">
              {badge}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1F242D] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-xs text-[#6B7280]">
              Last updated: {updatedDate} • ShopEase Nigeria
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-[#FEF3C7] bg-[#FFFBEB] px-3.5 py-2 text-[11px] font-medium text-[#92400E]">
          Development preview template — review and finalize with qualified legal counsel before production launch.
        </div>
      </div>

      {/* Main Content + Sticky Table of Contents */}
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-xs lg:sticky lg:top-[88px] lg:self-start">
          <h2 className="mb-3 text-xs font-bold tracking-wide text-[#1F242D] uppercase">
            On This Page
          </h2>
          <nav aria-label="Document sections" className="space-y-1.5 text-xs">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="block rounded-lg px-2.5 py-1.5 font-medium text-[#4B5563] transition-colors hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
              >
                {section.title}
              </a>
            ))}
          </nav>
          <div className="mt-4 border-t border-[#EAECF0] pt-3">
            <Link
              to={crossLink.to}
              className="text-xs font-bold text-[#FF6B1A] hover:underline"
            >
              Read {crossLink.label} →
            </Link>
          </div>
        </aside>

        <article className="space-y-6 rounded-2xl border border-[#EAECF0] bg-white p-6 sm:p-8">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-b border-[#F3F4F6] pb-6 last:border-b-0 last:pb-0"
            >
              <h2 className="text-lg font-semibold text-[#1F242D]">
                {section.title}
              </h2>
              <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-[#374151]">
                {section.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#374151]">
                  {section.bullets.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </div>
    </Container>
    </div>
  )
}

export function TermsPage() {
  return (
    <LegalDocumentLayout
      badge="Legal Agreement"
      title="Terms & Conditions"
      updatedDate="December 2026"
      icon={<FileText className="h-6 w-6" />}
      sections={termsSections}
      crossLink={{ label: 'Privacy Policy', to: '/privacy' }}
    />
  )
}

export function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      badge="Data Protection"
      title="Privacy Policy"
      updatedDate="December 2026"
      icon={<ShieldCheck className="h-6 w-6" />}
      sections={privacySections}
      crossLink={{ label: 'Terms & Conditions', to: '/terms' }}
    />
  )
}
