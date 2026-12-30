import crypto from 'crypto'
import axios from 'axios'
import { env } from '../config/environment'
import { AppError } from '../middleware/error.middleware'

const PAYSTACK_BASE_URL = 'https://api.paystack.co'

export const paystackService = {
  async initializeTransaction(input: {
    email: string
    amountKobo: number
    reference: string
    callbackUrl?: string
    metadata?: Record<string, unknown>
  }) {
    if (!env.isPaystackConfigured) {
      throw new AppError(
        503,
        'Paystack is not configured. Set PAYSTACK_SECRET_KEY in backend/.env.',
        'PAYSTACK_NOT_CONFIGURED'
      )
    }

    const response = await axios.post(
      `${PAYSTACK_BASE_URL}/transaction/initialize`,
      {
        email: input.email,
        amount: input.amountKobo,
        currency: 'NGN',
        reference: input.reference,
        ...(input.callbackUrl ? { callback_url: input.callbackUrl } : {}),
        ...(input.metadata ? { metadata: input.metadata } : {}),
      },
      {
        headers: {
          Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    )

    if (!response.data?.status || !response.data?.data) {
      throw new AppError(502, 'Failed to initialize Paystack transaction.', 'PAYSTACK_INIT_FAILED')
    }

    return {
      authorizationUrl: response.data.data.authorization_url as string,
      accessCode: response.data.data.access_code as string,
      reference: response.data.data.reference as string,
    }
  },

  async verifyTransaction(reference: string) {
    if (!env.isPaystackConfigured) {
      throw new AppError(
        503,
        'Paystack is not configured. Set PAYSTACK_SECRET_KEY in backend/.env.',
        'PAYSTACK_NOT_CONFIGURED'
      )
    }

    const response = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        },
        timeout: 15000,
      }
    )

    if (!response.data?.status || !response.data?.data) {
      throw new AppError(502, 'Failed to verify Paystack transaction.', 'PAYSTACK_VERIFY_FAILED')
    }

    const tx = response.data.data
    return {
      status: tx.status as string,
      reference: tx.reference as string,
      amountKobo: Number(tx.amount),
      currency: tx.currency as string,
      channel: (tx.channel as string) ?? null,
      paidAt: (tx.paid_at as string) ?? null,
    }
  },

  verifyWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
    const secret = env.PAYSTACK_WEBHOOK_SECRET || env.PAYSTACK_SECRET_KEY
    if (!secret || !signatureHeader) return false
    const expected = crypto
      .createHmac('sha512', secret)
      .update(rawBody)
      .digest('hex')
    const sigBuf = Buffer.from(signatureHeader, 'utf8')
    const expBuf = Buffer.from(expected, 'utf8')
    if (sigBuf.length !== expBuf.length) return false
    return crypto.timingSafeEqual(sigBuf, expBuf)
  },
}
