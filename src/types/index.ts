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
  // ── Car Rental ────────────────────────────────────────────
  | 'cdw'
  | 'theft'
  | 'loss_of_use'
  | 'liability'
  | 'towing'
  | 'personal_effects'
  | 'rental_personal_accident'
  // ── Travel Insurance ──────────────────────────────────────
  | 'trip_cancellation'
  | 'trip_interruption'
  | 'early_return'
  | 'cancel_for_any_reason'
  | 'flight_delay'
  | 'missed_connection'
  | 'trip_delay'
  | 'baggage_loss'
  | 'baggage_delay'
  | 'baggage_damage'
  | 'hotel_theft'
  | 'medical_expenses'
  | 'dental'
  | 'medical_evacuation'
  | 'repatriation'
  | 'accidental_death'
  // ── Winter Sports ─────────────────────────────────────────
  | 'mountain_rescue'
  | 'ski_medical'
  | 'ski_equipment_personal'
  | 'ski_equipment_rental'
  | 'ski_package_refund'
  | 'ski_liability'
  // ── Purchase Protection ───────────────────────────────────
  | 'purchase_protection'
  | 'extended_warranty'
  | 'return_protection'
  | 'price_protection'
  | 'cell_phone_protection'
  | 'identity_theft'
  | 'event_ticket'
  | 'rideshare'

// Grouped for UI display
export const CATEGORY_GROUPS: { label: string; categories: CoverageCategory[] }[] = [
  {
    label: 'Car Rental',
    categories: ['cdw', 'theft', 'loss_of_use', 'liability', 'towing', 'personal_effects', 'rental_personal_accident'],
  },
  {
    label: 'Travel Insurance',
    categories: [
      'trip_cancellation', 'trip_interruption', 'early_return', 'cancel_for_any_reason',
      'flight_delay', 'missed_connection', 'trip_delay',
      'baggage_loss', 'baggage_delay', 'baggage_damage', 'hotel_theft',
      'medical_expenses', 'dental', 'medical_evacuation', 'repatriation', 'accidental_death',
    ],
  },
  {
    label: 'Winter Sports',
    categories: ['mountain_rescue', 'ski_medical', 'ski_equipment_personal', 'ski_equipment_rental', 'ski_package_refund', 'ski_liability'],
  },
  {
    label: 'Purchase Protection',
    categories: ['purchase_protection', 'extended_warranty', 'return_protection', 'price_protection', 'cell_phone_protection', 'identity_theft', 'event_ticket', 'rideshare'],
  },
]

export const CATEGORY_LABELS: Record<CoverageCategory, string> = {
  // Car Rental
  cdw: 'Collision Damage Waiver',
  theft: 'Theft Protection',
  loss_of_use: 'Loss of Use',
  liability: 'Liability Coverage',
  towing: 'Towing & Roadside',
  personal_effects: 'Personal Effects',
  rental_personal_accident: 'Personal Accident',
  // Travel
  trip_cancellation: 'Trip Cancellation',
  trip_interruption: 'Trip Interruption',
  early_return: 'Early Return',
  cancel_for_any_reason: 'Cancel for Any Reason',
  flight_delay: 'Flight Delay',
  missed_connection: 'Missed Connection',
  trip_delay: 'Trip Delay',
  baggage_loss: 'Lost Baggage',
  baggage_delay: 'Baggage Delay',
  baggage_damage: 'Baggage Damage',
  hotel_theft: 'Hotel Theft',
  medical_expenses: 'Emergency Medical',
  dental: 'Emergency Dental',
  medical_evacuation: 'Medical Evacuation',
  repatriation: 'Repatriation of Remains',
  accidental_death: 'Accidental Death & Dismemberment',
  // Winter Sports
  mountain_rescue: 'Mountain Rescue',
  ski_medical: 'Ski Medical Fees',
  ski_equipment_personal: 'Personal Ski Equipment',
  ski_equipment_rental: 'Rented Ski Equipment',
  ski_package_refund: 'Ski Package Refund',
  ski_liability: 'Ski Liability',
  // Protection
  purchase_protection: 'Purchase Protection',
  extended_warranty: 'Extended Warranty',
  return_protection: 'Return Protection',
  price_protection: 'Price Protection',
  cell_phone_protection: 'Cell Phone Protection',
  identity_theft: 'Identity Theft',
  event_ticket: 'Event Ticket Protection',
  rideshare: 'Rideshare Protection',
}

export const CATEGORY_PRESETS: Record<string, CoverageCategory[]> = {
  car_rental: ['cdw', 'theft', 'loss_of_use', 'liability', 'towing', 'personal_effects'],
  airline: ['flight_delay', 'missed_connection', 'baggage_loss', 'baggage_delay', 'accidental_death'],
  ota: ['trip_cancellation', 'trip_interruption', 'flight_delay', 'baggage_loss', 'medical_expenses', 'medical_evacuation'],
  travel_medical: ['medical_expenses', 'dental', 'medical_evacuation', 'repatriation'],
  winter_sports: ['mountain_rescue', 'ski_medical', 'ski_equipment_personal', 'ski_equipment_rental', 'ski_package_refund'],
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
