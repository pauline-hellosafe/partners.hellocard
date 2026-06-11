/**
 * Compat stub for `@/modules/Travel/utilities/formatCurrency`.
 * Always formats as USD for the US market.
 */
export default function formatCurrency(
  value: number,
  _locale: string,
  currency?: string | null,
): string {
  const cur = currency || 'USD'
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cur,
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `$${Math.round(value).toLocaleString('en-US')}`
  }
}
