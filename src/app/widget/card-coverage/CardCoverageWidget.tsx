'use client'
import { useSearchParams } from 'next/navigation'
import { useState, useCallback, useEffect } from 'react'
import type { BankOption, CardOption } from './types'

// ── Types ─────────────────────────────────────────────────────────────────────

type SectionKey = 'carRental' | 'travelInsurance' | 'winterSports' | 'protection'

const SECTION_LABELS: Record<SectionKey, string> = {
  carRental:       'Car Rental',
  travelInsurance: 'Travel Insurance',
  winterSports:    'Winter Sports',
  protection:      'Purchase Protection',
}

const SECTION_ICONS: Record<SectionKey, React.ReactNode> = {
  carRental: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 17H16M3 17H5M19 17H21M5 17V13L7 7H17L19 13V17M9 13H15" />
    </svg>
  ),
  travelInsurance: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  ),
  winterSports: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
    </svg>
  ),
  protection: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
}

interface Feature {
  feature: string
  badge: 'covered' | 'not_covered' | 'partial' | null
  tag1: string | null
  tag2: string | null
  description: string | null
  inclusions: string | null
  conditions: string | null
  exclusions: string | null
  note: string | null
  compareValue: string | null
  value: number | null
}

interface SectionData {
  reviews?: { score: number | null; summary: string | null; pros: string | null; cons: string | null }
  featuresSectionTitle?: string | null
  features?: Feature[] | null
}

interface CardDetail {
  slug: string
  name: string
  bank: string | null
  network: string | null
  imageUrl: string | null
  sections: Record<SectionKey, SectionData | null>
  radarScores: Record<string, Record<string, number>> | null
}

const POPULAR_SLUGS = [
  { slug: 'chase-sapphire-preferred', label: 'Chase Sapphire Preferred' },
  { slug: 'chase-sapphire-reserve',   label: 'Chase Sapphire Reserve'   },
  { slug: 'capital-one-venture-x',    label: 'Capital One Venture X'    },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function scoreColor(score: number | null): string {
  if (score === null) return '#94a3b8'
  if (score >= 3.5) return '#10b981'
  if (score >= 2)   return '#f59e0b'
  return '#ef4444'
}

function Stars({ score }: { score: number | null }) {
  if (score === null) return null
  const filled = Math.floor(score / 5 * 5)
  const half   = (score / 5 * 5) - filled >= 0.4 ? 1 : 0
  const empty  = 5 - filled - half
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: filled }).map((_, i) => (
        <svg key={`f${i}`} className="w-4 h-4" viewBox="0 0 20 20" fill="#f59e0b"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
      ))}
      {half === 1 && (
        <svg key="h" className="w-4 h-4" viewBox="0 0 20 20"><defs><linearGradient id="hg"><stop offset="50%" stopColor="#f59e0b" /><stop offset="50%" stopColor="#e2e8f0" /></linearGradient></defs><path fill="url(#hg)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
      )}
      {Array.from({ length: empty }).map((_, i) => (
        <svg key={`e${i}`} className="w-4 h-4" viewBox="0 0 20 20" fill="#e2e8f0"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
      ))}
    </div>
  )
}

// ── Feature row ───────────────────────────────────────────────────────────────

function FeatureRow({ feature }: { feature: Feature }) {
  const [open, setOpen] = useState(false)
  const badge = feature.badge
  const badgeCfg = badge === 'covered'
    ? { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', iconBg: 'bg-emerald-500' }
    : badge === 'partial'
    ? { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   iconBg: 'bg-amber-400'   }
    : badge === 'not_covered'
    ? { bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200',     iconBg: 'bg-red-500'     }
    : { bg: 'bg-gray-50',    text: 'text-gray-500',    border: 'border-gray-200',    iconBg: 'bg-gray-300'    }

  const hasDetails = feature.description || feature.inclusions || feature.conditions || feature.exclusions
  const label = feature.feature.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()).trim()

  return (
    <div className={`rounded-xl border overflow-hidden ${badgeCfg.border}`}>
      <button
        onClick={() => hasDetails && setOpen((v) => !v)}
        className={`w-full flex items-center gap-3 px-4 py-3 text-left ${badgeCfg.bg} ${hasDetails ? 'cursor-pointer hover:brightness-95' : 'cursor-default'}`}
      >
        <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${badgeCfg.iconBg}`}>
          {badge === 'covered'
            ? <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            : badge === 'partial'
            ? <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008z" /></svg>
            : badge === 'not_covered'
            ? <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            : <span className="text-white text-[9px] font-bold">?</span>
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-[12px] ${badgeCfg.text}`}>{label}</p>
          {(feature.tag1 || feature.tag2) && (
            <div className="flex gap-1.5 mt-0.5 flex-wrap">
              {feature.tag1 && <span className={`text-[10px] px-1.5 py-px rounded-full font-medium bg-white/70 ${badgeCfg.text}`}>{feature.tag1}</span>}
              {feature.tag2 && <span className={`text-[10px] px-1.5 py-px rounded-full font-medium bg-white/70 ${badgeCfg.text}`}>{feature.tag2}</span>}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {feature.compareValue && feature.compareValue !== '—' && (
            <span className={`text-[11px] font-semibold ${badgeCfg.text}`}>{feature.compareValue}</span>
          )}
          {hasDetails && (
            <svg className={`w-4 h-4 ${badgeCfg.text} transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </button>

      {open && hasDetails && (
        <div className={`px-4 py-3 border-t ${badgeCfg.border} bg-white space-y-3`}>
          {feature.description && <p className="text-xs text-gray-600 leading-relaxed">{feature.description}</p>}
          {feature.inclusions && (
            <div>
              <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1">Covered</p>
              <ul className="space-y-0.5">
                {feature.inclusions.split('\n').map((line, i) => (
                  <li key={i} className="flex gap-2 text-xs text-gray-600"><span className="text-emerald-500 flex-shrink-0 mt-0.5">✓</span>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {feature.conditions && (
            <div>
              <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-1">Conditions</p>
              <ul className="space-y-0.5">
                {feature.conditions.split('\n').map((line, i) => (
                  <li key={i} className="flex gap-2 text-xs text-gray-600"><span className="text-amber-400 flex-shrink-0 mt-0.5">·</span>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {feature.exclusions && (
            <div>
              <p className="text-[10px] font-bold text-red-500 uppercase tracking-wider mb-1">Exclusions</p>
              <ul className="space-y-0.5">
                {feature.exclusions.split('\n').map((line, i) => (
                  <li key={i} className="flex gap-2 text-xs text-gray-500"><span className="text-red-400 flex-shrink-0 mt-0.5">✕</span>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {feature.note && (
            <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              <p className="text-[11px] text-amber-700 leading-relaxed">{feature.note}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Verdict + pros/cons + features for a section ──────────────────────────────

function SectionContent({ section, sectionLabel, color, ctaLabel, ctaUrl }: {
  section: SectionData
  sectionLabel: string
  color: string
  ctaLabel: string
  ctaUrl: string
}) {
  const features = section.features ?? []
  const pros = section.reviews?.pros?.split('\n').filter(Boolean) ?? []
  const cons = section.reviews?.cons?.split('\n').filter(Boolean) ?? []

  return (
    <div className="flex flex-col gap-5">

      {/* Verdict block */}
      {(section.reviews?.summary || pros.length > 0 || cons.length > 0) && (
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">
            Our Verdict · {sectionLabel}
          </p>
          {section.featuresSectionTitle && (
            <h2 className="text-[16px] font-black text-gray-900 leading-tight mb-2">
              {section.featuresSectionTitle}
            </h2>
          )}
          {section.reviews?.summary && (
            <p className="text-[13px] text-gray-600 leading-relaxed">
              {section.reviews.summary}
            </p>
          )}
        </div>
      )}

      {/* What works / where it breaks */}
      {(pros.length > 0 || cons.length > 0) && (
        <div className="grid grid-cols-2 gap-3">
          {pros.length > 0 && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
              <p className="text-[9px] font-black uppercase tracking-widest text-emerald-700 mb-2">
                What works
              </p>
              <ul className="space-y-1.5">
                {pros.map((line, i) => (
                  <li key={i} className="flex gap-1.5 text-[11px] text-gray-700 leading-snug">
                    <span className="text-emerald-500 font-bold flex-shrink-0 mt-px">✓</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {cons.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-100 p-3">
              <p className="text-[9px] font-black uppercase tracking-widest text-amber-700 mb-2">
                Where it breaks down
              </p>
              <ul className="space-y-1.5">
                {cons.map((line, i) => (
                  <li key={i} className="flex gap-1.5 text-[11px] text-gray-700 leading-snug">
                    <span className="text-amber-500 font-bold flex-shrink-0 mt-px">⚠</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Features accordion */}
      {features.length > 0 && (
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
            {features.length} guarantees
          </p>
          <div className="flex flex-col gap-1.5">
            {features.map((f, i) => <FeatureRow key={i} feature={f} />)}
          </div>
        </div>
      )}

      {/* CTA */}
      {ctaUrl && (
        <a
          href={ctaUrl}
          className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:shadow-lg active:scale-[0.98] no-underline"
          style={{ backgroundColor: color, boxShadow: `0 4px 16px ${color}40` }}
        >
          {ctaLabel}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
        </a>
      )}
    </div>
  )
}

// ── Upsell sidebar ────────────────────────────────────────────────────────────

function UpsellSidebar({ ctaLabel, ctaUrl }: { ctaLabel: string; ctaUrl: string }) {
  if (!ctaUrl) return null
  return (
    <div className="rounded-2xl border border-gray-200 p-4 flex flex-col gap-3 bg-white sticky top-4">
      <p className="text-[14px] font-black text-gray-900 leading-snug">
        Cover what your card leaves out
      </p>
      <p className="text-[11px] text-gray-500 leading-relaxed">
        Travel insurance that picks up exactly where your card stops.
      </p>
      <div className="border border-gray-100 rounded-xl overflow-hidden text-[11px]">
        <div className="grid grid-cols-2 bg-gray-50 px-3 py-2 font-bold text-gray-500 uppercase tracking-wide text-[9px]">
          <span>Your card</span>
          <span className="text-indigo-600">With HelloSafe</span>
        </div>
        {[
          ['Trip cancellation', '$1,500', '$10,000'],
          ['Medical abroad', 'Not covered', '$600,000'],
          ['Repatriation', 'Not covered', 'Actual costs'],
          ['Interruption', '$1,500', '$2,000'],
        ].map(([label, card, safe]) => (
          <div key={label} className="grid grid-cols-2 px-3 py-2 border-t border-gray-100 items-center gap-2">
            <div>
              <p className="font-semibold text-gray-700 text-[10px]">{label}</p>
              <p className="text-gray-400 text-[10px] flex items-center gap-1">
                <span className="text-red-400">✕</span> {card}
              </p>
            </div>
            <p className="text-emerald-600 font-semibold text-[10px] flex items-center gap-1">
              <span>✓</span> {safe}
            </p>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-gray-400 text-center">From $1/day · 30-second quote</p>
      <a
        href={ctaUrl}
        className="w-full py-3 rounded-xl text-[12px] font-bold text-white text-center no-underline transition-all hover:shadow-md active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}
      >
        {ctaLabel} →
      </a>
      <p className="text-[9px] text-gray-300 text-center">No commitment · Compare 15+ insurers</p>
    </div>
  )
}

// ── Main client widget ────────────────────────────────────────────────────────

interface Props { allCards: CardOption[] }

export function CardCoverageWidget({ allCards }: Props) {
  const searchParams = useSearchParams()

  const primaryColor  = searchParams.get('color')     ?? '#4f46e5'
  const ctaLabel      = searchParams.get('cta_label') ?? 'Complete your card coverage'
  const ctaUrl        = searchParams.get('cta_url')   ?? ''
  const sectionsParam = searchParams.get('sections')  ?? 'carRental,travelInsurance,protection,winterSports'

  const enabledSections = sectionsParam.split(',').filter((s) =>
    ['carRental', 'travelInsurance', 'winterSports', 'protection'].includes(s)
  ) as SectionKey[]

  const [selectedBankId, setSelectedBankId] = useState('')
  const [selectedSlug,   setSelectedSlug]   = useState('')
  const [selectedCard,   setSelectedCard]   = useState<CardDetail | null>(null)
  const [loading,        setLoading]        = useState(false)
  const [activeTab,      setActiveTab]      = useState<SectionKey>(enabledSections[0])
  const [fetchedCards,   setFetchedCards]   = useState<CardOption[]>([])

  useEffect(() => {
    if (allCards.length === 0) {
      fetch('/api/v1/cards?limit=200')
        .then((r) => r.json())
        .then((d) => {
          const cards: CardOption[] = (d.cards ?? []).map((c: { slug: string; name: string; bank?: string; bankId?: string; network?: string | null; imageUrl?: string | null }) => ({
            slug:     c.slug,
            name:     c.name,
            bankId:   c.bankId ?? '',
            bankName: c.bank ?? '',
            network:  c.network ?? null,
            imageUrl: c.imageUrl ?? null,
          }))
          setFetchedCards(cards)
        })
        .catch(() => {})
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadCard = useCallback(async (slug: string) => {
    setLoading(true)
    try {
      const res  = await fetch(`/api/v1/card?slug=${slug}`)
      const data = await res.json()
      setSelectedCard(data)
      const first = enabledSections.find((s) => data.sections[s]?.features?.length > 0)
      if (first) setActiveTab(first)
    } finally {
      setLoading(false)
    }
  }, [enabledSections])

  const handleBankChange = (bankId: string) => {
    setSelectedBankId(bankId)
    setSelectedSlug('')
  }

  const handleCheck = () => { if (selectedSlug) loadCard(selectedSlug) }
  const reset = () => { setSelectedCard(null); setSelectedBankId(''); setSelectedSlug('') }

  const sourceCards = allCards.length > 0 ? allCards : fetchedCards
  const activeBanks: BankOption[] = Array.from(
    new Map(
      sourceCards
        .filter((c) => c.bankId && c.bankName)
        .map((c) => [c.bankId, { id: c.bankId, name: c.bankName }])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name))
  const totalCards = sourceCards.length || 97
  const bankCards = selectedBankId ? sourceCards.filter((c) => c.bankId === selectedBankId) : []

  // Compute overall score (average of available section scores)
  const sectionScores = selectedCard
    ? enabledSections
        .map((s) => selectedCard.sections[s]?.reviews?.score ?? null)
        .filter((s): s is number => s !== null)
    : []
  const overallScore = sectionScores.length
    ? Math.round((sectionScores.reduce((a, b) => a + b, 0) / sectionScores.length) * 10) / 10
    : null

  // Determine gap badge label
  const gapSection = selectedCard
    ? enabledSections.find((s) => {
        const sc = selectedCard.sections[s]?.reviews?.score
        return sc !== null && sc !== undefined && sc < 2
      })
    : null
  const gapLabel = gapSection ? `${SECTION_LABELS[gapSection]} gap.`.toUpperCase() : null

  return (
    <div
      className="bg-white rounded-3xl overflow-hidden shadow-xl w-full flex flex-col"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
    >
      {/* ── IDLE ── */}
      {!selectedCard && !loading && (
        <>
          {/* Selector bar */}
          <div className="px-6 py-5 flex items-center gap-3 border-b border-gray-100">
            {/* Bank */}
            <div className="relative flex-1">
              <select
                value={selectedBankId}
                onChange={(e) => handleBankChange(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 font-semibold outline-none cursor-pointer pr-8"
              >
                <option value="">Select bank</option>
                {activeBanks.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </div>

            <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>

            {/* Card */}
            <div className="relative flex-1">
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                disabled={bankCards.length === 0}
                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 font-semibold outline-none cursor-pointer pr-8 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <option value="">{!selectedBankId ? 'Bank first' : 'Select card'}</option>
                {bankCards.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </div>
          </div>

          {/* Hero text */}
          <div className="px-7 pt-7 pb-5 text-center">
            <p className="text-[24px] font-black text-gray-900 leading-tight tracking-tight">
              Does your credit card<br />really cover you?
            </p>
            <p className="text-sm text-gray-400 mt-2">
              <span className="font-bold" style={{ color: primaryColor }}>{totalCards} cards</span> analyzed: free &amp; instant
            </p>
          </div>

          {/* CTA */}
          <div className="px-6 pb-5">
            <button
              onClick={handleCheck}
              disabled={!selectedSlug}
              className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:cursor-not-allowed"
              style={selectedSlug
                ? { backgroundColor: primaryColor, boxShadow: `0 4px 20px ${primaryColor}40` }
                : { backgroundColor: '#cbd5e1' }
              }
            >
              Check my coverage
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </button>
          </div>

          {/* Popular */}
          <div className="px-7 pb-5 text-center">
            <p className="text-[10px] text-gray-300 mb-2.5 font-semibold uppercase tracking-wider">Popular searches</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {POPULAR_SLUGS.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => loadCard(p.slug)}
                  className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-full px-3.5 py-1.5 hover:border-gray-400 hover:bg-gray-50 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Trust */}
          <div className="px-6 pb-5 flex items-center justify-center gap-5">
            <span className="text-[11px] text-gray-300">🔒 100% independent</span>
            <span className="text-[11px] text-gray-300">⚡ Free</span>
            <span className="text-[11px] text-gray-300">🚫 No sign-up</span>
          </div>
        </>
      )}

      {/* ── LOADING ── */}
      {loading && (
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-[3px] rounded-full animate-spin" style={{ borderColor: `${primaryColor}30`, borderTopColor: primaryColor }} />
            <p className="text-sm text-gray-400">Analyzing coverage…</p>
          </div>
        </div>
      )}

      {/* ── DETAIL ── */}
      {selectedCard && !loading && (
        <>
          {/* Top nav bar: bank+card selectors */}
          <div className="px-5 py-3.5 flex items-center gap-3 border-b border-gray-100">
            {/* Bank name */}
            <div className="relative">
              <select
                value={selectedBankId}
                onChange={(e) => { handleBankChange(e.target.value); setSelectedCard(null) }}
                className="appearance-none bg-transparent text-sm font-bold text-gray-900 outline-none cursor-pointer pr-5 pl-0"
              >
                <option value="">{selectedCard.bank ?? 'Bank'}</option>
                {activeBanks.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-gray-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </div>

            <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>

            {/* Card name */}
            <div className="relative flex-1">
              <select
                value={selectedCard.slug}
                onChange={(e) => { setSelectedSlug(e.target.value); loadCard(e.target.value) }}
                className="appearance-none bg-transparent text-sm font-bold text-gray-900 outline-none cursor-pointer pr-5 pl-0 w-full"
              >
                <option value={selectedCard.slug}>{selectedCard.name}</option>
                {bankCards.filter((c) => c.slug !== selectedCard.slug).map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-gray-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </div>

            <button onClick={reset} className="text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Hero banner */}
          <div
            className="relative overflow-hidden px-6 pt-6 pb-5"
            style={{ background: 'linear-gradient(135deg, #1e1040 0%, #2d1b69 50%, #3730a3 100%)' }}
          >
            {/* Guarantee analysis badge */}
            <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-3">
              <svg className="w-3 h-3 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Guarantee Analysis</span>
            </div>

            <div className="flex items-start gap-4">
              {/* Left: text + scores */}
              <div className="flex-1 min-w-0">
                <h1 className="text-[18px] font-black text-white leading-snug mb-1">
                  What benefits does the {selectedCard.name} card actually include?
                </h1>
                <p className="text-[12px] text-indigo-300 mb-4">
                  {[selectedCard.bank, selectedCard.network].filter(Boolean).join(' · ')}
                </p>

                {/* Overall score box */}
                <div className="inline-flex flex-col bg-white/10 border border-white/20 rounded-2xl px-4 py-3 mb-3">
                  <div className="flex items-end gap-2 mb-1">
                    <span className="text-[36px] font-black text-white leading-none">{overallScore?.toFixed(1) ?? '—'}</span>
                    <span className="text-[14px] text-indigo-300 mb-1 font-semibold">/5</span>
                  </div>
                  <Stars score={overallScore} />
                  {gapLabel && (
                    <span className="mt-2 inline-block text-[9px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-full px-2 py-0.5">
                      {gapLabel}
                    </span>
                  )}
                </div>

                {/* Per-section scores */}
                <div className="flex flex-col gap-1">
                  {enabledSections.map((s) => {
                    const sc = selectedCard.sections[s]?.reviews?.score ?? null
                    if (sc === null) return null
                    return (
                      <div key={s} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: scoreColor(sc) }} />
                        <span className="text-[11px] text-indigo-200">{SECTION_LABELS[s]}</span>
                        <span className="text-[11px] font-bold ml-auto" style={{ color: scoreColor(sc) }}>{sc.toFixed(1)}<span className="text-indigo-400 font-normal">/5</span></span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Right: card image */}
              {selectedCard.imageUrl && (
                <div
                  className="flex-shrink-0 rounded-xl overflow-hidden shadow-2xl"
                  style={{ width: 130, aspectRatio: '8/5', transform: 'rotate(8deg) translateY(-4px)' }}
                >
                  <img src={selectedCard.imageUrl} alt={selectedCard.name} className="w-full h-full object-cover" />
                </div>
              )}
              {!selectedCard.imageUrl && (
                <div
                  className="flex-shrink-0 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shadow-2xl"
                  style={{ width: 120, aspectRatio: '8/5', transform: 'rotate(8deg) translateY(-4px)' }}
                >
                  <svg className="w-8 h-8 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                </div>
              )}
            </div>
          </div>

          {/* Section tab pills */}
          <div className="flex gap-0 overflow-x-auto border-b border-gray-100" style={{ scrollbarWidth: 'none' }}>
            {enabledSections.map((s) => {
              const sectionData = selectedCard.sections[s]
              if (!sectionData?.features?.length) return null
              const sc    = sectionData?.reviews?.score ?? null
              const count = sectionData?.features?.length ?? 0
              const isActive = activeTab === s
              return (
                <button
                  key={s}
                  onClick={() => setActiveTab(s)}
                  className="flex-1 flex flex-col items-center gap-1 px-4 py-3.5 text-xs font-semibold whitespace-nowrap transition-all relative min-w-0"
                  style={isActive
                    ? { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white' }
                    : { color: '#6b7280', background: 'transparent' }
                  }
                >
                  <div className="flex items-center gap-1.5">
                    <span className={isActive ? 'text-white' : 'text-gray-400'}>{SECTION_ICONS[s]}</span>
                    <span className="font-bold text-[11px]">{SECTION_LABELS[s]}</span>
                    {sc !== null && (
                      <span
                        className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
                        style={isActive
                          ? { background: 'rgba(255,255,255,0.2)', color: 'white' }
                          : { background: sc >= 3.5 ? '#d1fae5' : sc >= 2 ? '#fef3c7' : '#fee2e2', color: scoreColor(sc) }
                        }
                      >
                        {sc.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] ${isActive ? 'text-indigo-200' : 'text-gray-400'}`}>{count} guarantees</span>
                </button>
              )
            })}
          </div>

          {/* Content area: two columns */}
          <div className="flex gap-0 flex-col sm:flex-row">
            {/* Main content */}
            <div className="flex-1 min-w-0 px-5 py-5">
              {selectedCard.sections[activeTab] && (
                <SectionContent
                  section={selectedCard.sections[activeTab]!}
                  sectionLabel={SECTION_LABELS[activeTab]}
                  color={primaryColor}
                  ctaLabel={ctaLabel}
                  ctaUrl=""
                />
              )}
            </div>

            {/* Sidebar: only shown if ctaUrl is set */}
            {ctaUrl && (
              <div className="sm:w-56 px-4 pb-5 sm:py-5 sm:pl-0 sm:pr-4 flex-shrink-0">
                <UpsellSidebar ctaLabel={ctaLabel} ctaUrl={ctaUrl} />
              </div>
            )}
          </div>
        </>
      )}

      {/* Powered by */}
      <div className="px-6 py-3 flex items-center justify-center gap-2 border-t border-gray-50 mt-auto">
        <img src="https://hellosafe.com/favicon.ico" alt="HelloSafe" className="w-3.5 h-3.5 rounded-sm opacity-50" />
        <span className="text-[10px] text-gray-300 font-medium">Powered by HelloSafe</span>
      </div>
    </div>
  )
}
