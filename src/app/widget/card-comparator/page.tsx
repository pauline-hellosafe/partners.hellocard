import { Suspense } from 'react'
import Link from 'next/link'
import { CardComparatorWidget } from './CardComparatorWidget'
import type { CardOption } from '../card-coverage/types'

const PAYLOAD_URL    = process.env.PAYLOAD_URL    ?? 'https://hellosafe.com'
const PAYLOAD_API_KEY = process.env.PAYLOAD_API_KEY ?? ''

const authHeaders = {
  Accept: 'application/json',
  ...(PAYLOAD_API_KEY ? { Authorization: `Bearer ${PAYLOAD_API_KEY}` } : {}),
}

const WHERE_ALL = 'where[id][greater_than]=0'

const BANK_NAMES: Record<string, string> = {
  '4':  'American Express', '7':  'Barclays',         '8':  'Chase',
  '21': 'American Express', '22': 'Bank of America',  '23': 'Capital One',
  '24': 'Citi',             '25': 'Discover',          '26': 'HSBC',
  '27': 'PenFed',           '28': 'Revolut',           '29': 'Robinhood',
  '30': 'TD Bank',          '31': 'U.S. Bank',         '32': 'Wells Fargo',
  '33': 'Bilt Rewards',     '34': 'AAA',               '35': 'Truist',
}

async function fetchAllCards(): Promise<CardOption[]> {
  try {
    const selectFields = ['slug', 'cardName', 'network', 'bank', 'cardMainImage']
      .map((f) => `select[${f}]=true`).join('&')

    const pages = await Promise.all([1, 2, 3].map(async (page) => {
      const url = `${PAYLOAD_URL}/api/cards?${WHERE_ALL}&depth=0&${selectFields}&limit=100&page=${page}`
      const res = await fetch(url, { headers: authHeaders, next: { revalidate: 3600 } })
      if (!res.ok) return []
      const data = await res.json()
      if (!data.docs?.length) return []
      return data.docs as Record<string, unknown>[]
    }))

    return pages.flat().map((c) => {
      const bankId = c.bank ? String(c.bank) : ''
      return {
        slug:     String(c.slug ?? ''),
        name:     String(c.cardName ?? ''),
        bankId,
        bankName: BANK_NAMES[bankId] ?? '',
        network:  c.network ? String(c.network) : null,
        imageUrl: null,
      } satisfies CardOption
    })
  } catch { return [] }
}

export default async function CardComparatorPage() {
  const allCards = await fetchAllCards()

  return (
    <div className="min-h-screen flex flex-col items-center p-4 pt-5" style={{ background: '#f1f1f5' }}>
      {/* Dev nav bar */}
      <div className="w-full flex items-center justify-between mb-4" style={{ maxWidth: 960 }}>
        <Link href="/dashboard/widgets/hellocard-comparator"
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          Back to configurator
        </Link>
        <span className="text-xs font-mono text-gray-300">/widget/card-comparator</span>
      </div>
      <div className="w-full" style={{ maxWidth: 960 }}>
        <Suspense fallback={
          <div className="bg-white rounded-3xl p-8 text-center text-sm text-gray-400 shadow-xl">Loading…</div>
        }>
          <CardComparatorWidget allCards={allCards} />
        </Suspense>
      </div>
    </div>
  )
}
