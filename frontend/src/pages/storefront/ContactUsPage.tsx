import { useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Container } from '../../components/common/Container'
import { SupportSubNav } from '../../components/support/SupportSubNav'
import { env } from '../../config/env'
import { SUPPORT_HUBS } from '../../data/mock/support.mock'
import { supportApi } from '../../services/api/support.api'
import type { NormalizedApiError } from '../../types/api'

const topics = [
  { value: 'order', label: 'Order Status & Tracking' },
  { value: 'shipping', label: 'Shipping & Customs' },
  { value: 'payment', label: 'Payment / Paystack Issue' },
  { value: 'return', label: 'Return, Refund or Damaged Item' },
  { value: 'sourcing', label: 'Bulk / Wholesale China Sourcing' },
  { value: 'account', label: 'Account & Technical Support' },
] as const

export function ContactUsPage() {
  const [searchParams] = useSearchParams()
  const initialTopic = searchParams.get('topic') ?? 'order'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [topic, setTopic] = useState(
    topics.some((t) => t.value === initialTopic) ? initialTopic : 'order'
  )
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in your name, email address, and message.')
      return
    }
    setIsSubmitting(true)
    try {
      if (env.isApiMode) {
        const ticket = await supportApi.createTicket({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          orderNumber: orderNumber.trim() || null,
          topic,
          message: message.trim(),
        })
        setSubmittedRef(ticket.ticket_ref)
        toast.success(`Support ticket submitted: ${ticket.ticket_ref}`)
      } else {
        const ticketRef = `SE-SUP-${Math.floor(100000 + Math.random() * 900000)}`
        setSubmittedRef(ticketRef)
        toast.success(`Support request preview created: ${ticketRef}`)
      }
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to submit support request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-white pb-16">
      <SupportSubNav />

      <Container className="py-8 sm:py-12">
        <div className="mb-10 max-w-2xl">
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#151B26] sm:text-3xl">
            Contact Us
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Questions about an order, China-to-Nigeria freight, or wholesale sourcing?
            Reach our team directly or send a support ticket below.
          </p>
        </div>

        {/* Channel Cards */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Phone, label: 'Call Support', primary: '0803 456 7890', secondary: '0809 123 4567', href: 'tel:08034567890' },
            { icon: Mail, label: 'Email Us', primary: 'support@shopease.ng', secondary: 'Reply within 2–6 hours', href: 'mailto:support@shopease.ng' },
            { icon: MessageCircle, label: 'WhatsApp Desk', primary: '+234 803 456 7890', secondary: 'Fast order updates', href: 'https://wa.me/2348034567890' },
            { icon: Clock, label: 'Support Hours', primary: 'Mon–Sat: 8:30–6:00', secondary: 'WAT (West Africa Time)' },
          ].map(({ icon: Icon, label, primary, secondary, href }) => (
            <div key={label} className="rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-5">
              <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#FF6B1A]">
                <Icon className="h-5 w-5" />
              </span>
              <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] uppercase">
                {label}
              </p>
              {href ? (
                <a
                  href={href}
                  className="mt-0.5 block text-sm font-semibold text-[#151B26] hover:text-[#FF6B1A]"
                >
                  {primary}
                </a>
              ) : (
                <p className="mt-0.5 text-sm font-semibold text-[#151B26]">{primary}</p>
              )}
              <p className="mt-0.5 text-xs text-[#6B7280]">{secondary}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_360px]">
          {/* Support Form */}
          <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 sm:p-7">
            {submittedRef ? (
              <div className="py-8 text-center">
                <span className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h2 className="text-lg font-semibold text-[#151B26]">
                  Request Logged (Preview)
                </h2>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Reference ID:{' '}
                  <strong className="font-mono text-[#151B26]">{submittedRef}</strong>
                </p>
                <p className="mx-auto mt-2 max-w-md text-xs text-[#6B7280]">
                  Note: Backend ticket submission is not wired yet. This confirmation is a
                  client-side UI preview.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null)
                      setMessage('')
                    }}
                    className="inline-flex h-10 items-center rounded-xl bg-[#FF6B1A] px-5 text-xs font-semibold text-white hover:bg-[#E85A0D]"
                  >
                    Send Another Message
                  </button>
                  <Link
                    to="/help"
                    className="inline-flex h-10 items-center rounded-xl border border-[#D1D5DB] px-5 text-xs font-semibold text-[#1F242D] hover:bg-[#F3F4F6]"
                  >
                    Back to Help Centre
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26]">
                    Send a Support Message
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Fields marked with * are required.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="mb-1 block text-xs font-medium text-[#374151]">
                      Full Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Chioma Okafor"
                      className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="mb-1 block text-xs font-medium text-[#374151]">
                      Email Address *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-phone" className="mb-1 block text-xs font-medium text-[#374151]">
                      Phone Number
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 803 000 0000"
                      className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-order" className="mb-1 block text-xs font-medium text-[#374151]">
                      Order Number (Optional)
                    </label>
                    <input
                      id="c-order"
                      type="text"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="e.g. SE202511070745"
                      className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-topic" className="mb-1 block text-xs font-medium text-[#374151]">
                    Topic
                  </label>
                  <select
                    id="c-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                  >
                    {topics.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="c-message" className="mb-1 block text-xs font-medium text-[#374151]">
                    How can we help? *
                  </label>
                  <textarea
                    id="c-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your question, delivery state, or item details..."
                    className="w-full resize-none rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-xs text-[#1F242D] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] text-sm font-semibold text-white transition-colors hover:bg-[#E85A0D] disabled:opacity-60 sm:w-auto sm:px-7"
                >
                  <Send className="h-4 w-4" />
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Request'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Offices & Hubs */}
          <aside className="space-y-4">
            <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold text-[#151B26]">
              Fulfilment Hubs &amp; Offices
            </h2>
            {SUPPORT_HUBS.map((hub) => (
              <div
                key={hub.name}
                className="rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#151B26]">{hub.name}</h3>
                    <p className="mt-0.5 text-xs text-[#374151]">{hub.address}</p>
                    <p className="mt-1 text-[11px] font-medium text-[#6B7280]">{hub.hours}</p>
                    <p className="mt-1 text-[11px] text-[#6B7280]">{hub.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </aside>
        </div>
      </Container>
    </div>
  )
}
