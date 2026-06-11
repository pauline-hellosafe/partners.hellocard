/**
 * Minimal type stubs replacing `@/payload-types` imports
 * in the copied HelloCard module components.
 */

export type Media = {
  id?: number | string
  url?: string | null
  thumbnailURL?: string | null
  filename?: string | null
  alt?: string | null
}

export type Bank = {
  id: number | string
  slug?: string | null
  name?: string | null
  country?: string | null
  image?: Media | number | string | null
}

export type Card = {
  id: number | string
  slug?: string | null
  cardName: string
  bank?: Bank | number | string | null
  cardMainImage?: Media | number | string | null
  network?: string | null
  price?: number | null
  currency?: string | null
  score?: number | null
  insurer?: { name?: string } | number | null
  travelInsurance?: Record<string, any> | null
  carRental?: Record<string, any> | null
  winterSports?: Record<string, any> | null
  protection?: Record<string, any> | null
  radarScores?: Record<string, any> | null
  seo?: { h1?: string | null } | null
  updatedAt?: string | null
  pdfFiles?: any[] | null
  [key: string]: any
}

// Stub for HellocardAppSetting — we always pass null, so the copy resolver
// falls back to the JSON translations file.
export type HellocardAppSetting = Record<string, any> | null | undefined
