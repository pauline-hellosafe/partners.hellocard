export type CoverageSection = 'carRental' | 'travelInsurance' | 'winterSports' | 'protection'

export const SECTION_LABELS: Record<CoverageSection, string> = {
  carRental: 'Car Rental',
  travelInsurance: 'Travel Insurance',
  winterSports: 'Winter Sports',
  protection: 'Purchase Protection',
}

export const ALL_SECTIONS: CoverageSection[] = ['carRental', 'travelInsurance', 'winterSports', 'protection']

export interface CardCoverageWidgetConfig {
  sections: CoverageSection[]
  primaryColor: string
  ctaLabel: string
  ctaUrl: string
  language: 'en' | 'fr' | 'es'
  mode: 'js' | 'iframe'
  allowedDomains: string[]
}

export const DEFAULT_COVERAGE_CONFIG: CardCoverageWidgetConfig = {
  sections: ['carRental', 'travelInsurance', 'protection', 'winterSports'],
  primaryColor: '#5B47E0',
  ctaLabel: 'Get full coverage',
  ctaUrl: '',
  language: 'en',
  mode: 'js',
  allowedDomains: [],
}

export function buildCoverageSnippet(config: CardCoverageWidgetConfig, partnerId: string): string {
  if (config.mode === 'iframe') {
    const params = new URLSearchParams({
      partner: partnerId,
      sections: config.sections.join(','),
      color: config.primaryColor,
      cta_label: config.ctaLabel,
      lang: config.language,
      ...(config.ctaUrl ? { cta_url: config.ctaUrl } : {}),
    })
    return `<iframe
  src="https://widget.hellocard.com/card-coverage?${params.toString()}"
  width="100%"
  height="600"
  frameborder="0"
  style="border-radius:16px"
></iframe>`
  }

  return [
    `<script`,
    `  src="https://widget.hellocard.com/v1.js"`,
    `  data-partner="${partnerId}"`,
    `  data-widget="card-coverage"`,
    `  data-sections="${config.sections.join(',')}"`,
    `  data-color="${config.primaryColor}"`,
    `  data-cta-label="${config.ctaLabel}"`,
    `  data-lang="${config.language}"`,
    ...(config.ctaUrl ? [`  data-cta-url="${config.ctaUrl}"`] : []),
    `></script>`,
  ].join('\n')
}
