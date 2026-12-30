import bcrypt from 'bcryptjs'
import { getSupabaseClient } from '../config/supabase'
import { AppError } from '../middleware/error.middleware'
import { sanitizeCustomer } from './auth.service'
import { cloudinaryService } from './cloudinary.service'

interface AddressRow {
  id: string
  user_id: string
  label: string
  full_name: string
  phone: string
  street: string
  city: string
  lga: string | null
  state: string
  postal_code: string | null
  type: 'home' | 'office' | 'other'
  is_default: boolean
  created_at: string
  updated_at: string
}

function mapAddress(row: AddressRow) {
  return {
    id: row.id,
    label: row.label,
    fullName: row.full_name,
    phone: row.phone,
    street: row.street,
    city: row.city,
    lga: row.lga,
    state: row.state,
    postalCode: row.postal_code,
    type: row.type,
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export const accountService = {
  async getOverview(userId: string) {
    const supabase = getSupabaseClient()
    const [ordersRes, wishlistRes, reviewsRes, notifRes] = await Promise.all([
      supabase.from('orders').select('status').eq('user_id', userId),
      supabase.from('wishlists').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false),
    ])

    const orders = ordersRes.data ?? []
    const inTransitCount = orders.filter((o) =>
      ['confirmed', 'processing', 'partially_shipped', 'shipped'].includes(String(o.status))
    ).length

    return {
      totalOrders: orders.length,
      inTransitOrders: inTransitCount,
      wishlistCount: wishlistRes.count ?? 0,
      reviewCount: reviewsRes.count ?? 0,
      unreadNotifications: notifRes.count ?? 0,
    }
  },

  async uploadAvatar(userId: string, fileBuffer: Buffer) {
    const supabase = getSupabaseClient()
    const uploaded = await cloudinaryService.uploadBuffer(fileBuffer, 'shopease/avatars')

    const { data: existing } = await supabase
      .from('users')
      .select('avatar_public_id')
      .eq('id', userId)
      .maybeSingle()

    const { data, error } = await supabase
      .from('users')
      .update({ avatar_url: uploaded.url, avatar_public_id: uploaded.publicId })
      .eq('id', userId)
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(500, 'Failed to save avatar URL.', 'AVATAR_SAVE_FAILED')
    }

    if (existing?.avatar_public_id) {
      await cloudinaryService.deleteAsset(String(existing.avatar_public_id)).catch(() => undefined)
    }

    return sanitizeCustomer(data)
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const supabase = getSupabaseClient()
    const { data: user } = await supabase
      .from('users')
      .select('id, password_hash')
      .eq('id', userId)
      .maybeSingle()

    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND')
    }

    const ok = await bcrypt.compare(currentPassword, String(user.password_hash))
    if (!ok) {
      throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD')
    }

    const nextHash = await bcrypt.hash(newPassword, 12)
    const { error } = await supabase
      .from('users')
      .update({ password_hash: nextHash })
      .eq('id', userId)

    if (error) {
      throw new AppError(500, 'Failed to update password.', 'PASSWORD_UPDATE_FAILED')
    }
    return { updated: true }
  },

  async listCustomerReturns(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('return_requests')
      .select('*, order:orders(order_number)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load return requests.', 'RETURNS_FETCH_FAILED')
    }
    return data ?? []
  },

  async listPaymentTransactions(userId: string) {
    const supabase = getSupabaseClient()
    const { data: userOrders } = await supabase
      .from('orders')
      .select('id, order_number, placed_at')
      .eq('user_id', userId)

    const orderIds = (userOrders ?? []).map((o) => o.id as string)
    if (orderIds.length === 0) return []

    const { data, error } = await supabase
      .from('payments')
      .select('id, order_id, provider, provider_ref, amount_kobo, currency, status, channel, verified_at, initialized_at')
      .in('order_id', orderIds)
      .order('initialized_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load payment transactions.', 'PAYMENTS_FETCH_FAILED')
    }
    return data ?? []
  },

  async updateProfile(
    userId: string,
    patch: {
      fullName?: string
      phone?: string | null
      preferredCurrency?: string
      preferredLanguage?: string
      emailNotifications?: boolean
      smsNotifications?: boolean
      marketingEmails?: boolean
    }
  ) {
    const supabase = getSupabaseClient()
    const updatePayload: Record<string, unknown> = {}

    if (patch.fullName !== undefined) updatePayload.full_name = patch.fullName
    if (patch.phone !== undefined) updatePayload.phone = patch.phone
    if (patch.preferredCurrency !== undefined)
      updatePayload.preferred_currency = patch.preferredCurrency
    if (patch.preferredLanguage !== undefined)
      updatePayload.preferred_language = patch.preferredLanguage
    if (patch.emailNotifications !== undefined)
      updatePayload.email_notifications = patch.emailNotifications
    if (patch.smsNotifications !== undefined)
      updatePayload.sms_notifications = patch.smsNotifications
    if (patch.marketingEmails !== undefined)
      updatePayload.marketing_emails = patch.marketingEmails

    const { data, error } = await supabase
      .from('users')
      .update(updatePayload)
      .eq('id', userId)
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(400, 'Failed to update profile.', 'PROFILE_UPDATE_FAILED')
    }

    return sanitizeCustomer(data)
  },

  async listAddresses(userId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to load addresses.', 'ADDRESS_FETCH_FAILED')
    }

    return ((data ?? []) as AddressRow[]).map(mapAddress)
  },

  async createAddress(
    userId: string,
    input: {
      label: string
      fullName: string
      phone: string
      street: string
      city: string
      lga?: string | null
      state: string
      postalCode?: string | null
      type: 'home' | 'office' | 'other'
      isDefault: boolean
    }
  ) {
    const supabase = getSupabaseClient()

    if (input.isDefault) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', userId)
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: userId,
        label: input.label,
        full_name: input.fullName,
        phone: input.phone,
        street: input.street,
        city: input.city,
        lga: input.lga ?? null,
        state: input.state,
        postal_code: input.postalCode ?? null,
        type: input.type,
        is_default: input.isDefault,
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(500, 'Failed to create address.', 'ADDRESS_CREATE_FAILED')
    }

    return mapAddress(data as AddressRow)
  },

  async updateAddress(
    userId: string,
    addressId: string,
    patch: Partial<{
      label: string
      fullName: string
      phone: string
      street: string
      city: string
      lga: string | null
      state: string
      postalCode: string | null
      type: 'home' | 'office' | 'other'
      isDefault: boolean
    }>
  ) {
    const supabase = getSupabaseClient()

    if (patch.isDefault) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', userId)
    }

    const updatePayload: Record<string, unknown> = {}
    if (patch.label !== undefined) updatePayload.label = patch.label
    if (patch.fullName !== undefined) updatePayload.full_name = patch.fullName
    if (patch.phone !== undefined) updatePayload.phone = patch.phone
    if (patch.street !== undefined) updatePayload.street = patch.street
    if (patch.city !== undefined) updatePayload.city = patch.city
    if (patch.lga !== undefined) updatePayload.lga = patch.lga
    if (patch.state !== undefined) updatePayload.state = patch.state
    if (patch.postalCode !== undefined) updatePayload.postal_code = patch.postalCode
    if (patch.type !== undefined) updatePayload.type = patch.type
    if (patch.isDefault !== undefined) updatePayload.is_default = patch.isDefault

    const { data, error } = await supabase
      .from('addresses')
      .update(updatePayload)
      .eq('id', addressId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Address not found.', 'ADDRESS_NOT_FOUND')
    }

    return mapAddress(data as AddressRow)
  },

  async deleteAddress(userId: string, addressId: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Address not found.', 'ADDRESS_NOT_FOUND')
    }

    return { deletedId: addressId }
  },
}
