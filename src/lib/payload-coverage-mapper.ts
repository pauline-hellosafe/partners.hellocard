import { CoverageCategory } from '@/types'

export const CATEGORY_TO_PAYLOAD: Record<CoverageCategory, {
  section: 'travelInsurance' | 'carRental' | 'protection' | 'winterSports'
  feature: string
}> = {
  // ── Car Rental ────────────────────────────────────────────────────────────
  cdw:                    { section: 'carRental',       feature: 'damageInsurance' },
  theft:                  { section: 'carRental',       feature: 'carTheft' },
  loss_of_use:            { section: 'carRental',       feature: 'damageInsurance' }, // inferred
  liability:              { section: 'carRental',       feature: 'liabilityCovered' },
  towing:                 { section: 'carRental',       feature: 'roadsideAssistance' },
  personal_effects:       { section: 'carRental',       feature: 'rentalPersonalEffects' },
  rental_personal_accident: { section: 'carRental',     feature: 'rentalPersonalAccident' },
  // ── Travel Insurance ──────────────────────────────────────────────────────
  trip_cancellation:      { section: 'travelInsurance', feature: 'cancelTrip' },
  trip_interruption:      { section: 'travelInsurance', feature: 'stayInterruption' },
  early_return:           { section: 'travelInsurance', feature: 'earlyReturn' },
  cancel_for_any_reason:  { section: 'travelInsurance', feature: 'cancelTrip' }, // inferred from conditions
  flight_delay:           { section: 'travelInsurance', feature: 'transportDelay' },
  missed_connection:      { section: 'travelInsurance', feature: 'missedConnection' },
  trip_delay:             { section: 'travelInsurance', feature: 'transportDelay' },
  baggage_loss:           { section: 'travelInsurance', feature: 'baggageLoss' },
  baggage_delay:          { section: 'travelInsurance', feature: 'suitcaseInsurance' },
  baggage_damage:         { section: 'travelInsurance', feature: 'baggageLoss' },
  hotel_theft:            { section: 'travelInsurance', feature: 'hotelTheftProtection' },
  medical_expenses:       { section: 'travelInsurance', feature: 'hospitalFeesAbroad' },
  dental:                 { section: 'travelInsurance', feature: 'hospitalFeesAbroad' },
  medical_evacuation:     { section: 'travelInsurance', feature: 'rapatriationAssistance' },
  repatriation:           { section: 'travelInsurance', feature: 'rapatriationAssistance' },
  accidental_death:       { section: 'travelInsurance', feature: 'privateRc' },
  // ── Winter Sports ─────────────────────────────────────────────────────────
  mountain_rescue:        { section: 'winterSports',    feature: 'mountainRescue' },
  ski_medical:            { section: 'winterSports',    feature: 'skiMedicalFees' },
  ski_equipment_personal: { section: 'winterSports',    feature: 'personalSkiEquipement' },
  ski_equipment_rental:   { section: 'winterSports',    feature: 'rentedSkiEquipement' },
  ski_package_refund:     { section: 'winterSports',    feature: 'skiPackageRefund' },
  ski_liability:          { section: 'winterSports',    feature: 'skiRc' },
  // ── Purchase Protection ───────────────────────────────────────────────────
  purchase_protection:    { section: 'protection',      feature: 'goodsProtection' },
  extended_warranty:      { section: 'protection',      feature: 'extendedWarranty' },
  return_protection:      { section: 'protection',      feature: 'returnProtection' },
  price_protection:       { section: 'protection',      feature: 'priceProtection' },
  cell_phone_protection:  { section: 'protection',      feature: 'cellPhoneProtection' },
  identity_theft:         { section: 'protection',      feature: 'identityTheft' },
  event_ticket:           { section: 'protection',      feature: 'eventTicketProtection' },
  rideshare:              { section: 'protection',      feature: 'rideshareProtection' },
}

export interface MappedCoverage {
  status: 'covered' | 'partial' | 'not_covered' | 'unknown'
  limit: number | null
  currency: string
  upsellHook: string | null
  conditions: string | null
  exclusions: string | null
  description: string | null
  upsellPressure: 'none' | 'low' | 'medium' | 'high'
}

function badgeToStatus(badge: string | null): 'covered' | 'partial' | 'not_covered' {
  if (badge === 'covered') return 'covered'
  if (badge === 'misleading') return 'partial'
  return 'not_covered'
}

function calcUpsellPressure(
  status: 'covered' | 'partial' | 'not_covered',
  note: string | null,
  conditions: string | null
): 'none' | 'low' | 'medium' | 'high' {
  if (status === 'not_covered') return 'high'
  if (status === 'partial') return 'high'
  if (!note && !conditions) return 'none'
  const riskKeywords = ['decline', 'secondary', 'reimbursement only', 'pre-approval', 'deductible', 'cap']
  const text = `${note ?? ''} ${conditions ?? ''}`.toLowerCase()
  const hits = riskKeywords.filter((k) => text.includes(k)).length
  if (hits >= 2) return 'medium'
  if (hits >= 1) return 'low'
  return 'none'
}

export function mapPayloadCardToCoverage(
  card: Record<string, unknown>,
  categories: CoverageCategory[]
): Record<CoverageCategory, MappedCoverage> {
  const result = {} as Record<CoverageCategory, MappedCoverage>

  for (const cat of categories) {
    const mapping = CATEGORY_TO_PAYLOAD[cat]
    if (!mapping) {
      result[cat] = { status: 'unknown', limit: null, currency: 'USD', upsellHook: null, conditions: null, exclusions: null, description: null, upsellPressure: 'none' }
      continue
    }

    const section = (card[mapping.section] as Record<string, unknown>) ?? {}
    const features = (section.features as Array<Record<string, unknown>>) ?? []
    const feature = features.find((f) => f.feature === mapping.feature)

    if (!feature) {
      result[cat] = { status: 'unknown', limit: null, currency: 'USD', upsellHook: null, conditions: null, exclusions: null, description: null, upsellPressure: 'none' }
      continue
    }

    const badge = feature.badge as string | null
    const status = badgeToStatus(badge)
    const limit = typeof feature.value === 'number' ? feature.value : null
    const note = (feature.note as string | null) ?? null
    const conditions = (feature.conditions as string | null) ?? null
    const exclusions = (feature.exclusions as string | null) ?? null
    const description = (feature.description as string | null) ?? null
    const upsellPressure = calcUpsellPressure(status, note, conditions)

    result[cat] = {
      status,
      limit,
      currency: (card.currency as string) ?? 'USD',
      upsellHook: note,
      conditions,
      exclusions,
      description,
      upsellPressure,
    }
  }

  return result
}

export function getSummaryStatus(
  coverage: Record<CoverageCategory, MappedCoverage>
): 'covered' | 'partial' | 'not_covered' | 'unknown' {
  const statuses = Object.values(coverage).map((c) => c.status)
  if (statuses.every((s) => s === 'unknown')) return 'unknown'
  if (statuses.every((s) => s === 'covered')) return 'covered'
  if (statuses.every((s) => s === 'not_covered')) return 'not_covered'
  return 'partial'
}
