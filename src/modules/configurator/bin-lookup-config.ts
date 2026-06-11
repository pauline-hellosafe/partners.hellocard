import { CoverageCategory, CATEGORY_PRESETS } from '@/types'

export interface BinLookupWidgetConfig {
  // Coverage
  categories: CoverageCategory[]
  // Upsell
  showUpsellHooks: boolean
  ctaLabel: string
  ctaUrl: string
  tripAmountMode: 'none' | 'fixed' | 'dynamic'
  tripAmountFixed?: number
  // Appearance
  primaryColor: string
  logoUrl?: string
  language: 'en' | 'fr' | 'es'
  size: 'compact' | 'standard' | 'full'
  context: string
  // Text overrides
  titlePrefix: string
  subtitle1: string
  subtitle2: string
  buttonLabel: string
  inputPlaceholder: string
  demoSectionLabel: string
  // Integration
  mode: 'js' | 'iframe'
  allowedDomains: string[]
}

export const DEFAULT_CONFIG: BinLookupWidgetConfig = {
  categories: CATEGORY_PRESETS.car_rental as CoverageCategory[],
  showUpsellHooks: true,
  ctaLabel: 'Add protection',
  ctaUrl: '',
  tripAmountMode: 'none',
  primaryColor: '#5B47E0',
  language: 'en',
  size: 'standard',
  context: 'this rental',
  titlePrefix: 'Does your credit card cover',
  subtitle1: "Instant credit card benefits' checker.",
  subtitle2: 'Enter your first 8 digits, we check instantly.',
  buttonLabel: 'Check my coverage',
  inputPlaceholder: 'Card number',
  demoSectionLabel: 'Try a demo card',
  mode: 'js',
  allowedDomains: [],
}

export function buildSnippet(config: BinLookupWidgetConfig, partnerId: string): string {
  if (config.mode === 'iframe') {
    const params = new URLSearchParams({
      partner: partnerId,
      categories: config.categories.join(','),
      lang: config.language,
      color: config.primaryColor,
      upsell: String(config.showUpsellHooks),
      cta_label: config.ctaLabel,
      ...(config.ctaUrl && { cta_url: config.ctaUrl }),
      ...(config.tripAmountMode === 'fixed' && config.tripAmountFixed
        ? { trip_amount: String(config.tripAmountFixed) }
        : {}),
    })
    return `<iframe
  src="https://widget.hellocard.com/bin-lookup?${params.toString()}"
  width="100%"
  height="460"
  frameborder="0"
  style="border-radius:16px"
></iframe>`
  }

  const lines = [
    `<script`,
    `  src="https://widget.hellocard.com/v1.js"`,
    `  data-partner="${partnerId}"`,
    `  data-widget="bin-lookup"`,
    `  data-categories="${config.categories.join(',')}"`,
    `  data-lang="${config.language}"`,
    `  data-color="${config.primaryColor}"`,
    `  data-upsell="${config.showUpsellHooks}"`,
    `  data-cta-label="${config.ctaLabel}"`,
  ]
  if (config.ctaUrl) lines.push(`  data-cta-url="${config.ctaUrl}"`)
  if (config.tripAmountMode === 'fixed' && config.tripAmountFixed) {
    lines.push(`  data-trip-amount="${config.tripAmountFixed}"`)
  }
  if (config.tripAmountMode === 'dynamic') {
    lines.push(`  data-trip-amount="{{TRIP_AMOUNT}}"`)
  }
  lines.push(`></script>`)
  return lines.join('\n')
}
