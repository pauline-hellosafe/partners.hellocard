/**
 * Type definitions for comparison card data.
 * In partners.hellocard, comparison cards are loaded via the REST API
 * and passed via the ComparisonDataProvider — no server-side Payload SDK needed.
 */

import type { TabKey } from '../types'

export type ComparisonFeature = {
  feature: string
  badge?: string | null
  value?: number | null
  recommendedValue?: number | null
  compareValue?: string | null
  displayText?: string | null
  description?: string | null
  tag1?: string | null
}

export type ComparisonCardData = {
  id: number
  slug: string
  cardName: string
  imageUrl?: string | null
  price?: number | null
  score?: number | null
  bank: { id: number; slug: string; name: string; imageUrl?: string | null }
  featuresByTab: Partial<Record<TabKey, ComparisonFeature[]>>
  radarScores?: Record<string, Record<string, number>> | null
}
