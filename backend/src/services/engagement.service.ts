import { getSupabaseClient } from '../config/supabase'
import { AppError } from '../middleware/error.middleware'

export const engagementService = {
  // ---------------- WISHLIST ----------------

  async listWishlist(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('wishlists')
      .select('id, created_at, product:products(id,name,subtitle,slug,price_kobo,original_price_kobo,rating_avg,review_count,source,images:product_images(url,is_primary))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load wishlist.', 'WISHLIST_FETCH_FAILED')
    }
    return data ?? []
  },

  async addToWishlist(userId: string, productId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('wishlists')
      .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' })
      .select('id, product_id, created_at')
      .single()

    if (error || !data) {
      throw new AppError(400, 'Failed to save product to wishlist.', 'WISHLIST_ADD_FAILED')
    }
    return data
  },

  async removeFromWishlist(userId: string, productId: string) {
    const supabase = getSupabaseClient()
    const { error } = await supabase
      .from('wishlists')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId)

    if (error) {
      throw new AppError(500, 'Failed to remove item from wishlist.', 'WISHLIST_REMOVE_FAILED')
    }
    return { removedProductId: productId }
  },

  // ---------------- NOTIFICATIONS ----------------

  async listNotifications(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      throw new AppError(500, 'Failed to load notifications.', 'NOTIFICATIONS_FETCH_FAILED')
    }
    return data ?? []
  },

  async markNotificationRead(userId: string, id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND')
    }
    return data
  },

  async markAllNotificationsRead(userId: string) {
    const supabase = getSupabaseClient()
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)
    return { updated: true }
  },

  async clearNotifications(userId: string) {
    const supabase = getSupabaseClient()
    await supabase.from('notifications').delete().eq('user_id', userId)
    return { cleared: true }
  },

  // ---------------- REVIEWS ----------------

  async listProductReviews(productId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .select('id, rating, comment, variant_label, is_featured, admin_reply, replied_at, created_at, user:users(full_name)')
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load product reviews.', 'REVIEWS_FETCH_FAILED')
    }
    return data ?? []
  },

  async listUserReviews(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .select('*, product:products(id,name,slug,images:product_images(url,is_primary))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load your reviews.', 'USER_REVIEWS_FETCH_FAILED')
    }
    return data ?? []
  },

  async createReview(
    userId: string,
    productId: string,
    input: { rating: number; comment: string; variantLabel?: string | null }
  ) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: userId,
        product_id: productId,
        rating: input.rating,
        comment: input.comment,
        variant_label: input.variantLabel ?? null,
        status: 'pending',
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(400, error?.message ?? 'Failed to submit review.', 'REVIEW_CREATE_FAILED')
    }
    return data
  },

  async updateUserReview(
    userId: string,
    reviewId: string,
    patch: { rating?: number; comment?: string }
  ) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .update({
        ...(patch.rating !== undefined ? { rating: patch.rating } : {}),
        ...(patch.comment !== undefined ? { comment: patch.comment } : {}),
        status: 'pending',
      })
      .eq('id', reviewId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Review not found.', 'REVIEW_NOT_FOUND')
    }
    return data
  },

  async deleteUserReview(userId: string, reviewId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Review not found.', 'REVIEW_NOT_FOUND')
    }
    return { deletedId: reviewId }
  },
}
