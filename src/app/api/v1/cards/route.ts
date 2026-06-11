import { NextRequest, NextResponse } from 'next/server'

const PAYLOAD_URL = process.env.PAYLOAD_URL ?? 'https://hellosafe.com'
const PAYLOAD_API_KEY = process.env.PAYLOAD_API_KEY ?? ''

const authHeaders = () => ({
  Accept: 'application/json',
  ...(PAYLOAD_API_KEY ? { Authorization: `Bearer ${PAYLOAD_API_KEY}` } : {}),
})

// Bank ID → name (US). /api/banks returns 500 via REST; depth=1 also returns 500.
const BANK_NAMES: Record<string, string> = {
  '4':  'American Express', '7':  'Barclays',      '8':  'Chase',
  '21': 'American Express', '22': 'Bank of America','23': 'Capital One',
  '24': 'Citi',             '25': 'Discover',       '26': 'HSBC',
  '27': 'PenFed',           '28': 'Revolut',        '29': 'Robinhood',
  '30': 'TD Bank',          '31': 'U.S. Bank',      '32': 'Wells Fargo',
  '33': 'Bilt Rewards',     '34': 'AAA',            '35': 'Truist',
}

// Payload requires literal brackets in where clauses — URLSearchParams encodes
// them as %5B%5D which Payload rejects for operators like greater_than.
// We build the query string manually so brackets stay literal.
function buildPayloadUrl(base: string, parts: string[]): string {
  return `${base}?${parts.join('&')}`
}

// GET /api/v1/cards?q=capital+one&limit=10&bank_id=21
export async function GET(req: NextRequest) {
  const q      = req.nextUrl.searchParams.get('q')?.trim() ?? ''
  const bankId = req.nextUrl.searchParams.get('bank_id')?.trim() ?? ''
  const limit  = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? '12'), 200)

  try {
    // Payload REST rules: requires where clause + select[] params; depth=1 returns 500
    // Build URL with literal brackets (URLSearchParams encodes them → Payload rejects)
    const selectFields = ['slug', 'cardName', 'network', 'bank', 'cardMainImage']
      .map((f) => `select[${f}]=true`).join('&')

    const whereParts: string[] = []
    if (bankId) {
      whereParts.push(`where[bank][equals]=${encodeURIComponent(bankId)}`)
    } else if (q) {
      whereParts.push(`where[or][0][cardName][like]=${encodeURIComponent(q)}`)
      whereParts.push(`where[or][1][bank.name][like]=${encodeURIComponent(q)}`)
    } else {
      whereParts.push('where[id][greater_than]=0')
    }

    const url = `${PAYLOAD_URL}/api/cards?${whereParts.join('&')}&depth=0&${selectFields}&limit=${limit}`
    const res = await fetch(url, { headers: authHeaders(), next: { revalidate: 300 } })
    if (!res.ok) return NextResponse.json({ error: 'Payload error' }, { status: 502 })
    const data = await res.json()

    const cards = (data.docs ?? []).map((c: Record<string, unknown>) => {
      const bankId = c.bank ? String(c.bank) : ''
      return {
        slug:    c.slug,
        name:    c.cardName,
        bank:    BANK_NAMES[bankId] ?? null,
        bankId:  bankId || null,
        network: c.network,
        imageUrl: null, // depth=1 returns 500; images loaded in detail view
      }
    })

    return NextResponse.json({ cards, total: data.totalDocs ?? cards.length })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
