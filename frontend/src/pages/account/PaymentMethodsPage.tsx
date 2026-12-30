import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useOrderStore } from '../../stores/order.store'
import { formatNaira } from '../../utils/currency'

interface SavedMethod {
  id: string
  type: 'card' | 'bank'
  label: string
  detail: string
  meta: string
  isDefault: boolean
}

const initialMethods: SavedMethod[] = [
  {
    id: 'pm-1',
    type: 'card',
    label: 'Mastercard Debit',
    detail: '•••• •••• •••• 4821',
    meta: 'Expires 08/28 • Verified via Paystack',
    isDefault: true,
  },
  {
    id: 'pm-2',
    type: 'bank',
    label: 'GTBank Transfer',
    detail: 'NIP Instant Transfer',
    meta: 'Linked for fast checkout & refunds',
    isDefault: false,
  },
]

export function PaymentMethodsPage() {
  const [methods, setMethods] = useState<SavedMethod[]>(initialMethods)
  const orders = useOrderStore((s) => s.orders)

  const handleSetDefault = (id: string) => {
    setMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })))
    toast.success('Default payment method updated (UI preview)')
  }

  const handleRemove = (id: string) => {
    setMethods((prev) => prev.filter((m) => m.id !== id))
    toast.success('Payment method removed (UI preview)')
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#151B26]">
            Payment Methods
          </h1>
          <p className="text-xs text-[#6B7280]">
            Manage your saved Paystack payment options and recent transactions
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            toast.info('New cards are securely tokenized through Paystack during checkout.')
          }
          className="inline-flex h-8.5 items-center gap-1.5 rounded-sm bg-[#111827] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#1F2937]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Method</span>
        </button>
      </div>

      {/* Security Notice */}
      <div className="mb-4 flex items-start gap-2.5 rounded-md border border-[#E0E7FF] bg-[#EEF2FF]/60 px-3.5 py-2.5 text-xs text-[#312E81]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4338CA]" />
        <p>
          Payments are processed securely by <strong>Paystack</strong>. ShopEase never
          stores full card numbers or CVV codes on its servers.
        </p>
      </div>

      {/* Saved Methods List */}
      <section className="mb-5 overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
        <div className="border-b border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2.5">
          <h2 className="text-xs font-semibold text-[#151B26]">
            Saved Payment Options ({methods.length})
          </h2>
        </div>

        {methods.length === 0 ? (
          <div className="p-8 text-center">
            <CreditCard className="mx-auto mb-2 h-7 w-7 text-[#9CA3AF]" />
            <p className="text-xs font-medium text-[#1F242D]">No saved payment methods</p>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              You can still pay anytime with card, transfer, or USSD via Paystack.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9]">
            {methods.map((method) => (
              <li
                key={method.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#F8FAFC] text-[#151B26] ring-1 ring-[#E5E7EB]">
                    {method.type === 'card' ? (
                      <CreditCard className="h-4 w-4" />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-[#151B26]">
                        {method.label}
                      </p>
                      {method.isDefault && (
                        <span className="rounded-sm bg-[#FFF4EC] px-1.5 py-0.5 text-[10px] font-medium text-[#FF6B1A]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[11.5px] text-[#374151]">{method.detail}</p>
                    <p className="text-[10.5px] text-[#6B7280]">{method.meta}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 text-xs">
                  {!method.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(method.id)}
                      className="rounded-sm border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-medium text-[#374151] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                    >
                      Set default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(method.id)}
                    aria-label={`Remove ${method.label}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#E5E7EB] text-[#6B7280] hover:border-[#DC2626] hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Supported Checkout Channels */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { icon: CreditCard, title: 'Debit & Credit Cards', desc: 'Visa, Mastercard, Verve via Paystack' },
          { icon: Building2, title: 'Bank Transfer', desc: 'Instant NIP virtual account verification' },
          { icon: Smartphone, title: 'USSD & Mobile Pay', desc: 'Quick offline code confirmation' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-md border border-[#E5E7EB] bg-white p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#151B26]">
              <Icon className="h-4 w-4 text-[#FF6B1A]" />
              <span>{title}</span>
            </div>
            <p className="mt-1 text-[11px] text-[#6B7280]">{desc}</p>
          </div>
        ))}
      </div>

      {/* Recent Transactions */}
      <section className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2.5">
          <h2 className="text-xs font-semibold text-[#151B26]">Recent Transactions</h2>
          <Link to="/account/orders" className="text-[11px] font-medium text-[#FF6B1A] hover:underline">
            View orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="border-b border-[#F1F5F9] text-[11px] text-[#6B7280]">
              <tr>
                <th className="px-4 py-2 font-medium">Order</th>
                <th className="px-4 py-2 font-medium">Date</th>
                <th className="px-4 py-2 font-medium">Method</th>
                <th className="px-4 py-2 font-medium">Amount</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAFAFC]">
                  <td className="px-4 py-2.5 font-medium text-[#151B26]">
                    <Link to={`/account/orders/${order.orderNumber}`} className="hover:text-[#FF6B1A]">
                      #{order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-[#6B7280]">{order.displayDate}</td>
                  <td className="px-4 py-2.5 text-[#374151]">Paystack (NGN)</td>
                  <td className="px-4 py-2.5 font-semibold text-[#151B26]">
                    {formatNaira(order.totalAmount)}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#ECFDF5] px-2 py-0.5 text-[10.5px] font-medium text-[#047857]">
                      <CheckCircle2 className="h-3 w-3" />
                      {order.status === 'CANCELLED' ? 'Refunded' : 'Paid'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#6B7280]">
        <Lock className="h-3 w-3" />
        <span>Saved card management is a UI preview until Paystack tokenization is connected to the backend.</span>
      </p>
    </div>
  )
}
