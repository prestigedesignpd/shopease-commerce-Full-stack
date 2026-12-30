import { Router } from 'express'
import { z } from 'zod'
import { getSupabaseClient } from '../config/supabase'
import { validateRequest } from '../middleware/validate.middleware'
import { sendError, sendSuccess } from '../utils/apiResponse'

const validatePromoSchema = z.object({
  code: z.string().trim().min(1).max(40).toUpperCase(),
  subtotalKobo: z.number().int().nonnegative(),
})

export const cartRouter = Router()

cartRouter.post(
  '/promo/validate',
  validateRequest({ body: validatePromoSchema }),
  async (req, res, next) => {
    try {
      const { code, subtotalKobo } = req.body as { code: string; subtotalKobo: number }
      const supabase = getSupabaseClient()

      const { data: coupon } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', code)
        .eq('status', 'active')
        .maybeSingle()

      if (!coupon) {
        sendError(res, 404, 'Invalid or inactive coupon code.', 'INVALID_COUPON')
        return
      }

      if (coupon.valid_until && new Date(String(coupon.valid_until)).getTime() < Date.now()) {
        sendError(res, 400, 'This coupon has expired.', 'COUPON_EXPIRED')
        return
      }

      if (coupon.usage_limit !== null && Number(coupon.usage_count) >= Number(coupon.usage_limit)) {
        sendError(res, 400, 'This coupon has reached its usage limit.', 'COUPON_EXHAUSTED')
        return
      }

      if (subtotalKobo < Number(coupon.min_order_kobo)) {
        sendError(res, 400, 'Cart total does not meet the minimum order requirement for this coupon.', 'MIN_ORDER_NOT_MET')
        return
      }

      let discountKobo = 0
      if (coupon.discount_type === 'percentage') {
        discountKobo = Math.round((subtotalKobo * Number(coupon.discount_value)) / 100)
      } else if (coupon.discount_type === 'fixed') {
        discountKobo = Math.min(subtotalKobo, Math.round(Number(coupon.discount_value) * 100))
      }

      sendSuccess(res, {
        code: coupon.code,
        discountType: coupon.discount_type,
        discountValue: Number(coupon.discount_value),
        discountKobo,
        freeShipping: coupon.discount_type === 'free_shipping',
      })
    } catch (err) {
      next(err)
    }
  }
)
