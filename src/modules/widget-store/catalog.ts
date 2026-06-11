export type ProductStatus = 'available' | 'coming_soon'
export type ProductCategory = 'hellocard' | 'hellosafe_travel' | 'hellosafe_health' | 'hellosafe_home'

export interface Product {
  id: string
  name: string
  tagline: string
  description: string
  icon: string
  category: ProductCategory
  categoryLabel: string
  status: ProductStatus
  configuratorType: 'bin_lookup' | 'coverage' | 'comparator' | 'travel_insurance' | null
  badge?: string
  docsUrl?: string
  bestFor: string[]
}

export const CATALOG: Product[] = [
  // HelloCard
  {
    id: 'hellocard-bin-lookup',
    name: 'BIN Lookup',
    tagline: 'Instant card coverage check at checkout',
    description: 'User enters their card number: the widget identifies the card and shows what is already covered vs. what is missing. Perfect for upselling complementary insurance.',
    icon: '🔍',
    category: 'hellocard',
    categoryLabel: 'HelloCard',
    status: 'available',
    configuratorType: 'bin_lookup',
    badge: 'Most popular',
    bestFor: ['Car rental', 'Airlines', 'OTA', 'Travel agencies'],
    docsUrl: '/docs/bin-lookup',
  },
  {
    id: 'hellocard-coverage',
    name: 'Card Coverage',
    tagline: 'Display full coverage of any card',
    description: 'Show the complete insurance coverage of one or several credit cards. The card can be fixed by you or chosen by the user from a list.',
    icon: '📋',
    category: 'hellocard',
    categoryLabel: 'HelloCard',
    status: 'available',
    configuratorType: 'coverage',
    bestFor: ['Travel blogs', 'Fintech apps', 'Hotel chains', 'Loyalty programs'],
    docsUrl: '/docs/card-coverage',
  },
  {
    id: 'hellocard-comparator',
    name: 'Card Comparator',
    tagline: 'Side-by-side coverage comparison',
    description: 'Let users compare 2–3 credit cards across all insurance categories. You can pre-select cards or let users choose freely. Highlight a preferred card for affiliate use.',
    icon: '⚖️',
    category: 'hellocard',
    categoryLabel: 'HelloCard',
    status: 'available',
    configuratorType: 'comparator',
    bestFor: ['Travel blogs', 'Financial media', 'Card comparison sites'],
    docsUrl: '/docs/comparator',
  },
  // HelloSafe Travel
  {
    id: 'hellosafe-travel-app',
    name: 'Travel Insurance Comparator',
    tagline: 'Full embeddable travel insurance comparison',
    description: 'Embed the complete HelloSafe travel insurance comparison tool. Users can compare dozens of plans, filter by coverage type, and purchase directly.',
    icon: '🛡️',
    category: 'hellosafe_travel',
    categoryLabel: 'HelloSafe Travel',
    status: 'available',
    configuratorType: 'travel_insurance',
    bestFor: ['Travel blogs', 'OTA', 'Airlines', 'Tour operators'],
    docsUrl: '/docs/travel-insurance',
  },
]

export const CATALOG_BY_CATEGORY = CATALOG.reduce((acc, product) => {
  if (!acc[product.category]) acc[product.category] = []
  acc[product.category].push(product)
  return acc
}, {} as Record<ProductCategory, Product[]>)

export const CATEGORY_ORDER: ProductCategory[] = [
  'hellocard',
  'hellosafe_travel',
]
