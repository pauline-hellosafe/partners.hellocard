import { NextRequest, NextResponse } from 'next/server'
import { CoverageCategory } from '@/types'
import { mapPayloadCardToCoverage, getSummaryStatus } from '@/lib/payload-coverage-mapper'

const PAYLOAD_URL = process.env.PAYLOAD_URL ?? 'https://hellosafe.com'
const PAYLOAD_API_KEY = process.env.PAYLOAD_API_KEY ?? ''

// ─── BIN Lookup via binlist.net ───────────────────────────────────────────────

interface BinlistResult {
  scheme?: string       // "visa" | "mastercard" | "amex"
  type?: string         // "credit" | "debit"
  brand?: string        // "Visa Infinite" | "World Elite" etc.
  prepaid?: boolean
  bank?: { name?: string; url?: string }
  country?: { name?: string; alpha2?: string; currency?: string }
}

async function lookupBin(bin: string): Promise<BinlistResult | null> {
  try {
    const digits = bin.replace(/\D/g, '').slice(0, 8)
    const res = await fetch(`https://lookup.binlist.net/${digits}`, {
      headers: { 'Accept-Version': '3' },
      next: { revalidate: 86400 }, // cache 24h — BIN data rarely changes
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// ─── Payload card lookup ──────────────────────────────────────────────────────

async function fetchCardBySlug(slug: string): Promise<Record<string, unknown> | null> {
  try {
    // depth=0 : coverage fields stay as plain primitives (no relation expansion)
    const params = new URLSearchParams()
    params.set('where[slug][equals]', slug)
    params.set('depth', '0')
    params.set('limit', '1')
    const selectFields = [
      'id', 'slug', 'cardName', 'network', 'currency',
      'bank', 'cardMainImage',
      'travelInsurance', 'carRental', 'protection', 'winterSports',
      'updatedAt',
    ]
    selectFields.forEach((f) => params.set(`select[${f}]`, 'true'))

    const headers = {
      Accept: 'application/json',
      ...(PAYLOAD_API_KEY ? { Authorization: `Bearer ${PAYLOAD_API_KEY}` } : {}),
    }

    const res = await fetch(`${PAYLOAD_URL}/api/cards?${params.toString()}`, {
      headers,
      next: { revalidate: 3600 },
    })
    if (!res.ok) return null
    const data = await res.json()
    const card = data.docs?.[0] ?? null
    if (!card) return null

    // Separate depth=1 fetch for bank + cardMainImage (relations only)
    const metaParams = new URLSearchParams()
    metaParams.set('where[slug][equals]', slug)
    metaParams.set('depth', '1')
    metaParams.set('limit', '1')
    ;['bank', 'cardMainImage'].forEach((f) => metaParams.set(`select[${f}]`, 'true'))

    const metaRes = await fetch(`${PAYLOAD_URL}/api/cards?${metaParams.toString()}`, {
      headers,
      next: { revalidate: 3600 },
    })
    if (metaRes.ok) {
      const metaData = await metaRes.json()
      const meta = metaData.docs?.[0]
      if (meta) {
        card.bank = meta.bank
        card.cardMainImage = meta.cardMainImage
      }
    }

    return card
  } catch {
    return null
  }
}

// Normalize binlist network → matches Payload network values
function normalizeNetwork(scheme: string): string[] {
  const s = scheme.toLowerCase()
  if (s.includes('visa')) return ['Visa', 'Visa Signature', 'Visa Infinite', 'Visa Platinum', 'Visa Classic']
  if (s.includes('mastercard') || s.includes('world elite')) return ['Mastercard', 'Mastercard World', 'World Elite Mastercard', 'Mastercard Platinum']
  if (s.includes('amex') || s.includes('american express')) return ['American Express']
  if (s.includes('discover')) return ['Discover']
  return [scheme]
}

// Normalize bank name from binlist → matches Payload bank names
function normalizeBankName(name: string): string[] {
  const n = name.toLowerCase()
  if (n.includes('chase') || n.includes('jpmorgan')) return ['Chase']
  if (n.includes('bank of america') || n.includes('bofa')) return ['Bank of America']
  if (n.includes('capital one')) return ['Capital One']
  if (n.includes('citi') || n.includes('citibank')) return ['Citi']
  if (n.includes('wells fargo')) return ['Wells Fargo']
  if (n.includes('american express') || n.includes('amex')) return ['American Express']
  if (n.includes('discover')) return ['Discover']
  if (n.includes('barclays')) return ['Barclays']
  if (n.includes('us bank') || n.includes('usbank')) return ['US Bank']
  return [name]
}

const CANDIDATE_FIELDS = ['id', 'slug', 'cardName', 'network', 'bank', 'cardMainImage']

function buildHeaders() {
  return {
    Accept: 'application/json',
    ...(PAYLOAD_API_KEY ? { Authorization: `Bearer ${PAYLOAD_API_KEY}` } : {}),
  }
}

// Resolve a card image URL from a depth=1 cardMainImage relation
function resolveImageUrl(card: Record<string, unknown>): string | null {
  const img = card.cardMainImage as Record<string, unknown> | null
  if (!img) return null
  const url = img.url as string | null
  const filename = img.filename as string | null
  if (url) return `${PAYLOAD_URL}${url}`
  if (filename) return `${PAYLOAD_URL}/api/media/file/${encodeURIComponent(filename)}`
  return null
}

// Try to find a card by exact BIN match (bins[].bin field)
async function searchCardByBin(bin: string): Promise<Record<string, unknown>[]> {
  try {
    const params = new URLSearchParams()
    params.set('where[and][0][bins.bin][equals]', bin)
    params.set('where[and][1][bankCountry][equals]', 'US')
    params.set('where[and][2][visibility][equals]', 'public')
    params.set('depth', '1')
    params.set('limit', '3')
    CANDIDATE_FIELDS.forEach((f) => params.set(`select[${f}]`, 'true'))

    const res = await fetch(`${PAYLOAD_URL}/api/cards?${params.toString()}`, {
      headers: buildHeaders(),
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.docs ?? []
  } catch {
    return []
  }
}

// Search cards by bank name + brand (Visa Infinite, Visa Signature, etc.)
// binlist brand → Payload network field — this is the product-level differentiator
async function searchCardsByBankAndBrand(
  bankName: string,
  brand: string,   // e.g. "Visa Infinite", "World Elite"
  scheme: string,  // fallback: "visa", "mastercard"
): Promise<Record<string, unknown>[]> {
  try {
    const normalizedBanks = normalizeBankName(bankName)
    const normalizedNetworks = normalizeNetwork(brand || scheme)

    // Try exact brand match first (bank + network + US only)
    for (const bankVariant of normalizedBanks) {
      for (const networkVariant of normalizedNetworks) {
        const params = new URLSearchParams()
        params.set('where[and][0][network][equals]', networkVariant)
        params.set('where[and][1][bankCountry][equals]', 'US')
        params.set('where[and][2][visibility][equals]', 'public')
        params.set('depth', '1')
        params.set('limit', '5')
        params.set('sort', '-score')
        CANDIDATE_FIELDS.forEach((f) => params.set(`select[${f}]`, 'true'))

        const res = await fetch(`${PAYLOAD_URL}/api/cards?${params.toString()}`, {
          headers: buildHeaders(),
          next: { revalidate: 3600 },
        })
        if (!res.ok) continue
        const data = await res.json()
        const docs: Record<string, unknown>[] = data.docs ?? []

        // Filter by bank name
        const bankLower = bankVariant.toLowerCase()
        const filtered = docs.filter((doc) => {
          const bank = doc.bank as Record<string, unknown> | null
          const docBank = String(bank?.name ?? '').toLowerCase()
          return docBank.includes(bankLower) || bankLower.includes(docBank.split(' ')[0])
        })

        if (filtered.length > 0) return filtered.slice(0, 5)
      }
    }

    // Fallback: search by bank across all networks, US only
    const params = new URLSearchParams()
    params.set('where[and][0][bankCountry][equals]', 'US')
    params.set('where[and][1][visibility][equals]', 'public')
    params.set('depth', '1')
    params.set('limit', '10')
    params.set('sort', '-score')
    CANDIDATE_FIELDS.forEach((f) => params.set(`select[${f}]`, 'true'))

    const res = await fetch(`${PAYLOAD_URL}/api/cards?${params.toString()}`, {
      headers: buildHeaders(),
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    const docs: Record<string, unknown>[] = data.docs ?? []

    const bankLower = normalizeBankName(bankName)[0]?.toLowerCase() ?? bankName.toLowerCase()
    return docs.filter((doc) => {
      const bank = doc.bank as Record<string, unknown> | null
      const docBank = String(bank?.name ?? '').toLowerCase()
      return docBank.includes(bankLower) || bankLower.includes(docBank.split(' ')[0])
    }).slice(0, 5)
  } catch {
    return []
  }
}

// ─── Main route ───────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl

  const bin = searchParams.get('bin')
  const cardSlug = searchParams.get('card_id') // direct slug (post-ambiguous selection)
  const categoriesParam = searchParams.get('categories') ?? 'cdw,theft'
  const tripAmount = searchParams.get('trip_amount')
    ? Number(searchParams.get('trip_amount'))
    : null

  if (!bin && !cardSlug) {
    return NextResponse.json(
      { error: { code: 'MISSING_PARAMS', message: 'Provide bin or card_id' } },
      { status: 400 },
    )
  }

  const categories = categoriesParam.split(',').filter(Boolean) as CoverageCategory[]

  // ── 1. Resolve card ──────────────────────────────────────────────────────────

  let card: Record<string, unknown> | null = null

  // Direct slug provided (user confirmed after ambiguous result)
  if (cardSlug) {
    card = await fetchCardBySlug(cardSlug)
    if (!card) {
      return NextResponse.json(
        { error: { code: 'CARD_NOT_FOUND', message: `Card "${cardSlug}" not found.` } },
        { status: 404 },
      )
    }
  } else if (bin) {
    // Step 1 — Try exact BIN match in Payload (bins[].bin field)
    const exactMatches = await searchCardByBin(bin)
    if (exactMatches.length === 1) {
      card = await fetchCardBySlug(exactMatches[0].slug as string)
    } else if (exactMatches.length > 1) {
      return NextResponse.json(
        {
          error: {
            code: 'BIN_AMBIGUOUS',
            message: `We found ${exactMatches.length} cards matching this BIN. Which one is yours?`,
            candidates: exactMatches.map((c) => ({
              card_id: c.slug,
              name: c.cardName,
              network: c.network,
              imageUrl: resolveImageUrl(c),
            })),
            bin_info: { network: '', bank: '', brand: '' },
          },
        },
        { status: 300 },
      )
    } else {
      // Step 2 — Fallback: call binlist.net then search by bank + brand
      const binData = await lookupBin(bin)

      if (!binData) {
        return NextResponse.json(
          {
            error: {
              code: 'BIN_NOT_FOUND',
              message: 'No card matched this BIN.',
              fallback: 'manual_selection',
            },
          },
          { status: 404 },
        )
      }

      const scheme = binData.scheme ?? ''
      const bankName = binData.bank?.name ?? ''
      const brand = binData.brand ?? ''

      const candidates = await searchCardsByBankAndBrand(bankName, brand, scheme)

      if (candidates.length === 0) {
        return NextResponse.json(
          {
            error: {
              code: 'BIN_NOT_FOUND',
              message: `No HelloCard data for ${bankName} ${scheme}.`,
              fallback: 'manual_selection',
              bin_info: { network: scheme, bank: bankName, brand },
            },
          },
          { status: 404 },
        )
      }

      if (candidates.length === 1) {
        card = await fetchCardBySlug(candidates[0].slug as string)
      } else {
        return NextResponse.json(
          {
            error: {
              code: 'BIN_AMBIGUOUS',
              message: `We found ${candidates.length} cards from ${bankName}. Which one is yours?`,
              candidates: candidates.map((c) => ({
                card_id: c.slug,
                name: c.cardName,
                network: c.network,
                imageUrl: resolveImageUrl(c),
              })),
              bin_info: { network: scheme, bank: bankName, brand },
            },
          },
          { status: 300 },
        )
      }
    }
  }

  if (!card) {
    return NextResponse.json(
      { error: { code: 'CARD_NOT_FOUND', message: 'Card not found.' } },
      { status: 404 },
    )
  }

  // ── 2. Map coverage ──────────────────────────────────────────────────────────

  const coverage = mapPayloadCardToCoverage(card, categories)
  const summaryStatus = getSummaryStatus(coverage)
  const coveredCount = Object.values(coverage).filter((c) => c.status === 'covered').length
  const gapCount = Object.values(coverage).filter((c) => c.status !== 'covered').length

  // Trip gap
  let tripGapAmount = null
  if (tripAmount && coverage.trip_cancellation?.limit) {
    const gap = tripAmount - coverage.trip_cancellation.limit
    if (gap > 0) {
      tripGapAmount = {
        trip_amount: tripAmount,
        card_limit: coverage.trip_cancellation.limit,
        gap,
        currency: (card.currency as string) ?? 'USD',
        category: 'trip_cancellation',
      }
    }
  }

  return NextResponse.json({
    meta: {
      slug: card.slug,
      card: {
        name: card.cardName,
        issuer: (card.bank as Record<string, unknown>)?.name ?? null,
        network: card.network,
        imageUrl:
          (card.cardMainImage as Record<string, unknown>)?.url
            ? `${PAYLOAD_URL}${(card.cardMainImage as Record<string, unknown>).url}`
            : null,
      },
      confidence: 'high',
      coverage_as_of: card.updatedAt,
    },
    summary: {
      status: summaryStatus,
      covered_count: coveredCount,
      gap_count: gapCount,
      trip_gap_amount: tripGapAmount,
    },
    coverage,
  })
}
