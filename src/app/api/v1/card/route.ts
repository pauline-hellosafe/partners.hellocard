import { NextRequest, NextResponse } from 'next/server'

const PAYLOAD_URL   = process.env.PAYLOAD_URL   ?? 'https://hellosafe.com'
const PAYLOAD_API_KEY = process.env.PAYLOAD_API_KEY ?? ''

const authHeaders = {
  Accept: 'application/json',
  ...(PAYLOAD_API_KEY ? { Authorization: `Bearer ${PAYLOAD_API_KEY}` } : {}),
}

// Bank ID → name (depth=1 via REST returns 500 — resolved from constant)
const BANK_NAMES: Record<string, string> = {
  '4':  'American Express', '7':  'Barclays',         '8':  'Chase',
  '21': 'American Express', '22': 'Bank of America',  '23': 'Capital One',
  '24': 'Citi',             '25': 'Discover',          '26': 'HSBC',
  '27': 'PenFed',           '28': 'Revolut',           '29': 'Robinhood',
  '30': 'TD Bank',          '31': 'U.S. Bank',         '32': 'Wells Fargo',
  '33': 'Bilt Rewards',     '34': 'AAA',               '35': 'Truist',
}

// GET /api/v1/card?slug=sapphire-preferred
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug')?.trim()
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })

  try {
    // Coverage + meta at depth=0 (depth=1 always returns 500 via REST)
    const selectFields = [
      'id', 'slug', 'cardName', 'network', 'bank', 'cardMainImage',
      'carRental', 'travelInsurance', 'winterSports', 'protection',
      'radarScores', 'updatedAt',
    ].map((f) => `select[${f}]=true`).join('&')

    // Use literal brackets — URLSearchParams encodes them → Payload rejects for operators
    const url = `${PAYLOAD_URL}/api/cards?where[slug][equals]=${encodeURIComponent(slug)}&depth=0&limit=1&${selectFields}`
    const res = await fetch(url, { headers: authHeaders, next: { revalidate: 3600 } })

    if (!res.ok) return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    const data = await res.json()
    const card = data.docs?.[0]
    if (!card) return NextResponse.json({ error: 'Card not found' }, { status: 404 })

    // Bank name from constant (depth=1 is broken via REST)
    const bankId   = card.bank ? String(card.bank) : ''
    const bankName = BANK_NAMES[bankId] ?? null

    // Image: card.cardMainImage is a numeric ID at depth=0
    // Fetch it separately via /api/media/{id} — no bracket operators, no depth=1 needed
    let imageUrl: string | null = null
    const imageId = card.cardMainImage ? String(card.cardMainImage) : null
    if (imageId) {
      try {
        const imgRes = await fetch(
          `${PAYLOAD_URL}/api/media/${imageId}`,
          { headers: authHeaders, next: { revalidate: 3600 } }
        )
        if (imgRes.ok) {
          const img = await imgRes.json()
          const raw = img?.thumbnailURL || img?.url || null
          if (raw) imageUrl = `${PAYLOAD_URL}${raw}`
        }
      } catch { /* image not critical */ }
    }

    return NextResponse.json({
      slug:      card.slug,
      name:      card.cardName,
      bank:      bankName,
      network:   card.network ?? null,
      imageUrl,
      updatedAt: card.updatedAt,
      sections: {
        carRental:       card.carRental       ?? null,
        travelInsurance: card.travelInsurance ?? null,
        winterSports:    card.winterSports    ?? null,
        protection:      card.protection      ?? null,
      },
      radarScores: card.radarScores ?? null,
    })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
