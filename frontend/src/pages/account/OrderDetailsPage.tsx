import { useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Coins,
  CreditCard,
  Download,
  FileText,
  Headset,
  MapPin,
  Package,
  Pencil,
  Printer,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { mockProducts } from '../../data/mock/products.mock'
import { useCartStore } from '../../stores/cart.store'
import { useOrderStore } from '../../stores/order.store'
import { formatNaira } from '../../utils/currency'
import { escapeHtml } from '../../utils/security'

export function OrderDetailsPage() {
  const { orderNumber } = useParams()
  const addItem = useCartStore((state) => state.addItem)
  const orders = useOrderStore((state) => state.orders)
  const submitReturnRequest = useOrderStore((state) => state.submitReturnRequest)
  const [isReceiptOpen, setIsReceiptOpen] = useState(false)
  const [isReturnOpen, setIsReturnOpen] = useState(false)
  const [returnReason, setReturnReason] = useState('Damaged on arrival')
  const [returnNotes, setReturnNotes] = useState('')

  const order = orders.find((o) => o.orderNumber === orderNumber)

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-[#EAECF0] bg-white px-6 py-16 text-center">
        <Package className="mb-3 h-11 w-11 text-[#94A3B8]" />
        <h1 className="text-xl font-extrabold text-[#151B26]">
          Order Not Found
        </h1>
        <p className="mt-1 max-w-sm text-xs text-[#6B7280]">
          We couldn&apos;t find an order matching <strong className="font-mono">#{orderNumber}</strong>.
        </p>
        <Link
          to="/account/orders"
          className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-sm bg-[#152C5B] px-5 text-xs font-bold text-white hover:bg-[#1E3A7A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Orders</span>
        </Link>
      </div>
    )
  }

  const handleBuyAgain = () => {
    for (const item of order.items) {
      const prod = mockProducts.find((p) => p.id === item.productId)
      if (prod) {
        addItem(prod, item.quantity, { selectedColor: item.color, openDrawer: true })
      }
    }
    toast.success(`Added items from #${order.orderNumber} to cart`)
  }

  const handlePrintReceipt = () => {
    const receiptWindow = window.open('', '_blank', 'width=820,height=920')
    if (!receiptWindow) {
      toast.error('Please allow pop-ups to print or download your receipt.')
      return
    }

    const subtotal = order.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    )
    const rowsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #eef0f4;">
            <div style="font-weight:600;color:#111827;">${escapeHtml(item.name)}</div>
            <div style="font-size:11px;color:#6b7280;margin-top:2px;">${escapeHtml(item.color)}</div>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #eef0f4;text-align:center;color:#374151;">${escapeHtml(item.quantity)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #eef0f4;text-align:right;color:#374151;">${escapeHtml(formatNaira(item.unitPrice))}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #eef0f4;text-align:right;font-weight:600;color:#111827;">${escapeHtml(formatNaira(item.unitPrice * item.quantity))}</td>
        </tr>`
      )
      .join('')

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>ShopEase Receipt - #${order.orderNumber}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Arial, sans-serif;
      color: #1f242d;
      background: #f8fafc;
    }
    .sheet {
      max-width: 720px;
      margin: 0 auto;
      background: #fff;
      border: 1px solid #e5e7eb;
      padding: 32px 36px;
    }
    .top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #111827;
      padding-bottom: 18px;
      margin-bottom: 22px;
    }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    .brand span { color: #ff6b1a; }
    .muted { color: #6b7280; font-size: 12px; margin: 2px 0; }
    .badge {
      display: inline-block;
      margin-top: 6px;
      padding: 3px 10px;
      font-size: 11px;
      font-weight: 700;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
      font-size: 12px;
    }
    .meta-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      margin-bottom: 4px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    thead th {
      text-align: left;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #4b5563;
      background: #f8fafc;
      padding: 10px 8px;
      border-top: 1px solid #e5e7eb;
      border-bottom: 1px solid #e5e7eb;
    }
    .totals {
      margin-top: 18px;
      margin-left: auto;
      width: 260px;
      font-size: 12.5px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
      color: #4b5563;
    }
    .totals-grand {
      display: flex;
      justify-content: space-between;
      padding: 10px 0 0;
      margin-top: 6px;
      border-top: 2px solid #111827;
      font-size: 15px;
      font-weight: 800;
      color: #111827;
    }
    .footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
      font-size: 11px;
      color: #6b7280;
      text-align: center;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { border: none; padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">Shop<span>Ease</span></div>
        <p class="muted">Cross-Border Commerce · China to Nigeria</p>
        <p class="muted">support@shopease.ng · 0803 456 7890</p>
      </div>
      <div style="text-align:right;">
        <div style="font-size:18px;font-weight:700;color:#111827;">OFFICIAL RECEIPT</div>
        <p class="muted">Order #${escapeHtml(order.orderNumber)}</p>
        <p class="muted">${escapeHtml(order.displayDate)} · ${escapeHtml(order.displayTime)}</p>
        <span class="badge">${escapeHtml(order.paymentStatus)}</span>
      </div>
    </div>

    <div class="meta-grid">
      <div>
        <div class="meta-label">Billed &amp; Shipped To</div>
        <div style="font-weight:600;color:#111827;">${escapeHtml(order.shippingAddress.fullName)}</div>
        <div>${escapeHtml(order.shippingAddress.street)}</div>
        <div>${escapeHtml(order.shippingAddress.cityState)}</div>
        <div style="margin-top:3px;color:#4b5563;">${escapeHtml(order.shippingAddress.phone)}</div>
      </div>
      <div style="text-align:right;">
        <div class="meta-label">Payment &amp; Tracking</div>
        <div>Method: <strong>${escapeHtml(order.paymentMethod)}</strong></div>
        <div>Ref: <span style="font-family:monospace;">${escapeHtml(order.paymentRef)}</span></div>
        <div>Tracking #: <span style="font-family:monospace;">${escapeHtml(order.trackingNumber)}</span></div>
        <div>Courier: ${escapeHtml(order.courier)}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item Description</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Unit Price</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row">
        <span>Subtotal</span>
        <span>${formatNaira(subtotal)}</span>
      </div>
      <div class="totals-row">
        <span>Shipping &amp; Handling</span>
        <span>${order.totalAmount > subtotal ? formatNaira(order.totalAmount - subtotal) : 'Included'}</span>
      </div>
      <div class="totals-grand">
        <span>Total Paid</span>
        <span>${formatNaira(order.totalAmount)}</span>
      </div>
    </div>

    <div class="footer">
      Thank you for shopping with ShopEase. Retain this receipt for returns, warranty, or support inquiries.<br/>
      Development preview receipt generated from sample order records.
    </div>
  </div>
  <script>
    window.addEventListener('load', function () {
      window.focus();
      window.print();
    });
  </script>
</body>
</html>`

    receiptWindow.document.open()
    receiptWindow.document.write(html)
    receiptWindow.document.close()
  }

  return (
    <div>
      {/* Back link */}
      <Link
        to="/account/orders"
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#FF6B1A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to My Orders</span>
      </Link>

      {/* Header Row + Status Alert Banner */}
      <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#151B26]">
            Order Details
          </h1>
          <p className="mt-0.5 text-xs text-[#6B7280] sm:text-sm">
            View your order information and tracking status.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
            <Check className="h-4 w-4" strokeWidth={3} />
          </span>
          <div>
            <p className="font-bold text-[#14532D]">
              {order.status === 'DELIVERED'
                ? 'Your order has been delivered!'
                : `Order status: ${order.status}`}
            </p>
            <p className="text-[11px] text-[#15803D]">
              Thanks for shopping with ShopEase.
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_300px]">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Order Meta Card */}
          <div className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-extrabold text-[#151B26]">
                Order #{order.orderNumber}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
              </span>
            </div>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6B7280]">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                Placed on: {order.displayDate} · {order.displayTime}
              </span>
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#F3F4F6] pt-4 text-xs">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#152C5B]" />
                <div>
                  <p className="text-[11px] text-[#6B7280]">Items</p>
                  <p className="text-sm font-extrabold text-[#151B26]">
                    {order.items.length}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 border-l border-[#E5E7EB] pl-3">
                <Coins className="h-5 w-5 text-[#152C5B]" />
                <div>
                  <p className="text-[11px] text-[#6B7280]">Total Amount</p>
                  <p className="text-sm font-extrabold text-[#151B26]">
                    {formatNaira(order.totalAmount)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 border-l border-[#E5E7EB] pl-3">
                <CreditCard className="h-5 w-5 text-[#152C5B]" />
                <div>
                  <p className="text-[11px] text-[#6B7280]">Payment Method</p>
                  <p className="text-sm font-extrabold text-[#151B26]">
                    {order.paymentMethod}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Items Card */}
          <div className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#151B26]">
              <Package className="h-5 w-5 text-[#152C5B]" />
              <span>Order Items ({order.items.length})</span>
            </h3>

            <div className="divide-y divide-[#F3F4F6]">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <Link
                    to={`/products/${item.slug}`}
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F7F8FA] p-1"
                  >
                    <ImageWithFallback
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${item.slug}`}
                      className="block truncate text-xs font-bold text-[#1F242D] hover:text-[#FF6B1A] sm:text-sm"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] text-[#6B7280]">{item.color}</p>
                  </div>
                  <span className="text-xs font-medium text-[#4B5563]">
                    Qty: {item.quantity}
                  </span>
                  <span className="w-20 text-right text-sm font-extrabold text-[#151B26]">
                    {formatNaira(item.unitPrice)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address & Payment Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <h3 className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-[#151B26]">
                <MapPin className="h-4 w-4 text-[#152C5B]" />
                <span>Shipping Address</span>
              </h3>
              <div className="space-y-0.5 text-xs text-[#4B5563]">
                <p className="font-bold text-[#1F242D]">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.cityState}</p>
              </div>
              <Link
                to="/account/addresses"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:text-[#FF6B1A]"
              >
                <Pencil className="h-3 w-3" />
                <span>Change Address</span>
              </Link>
            </div>

            <div className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <h3 className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-[#151B26]">
                <CreditCard className="h-4 w-4 text-[#152C5B]" />
                <span>Payment Details</span>
              </h3>
              <div className="space-y-1 text-xs text-[#4B5563]">
                <p className="font-bold text-[#1F242D]">{order.paymentMethod}</p>
                <p>Transaction Ref: {order.paymentRef}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                <CheckCircle2 className="h-3 w-3" />
                Paid
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Delivery Tracking Timeline + Assistance */}
        <div className="space-y-4">
          <div className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mb-4 flex items-center gap-2.5">
              <Truck className="h-6 w-6 text-[#152C5B]" />
              <div>
                <h3 className="text-sm font-extrabold text-[#151B26]">
                  Delivery Tracking
                </h3>
                <p className="text-[11px] text-[#6B7280]">
                  Follow your order milestones
                </p>
              </div>
            </div>

            <ol className="space-y-3">
              {order.milestones.map((step, idx) => {
                const isLast = idx === order.milestones.length - 1
                return (
                  <li
                    key={step.label}
                    className={`relative flex items-start gap-3 rounded-sm p-2 ${
                      step.active ? 'bg-[#EFF6FF]' : ''
                    }`}
                  >
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-8 left-[19px] h-7 w-[2px] ${
                          step.completed ? 'bg-[#16A34A]' : 'bg-[#E5E7EB]'
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${
                        step.active
                          ? 'bg-[#152C5B]'
                          : step.completed
                            ? 'bg-[#16A34A]'
                            : 'bg-[#D1D5DB]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#151B26]">{step.label}</p>
                      <p className="text-[11px] text-[#6B7280]">{step.timestamp}</p>
                    </div>
                  </li>
                )
              })}
            </ol>

            <Link
              to={`/account/orders/${order.orderNumber}/track`}
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-sm border border-[#D1D5DB] bg-white text-xs font-bold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Track Order</span>
            </Link>
          </div>

          <div className="rounded-md border border-[#DBEAFE] bg-[#F0F5FF] p-5">
            <div className="flex items-start gap-3">
              <Headset className="mt-0.5 h-6 w-6 shrink-0 text-[#152C5B]" />
              <div>
                <p className="text-sm font-extrabold text-[#151B26]">
                  Need Assistance?
                </p>
                <p className="text-[11px] text-[#4B5563]">
                  Our support team is ready to help.
                </p>
              </div>
            </div>
            <Link
              to="/contact"
              className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-sm border border-[#D1D5DB] bg-white text-xs font-bold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#EAECF0] bg-white px-4 py-3">
        <Link
          to="/account/orders"
          className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Orders</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsReturnOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
          >
            <span>Request Return</span>
          </button>
          <button
            type="button"
            onClick={() => setIsReceiptOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#1F242D] hover:border-[#111827]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>View Receipt</span>
          </button>
          <button
            type="button"
            onClick={handlePrintReceipt}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#111827] px-4 text-xs font-semibold text-white hover:bg-[#1F2937]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Receipt</span>
          </button>
          <button
            type="button"
            onClick={handleBuyAgain}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#FF6B1A] px-5 text-xs font-semibold text-white hover:bg-[#E85A0D]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Buy Again</span>
          </button>
        </div>
      </div>

      {/* Return Request Modal */}
      {isReturnOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Request a return"
          onClick={() => setIsReturnOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-md bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
              <h2 className="text-sm font-semibold text-[#151B26]">
                Request Return — #{order.orderNumber}
              </h2>
              <button
                type="button"
                onClick={() => setIsReturnOpen(false)}
                aria-label="Close return modal"
                className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#4B5563] hover:bg-[#F5F6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const created = submitReturnRequest({
                  orderNumber: order.orderNumber,
                  itemName: order.items[0]?.name ?? 'Order item',
                  reason: returnReason,
                  notes: returnNotes.trim(),
                })
                setReturnNotes('')
                setIsReturnOpen(false)
                toast.success(`Return request ${created.id} submitted (preview)`)
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label htmlFor="ret-reason" className="mb-1 block font-medium text-[#374151]">
                  Reason for Return
                </label>
                <select
                  id="ret-reason"
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="h-9 w-full rounded-sm border border-[#D1D5DB] px-2.5 text-xs focus:border-[#FF6B1A] focus:outline-none"
                >
                  <option>Damaged on arrival</option>
                  <option>Wrong item received</option>
                  <option>Item defective / not working</option>
                  <option>Size / fit mismatch</option>
                  <option>Changed mind (unused)</option>
                </select>
              </div>
              <div>
                <label htmlFor="ret-notes" className="mb-1 block font-medium text-[#374151]">
                  Additional Details (optional)
                </label>
                <textarea
                  id="ret-notes"
                  rows={3}
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  placeholder="Describe the issue or condition of the item..."
                  className="w-full rounded-sm border border-[#D1D5DB] p-2.5 text-xs focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsReturnOpen(false)}
                  className="h-9 flex-1 rounded-sm border border-[#D1D5DB] text-xs font-medium text-[#374151]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 flex-1 rounded-sm bg-[#FF6B1A] text-xs font-semibold text-white hover:bg-[#E85A0D]"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Preview & Print Modal */}
      {isReceiptOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-label="Order receipt"
          onClick={() => setIsReceiptOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-md bg-white p-6 shadow-2xl print:max-h-none print:shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <p className="text-lg font-bold text-[#151B26]">
                  Shop<span className="text-[#FF6B1A]">Ease</span> Receipt
                </p>
                <p className="text-xs text-[#6B7280]">Order #{order.orderNumber}</p>
                <p className="text-[11px] text-[#6B7280]">
                  {order.displayDate} · {order.displayTime}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReceiptOpen(false)}
                aria-label="Close receipt"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#4B5563] hover:bg-[#F5F6F8] print:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#6B7280]">Billed / Shipped To</p>
                <p className="mt-0.5 font-medium text-[#151B26]">{order.shippingAddress.fullName}</p>
                <p className="text-[#4B5563]">{order.shippingAddress.street}</p>
                <p className="text-[#4B5563]">{order.shippingAddress.cityState}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-[#6B7280]">Payment</p>
                <p className="mt-0.5 font-medium text-[#151B26]">{order.paymentMethod}</p>
                <p className="font-mono text-[11px] text-[#6B7280]">{order.paymentRef}</p>
                <p className="mt-0.5 font-semibold text-[#047857]">PAID</p>
              </div>
            </div>

            <table className="w-full border-y border-[#E5E7EB] text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[11px] text-[#6B7280]">
                <tr>
                  <th className="py-2 pr-2 font-medium">Item</th>
                  <th className="px-2 py-2 text-center font-medium">Qty</th>
                  <th className="py-2 pl-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="py-2 pr-2">
                      <p className="font-medium text-[#151B26]">{item.name}</p>
                      <p className="text-[10.5px] text-[#6B7280]">{item.color}</p>
                    </td>
                    <td className="px-2 py-2 text-center text-[#374151]">{item.quantity}</td>
                    <td className="py-2 pl-2 text-right font-medium text-[#151B26]">
                      {formatNaira(item.unitPrice * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-3 flex items-center justify-between text-sm font-bold text-[#151B26]">
              <span>Total Paid</span>
              <span>{formatNaira(order.totalAmount)}</span>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setIsReceiptOpen(false)}
                className="h-9 rounded-sm border border-[#D1D5DB] px-4 text-xs font-medium text-[#374151]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handlePrintReceipt}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[#FF6B1A] px-4 text-xs font-semibold text-white hover:bg-[#E85A0D]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
