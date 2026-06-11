import type { HellocardAppSetting } from './types'

/**
 * Returns the first non-empty string from Payload's HelloCardAppSettings,
 * falling back to the locale JSON default if the Payload value is empty,
 * null or undefined.
 *
 * Usage:
 *   const copy = createCopyResolver(helloCardAppSettings, t)
 *   copy('sectionLabels.expertReviewTitle', { cardName: 'Visa Ultim' })
 *
 * The JSON file at `src/messages/pages/{locale}/hellocard.json` mirrors the
 * shape of the HelloCardAppSettings global one-to-one, so the same path
 * resolves in both.
 */

type Translator = (key: string, values?: Record<string, string | number>) => string

export type CopyResolver = (
  path: string,
  values?: Record<string, string | number>,
) => string

const getAtPath = (obj: unknown, path: string): unknown => {
  const parts = path.split('.')
  let current: any = obj
  for (const part of parts) {
    if (current == null) return undefined
    current = current[part]
  }
  return current
}

const isUsableString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

export const createCopyResolver = (
  appSettings: HellocardAppSetting | null | undefined,
  t: Translator,
): CopyResolver => {
  return (path, values) => {
    const payloadValue = getAtPath(appSettings, path)
    if (isUsableString(payloadValue)) {
      // Interpolate `{token}` placeholders the same way next-intl does for
      // the JSON fallback, so Payload-overridden strings behave identically.
      if (!values) return payloadValue
      return payloadValue.replace(/\{(\w+)\}/g, (_, key) =>
        key in values ? String(values[key]) : `{${key}}`,
      )
    }
    return t(path, values)
  }
}
