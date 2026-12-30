import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { getSupabaseClient } from '../config/supabase'
import { AppError } from '../middleware/error.middleware'
import { sanitizeAdmin } from './auth.service'
import { emailService } from './email.service'

const ZONE_RATES: Record<string, { localKobo: number; airPerKgKobo: number; localEta: string; airEta: string }> = {
  lagos: { localKobo: 200000, airPerKgKobo: 1150000, localEta: '1–2 business days', airEta: '7–14 days' },
  'south-west': { localKobo: 300000, airPerKgKobo: 1250000, localEta: '2–3 business days', airEta: '9–16 days' },
  'fct-north-central': { localKobo: 380000, airPerKgKobo: 1350000, localEta: '2–4 business days', airEta: '10–18 days' },
  'south-south-east': { localKobo: 380000, airPerKgKobo: 1350000, localEta: '2–4 business days', airEta: '10–18 days' },
  north: { localKobo: 450000, airPerKgKobo: 1450000, localEta: '3–5 business days', airEta: '12–21 days' },
}

async function recalculateProductRating(productId: string) {
  const supabase = getSupabaseClient()
  const { data: approved } = await supabase
    .from('reviews')
    .select('rating')
    .eq('product_id', productId)
    .eq('status', 'approved')

  const list = approved ?? []
  const reviewCount = list.length
  const ratingAvg =
    reviewCount > 0
      ? Math.round(
          (list.reduce((sum, r) => sum + Number(r.rating), 0) / reviewCount) * 100
        ) / 100
      : 0

  await supabase
    .from('products')
    .update({ rating_avg: ratingAvg, review_count: reviewCount })
    .eq('id', productId)
}

export const operationsService = {
  // ---------------- DASHBOARD & REPORTS ----------------

  async getDashboardOverview(period = '30d') {
    const supabase = getSupabaseClient()
    const [
      ordersRes,
      customersRes,
      productsRes,
      shipmentsRes,
      inventoryRes,
      warehousesRes,
      bannersRes,
      couponsRes,
      adminUsersRes,
    ] = await Promise.all([
      supabase.from('orders').select('status, payment_status, total_kobo, placed_at'),
      supabase.from('users').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('shipments').select('id', { count: 'exact', head: true }).eq('status', 'in_transit'),
      supabase.from('inventory').select('warehouse_id, on_hand, reserved, reorder_level'),
      supabase.from('warehouses').select('id, country'),
      supabase.from('banners').select('id, title, position, clicks, status').order('clicks', { ascending: false }).limit(5),
      supabase.from('coupons').select('code, usage_count, status').order('usage_count', { ascending: false }).limit(5),
      supabase.from('admin_users').select('role, is_active'),
    ])

    const orders = ordersRes.data ?? []
    const now = Date.now()
    const windowDays =
      period === 'today' ? 1 : period === '7d' ? 7 : period === '90d' ? 90 : period === '1y' ? 365 : 30
    const cutoffMs = now - windowDays * 24 * 60 * 60 * 1000
    const scopedOrders = orders.filter(
      (o) => new Date(String(o.placed_at)).getTime() >= cutoffMs
    )

    const revenueKobo = scopedOrders
      .filter((o) => o.payment_status === 'success')
      .reduce((sum, o) => sum + Number(o.total_kobo ?? 0), 0)

    const statusCounts: Record<string, number> = {}
    for (const o of scopedOrders) {
      const s = String(o.status)
      statusCounts[s] = (statusCounts[s] ?? 0) + 1
    }

    const pendingOrdersCount = scopedOrders.filter((o) =>
      ['pending_payment', 'confirmed', 'processing'].includes(String(o.status))
    ).length

    const ngWarehouseIds = new Set(
      (warehousesRes.data ?? []).filter((w) => w.country === 'NG').map((w) => String(w.id))
    )
    let lowStockCount = 0
    let nigeriaStockUnits = 0
    for (const inv of inventoryRes.data ?? []) {
      const avail = Number(inv.on_hand ?? 0) - Number(inv.reserved ?? 0)
      if (avail <= Number(inv.reorder_level ?? 5)) lowStockCount += 1
      if (ngWarehouseIds.has(String(inv.warehouse_id))) nigeriaStockUnits += Number(inv.on_hand ?? 0)
    }

    // Group revenue/orders into date buckets for Revenue Analytics chart
    const buckets = new Map<string, { label: string; revenueKobo: number; orders: number }>()
    for (const o of scopedOrders) {
      const d = new Date(String(o.placed_at))
      const label =
        period === '1y'
          ? d.toLocaleDateString('en-US', { month: 'short' })
          : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      const entry = buckets.get(label) ?? { label, revenueKobo: 0, orders: 0 }
      entry.orders += 1
      if (o.payment_status === 'success') {
        entry.revenueKobo += Number(o.total_kobo ?? 0)
      }
      buckets.set(label, entry)
    }

    const roleDistribution: Record<string, number> = {}
    for (const admin of adminUsersRes.data ?? []) {
      const role = String(admin.role)
      roleDistribution[role] = (roleDistribution[role] ?? 0) + 1
    }

    return {
      period,
      totalRevenueKobo: revenueKobo,
      totalOrders: scopedOrders.length,
      totalCustomers: customersRes.count ?? 0,
      totalProducts: productsRes.count ?? 0,
      pendingOrdersCount,
      inTransitShipments: shipmentsRes.count ?? 0,
      nigeriaStockUnits,
      lowStockCount,
      orderStatusBreakdown: statusCounts,
      revenueSeries: Array.from(buckets.values()).map((b) => ({
        ...b,
        avgOrderKobo: b.orders > 0 ? Math.round(b.revenueKobo / b.orders) : 0,
      })),
      topBanners: bannersRes.data ?? [],
      topCoupons: couponsRes.data ?? [],
      roleDistribution,
    }
  },

  async getSidebarCounts() {
    const supabase = getSupabaseClient()
    const [pendingOrders, inTransit, flaggedReviews, pendingReturns, openTickets, inventoryRes] =
      await Promise.all([
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .in('status', ['pending_payment', 'confirmed', 'processing']),
        supabase
          .from('shipments')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'in_transit'),
        supabase
          .from('reviews')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'flagged'),
        supabase
          .from('return_requests')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending_review'),
        supabase
          .from('support_tickets')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'open'),
        supabase.from('inventory').select('on_hand, reserved, reorder_level'),
      ])

    let lowStockAlerts = 0
    for (const inv of inventoryRes.data ?? []) {
      const avail = Number(inv.on_hand ?? 0) - Number(inv.reserved ?? 0)
      if (avail <= Number(inv.reorder_level ?? 5)) lowStockAlerts += 1
    }

    return {
      pendingOrders: pendingOrders.count ?? 0,
      inTransitShipments: inTransit.count ?? 0,
      flaggedReviews: flaggedReviews.count ?? 0,
      pendingReturns: pendingReturns.count ?? 0,
      openTickets: openTickets.count ?? 0,
      lowStockAlerts,
    }
  },

  async trackBannerClick(bannerId: string) {
    const supabase = getSupabaseClient()
    const { data: banner } = await supabase
      .from('banners')
      .select('id, clicks')
      .eq('id', bannerId)
      .maybeSingle()

    if (!banner) {
      throw new AppError(404, 'Banner not found.', 'BANNER_NOT_FOUND')
    }

    const nextClicks = Number(banner.clicks ?? 0) + 1
    await supabase.from('banners').update({ clicks: nextClicks }).eq('id', banner.id)
    return { id: banner.id, clicks: nextClicks }
  },

  async getSalesReport() {
    const supabase = getSupabaseClient()
    const [ordersRes, orderItemsRes] = await Promise.all([
      supabase
        .from('orders')
        .select('id, order_number, status, payment_status, total_kobo, placed_at')
        .order('placed_at', { ascending: false })
        .limit(500),
      supabase
        .from('order_items')
        .select('name_snapshot, source, quantity, line_total_kobo'),
    ])

    const orders = ordersRes.data ?? []
    const paidOrders = orders.filter((o) => o.payment_status === 'success')
    const totalSalesKobo = paidOrders.reduce((s, o) => s + Number(o.total_kobo ?? 0), 0)
    const avgOrderKobo = paidOrders.length > 0 ? Math.round(totalSalesKobo / paidOrders.length) : 0

    const bySource: Record<string, number> = { CHINA: 0, NIGERIA: 0 }
    const productSales = new Map<string, { name: string; units: number; revenueKobo: number }>()
    for (const item of orderItemsRes.data ?? []) {
      const src = String(item.source ?? 'CHINA')
      bySource[src] = (bySource[src] ?? 0) + Number(item.line_total_kobo ?? 0)
      const name = String(item.name_snapshot)
      const existing = productSales.get(name) ?? { name, units: 0, revenueKobo: 0 }
      existing.units += Number(item.quantity ?? 0)
      existing.revenueKobo += Number(item.line_total_kobo ?? 0)
      productSales.set(name, existing)
    }

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.revenueKobo - a.revenueKobo)
      .slice(0, 10)

    return {
      totalSalesKobo,
      paidOrderCount: paidOrders.length,
      totalOrders: orders.length,
      averageOrderValueKobo: avgOrderKobo,
      salesBySourceKobo: bySource,
      topProducts,
      recentOrders: orders.slice(0, 15),
    }
  },

  async updateWarehouse(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.code !== undefined) payload.code = patch.code
    if (patch.name !== undefined) payload.name = patch.name
    if (patch.country !== undefined) payload.country = patch.country
    if (patch.city !== undefined) payload.city = patch.city
    if (patch.address !== undefined) payload.address = patch.address
    if (patch.contactPhone !== undefined) payload.contact_phone = patch.contactPhone
    if (patch.isActive !== undefined) payload.is_active = patch.isActive

    const { data, error } = await supabase.from('warehouses').update(payload).eq('id', id).select('*').maybeSingle()
    if (error || !data) throw new AppError(404, 'Warehouse not found.', 'WAREHOUSE_NOT_FOUND')
    return data
  },

  async deleteWarehouse(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('warehouses').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Warehouse not found.', 'WAREHOUSE_NOT_FOUND')
    return { deletedId: id }
  },

  async listInventoryMovements() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('inventory_movements')
      .select('*, performed_by_admin:admin_users(full_name,email)')
      .order('created_at', { ascending: false })
      .limit(100)
    if (error) throw new AppError(500, 'Failed to fetch inventory movements.', 'MOVEMENTS_FETCH_FAILED')
    return data ?? []
  },

  async getAdminOrderById(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*, customer:users(id,full_name,email,phone), items:order_items(*), history:order_status_history(*), payments(*)')
      .eq('id', id)
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')
    return data
  },

  async getCustomerById(id: string) {
    const supabase = getSupabaseClient()
    const [customerRes, ordersRes] = await Promise.all([
      supabase
        .from('users')
        .select('id, full_name, email, phone, is_active, email_verified_at, phone_verified_at, created_at')
        .eq('id', id)
        .maybeSingle(),
      supabase
        .from('orders')
        .select('id, order_number, status, payment_status, total_kobo, placed_at')
        .eq('user_id', id)
        .order('placed_at', { ascending: false }),
    ])
    if (customerRes.error || !customerRes.data) {
      throw new AppError(404, 'Customer not found.', 'CUSTOMER_NOT_FOUND')
    }
    return { customer: customerRes.data, orders: ordersRes.data ?? [] }
  },

  async updateCustomerStatus(id: string, isActive: boolean) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('users')
      .update({ is_active: isActive })
      .eq('id', id)
      .select('id, full_name, email, is_active')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Customer not found.', 'CUSTOMER_NOT_FOUND')
    return data
  },

  async deleteReview(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', id)
      .select('id, product_id')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Review not found.', 'REVIEW_NOT_FOUND')
    await recalculateProductRating(String(data.product_id))
    return { deletedId: id }
  },

  async updateCoupon(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.code !== undefined) payload.code = patch.code
    if (patch.description !== undefined) payload.description = patch.description
    if (patch.discountType !== undefined) payload.discount_type = patch.discountType
    if (patch.discountValue !== undefined) payload.discount_value = patch.discountValue
    if (patch.minOrderKobo !== undefined) payload.min_order_kobo = patch.minOrderKobo
    if (patch.usageLimit !== undefined) payload.usage_limit = patch.usageLimit
    if (patch.status !== undefined) payload.status = patch.status
    if (patch.validUntil !== undefined) payload.valid_until = patch.validUntil

    const { data, error } = await supabase.from('coupons').update(payload).eq('id', id).select('*').maybeSingle()
    if (error || !data) throw new AppError(404, 'Coupon not found.', 'COUPON_NOT_FOUND')
    return data
  },

  async deleteCoupon(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('coupons').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Coupon not found.', 'COUPON_NOT_FOUND')
    return { deletedId: id }
  },

  async updatePromotion(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.title !== undefined) payload.title = patch.title
    if (patch.description !== undefined) payload.description = patch.description
    if (patch.discountType !== undefined) payload.discount_type = patch.discountType
    if (patch.discountValue !== undefined) payload.discount_value = patch.discountValue
    if (patch.status !== undefined) payload.status = patch.status
    if (patch.startsAt !== undefined) payload.starts_at = patch.startsAt
    if (patch.endsAt !== undefined) payload.ends_at = patch.endsAt
    if (patch.bannerUrl !== undefined) payload.banner_url = patch.bannerUrl

    const { data, error } = await supabase.from('promotions').update(payload).eq('id', id).select('*').maybeSingle()
    if (error || !data) throw new AppError(404, 'Promotion not found.', 'PROMOTION_NOT_FOUND')
    return data
  },

  async deletePromotion(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('promotions').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Promotion not found.', 'PROMOTION_NOT_FOUND')
    return { deletedId: id }
  },

  async deleteAdminUser(id: string, requesterId?: string) {
    if (requesterId && id === requesterId) {
      throw new AppError(400, 'You cannot delete your own admin account.', 'CANNOT_DELETE_SELF')
    }
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('admin_users').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Admin user not found.', 'ADMIN_NOT_FOUND')
    return { deletedId: id }
  },

  async listReturnRequests() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('return_requests')
      .select('*, order:orders(order_number), user:users(full_name,email)')
      .order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to load return requests.', 'RETURNS_FETCH_FAILED')
    return data ?? []
  },

  async updateReturnStatus(id: string, status: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('return_requests')
      .update({ status })
      .eq('id', id)
      .select('*, order:orders(order_number), user:users(full_name,email)')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Return request not found.', 'RETURN_NOT_FOUND')

    const user = Array.isArray(data.user) ? data.user[0] : data.user
    const order = Array.isArray(data.order) ? data.order[0] : data.order
    if (user?.email && order?.order_number) {
      void emailService.sendReturnStatusEmail(
        String(user.email),
        String(user.full_name || 'Customer'),
        String(order.order_number),
        status
      )
    }

    return data
  },

  // ---------------- INVENTORY & WAREHOUSES ----------------

  async listWarehouses() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('warehouses').select('*').order('name')
    if (error) throw new AppError(500, 'Failed to fetch warehouses.', 'WAREHOUSES_FETCH_FAILED')
    return data ?? []
  },

  async createWarehouse(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('warehouses')
      .insert({
        code: input.code,
        name: input.name,
        country: input.country,
        city: input.city,
        address: input.address,
        contact_phone: input.contactPhone ?? null,
        is_active: input.isActive !== false,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create warehouse.', 'WAREHOUSE_CREATE_FAILED')
    return data
  },

  async listInventory() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('inventory')
      .select('*, product:products(id,name,sku,source), warehouse:warehouses(id,code,name,country)')
      .order('updated_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch inventory.', 'INVENTORY_FETCH_FAILED')
    return data ?? []
  },

  async adjustInventory(
    adminId: string,
    input: { inventoryId: string; type: 'stock_in' | 'adjustment' | 'return_restock'; delta: number; reason: string }
  ) {
    const supabase = getSupabaseClient()
    const { data: current } = await supabase
      .from('inventory')
      .select('id, on_hand, reserved')
      .eq('id', input.inventoryId)
      .maybeSingle()

    if (!current) throw new AppError(404, 'Inventory record not found.', 'INVENTORY_NOT_FOUND')

    const nextOnHand = Number(current.on_hand) + input.delta
    if (nextOnHand < Number(current.reserved)) {
      throw new AppError(409, 'On-hand stock cannot be lower than reserved quantity.', 'INVALID_STOCK_LEVEL')
    }

    const { data: updated, error } = await supabase
      .from('inventory')
      .update({ on_hand: nextOnHand })
      .eq('id', current.id)
      .select('*')
      .single()

    if (error || !updated) throw new AppError(500, 'Failed to update inventory.', 'INVENTORY_UPDATE_FAILED')

    await supabase.from('inventory_movements').insert({
      inventory_id: current.id,
      type: input.type,
      delta: input.delta,
      reason: input.reason,
      performed_by: adminId,
    })

    return updated
  },

  // ---------------- ORDERS & SHIPMENTS ----------------

  async listAdminOrders() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*, customer:users(id,full_name,email,phone), items:order_items(*)')
      .order('placed_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch orders.', 'ORDERS_FETCH_FAILED')
    return data ?? []
  },

  async updateAdminOrderStatus(adminId: string, orderId: string, status: string, note?: string) {
    const supabase = getSupabaseClient()
    const { data: current } = await supabase
      .from('orders')
      .select('id, status')
      .eq('id', orderId)
      .maybeSingle()
    if (!current) throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')

    const { data: updated, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select('*')
      .single()
    if (error || !updated) throw new AppError(500, 'Failed to update order status.', 'ORDER_UPDATE_FAILED')

    await supabase.from('order_status_history').insert({
      order_id: orderId,
      from_status: current.status,
      to_status: status,
      note: note ?? `Status changed to ${status} by admin.`,
      changed_by_admin: adminId,
    })

    // Fire-and-forget order status update email
    void (async () => {
      const { data: fullOrder } = await supabase
        .from('orders')
        .select('order_number, customer:users(full_name, email)')
        .eq('id', orderId)
        .maybeSingle()
      const customer = fullOrder
        ? Array.isArray(fullOrder.customer)
          ? fullOrder.customer[0]
          : fullOrder.customer
        : null
      if (customer?.email && fullOrder?.order_number) {
        await emailService.sendOrderStatusEmail(
          String(customer.email),
          String(customer.full_name || 'Customer'),
          String(fullOrder.order_number),
          status,
          note
        )
      }
    })()

    return updated
  },

  async sendOrderInvoice(orderId: string) {
    const supabase = getSupabaseClient()
    const { data: fullOrder, error } = await supabase
      .from('orders')
      .select(
        'order_number, status, subtotal_kobo, discount_kobo, shipping_kobo, total_kobo, tracking_number, placed_at, shipping_address_snapshot, customer:users(full_name, email), items:order_items(name_snapshot, quantity, unit_price_kobo, line_total_kobo, source)'
      )
      .eq('id', orderId)
      .maybeSingle()
    if (error || !fullOrder) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND')
    }
    const customer = Array.isArray(fullOrder.customer) ? fullOrder.customer[0] : fullOrder.customer
    if (!customer?.email) {
      throw new AppError(400, 'Customer email not available for this order.', 'EMAIL_MISSING')
    }
    if (!emailService.isConfigured()) {
      throw new AppError(503, 'Email service (SMTP) is not configured.', 'EMAIL_NOT_CONFIGURED')
    }

    const items = (fullOrder.items as Array<Record<string, unknown>> | null) ?? []
    const result = await emailService.sendOrderInvoiceEmail({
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

    if (!result.sent) {
      throw new AppError(502, 'Failed to deliver invoice email.', 'EMAIL_SEND_FAILED')
    }
    return { sent: true, recipient: customer.email, orderNumber: fullOrder.order_number }
  },

  async listShipments() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('shipments')
      .select(
        '*, origin:warehouses!shipments_origin_warehouse_id_fkey(code,name,country), destination:warehouses!shipments_destination_warehouse_id_fkey(code,name,country), allocations:shipment_allocations(id,order_item_id,allocated_quantity)'
      )
      .order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch shipments.', 'SHIPMENTS_FETCH_FAILED')
    return data ?? []
  },

  async createShipment(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('shipments')
      .insert({
        shipment_ref: input.shipmentRef,
        origin_warehouse_id: input.originWarehouseId ?? null,
        destination_warehouse_id: input.destinationWarehouseId ?? null,
        carrier: input.carrier ?? null,
        mode: input.mode ?? 'air',
        weight_kg: input.weightKg ?? null,
        estimated_arrival_at: input.estimatedArrivalAt ?? null,
        events: [{ status: 'preparing', note: 'Shipment created.', timestamp: new Date().toISOString() }],
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create shipment.', 'SHIPMENT_CREATE_FAILED')
    return data
  },

  async updateShipmentStatus(shipmentId: string, status: string, note?: string, location?: string) {
    const supabase = getSupabaseClient()
    const { data: current } = await supabase
      .from('shipments')
      .select('id, events')
      .eq('id', shipmentId)
      .maybeSingle()
    if (!current) throw new AppError(404, 'Shipment not found.', 'SHIPMENT_NOT_FOUND')

    const existingEvents = Array.isArray(current.events) ? current.events : []
    const nextEvents = [
      ...existingEvents,
      {
        status,
        note: note ?? `Status updated to ${status}.`,
        location: location ?? null,
        timestamp: new Date().toISOString(),
      },
    ]

    const { data: updated, error } = await supabase
      .from('shipments')
      .update({
        status,
        events: nextEvents,
        ...(status === 'in_transit' ? { dispatched_at: new Date().toISOString() } : {}),
        ...(status === 'arrived_nigeria' || status === 'delivered'
          ? { arrived_at: new Date().toISOString() }
          : {}),
      })
      .eq('id', shipmentId)
      .select('*')
      .single()
    if (error || !updated) throw new AppError(500, 'Failed to update shipment.', 'SHIPMENT_UPDATE_FAILED')
    return updated
  },

  async addShipmentAllocation(shipmentId: string, orderItemId: string, allocatedQuantity: number) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('shipment_allocations')
      .insert({
        shipment_id: shipmentId,
        order_item_id: orderItemId,
        allocated_quantity: allocatedQuantity,
      })
      .select('*')
      .single()
    if (error || !data) {
      throw new AppError(400, error?.message ?? 'Failed to allocate item to shipment.', 'ALLOCATION_FAILED')
    }
    return data
  },

  // ---------------- CUSTOMERS & REVIEWS ----------------

  async listCustomers() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, phone, is_active, email_verified_at, created_at')
      .order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch customers.', 'CUSTOMERS_FETCH_FAILED')
    return data ?? []
  },

  async listAdminReviews() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .select('*, product:products(id,name,slug), user:users(id,full_name,email)')
      .order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch reviews.', 'REVIEWS_FETCH_FAILED')
    return data ?? []
  },

  async moderateReview(reviewId: string, patch: { status: string; isFeatured?: boolean; adminReply?: string | null }) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .update({
        status: patch.status,
        ...(patch.isFeatured !== undefined ? { is_featured: patch.isFeatured } : {}),
        ...(patch.adminReply !== undefined
          ? { admin_reply: patch.adminReply, replied_at: new Date().toISOString() }
          : {}),
      })
      .eq('id', reviewId)
      .select('*')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Review not found.', 'REVIEW_NOT_FOUND')
    await recalculateProductRating(String(data.product_id))
    return data
  },

  // ---------------- COUPONS & PROMOTIONS ----------------

  async listCoupons() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch coupons.', 'COUPONS_FETCH_FAILED')
    return data ?? []
  },

  async createCoupon(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('coupons')
      .insert({
        code: input.code,
        description: input.description ?? null,
        discount_type: input.discountType,
        discount_value: input.discountValue ?? 0,
        min_order_kobo: input.minOrderKobo ?? 0,
        usage_limit: input.usageLimit ?? null,
        status: input.status ?? 'active',
        valid_until: input.validUntil ?? null,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create coupon.', 'COUPON_CREATE_FAILED')
    return data
  },

  async listPromotions() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('promotions').select('*').order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch promotions.', 'PROMOTIONS_FETCH_FAILED')
    return data ?? []
  },

  async createPromotion(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('promotions')
      .insert({
        title: input.title,
        description: input.description ?? null,
        discount_type: input.discountType,
        discount_value: input.discountValue,
        status: input.status ?? 'draft',
        starts_at: input.startsAt ?? null,
        ends_at: input.endsAt ?? null,
        banner_url: input.bannerUrl ?? null,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create promotion.', 'PROMOTION_CREATE_FAILED')
    return data
  },

  // ---------------- ADMIN USERS & SETTINGS ----------------

  async listAdminUsers() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('admin_users').select('*').order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to fetch admin users.', 'ADMIN_USERS_FETCH_FAILED')
    return (data ?? []).map((row) => sanitizeAdmin(row as Parameters<typeof sanitizeAdmin>[0]))
  },

  async createAdminUser(input: { fullName: string; email: string; password: string; role: string }) {
    const supabase = getSupabaseClient()
    const passwordHash = await bcrypt.hash(input.password, 12)
    const { data, error } = await supabase
      .from('admin_users')
      .insert({
        full_name: input.fullName,
        email: input.email.toLowerCase(),
        password_hash: passwordHash,
        role: input.role,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create admin user.', 'ADMIN_CREATE_FAILED')
    return sanitizeAdmin(data as Parameters<typeof sanitizeAdmin>[0])
  },

  async updateAdminUserRole(id: string, patch: { role: string; isActive?: boolean }, requesterId?: string) {
    if (requesterId && id === requesterId && patch.isActive === false) {
      throw new AppError(400, 'You cannot deactivate your own admin account.', 'CANNOT_DEACTIVATE_SELF')
    }
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('admin_users')
      .update({
        role: patch.role,
        ...(patch.isActive !== undefined ? { is_active: patch.isActive } : {}),
      })
      .eq('id', id)
      .select('*')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Admin user not found.', 'ADMIN_NOT_FOUND')
    return sanitizeAdmin(data as Parameters<typeof sanitizeAdmin>[0])
  },

  async updateAdminUserPassword(id: string, newPassword: string) {
    const supabase = getSupabaseClient()
    const passwordHash = await bcrypt.hash(newPassword, 12)
    const { data, error } = await supabase
      .from('admin_users')
      .update({ password_hash: passwordHash })
      .eq('id', id)
      .select('id, full_name, email, role')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Admin user not found.', 'ADMIN_NOT_FOUND')
    return data
  },

  async listSettings() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('store_settings').select('*')
    if (error) throw new AppError(500, 'Failed to load settings.', 'SETTINGS_FETCH_FAILED')
    return data ?? []
  },

  async upsertSetting(adminId: string, key: string, value: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('store_settings')
      .upsert({ key, value, updated_by: adminId, updated_at: new Date().toISOString() })
      .select('*')
      .single()
    if (error || !data) throw new AppError(500, 'Failed to update setting.', 'SETTING_UPDATE_FAILED')
    return data
  },

  // ---------------- PUBLIC SUPPORT ----------------

  async listFaqs() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('faqs')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
    if (error) throw new AppError(500, 'Failed to fetch FAQs.', 'FAQS_FETCH_FAILED')
    return data ?? []
  },

  async createSupportTicket(input: {
    name: string
    email: string
    phone?: string | null
    orderNumber?: string | null
    topic: string
    message: string
  }) {
    const supabase = getSupabaseClient()
    const ticketRef = `SE-SUP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
    const { data, error } = await supabase
      .from('support_tickets')
      .insert({
        ticket_ref: ticketRef,
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        order_number: input.orderNumber ?? null,
        topic: input.topic,
        message: input.message,
      })
      .select('id, ticket_ref, status, created_at')
      .single()
    if (error || !data) throw new AppError(500, 'Failed to submit support ticket.', 'TICKET_CREATE_FAILED')

    // Fire-and-forget confirmation to customer + inbox alert to support team
    void emailService.sendSupportTicketConfirmation(
      input.email,
      input.name,
      ticketRef,
      input.topic
    )
    void emailService.sendSupportTicketAdminAlert({
      ticketRef,
      name: input.name,
      email: input.email,
      phone: input.phone,
      orderNumber: input.orderNumber,
      topic: input.topic,
      message: input.message,
    })

    return data
  },

  async listSupportTickets() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('support_tickets')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw new AppError(500, 'Failed to load support tickets.', 'TICKETS_FETCH_FAILED')
    return data ?? []
  },

  async updateSupportTicketStatus(id: string, status: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('support_tickets')
      .update({ status })
      .eq('id', id)
      .select('*')
      .maybeSingle()
    if (error || !data) throw new AppError(404, 'Support ticket not found.', 'TICKET_NOT_FOUND')
    return data
  },

  estimateShipping(zone: string, mode: 'local' | 'air', weightKg: number) {
    const config = ZONE_RATES[zone] ?? ZONE_RATES.lagos
    const feeKobo =
      mode === 'local'
        ? config.localKobo
        : Math.round(config.airPerKgKobo * Math.max(0.5, weightKg))
    return {
      zone,
      mode,
      weightKg,
      estimatedFeeKobo: feeKobo,
      currency: 'NGN',
      eta: mode === 'local' ? config.localEta : config.airEta,
    }
  },
}
