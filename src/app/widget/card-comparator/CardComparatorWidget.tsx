'use client'
import { useSearchParams } from 'next/navigation'
import { useState, useCallback, useEffect, useRef } from 'react'
import type { BankOption, CardOption } from '../card-coverage/types'

// ── Types ─────────────────────────────────────────────────────────────────────

type SectionKey = 'carRental' | 'travelInsurance' | 'winterSports' | 'protection'

interface Feature {
  feature: string
  badge: 'covered' | 'not_covered' | 'partial' | null
  tag1: string | null
  tag2: string | null
  description: string | null
  compareValue: string | null
  value: number | null
}

interface SectionData {
  reviews?: { score: number | null }
  features?: Feature[] | null
}

type RadarSection = {
  cancelTrip?: number
  hospitalFeesAbroad?: number
  rapatriationAssistance?: number
  stayInterruption?: number
  transportDelay?: number
  baggageLoss?: number
  damageInsurance?: number
  primaryOrSecondary?: number
  liabilityCovered?: number
  roadsideAssistance?: number
  rentalPersonalEffects?: number
  rentalPersonalAccident?: number
  mountainRescue?: number
  skiEquipment?: number
  pisteClosure?: number
  skiLessonCancellation?: number
  goodsProtection?: number
  extendedWarranty?: number
  cellPhoneProtection?: number
  priceProtection?: number
  returnProtection?: number
  identityTheft?: number
}

interface CardDetail {
  slug: string
  name: string
  bank: string | null
  network: string | null
  imageUrl: string | null
  sections: Record<SectionKey, SectionData | null>
  radarScores: {
    travelInsurance?: RadarSection
    carRental?: RadarSection
    winterSports?: RadarSection
    protection?: RadarSection
  } | null
}

// ── Constants ─────────────────────────────────────────────────────────────────

const CARD_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444']
const CARD_BG     = ['bg-indigo-50', 'bg-emerald-50', 'bg-amber-50', 'bg-red-50']
const CARD_BORDER = ['border-indigo-200', 'border-emerald-200', 'border-amber-200', 'border-red-200']

// 8 radar dimensions that match hellosafe's radar
const RADAR_DIMS = [
  { label: 'Trip Cancel',  section: 'travelInsurance' as const, key: 'cancelTrip' },
  { label: 'Medical',      section: 'travelInsurance' as const, key: 'hospitalFeesAbroad' },
  { label: 'Evacuation',   section: 'travelInsurance' as const, key: 'rapatriationAssistance' },
  { label: 'Trip Delay',   section: 'travelInsurance' as const, key: 'transportDelay' },
  { label: 'Baggage',      section: 'travelInsurance' as const, key: 'baggageLoss' },
  { label: 'Rental CDW',   section: 'carRental'        as const, key: 'damageInsurance' },
  { label: 'Purchase',     section: 'protection'       as const, key: 'goodsProtection' },
  { label: 'Phone',        section: 'protection'       as const, key: 'cellPhoneProtection' },
]

const POPULAR_SLUGS = [
  { slug: 'sapphire-preferred', label: 'Sapphire Preferred' },
  { slug: 'sapphire-reserve',   label: 'Sapphire Reserve'   },
  { slug: 'venture-x',          label: 'Venture X'          },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function featureLabel(slug: string) {
  return slug.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()).trim()
}

function overallScore(card: CardDetail): number | null {
  const scores = Object.values(card.sections)
    .map((s) => s?.reviews?.score ?? null)
    .filter((s): s is number => s !== null)
  return scores.length ? Math.round(scores.reduce((a, b) => a + b) / scores.length * 10) / 10 : null
}

function radarValue(card: CardDetail, dim: typeof RADAR_DIMS[0]): number {
  const section = card.radarScores?.[dim.section]
  if (!section) return 0
  return (section as Record<string, number>)[dim.key] ?? 0
}

function allFeatures(card: CardDetail): Feature[] {
  if (!card?.sections) return []
  return Object.values(card.sections).flatMap((s) => s?.features ?? [])
}

function findFeature(card: CardDetail, slug: string): Feature | null {
  if (!card?.sections) return null
  for (const s of Object.values(card.sections)) {
    const f = s?.features?.find((f) => f.feature === slug)
    if (f) return f
  }
  return null
}

// ── SVG Radar chart ───────────────────────────────────────────────────────────

function RadarChart({ cards }: { cards: CardDetail[] }) {
  const W = 380, H = 340, CX = 190, CY = 170, R = 115
  const N = RADAR_DIMS.length
  const angle = (i: number) => (i * 2 * Math.PI) / N - Math.PI / 2

  function toXY(i: number, val: number) {
    const a = angle(i)
    const r = (val / 5) * R
    return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) }
  }

  function polygon(vals: number[], color: string, idx: number) {
    const pts = vals.map((v, i) => {
      const { x, y } = toXY(i, v)
      return `${x},${y}`
    }).join(' ')
    return (
      <polygon
        key={idx}
        points={pts}
        fill={color + '25'}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    )
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-sm">
      {/* Grid circles */}
      {[1, 2, 3, 4, 5].map((level) => (
        <polygon
          key={level}
          points={RADAR_DIMS.map((_, i) => {
            const { x, y } = toXY(i, level)
            return `${x},${y}`
          }).join(' ')}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={1}
        />
      ))}

      {/* Axis lines */}
      {RADAR_DIMS.map((_, i) => {
        const { x, y } = toXY(i, 5)
        return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="#e2e8f0" strokeWidth={1} />
      })}

      {/* Card polygons */}
      {cards.map((card, idx) => {
        const vals = RADAR_DIMS.map((d) => radarValue(card, d))
        return polygon(vals, CARD_COLORS[idx], idx)
      })}

      {/* Card dots at axes */}
      {cards.map((card, idx) =>
        RADAR_DIMS.map((d, i) => {
          const v = radarValue(card, d)
          if (v === 0) return null
          const { x, y } = toXY(i, v)
          return <circle key={`${idx}-${i}`} cx={x} cy={y} r={3} fill={CARD_COLORS[idx]} />
        })
      )}

      {/* Axis labels */}
      {RADAR_DIMS.map((d, i) => {
        const a = angle(i)
        const labelR = R + 20
        const x = CX + labelR * Math.cos(a)
        const y = CY + labelR * Math.sin(a)
        const anchor = Math.abs(a) < 0.1 ? 'middle' : a > 0 ? (x > CX ? 'start' : 'end') : (x > CX ? 'start' : 'end')
        const dominantBaseline = y < CY - 10 ? 'auto' : y > CY + 10 ? 'hanging' : 'middle'
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor={anchor}
            dominantBaseline={dominantBaseline}
            fontSize={9}
            fontWeight={600}
            fill="#64748b"
          >
            {d.label}
          </text>
        )
      })}

      {/* Score labels on axes */}
      {cards.map((card, idx) =>
        RADAR_DIMS.map((d, i) => {
          const v = radarValue(card, d)
          if (v === 0) return null
          const labelR = (v / 5) * R - 12
          const a = angle(i)
          const x = CX + labelR * Math.cos(a)
          const y = CY + labelR * Math.sin(a)
          return (
            <text key={`label-${idx}-${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
              fontSize={8} fontWeight={700} fill={CARD_COLORS[idx]}>
              {v.toFixed(1)}
            </text>
          )
        })
      )}
    </svg>
  )
}

// ── Cell value display ────────────────────────────────────────────────────────

function CellValue({ feature, ctaUrl }: { feature: Feature | null; ctaUrl: string }) {
  if (!feature) {
    return <span className="text-[12px] text-gray-300 italic">N/A</span>
  }
  const dotColor = feature.badge === 'covered' ? '#10b981' : feature.badge === 'partial' ? '#f59e0b' : feature.badge === 'not_covered' ? '#ef4444' : '#94a3b8'
  const textColor = feature.badge === 'covered' ? 'text-emerald-700' : feature.badge === 'partial' ? 'text-amber-700' : feature.badge === 'not_covered' ? 'text-red-600' : 'text-gray-500'

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-1.5">
        <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: dotColor }} />
        <span className={`text-[12px] font-semibold leading-snug ${textColor}`}>
          {feature.compareValue ?? (feature.badge === 'not_covered' ? 'Not covered' : feature.badge === 'covered' ? 'Covered' : feature.badge === 'partial' ? 'Partial' : '—')}
        </span>
      </div>
      {feature.tag1 && (
        <span className="text-[10px] text-gray-400 pl-3.5 leading-snug">{feature.tag1}</span>
      )}
      {feature.badge === 'not_covered' && ctaUrl && (
        <a href={ctaUrl} className="text-[10px] font-bold pl-3.5 no-underline" style={{ color: '#4f46e5' }}>
          Cover this gap →
        </a>
      )}
    </div>
  )
}

// ── Inline card picker (for comparison slots) ─────────────────────────────────

function CardPicker({ allCards, existingSlugs, onAdd }: {
  allCards: CardOption[]
  existingSlugs: string[]
  onAdd: (slug: string) => void
}) {
  const [bankId, setBankId] = useState('')
  const [slug, setSlug]     = useState('')

  const activeBanks: BankOption[] = Array.from(
    new Map(
      allCards.filter((c) => c.bankId && c.bankName)
        .map((c) => [c.bankId, { id: c.bankId, name: c.bankName }])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name))

  const bankCards = bankId
    ? allCards.filter((c) => c.bankId === bankId && !existingSlugs.includes(c.slug))
    : []

  return (
    <div className="flex flex-col gap-2 p-3 bg-gray-50 rounded-2xl border border-dashed border-gray-200 min-w-0">
      <select
        value={bankId}
        onChange={(e) => { setBankId(e.target.value); setSlug('') }}
        className="w-full appearance-none bg-white border border-gray-200 rounded-xl px-3 py-2 text-[11px] text-gray-700 outline-none cursor-pointer"
      >
        <option value="">Select bank</option>
        {activeBanks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
      <select
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        disabled={!bankId}
        className="w-full appearance-none bg-white border border-gray-200 rounded-xl px-3 py-2 text-[11px] text-gray-700 outline-none cursor-pointer disabled:text-gray-300"
      >
        <option value="">{bankId ? 'Select card' : 'Bank first'}</option>
        {bankCards.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <button
        onClick={() => { if (slug) { onAdd(slug); setBankId(''); setSlug('') } }}
        disabled={!slug}
        className="w-full py-2 rounded-xl text-[11px] font-bold text-white disabled:bg-gray-200 transition-all"
        style={slug ? { background: '#4f46e5' } : {}}
      >
        + Add
      </button>
    </div>
  )
}

// ── Main widget ───────────────────────────────────────────────────────────────

interface Props { allCards: CardOption[] }

export function CardComparatorWidget({ allCards }: Props) {
  const searchParams = useSearchParams()
  const ctaUrl       = searchParams.get('cta_url')   ?? ''
  const ctaLabel     = searchParams.get('cta_label') ?? 'Complete your card coverage'
  const sectionsParam = searchParams.get('sections') ?? 'carRental,travelInsurance,protection,winterSports'
  const enabledSections = sectionsParam.split(',').filter((s) =>
    ['carRental', 'travelInsurance', 'winterSports', 'protection'].includes(s)
  ) as SectionKey[]

  // Main card + comparison cards (by slug)
  const [cardSlugs,   setCardSlugs]   = useState<string[]>([])
  const [cardDetails, setCardDetails] = useState<Record<string, CardDetail>>({})
  const [loading,     setLoading]     = useState<Record<string, boolean>>({})

  // Idle state selectors
  const [selectedBankId, setSelectedBankId] = useState('')
  const [selectedSlug,   setSelectedSlug]   = useState('')

  // UI state
  const [showAll,   setShowAll]   = useState(false)
  const [showRadar, setShowRadar] = useState(false)
  const [fetchedCards, setFetchedCards] = useState<CardOption[]>([])
  const radarRef = useRef<HTMLDivElement>(null)

  const sourceCards = allCards.length > 0 ? allCards : fetchedCards

  useEffect(() => {
    if (allCards.length === 0) {
      fetch('/api/v1/cards?limit=200')
        .then((r) => r.json())
        .then((d) => {
          setFetchedCards((d.cards ?? []).map((c: { slug: string; name: string; bank?: string; bankId?: string; network?: string | null }) => ({
            slug: c.slug, name: c.name, bankId: c.bankId ?? '', bankName: c.bank ?? '',
            network: c.network ?? null, imageUrl: null,
          })))
        })
        .catch(() => {})
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadCard = useCallback(async (slug: string) => {
    if (cardDetails[slug]) return // already loaded
    setLoading((prev) => ({ ...prev, [slug]: true }))
    try {
      const res  = await fetch(`/api/v1/card?slug=${slug}`)
      if (!res.ok) { setCardSlugs((prev) => prev.filter((s) => s !== slug)); return }
      const data = await res.json()
      if (!data?.sections) { setCardSlugs((prev) => prev.filter((s) => s !== slug)); return }
      setCardDetails((prev) => ({ ...prev, [slug]: data }))
    } finally {
      setLoading((prev) => ({ ...prev, [slug]: false }))
    }
  }, [cardDetails])

  const addCard = useCallback(async (slug: string) => {
    if (cardSlugs.includes(slug)) return
    setCardSlugs((prev) => [...prev, slug])
    await loadCard(slug)
  }, [cardSlugs, loadCard])

  const removeCard = (slug: string) => {
    setCardSlugs((prev) => prev.filter((s) => s !== slug))
  }

  const handleStart = () => {
    if (selectedSlug) addCard(selectedSlug)
  }

  const reset = () => {
    setCardSlugs([])
    setCardDetails({})
    setSelectedBankId('')
    setSelectedSlug('')
    setShowAll(false)
    setShowRadar(false)
  }

  // Derived: loaded cards in order
  const loadedCards = cardSlugs
    .filter((s) => cardDetails[s])
    .map((s) => cardDetails[s])

  const mainCard = loadedCards[0] ?? null

  // Derive table rows from main card features that have compareValue
  const tableRows: Feature[] = mainCard
    ? allFeatures(mainCard)
        .filter((f) => {
          const section = enabledSections.find((s) => mainCard.sections[s]?.features?.some((ff) => ff.feature === f.feature))
          return section && (f.compareValue || f.badge)
        })
        .filter((f, idx, arr) => arr.findIndex((ff) => ff.feature === f.feature) === idx) // dedup
    : []

  // Sort: features with a real compareValue (not "—") first, then by covered > partial > not_covered
  const sortedRows = [...tableRows].sort((a, b) => {
    const aHasValue = a.compareValue && a.compareValue !== '—' ? 0 : 1
    const bHasValue = b.compareValue && b.compareValue !== '—' ? 0 : 1
    if (aHasValue !== bHasValue) return aHasValue - bHasValue
    const order: Record<string, number> = { covered: 0, partial: 1, not_covered: 2 }
    return (order[a.badge ?? ''] ?? 3) - (order[b.badge ?? ''] ?? 3)
  })

  const visibleRows = showAll ? sortedRows : sortedRows.slice(0, 5)

  const activeBanks: BankOption[] = Array.from(
    new Map(
      sourceCards.filter((c) => c.bankId && c.bankName)
        .map((c) => [c.bankId, { id: c.bankId, name: c.bankName }])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name))

  const bankCards = selectedBankId ? sourceCards.filter((c) => c.bankId === selectedBankId) : []

  const isLoading = cardSlugs.some((s) => loading[s])

  // ── IDLE ──────────────────────────────────────────────────────────────────

  if (cardSlugs.length === 0) return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl w-full"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>

      {/* Selector bar */}
      <div className="px-6 py-5 flex items-center gap-3 border-b border-gray-100">
        <div className="relative flex-1">
          <select value={selectedBankId} onChange={(e) => { setSelectedBankId(e.target.value); setSelectedSlug('') }}
            className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 font-semibold outline-none cursor-pointer pr-8">
            <option value="">Select bank</option>
            {activeBanks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <svg className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>
        <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
        <div className="relative flex-1">
          <select value={selectedSlug} onChange={(e) => setSelectedSlug(e.target.value)} disabled={bankCards.length === 0}
            className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 font-semibold outline-none cursor-pointer pr-8 disabled:text-gray-400 disabled:cursor-not-allowed">
            <option value="">{!selectedBankId ? 'Bank first' : 'Select card'}</option>
            {bankCards.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <svg className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>

      <div className="px-7 pt-7 pb-5 text-center">
        <p className="text-[24px] font-black text-gray-900 leading-tight tracking-tight">
          See how your card stacks up<br />against the alternatives
        </p>
        <p className="text-sm text-gray-400 mt-2">Side-by-side coverage comparison across {sourceCards.length || 97} cards</p>
      </div>

      <div className="px-6 pb-5">
        <button onClick={handleStart} disabled={!selectedSlug}
          className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:cursor-not-allowed"
          style={selectedSlug ? { background: '#4f46e5', boxShadow: '0 4px 20px #4f46e580' } : { background: '#cbd5e1' }}>
          Compare my card
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
        </button>
      </div>

      <div className="px-7 pb-5 text-center">
        <p className="text-[10px] text-gray-300 mb-2.5 font-semibold uppercase tracking-wider">Popular comparisons</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {POPULAR_SLUGS.map((p) => (
            <button key={p.slug} onClick={() => addCard(p.slug)}
              className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-full px-3.5 py-1.5 hover:border-gray-400 hover:bg-gray-50 transition-colors">
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pb-5 flex items-center justify-center gap-5">
        <span className="text-[11px] text-gray-300">🔒 100% independent</span>
        <span className="text-[11px] text-gray-300">⚡ Free</span>
        <span className="text-[11px] text-gray-300">🚫 No sign-up</span>
      </div>

      <div className="px-6 py-3 flex items-center justify-center gap-2 border-t border-gray-50">
        <img src="https://hellosafe.com/favicon.ico" alt="HelloSafe" className="w-3.5 h-3.5 rounded-sm opacity-50" />
        <span className="text-[10px] text-gray-300 font-medium">Powered by HelloSafe</span>
      </div>
    </div>
  )

  // ── LOADING ────────────────────────────────────────────────────────────────

  if (isLoading && loadedCards.length === 0) return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl w-full py-24 flex items-center justify-center"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-[3px] rounded-full animate-spin" style={{ borderColor: '#4f46e530', borderTopColor: '#4f46e5' }} />
        <p className="text-sm text-gray-400">Loading coverage data…</p>
      </div>
    </div>
  )

  // ── ACTIVE (comparison table) ──────────────────────────────────────────────

  const MAX_COMPARE = 3 // max additional cards (4 total)
  const canAddMore  = loadedCards.length < MAX_COMPARE + 1
  const isAnyLoading = Object.values(loading).some(Boolean)

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl w-full"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>

      {/* ── Header section ── */}
      <div className="px-6 pt-6 pb-5 border-b border-gray-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Side-by-side comparison</p>
            <h1 className="text-[20px] font-black text-gray-900 leading-snug">
              How the {mainCard?.name ?? '…'} stacks up
            </h1>
            <p className="text-[12px] text-gray-400 mt-1">
              {visibleRows.length} coverage dimensions, ranked head-to-head
            </p>
          </div>
          <button onClick={reset} className="text-gray-300 hover:text-gray-500 transition-colors mt-1 flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      {/* ── Comparison table ── */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          {/* Card headers */}
          <thead>
            <tr>
              {/* Dimension label column */}
              <th className="text-left px-5 py-4 w-40 min-w-32">
                <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Card</span>
              </th>

              {/* Loaded card columns */}
              {loadedCards.map((card, idx) => (
                <th key={card.slug} className="px-3 py-4 align-top min-w-36" style={{ verticalAlign: 'top' }}>
                  <div className={`rounded-2xl border p-3 flex flex-col gap-2 ${CARD_BG[idx]} ${CARD_BORDER[idx]}`}>
                    {idx === 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white" style={{ background: CARD_COLORS[idx] }}>
                          This card
                        </span>
                      </div>
                    )}
                    {idx > 0 && (
                      <div className="flex items-center justify-end">
                        <button onClick={() => removeCard(card.slug)} className="text-gray-300 hover:text-gray-500 transition-colors">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    )}
                    {card.imageUrl ? (
                      <img src={card.imageUrl} alt={card.name} className="w-full rounded-xl object-cover shadow-sm" style={{ aspectRatio: '8/5' }} />
                    ) : (
                      <div className="w-full rounded-xl bg-white/60 border border-white flex items-center justify-center shadow-sm" style={{ aspectRatio: '8/5' }}>
                        <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                      </div>
                    )}
                    <div>
                      <p className="text-[12px] font-black text-gray-900 leading-snug">{card.name}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">{[card.bank, card.network].filter(Boolean).join(' · ')}</p>
                    </div>
                    {overallScore(card) !== null && (
                      <div className="flex items-end gap-1">
                        <span className="text-[18px] font-black leading-none" style={{ color: CARD_COLORS[idx] }}>
                          {overallScore(card)!.toFixed(1)}
                        </span>
                        <span className="text-[10px] text-gray-400 mb-0.5">/5</span>
                        <button className="text-gray-300 mb-0.5 ml-0.5">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </button>
                      </div>
                    )}
                  </div>
                </th>
              ))}

              {/* Add card slot(s) */}
              {canAddMore && (
                <th className="px-3 py-4 align-top min-w-36" style={{ verticalAlign: 'top' }}>
                  {isAnyLoading ? (
                    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-3 flex items-center justify-center" style={{ aspectRatio: '3/4' }}>
                      <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: '#4f46e520', borderTopColor: '#4f46e5' }} />
                    </div>
                  ) : (
                    <CardPicker
                      allCards={sourceCards}
                      existingSlugs={cardSlugs}
                      onAdd={addCard}
                    />
                  )}
                </th>
              )}
            </tr>
          </thead>

          {/* Feature rows */}
          <tbody>
            {visibleRows.map((row, rowIdx) => (
              <tr key={row.feature} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                {/* Dimension label */}
                <td className="px-5 py-3.5 border-t border-gray-100">
                  <p className="text-[12px] font-bold text-gray-800 leading-snug">{featureLabel(row.feature)}</p>
                  {row.tag1 && <p className="text-[10px] text-gray-400 mt-0.5 leading-snug">{row.tag1}</p>}
                </td>

                {/* Card cells */}
                {loadedCards.map((card) => {
                  const f = findFeature(card, row.feature)
                  return (
                    <td key={card.slug} className="px-3 py-3.5 border-t border-gray-100 align-top">
                      <CellValue feature={f} ctaUrl={ctaUrl} />
                    </td>
                  )
                })}

                {/* Empty add slot */}
                {canAddMore && <td className="px-3 py-3.5 border-t border-gray-100" />}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Footer: see all + legend + attribution ── */}
      <div className="px-5 py-4 border-t border-gray-100 flex flex-col gap-3">
        {sortedRows.length > 5 && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="flex items-center gap-1.5 text-[12px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            <svg className={`w-3 h-3 transition-transform ${showAll ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            {showAll ? 'Show fewer' : `See all ${sortedRows.length} guarantees`}
          </button>
        )}

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500" /> Strong
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <div className="w-2 h-2 rounded-full bg-amber-400" /> Limited / partial
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <div className="w-2 h-2 rounded-full bg-red-500" /> Not covered
            </span>
          </div>
          <span className="text-[9px] text-gray-300">Data verified against each card&apos;s Guide to Benefits</span>
        </div>
      </div>

      {/* ── Radar toggle ── */}
      <div className="px-5 pb-5 border-t border-gray-100 pt-4">
        <button
          onClick={() => {
            setShowRadar((v) => {
              if (!v) setTimeout(() => radarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
              return !v
            })
          }}
          className="flex items-center gap-2 w-full py-3.5 rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 text-indigo-700 font-bold text-[13px] justify-center hover:bg-indigo-100 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
          {showRadar ? 'Hide Coverage Radar' : 'View Coverage Radar'}
        </button>
      </div>

      {/* ── Radar section ── */}
      {showRadar && loadedCards.length > 0 && (
        <div ref={radarRef} className="px-5 pb-6 border-t border-gray-100 pt-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Coverage Radar</p>
          <h2 className="text-[18px] font-black text-gray-900 leading-snug mb-1">
            Where the {mainCard?.name ?? ''} wins, where it loses
          </h2>
          <p className="text-[12px] text-gray-400 mb-5">
            An 8-dimension snapshot compared to {loadedCards.length > 1 ? `${loadedCards.length - 1} other card${loadedCards.length > 2 ? 's' : ''}` : 'alternatives'}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Spider chart */}
            <div className="flex-1 min-w-0 flex justify-center">
              <RadarChart cards={loadedCards} />
            </div>

            {/* Legend */}
            <div className="flex flex-col gap-2 sm:w-52 flex-shrink-0">
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Compare</p>
              {loadedCards.map((card, idx) => (
                <div key={card.slug}
                  className={`rounded-2xl border p-3 ${idx === 0 ? 'border-2' : 'border'}`}
                  style={{ borderColor: CARD_COLORS[idx] + (idx === 0 ? '' : '40') }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: CARD_COLORS[idx] }} />
                    <p className="text-[12px] font-black text-gray-900 leading-snug">{card.name}</p>
                  </div>
                  {idx === 0 && (
                    <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full text-white mr-2" style={{ background: CARD_COLORS[0] }}>
                      This card
                    </span>
                  )}
                  {overallScore(card) !== null && (
                    <span className="text-[11px] font-bold" style={{ color: CARD_COLORS[idx] }}>
                      {overallScore(card)!.toFixed(1)}/5
                    </span>
                  )}
                  <p className="text-[10px] text-gray-400 mt-0.5">{[card.bank, card.network].filter(Boolean).join(' · ')}</p>
                </div>
              ))}

              {/* Note */}
              <p className="text-[9px] text-gray-300 mt-1">Scores based on Guide to Benefits analysis</p>

              {/* CTA if set */}
              {ctaUrl && (
                <a href={ctaUrl}
                  className="mt-2 w-full py-3 rounded-2xl text-[11px] font-bold text-white text-center no-underline transition-all hover:shadow-md block"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                  {ctaLabel} →
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Powered by */}
      <div className="px-6 py-3 flex items-center justify-center gap-2 border-t border-gray-50">
        <img src="https://hellosafe.com/favicon.ico" alt="HelloSafe" className="w-3.5 h-3.5 rounded-sm opacity-50" />
        <span className="text-[10px] text-gray-300 font-medium">Powered by HelloSafe</span>
      </div>
    </div>
  )
}
