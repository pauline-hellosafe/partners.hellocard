import type { Bank, Card } from './compat/types'

export type SimpleCard = Pick<Card, 'id' | 'slug' | 'cardName'> & {
  imageUrl?: string | null
  href?: string | null
  bank: number | (Pick<Bank, 'id' | 'slug' | 'name'> & { imageUrl?: string | null })
}

export type TabKey = 'travelInsurance' | 'carRental' | 'winterSports' | 'protection'

export const TAB_KEYS: TabKey[] = [
  'travelInsurance',
  'carRental',
  'winterSports',
  'protection',
]
