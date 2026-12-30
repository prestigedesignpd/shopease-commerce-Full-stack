import nodemailer, { type Transporter } from 'nodemailer'
import { env } from '../config/environment'

let cachedTransporter: Transporter | null = null

function getTransporter(): Transporter | null {
  if (!env.isEmailConfigured) {
    return null
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASSWORD,
      },
    })
  }
  return cachedTransporter
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatNairaFromKobo(kobo: number): string {
  const naira = Math.round(Number(kobo) || 0) / 100
  return `₦${naira.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function renderLayout(options: {
  preheader: string
  heading: string
  bodyHtml: string
  ctaLabel?: string
  ctaUrl?: string
}): string {
  const ctaHtml =
    options.ctaLabel && options.ctaUrl
      ? `<p style="margin:24px 0 8px;">
          <a href="${escapeHtml(options.ctaUrl)}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 24px;border-radius:6px;">
            ${escapeHtml(options.ctaLabel)}
          </a>
        </p>`
      : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(options.heading)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(options.preheader)}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e4e4e7;border-radius:10px;overflow:hidden;">
          <tr>
            <td style="padding:20px 28px;border-bottom:1px solid #f4f4f5;background:#ffffff;">
              <span style="font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#18181b;">Shop<span style="color:#f97316;">Ease</span></span>
              <span style="display:block;font-size:12px;color:#71717a;margin-top:2px;">Cross-Border Commerce · China &amp; Nigeria</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#18181b;">${escapeHtml(options.heading)}</h1>
              <div style="font-size:14px;line-height:1.6;color:#3f3f46;">
                ${options.bodyHtml}
              </div>
              ${ctaHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background:#fafafa;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;line-height:1.5;">
              <p style="margin:0;">Need help? Reply to this email or contact <a href="mailto:${escapeHtml(env.SUPPORT_EMAIL || env.SMTP_USER || 'support@shopease.ng')}" style="color:#f97316;text-decoration:none;">${escapeHtml(env.SUPPORT_EMAIL || env.SMTP_USER || 'support@shopease.ng')}</a>.</p>
              <p style="margin:6px 0 0;">© ${new Date().getFullYear()} ShopEase. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export interface SendEmailPayload {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
}

export interface OrderEmailData {
  orderNumber: string
  customerEmail: string
  customerName: string
  status: string
  currency?: string
  subtotalKobo: number
  discountKobo: number
  shippingKobo: number
  totalKobo: number
  trackingNumber?: string | null
  placedAt?: string | null
  shippingAddress?: {
    fullName?: string
    phone?: string
    street?: string
    city?: string
    state?: string
  } | null
  items: Array<{
    name: string
    quantity: number
    unitPriceKobo: number
    lineTotalKobo: number
    source?: string | null
  }>
}

function buildOrderTableHtml(order: OrderEmailData): string {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#18181b;">
          ${escapeHtml(item.name)}
          ${item.source ? `<div style="font-size:11px;color:#71717a;margin-top:2px;">Source: ${escapeHtml(item.source)}</div>` : ''}
        </td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#3f3f46;">${escapeHtml(item.quantity)}</td>
        <td align="right" style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#18181b;white-space:nowrap;">${formatNairaFromKobo(item.lineTotalKobo)}</td>
      </tr>`
    )
    .join('')

  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;border:1px solid #e4e4e7;border-radius:6px;overflow:hidden;border-collapse:collapse;">
    <thead>
      <tr style="background:#f4f4f5;">
        <th align="left" style="padding:9px 8px;font-size:12px;color:#52525b;font-weight:600;">Item</th>
        <th align="center" style="padding:9px 8px;font-size:12px;color:#52525b;font-weight:600;">Qty</th>
        <th align="right" style="padding:9px 8px;font-size:12px;color:#52525b;font-weight:600;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;color:#3f3f46;">
    <tr>
      <td style="padding:4px 0;">Subtotal</td>
      <td align="right" style="padding:4px 0;">${formatNairaFromKobo(order.subtotalKobo)}</td>
    </tr>
    ${
      order.discountKobo > 0
        ? `<tr>
            <td style="padding:4px 0;color:#15803d;">Discount</td>
            <td align="right" style="padding:4px 0;color:#15803d;">-${formatNairaFromKobo(order.discountKobo)}</td>
          </tr>`
        : ''
    }
    <tr>
      <td style="padding:4px 0;">Shipping</td>
      <td align="right" style="padding:4px 0;">${order.shippingKobo === 0 ? 'Free' : formatNairaFromKobo(order.shippingKobo)}</td>
    </tr>
    <tr>
      <td style="padding:10px 0 0;border-top:1px solid #e4e4e7;font-size:15px;font-weight:700;color:#18181b;">Grand Total</td>
      <td align="right" style="padding:10px 0 0;border-top:1px solid #e4e4e7;font-size:15px;font-weight:700;color:#18181b;">${formatNairaFromKobo(order.totalKobo)}</td>
    </tr>
  </table>`
}

function getStorefrontBaseUrl(): string {
  return env.allowedOrigins[0] ?? 'http://localhost:5173'
}

export const emailService = {
  isConfigured(): boolean {
    return env.isEmailConfigured
  },

  async verifyConnection(): Promise<{ ok: boolean; error?: string }> {
    const transporter = getTransporter()
    if (!transporter) {
      return { ok: false, error: 'SMTP is not configured.' }
    }
    try {
      await transporter.verify()
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'SMTP verification failed.' }
    }
  },

  async sendEmail(payload: SendEmailPayload): Promise<{ sent: boolean; messageId?: string }> {
    const transporter = getTransporter()
    if (!transporter) {
      if (env.isDev) {
        console.warn(`[email] Skipped sending "${payload.subject}" to ${payload.to} (SMTP not configured).`)
      }
      return { sent: false }
    }

    try {
      const info = await transporter.sendMail({
        from: env.EMAIL_FROM,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        replyTo: payload.replyTo ?? (env.SUPPORT_EMAIL || env.SMTP_USER || undefined),
      })
      return { sent: true, messageId: info.messageId }
    } catch (err) {
      console.error('[email] Failed to send email:', err instanceof Error ? err.message : err)
      return { sent: false }
    }
  },

  async sendWelcomeEmail(to: string, fullName: string, verifyUrl?: string) {
    const firstName = fullName.trim().split(' ')[0] || 'there'
    const bodyHtml = `
      <p style="margin:0 0 12px;">Hi ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 12px;">Welcome to <strong>ShopEase</strong>! Your account is ready for seamless shopping across both China-sourced and Nigeria-stocked products, paid in Naira and tracked right to your doorstep.</p>
      ${
        verifyUrl
          ? `<p style="margin:0 0 12px;">Please confirm your email address using the button below to keep your account secure.</p>`
          : `<p style="margin:0 0 12px;">Start exploring our latest deals and curated collections anytime.</p>`
      }
    `
    return this.sendEmail({
      to,
      subject: 'Welcome to ShopEase!',
      html: renderLayout({
        preheader: 'Your ShopEase account is ready.',
        heading: `Welcome aboard, ${firstName}!`,
        bodyHtml,
        ctaLabel: verifyUrl ? 'Verify Email Address' : 'Start Shopping',
        ctaUrl: verifyUrl ?? `${getStorefrontBaseUrl()}/products`,
      }),
      text: `Hi ${firstName},\n\nWelcome to ShopEase! ${verifyUrl ? `Verify your email: ${verifyUrl}` : `Start shopping: ${getStorefrontBaseUrl()}/products`}\n`,
    })
  },

  async sendEmailVerification(to: string, fullName: string, verifyUrl: string) {
    const firstName = fullName.trim().split(' ')[0] || 'there'
    return this.sendEmail({
      to,
      subject: 'Verify your ShopEase email address',
      html: renderLayout({
        preheader: 'Confirm your email address for ShopEase.',
        heading: 'Verify your email address',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hi ${escapeHtml(firstName)},</p>
          <p style="margin:0 0 12px;">Click the button below to verify your email address. This link expires in <strong>24 hours</strong>.</p>
          <p style="margin:12px 0 0;font-size:12px;color:#71717a;">If you did not create a ShopEase account, you can safely ignore this email.</p>
        `,
        ctaLabel: 'Verify Email',
        ctaUrl: verifyUrl,
      }),
      text: `Hi ${firstName},\n\nVerify your ShopEase email address (expires in 24 hours):\n${verifyUrl}\n`,
    })
  },

  async sendPasswordResetEmail(to: string, fullName: string, resetUrl: string) {
    const firstName = fullName.trim().split(' ')[0] || 'there'
    return this.sendEmail({
      to,
      subject: 'Reset your ShopEase password',
      html: renderLayout({
        preheader: 'Use this link to reset your ShopEase password.',
        heading: 'Password reset request',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hi ${escapeHtml(firstName)},</p>
          <p style="margin:0 0 12px;">We received a request to reset your ShopEase password. Click the button below to set a new password. This link expires in <strong>30 minutes</strong> and can only be used once.</p>
          <p style="margin:12px 0 0;font-size:12px;color:#71717a;">If you did not request a password reset, please ignore this email—your account remains secure.</p>
        `,
        ctaLabel: 'Reset Password',
        ctaUrl: resetUrl,
      }),
      text: `Hi ${firstName},\n\nReset your ShopEase password (expires in 30 minutes):\n${resetUrl}\n\nIf you did not request this, ignore this email.\n`,
    })
  },

  async sendOrderConfirmationEmail(order: OrderEmailData) {
    const trackUrl = `${getStorefrontBaseUrl()}/track-order?ref=${encodeURIComponent(order.orderNumber)}`
    const bodyHtml = `
      <p style="margin:0 0 12px;">Hi ${escapeHtml(order.customerName)},</p>
      <p style="margin:0 0 12px;">Thank you for your order! Your payment has been verified and we are preparing your items.</p>
      <p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(order.orderNumber)}</p>
      ${order.trackingNumber ? `<p style="margin:0 0 12px;"><strong>Tracking Number:</strong> ${escapeHtml(order.trackingNumber)}</p>` : ''}
      ${buildOrderTableHtml(order)}
    `
    return this.sendEmail({
      to: order.customerEmail,
      subject: `Order Confirmed — #${order.orderNumber}`,
      html: renderLayout({
        preheader: `Payment confirmed for order #${order.orderNumber}.`,
        heading: `Order #${order.orderNumber} Confirmed`,
        bodyHtml,
        ctaLabel: 'Track Your Order',
        ctaUrl: trackUrl,
      }),
      text: `Hi ${order.customerName},\n\nYour order #${order.orderNumber} is confirmed. Total: ${formatNairaFromKobo(order.totalKobo)}.\nTrack: ${trackUrl}\n`,
    })
  },

  async sendOrderInvoiceEmail(order: OrderEmailData) {
    const addr = order.shippingAddress
    const addrLine = addr
      ? [addr.fullName, addr.street, addr.city, addr.state, addr.phone].filter(Boolean).join(', ')
      : null
    const orderUrl = `${getStorefrontBaseUrl()}/account/orders/${encodeURIComponent(order.orderNumber)}`
    const bodyHtml = `
      <p style="margin:0 0 12px;">Hi ${escapeHtml(order.customerName)},</p>
      <p style="margin:0 0 12px;">Here is your official invoice for order <strong>#${escapeHtml(order.orderNumber)}</strong>.</p>
      <p style="margin:0 0 4px;"><strong>Status:</strong> ${escapeHtml(order.status.replace(/_/g, ' '))}</p>
      ${order.placedAt ? `<p style="margin:0 0 4px;"><strong>Order Date:</strong> ${escapeHtml(new Date(order.placedAt).toUTCString())}</p>` : ''}
      ${addrLine ? `<p style="margin:0 0 12px;"><strong>Delivery Address:</strong> ${escapeHtml(addrLine)}</p>` : ''}
      ${buildOrderTableHtml(order)}
    `
    return this.sendEmail({
      to: order.customerEmail,
      subject: `Invoice for ShopEase Order #${order.orderNumber}`,
      html: renderLayout({
        preheader: `Invoice for order #${order.orderNumber} (${formatNairaFromKobo(order.totalKobo)}).`,
        heading: `Invoice — #${order.orderNumber}`,
        bodyHtml,
        ctaLabel: 'View Order Details',
        ctaUrl: orderUrl,
      }),
      text: `Hi ${order.customerName},\n\nInvoice for ShopEase order #${order.orderNumber}.\nTotal: ${formatNairaFromKobo(order.totalKobo)}\nView order: ${orderUrl}\n`,
    })
  },

  async sendOrderStatusEmail(
    to: string,
    customerName: string,
    orderNumber: string,
    status: string,
    note?: string
  ) {
    const prettyStatus = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    const trackUrl = `${getStorefrontBaseUrl()}/track-order?ref=${encodeURIComponent(orderNumber)}`
    return this.sendEmail({
      to,
      subject: `Order #${orderNumber} Update — ${prettyStatus}`,
      html: renderLayout({
        preheader: `Your order #${orderNumber} is now ${prettyStatus}.`,
        heading: `Order Update: ${prettyStatus}`,
        bodyHtml: `
          <p style="margin:0 0 12px;">Hi ${escapeHtml(customerName)},</p>
          <p style="margin:0 0 12px;">The status of your order <strong>#${escapeHtml(orderNumber)}</strong> has been updated to <strong>${escapeHtml(prettyStatus)}</strong>.</p>
          ${note ? `<p style="margin:0 0 12px;padding:12px 14px;background:#f4f4f5;border-radius:6px;color:#3f3f46;">${escapeHtml(note)}</p>` : ''}
        `,
        ctaLabel: 'Track Order',
        ctaUrl: trackUrl,
      }),
      text: `Hi ${customerName},\n\nOrder #${orderNumber} status is now: ${prettyStatus}.\n${note ? `${note}\n` : ''}Track: ${trackUrl}\n`,
    })
  },

  async sendReturnStatusEmail(
    to: string,
    customerName: string,
    orderNumber: string,
    status: string
  ) {
    const prettyStatus = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    return this.sendEmail({
      to,
      subject: `Return Request Update — Order #${orderNumber}`,
      html: renderLayout({
        preheader: `Your return request for #${orderNumber} is now ${prettyStatus}.`,
        heading: `Return Request: ${prettyStatus}`,
        bodyHtml: `
          <p style="margin:0 0 12px;">Hi ${escapeHtml(customerName)},</p>
          <p style="margin:0 0 12px;">Your return request for order <strong>#${escapeHtml(orderNumber)}</strong> has been updated to <strong>${escapeHtml(prettyStatus)}</strong>.</p>
          <p style="margin:0;">If you have any questions, simply reply to this email with your order number.</p>
        `,
        ctaLabel: 'View My Orders',
        ctaUrl: `${getStorefrontBaseUrl()}/account/orders`,
      }),
      text: `Hi ${customerName},\n\nYour return request for order #${orderNumber} is now: ${prettyStatus}.\n`,
    })
  },

  async sendSupportTicketConfirmation(
    to: string,
    name: string,
    ticketRef: string,
    topic: string
  ) {
    return this.sendEmail({
      to,
      subject: `Support Ticket Received — ${ticketRef}`,
      html: renderLayout({
        preheader: `We received your support request (${ticketRef}).`,
        heading: 'We received your message',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hi ${escapeHtml(name)},</p>
          <p style="margin:0 0 12px;">Thanks for reaching out to ShopEase Support. Our team has logged your request and will respond as soon as possible.</p>
          <p style="margin:0 0 4px;"><strong>Ticket Reference:</strong> ${escapeHtml(ticketRef)}</p>
          <p style="margin:0 0 12px;"><strong>Topic:</strong> ${escapeHtml(topic)}</p>
        `,
      }),
      text: `Hi ${name},\n\nWe received your support ticket ${ticketRef} regarding "${topic}". Our team will reply shortly.\n`,
    })
  },

  async sendSupportTicketAdminAlert(input: {
    ticketRef: string
    name: string
    email: string
    phone?: string | null
    orderNumber?: string | null
    topic: string
    message: string
  }) {
    const adminInbox = env.SUPPORT_EMAIL || env.SMTP_USER
    if (!adminInbox) return { sent: false }
    return this.sendEmail({
      to: adminInbox,
      replyTo: input.email,
      subject: `[Support ${input.ticketRef}] ${input.topic}`,
      html: renderLayout({
        preheader: `New support ticket from ${input.name}.`,
        heading: `New Support Ticket: ${input.ticketRef}`,
        bodyHtml: `
          <p style="margin:0 0 4px;"><strong>Customer:</strong> ${escapeHtml(input.name)} (${escapeHtml(input.email)})</p>
          ${input.phone ? `<p style="margin:0 0 4px;"><strong>Phone:</strong> ${escapeHtml(input.phone)}</p>` : ''}
          ${input.orderNumber ? `<p style="margin:0 0 4px;"><strong>Order #:</strong> ${escapeHtml(input.orderNumber)}</p>` : ''}
          <p style="margin:0 0 12px;"><strong>Topic:</strong> ${escapeHtml(input.topic)}</p>
          <div style="padding:14px;background:#f4f4f5;border-radius:6px;white-space:pre-wrap;color:#18181b;">${escapeHtml(input.message)}</div>
        `,
      }),
      text: `Ticket: ${input.ticketRef}\nFrom: ${input.name} <${input.email}>\nOrder: ${input.orderNumber ?? 'N/A'}\nTopic: ${input.topic}\n\n${input.message}\n`,
    })
  },

  async sendAdminTestEmail(to: string) {
    return this.sendEmail({
      to,
      subject: 'ShopEase SMTP Test Email',
      html: renderLayout({
        preheader: 'Your ShopEase email configuration is working.',
        heading: 'Email Delivery Verified',
        bodyHtml: `
          <p style="margin:0 0 12px;">This is a test email from your ShopEase backend confirming that Gmail SMTP is properly configured and able to deliver transactional emails.</p>
          <p style="margin:0;font-size:12px;color:#71717a;">Sent at ${escapeHtml(new Date().toUTCString())}</p>
        `,
      }),
      text: `ShopEase SMTP test email sent successfully at ${new Date().toUTCString()}.\n`,
    })
  },
}
