export type WidgetType = 'bin_lookup' | 'coverage' | 'comparator'

export type CoverageStatus = 'covered' | 'partial' | 'not_covered' | 'unknown'

export type UpsellPressure = 'none' | 'low' | 'medium' | 'high'

export type PartnerCategory =
  | 'car_rental'
  | 'airline'
  | 'ota'
  | 'blog'
  | 'fintech'
  | 'hotel'
  | 'insurance'
  | 'other'

export type CoverageCategory =
  | 'cdw'
  | 'theft'
  | 'loss_of_use'
  | 'towing'
  | 'personal_effects'
  | 'trip_cancellation'
  | 'trip_interruption'
  | 'cancel_for_any_reason'
  | 'flight_delay'
  | 'missed_connection'
  | 'trip_delay'
  | 'baggage_loss'
  | 'baggage_delay'
  | 'baggage_damage'
  | 'medical_expenses'
  | 'dental'
  | 'medical_evacuation'
  | 'repatriation'
  | 'accidental_death'
  | 'purchase_protection'
  | 'extended_warranty'
  | 'return_protection'
  | 'price_protection'

export const CATEGORY_LABELS: Record<CoverageCategory, string> = {
  cdw: 'Collision Damage Waiver',
  theft: 'Theft Protection',
  loss_of_use: 'Loss of Use',
  towing: 'Towing & Roadside',
  personal_effects: 'Personal Effects',
  trip_cancellation: 'Trip Cancellation',
  trip_interruption: 'Trip Interruption',
  cancel_for_any_reason: 'Cancel for Any Reason',
  flight_delay: 'Flight Delay',
  missed_connection: 'Missed Connection',
  trip_delay: 'Trip Delay',
  baggage_loss: 'Lost Baggage',
  baggage_delay: 'Baggage Delay',
  baggage_damage: 'Baggage Damage',
  medical_expenses: 'Emergency Medical',
  dental: 'Emergency Dental',
  medical_evacuation: 'Medical Evacuation',
  repatriation: 'Repatriation of Remains',
  accidental_death: 'Accidental Death & Dismemberment',
  purchase_protection: 'Purchase Protection',
  extended_warranty: 'Extended Warranty',
  return_protection: 'Return Protection',
  price_protection: 'Price Protection',
}

export const CATEGORY_PRESETS: Record<string, CoverageCategory[]> = {
  car_rental: ['cdw', 'theft', 'loss_of_use'],
  airline: ['flight_delay', 'missed_connection', 'baggage_loss', 'baggage_delay'],
  ota: ['trip_cancellation', 'trip_interruption', 'flight_delay', 'baggage_loss', 'medical_expenses', 'medical_evacuation'],
  travel_medical: ['medical_expenses', 'dental', 'medical_evacuation', 'repatriation'],
}

export interface WidgetAppearance {
  primaryColor: string
  logoUrl?: string
  language: 'en' | 'fr' | 'es'
  size: 'compact' | 'standard' | 'full'
}

export interface BinLookupConfig {
  categories: CoverageCategory[]
  showUpsellHooks: boolean
  ctaLabel: string
  ctaUrl: string
  tripAmountMode: 'none' | 'fixed' | 'dynamic'
  tripAmountFixed?: number
}

export interface CoverageConfig {
  cardSelectionMode: 'fixed' | 'user_picks'
  fixedCardId?: string
  allowedCardIds?: string[]
  categories: CoverageCategory[] | 'all'
  displayFormat: 'compact' | 'standard' | 'full'
}

export interface ComparatorConfig {
  cardSelectionMode: 'free' | 'preset'
  presetCardIds?: string[]
  highlightCardId?: string
  highlightLabel?: string
  categories: CoverageCategory[] | 'all'
  maxCards: 2 | 3
}

export interface Widget {
  id: string
  partnerId: string
  name: string
  type: WidgetType
  config: BinLookupConfig | CoverageConfig | ComparatorConfig
  appearance: WidgetAppearance
  allowedDomains: string[]
  active: boolean
  createdAt: string
  updatedAt: string
  stats?: {
    impressions: number
    clicks: number
    ctr: number
  }
}

export interface Partner {
  id: string
  companyName: string
  email: string
  website: string
  category: PartnerCategory
  widgets: Widget[]
  createdAt: string
}
