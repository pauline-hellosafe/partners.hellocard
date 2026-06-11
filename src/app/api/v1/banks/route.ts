import { NextResponse } from 'next/server'

const PAYLOAD_URL = process.env.PAYLOAD_URL ?? 'https://hellosafe.com'
const PAYLOAD_API_KEY = process.env.PAYLOAD_API_KEY ?? ''

const authHeaders = {
  Accept: 'application/json',
  ...(PAYLOAD_API_KEY ? { Authorization: `Bearer ${PAYLOAD_API_KEY}` } : {}),
}

// GET /api/v1/banks
// Returns all banks that have at least one card, sorted alphabetically
export async function GET() {
  try {
    const params = new URLSearchParams()
    params.set('depth', '0')
    params.set('limit', '200')
    params.set('sort', 'name')
    ;['id', 'name', 'slug'].forEach((f) => params.set(`select[${f}]`, 'true'))

    const res = await fetch(`${PAYLOAD_URL}/api/banks?${params.toString()}`, {
      headers: authHeaders,
      next: { revalidate: 3600 },
    })

    if (!res.ok) return NextResponse.json({ error: 'Failed to fetch banks' }, { status: 500 })

    const data = await res.json()
    const banks = (data.docs ?? []).map((b: Record<string, unknown>) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
    }))

    return NextResponse.json({ banks })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
