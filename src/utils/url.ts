/**
 * Normalize optional URL input:
 * - Empty string stays empty.
 * - Prepends https:// if missing http:// or https:// protocol.
 * - Validates via URL constructor; returns normalized string or null if invalid.
 */
export function normalizeOptionalUrl(raw: string): { valid: boolean; value: string } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { valid: true, value: '' }
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`

  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, value: trimmed }
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, value: trimmed }
    }
    return { valid: true, value: parsed.toString() }
  } catch {
    return { valid: false, value: trimmed }
  }
}
