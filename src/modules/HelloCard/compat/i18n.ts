/**
 * Compat layer replacing `next-intl` for the HelloCard module in partners.hellocard.
 * All content is served in English (US market). No locale switching.
 */

import EN from './hellocard-en.json'

type Translations = typeof EN

function deepGet(obj: Record<string, any>, path: string): unknown {
  return path.split('.').reduce((cur, key) => (cur != null ? (cur as any)[key] : undefined), obj as any)
}

function interpolate(str: string, values?: Record<string, string | number>): string {
  if (!values) return str
  return str.replace(/\{(\w+)\}/g, (_, key) => (key in values ? String(values[key]) : `{${key}}`))
}

/**
 * Stub for `useTranslations('HelloCard')` from next-intl.
 * Returns a t(key, values?) function that does deep lookup in the EN JSON.
 */
export function useTranslations(_ns: string): (key: string, values?: Record<string, string | number>) => string {
  return (key: string, values?: Record<string, string | number>): string => {
    const value = deepGet(EN as Record<string, any>, key)
    if (typeof value === 'string') return interpolate(value, values)
    // Fallback: return the last segment of the key
    const parts = key.split('.')
    return parts[parts.length - 1] ?? key
  }
}

/**
 * Stub for `useLocale()` from next-intl.
 */
export function useLocale(): string {
  return 'en'
}
