'use client'
import { CoverageSection } from '@/modules/configurator/card-coverage-config'

interface Props {
  sections: CoverageSection[]
  primaryColor: string
  ctaLabel: string
  ctaUrl?: string
  language: string
}

export function CardCoveragePreview({ sections, primaryColor, ctaLabel, ctaUrl, language }: Props) {
  const params = new URLSearchParams({
    sections: sections.join(','),
    color: primaryColor,
    cta_label: ctaLabel,
    lang: language,
    ...(ctaUrl ? { cta_url: ctaUrl } : {}),
  })

  return (
    <iframe
      src={`/widget/card-coverage?${params.toString()}`}
      className="w-full rounded-2xl shadow-lg"
      style={{ height: '700px', border: 'none', minWidth: '680px' }}
      title="Card Coverage Widget Preview"
    />
  )
}
