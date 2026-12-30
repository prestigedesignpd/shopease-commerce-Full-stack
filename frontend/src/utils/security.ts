const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/**
 * Escapes untrusted text before inserting into generated HTML strings
 * (e.g. standalone print receipt/invoice windows).
 */
export function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch)
}

/**
 * Guards against open-redirect vulnerabilities by ensuring a redirect target
 * is a relative same-origin path beginning with a single '/'.
 */
export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallback: string,
  requiredPrefix?: string
): string {
  if (!candidate || typeof candidate !== 'string') return fallback
  const trimmed = candidate.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback
  }
  if (requiredPrefix && !trimmed.startsWith(requiredPrefix)) {
    return fallback
  }
  return trimmed
}
