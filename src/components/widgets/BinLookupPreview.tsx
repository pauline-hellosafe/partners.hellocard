'use client'
import { CoverageCategory } from '@/types'

interface Props {
  categories: CoverageCategory[]
  primaryColor: string
  ctaLabel: string
  showUpsellHooks: boolean
  language: string
  context?: string
  titlePrefix?: string
  subtitle1?: string
  subtitle2?: string
  buttonLabel?: string
  inputPlaceholder?: string
  demoSectionLabel?: string
}

export function BinLookupPreview({
  categories, primaryColor, ctaLabel, showUpsellHooks, language,
  context = 'this rental',
  titlePrefix, subtitle1, subtitle2, buttonLabel, inputPlaceholder, demoSectionLabel,
}: Props) {
  const params = new URLSearchParams({
    categories: categories.join(','),
    color: primaryColor,
    cta_label: ctaLabel,
    upsell: String(showUpsellHooks),
    lang: language,
    context,
    ...(titlePrefix ? { title_prefix: titlePrefix } : {}),
    ...(subtitle1 ? { subtitle1 } : {}),
    ...(subtitle2 ? { subtitle2 } : {}),
    ...(buttonLabel ? { button_label: buttonLabel } : {}),
    ...(inputPlaceholder ? { input_placeholder: inputPlaceholder } : {}),
    ...(demoSectionLabel ? { demo_label: demoSectionLabel } : {}),
  })

  return (
    <iframe
      src={`/widget/bin-lookup?${params.toString()}`}
      className="w-full rounded-2xl shadow-lg"
      style={{ height: '800px', border: 'none', minWidth: '680px' }}
      title="BIN Lookup Widget Preview"
    />
  )
}
