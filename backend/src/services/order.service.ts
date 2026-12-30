import crypto from 'crypto'
import { getSupabaseClient } from '../config/supabase'
import { AppError } from '../middleware/error.middleware'
import { emailService } from './email.service'
import { paystackService } from './paystack.service'

const FREE_SHIPPING_THRESHOLD_KOBO = 3000000 // ₦30,000
const STANDARD_SHIPPING_KOBO = 200000 // ₦2,000

function generateCode(prefix: string): string {
  const now = new Date()
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `${prefix}${stamp}${rand}`
}

export const orderService = {
  /**
   * Creates an order using ONLY server-verified product prices, discounts, and shipping fees.
   * Never trusts client-supplied totals or prices.
   */
  async createOrder(
    userId: string,
    input: {
      items: Array<{
        productId: string
        variantId?: string | null
        selectedColor?: string
        quantity: number
      }>
      shippingAddress: {
        fullName: string
        phone: string
        street: string
        city: string
        state: string
      }
      couponCode?: string | null
      notes?: string | null
    }
  ) {
    const supabase = getSupabaseClient()
    const productIds = Array.from(new Set(input.items.map((i) => i.productId)))

    const { data: products, error: prodErr } = await supabase
      .from('products')
      .select('id, sku, name, source, status, price_kobo, images:product_images(url, is_primary)')
      .in('id', productIds)

    if (prodErr || !products || products.length === 0) {
      throw new AppError(400, 'One or more products could not be found.', 'INVALID_PRODUCTS')
    }

    const productMap = new Map<string, (typeof products)[number]>()
    for (const p of products) {
      productMap.set(p.id as string, p)
    }

    let subtotalKobo = 0
    const lineItems: Array<Record<string, unknown>> = []

    for (const reqItem of input.items) {
      const prod = productMap.get(reqItem.productId)
      if (!prod || prod.status !== 'published') {
        throw new AppError(400, 'A product in your cart is unavailable.', 'PRODUCT_UNAVAILABLE')
      }
      const unitPriceKobo = Number(prod.price_kobo)
      const lineTotalKobo = unitPriceKobo * reqItem.quantity
      subtotalKobo += lineTotalKobo

      const imgs = (prod.images as Array<{ url: string; is_primary: boolean }> | null) ?? []
      const primaryImg = imgs.find((i) => i.is_primary)?.url ?? imgs[0]?.url ?? null

      lineItems.push({
        product_id: prod.id,
        variant_id: reqItem.variantId ?? null,
        sku_snapshot: prod.sku,
        name_snapshot: prod.name,
        image_snapshot: primaryImg,
        variant_snapshot: reqItem.selectedColor ?? null,
        source: prod.source,
        quantity: reqItem.quantity,
        unit_price_kobo: unitPriceKobo,
        line_total_kobo: lineTotalKobo,
      })
    }

    let discountKobo = 0
    let appliedCoupon: string | null = null

    if (input.couponCode && input.couponCode.trim().length > 0) {
      const code = input.couponCode.trim().toUpperCase()
      const { data: coupon } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', code)
        .eq('status', 'active')
        .maybeSingle()

      if (coupon && subtotalKobo >= Number(coupon.min_order_kobo)) {
        appliedCoupon = code
        if (coupon.discount_type === 'percentage') {
          discountKobo = Math.round((subtotalKobo * Number(coupon.discount_value)) / 100)
        } else if (coupon.discount_type === 'fixed') {
          discountKobo = Math.min(subtotalKobo, Math.round(Number(coupon.discount_value) * 100))
        }
      }
    }

    const shippingKobo =
      subtotalKobo >= FREE_SHIPPING_THRESHOLD_KOBO ? 0 : STANDARD_SHIPPING_KOBO
    const totalKobo = Math.max(0, subtotalKobo - discountKobo + shippingKobo)

    const orderNumber = generateCode('SE')
    const trackingNumber = generateCode('SF') + 'NG'

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: userId,
        status: 'pending_payment',
        payment_status: 'pending',
        currency: 'NGN',
        subtotal_kobo: subtotalKobo,
        discount_kobo: discountKobo,
        shipping_kobo: shippingKobo,
        total_kobo: totalKobo,
        coupon_code: appliedCoupon,
        shipping_address_snapshot: input.shippingAddress,
        tracking_number: trackingNumber,
        courier: 'Speedaf Express',
        notes: input.notes ?? null,
      })
      .select('*')
      .single()

    if (orderErr || !order) {
      throw new AppError(500, 'Failed to create order.', 'ORDER_CREATE_FAILED')
    }

    await supabase.from('order_items').insert(
      lineItems.map((li) => ({ ...li, order_id: order.id }))
    )

    await supabase.from('order_status_history').insert({
      order_id: order.id,
      from_status: null,
      to_status: 'pending_payment',
      note: 'Order created awaiting server-verified payment.',
    })

    return { order, items: lineItems }
  },

  async listCustomerOrders(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('user_id', userId)
      .order('placed_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load orders.', 'ORDERS_FETCH_FAILED')
    }
    return data ?? []
  },

  async getCustomerOrderByNumber(userId: string, orderNumber: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*, items:order_items(*), history:order_status_history(*)')
      .eq('user_id', userId)
      .eq('order_number', orderNumber)
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')
    }
    return data
  },

  async cancelCustomerOrder(userId: string, orderNumber: string) {
    const supabase = getSupabaseClient()
    const { data: order } = await supabase
      .from('orders')
      .select('id, status')
      .eq('user_id', userId)
      .eq('order_number', orderNumber)
      .maybeSingle()

    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')
    }
    if (!['pending_payment', 'confirmed', 'processing'].includes(order.status as string)) {
      throw new AppError(
        409,
        'Orders already dispatched cannot be cancelled.',
        'ORDER_NOT_CANCELLABLE'
      )
    }

    const { data: updated, error } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', order.id)
      .select('*')
      .single()

    if (error || !updated) {
      throw new AppError(500, 'Failed to cancel order.', 'ORDER_CANCEL_FAILED')
    }

    await supabase.from('order_status_history').insert({
      order_id: order.id,
      from_status: order.status,
      to_status: 'cancelled',
      note: 'Cancelled by customer.',
    })

    // Fire-and-forget cancellation email
    void (async () => {
      const { data: user } = await supabase
        .from('users')
        .select('full_name, email')
        .eq('id', userId)
        .maybeSingle()
      if (user?.email) {
        await emailService.sendOrderStatusEmail(
          String(user.email),
          String(user.full_name || 'Customer'),
          orderNumber,
          'cancelled',
          'Your order was cancelled as requested.'
        )
      }
    })()

    return updated
  },

  async createReturnRequest(
    userId: string,
    orderNumber: string,
    input: { orderItemId?: string | null; reason: string; notes?: string | null }
  ) {
    const supabase = getSupabaseClient()
    const { data: order } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', userId)
      .eq('order_number', orderNumber)
      .maybeSingle()

    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')
    }

    const requestRef = generateCode('RET-')
    const { data, error } = await supabase
      .from('return_requests')
      .insert({
        request_ref: requestRef,
        order_id: order.id,
        user_id: userId,
        order_item_id: input.orderItemId ?? null,
        reason: input.reason,
        notes: input.notes ?? null,
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(500, 'Failed to submit return request.', 'RETURN_CREATE_FAILED')
    }
    return data
  },

  async initializeOrderPayment(userId: string, email: string, orderNumber: string, callbackUrl?: string) {
    const supabase = getSupabaseClient()
    const { data: order } = await supabase
      .from('orders')
      .select('id, order_number, total_kobo, payment_status')
      .eq('user_id', userId)
      .eq('order_number', orderNumber)
      .maybeSingle()

    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')
    }
    if (order.payment_status === 'success') {
      throw new AppError(409, 'This order is already paid.', 'ORDER_ALREADY_PAID')
    }

    const reference = `PSK_${order.order_number}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`
    const init = await paystackService.initializeTransaction({
      email,
      amountKobo: Number(order.total_kobo),
      reference,
      callbackUrl,
      metadata: { orderId: order.id, orderNumber: order.order_number },
    })

    await supabase.from('payments').insert({
      order_id: order.id,
      provider: 'paystack',
      provider_ref: reference,
      amount_kobo: Number(order.total_kobo),
      currency: 'NGN',
      status: 'pending',
    })

    return init
  },

  /**
   * Idempotently marks a payment & order as paid after server-side Paystack verification.
   */
  async markPaymentVerified(reference: string, webhookEventId?: string) {
    const supabase = getSupabaseClient()
    const { data: payment } = await supabase
      .from('payments')
      .select('*')
      .eq('provider_ref', reference)
      .maybeSingle()

    if (!payment) {
      throw new AppError(404, 'Payment record not found.', 'PAYMENT_NOT_FOUND')
    }

    // Idempotency: if already marked success or webhook already recorded, return safely.
    if (payment.status === 'success' || (webhookEventId && payment.webhook_event_id === webhookEventId)) {
      return { alreadyProcessed: true, payment }
    }

    const verified = await paystackService.verifyTransaction(reference)
    if (verified.status !== 'success' || verified.amountKobo !== Number(payment.amount_kobo)) {
      await supabase
        .from('payments')
        .update({ status: 'failed', channel: verified.channel })
        .eq('id', payment.id)
      throw new AppError(400, 'Payment verification failed or amount mismatch.', 'PAYMENT_INVALID')
    }

    await supabase
      .from('payments')
      .update({
        status: 'success',
        channel: verified.channel,
        webhook_event_id: webhookEventId ?? payment.webhook_event_id,
        verified_at: new Date().toISOString(),
      })
      .eq('id', payment.id)

    await supabase
      .from('orders')
      .update({ payment_status: 'success', status: 'confirmed' })
      .eq('id', payment.order_id)

    await supabase.from('order_status_history').insert({
      order_id: payment.order_id,
      from_status: 'pending_payment',
      to_status: 'confirmed',
      note: `Payment verified via Paystack (${reference}).`,
    })

    // Fire-and-forget order confirmation email with itemized summary
    void (async () => {
      const { data: fullOrder } = await supabase
        .from('orders')
        .select(
          'order_number, status, subtotal_kobo, discount_kobo, shipping_kobo, total_kobo, tracking_number, placed_at, shipping_address_snapshot, customer:users(full_name, email), items:order_items(name_snapshot, quantity, unit_price_kobo, line_total_kobo, source)'
        )
        .eq('id', payment.order_id)
        .maybeSingle()
      if (!fullOrder) return
      const customer = Array.isArray(fullOrder.customer) ? fullOrder.customer[0] : fullOrder.customer
      if (!customer?.email) return
      const items = (fullOrder.items as Array<Record<string, unknown>> | null) ?? []
      await emailService.sendOrderConfirmationEmail({
        orderNumber: String(fullOrder.order_number),
        customerEmail: String(customer.email),
        customerName: String(customer.full_name || 'Customer'),
        status: String(fullOrder.status),
        subtotalKobo: Number(fullOrder.subtotal_kobo ?? 0),
        discountKobo: Number(fullOrder.discount_kobo ?? 0),
        shippingKobo: Number(fullOrder.shipping_kobo ?? 0),
        totalKobo: Number(fullOrder.total_kobo ?? 0),
        trackingNumber: fullOrder.tracking_number ? String(fullOrder.tracking_number) : null,
        placedAt: fullOrder.placed_at ? String(fullOrder.placed_at) : null,
        shippingAddress: (fullOrder.shipping_address_snapshot as Record<string, string> | null) ?? null,
        items: items.map((i) => ({
          name: String(i.name_snapshot),
          quantity: Number(i.quantity ?? 1),
          unitPriceKobo: Number(i.unit_price_kobo ?? 0),
          lineTotalKobo: Number(i.line_total_kobo ?? 0),
          source: i.source ? String(i.source) : null,
        })),
      })
    })()

    return { alreadyProcessed: false, verified }
  },

  /**
   * Public tracking lookup by order number or tracking number (masks PII).
   */
  async trackPublicShipment(ref: string) {
    const supabase = getSupabaseClient()
    const cleanRef = ref.trim().replace(/^#/, '')

    const { data: order } = await supabase
      .from('orders')
      .select('id, order_number, tracking_number, courier, status, placed_at, shipping_address_snapshot, history:order_status_history(to_status, note, created_at)')
      .or(`order_number.eq.${cleanRef},tracking_number.eq.${cleanRef}`)
      .maybeSingle()

    if (!order) {
      throw new AppError(404, 'No shipment found for that reference.', 'SHIPMENT_NOT_FOUND')
    }

    const addr = (order.shipping_address_snapshot as Record<string, string> | null) ?? {}

    // Fetch any consolidated international/local shipments allocated to this order's items
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('id')
      .eq('order_id', order.id)

    let shipments: Array<Record<string, unknown>> = []
    const itemIds = (orderItems ?? []).map((i) => i.id as string)
    if (itemIds.length > 0) {
      const { data: allocs } = await supabase
        .from('shipment_allocations')
        .select('allocated_quantity, shipment:shipments(shipment_ref, carrier, mode, status, estimated_arrival_at, events)')
        .in('order_item_id', itemIds)
      shipments = (allocs ?? []).map((a) => {
        const s = Array.isArray(a.shipment) ? a.shipment[0] : a.shipment
        return {
          allocatedQuantity: a.allocated_quantity,
          ...(s ? (s as Record<string, unknown>) : {}),
        }
      })
    }

    return {
      orderNumber: order.order_number,
      trackingNumber: order.tracking_number,
      courier: order.courier,
      status: order.status,
      placedAt: order.placed_at,
      destination: [addr.city, addr.state].filter(Boolean).join(', ') || 'Nigeria',
      history: order.history ?? [],
      shipments,
    }
  },
}
