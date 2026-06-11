'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState, useCallback } from 'react'
import { CoverageCategory, CATEGORY_LABELS } from '@/types'

type CoverageStatus = 'covered' | 'partial' | 'not_covered' | 'unknown'

interface CoverageItem {
  status: CoverageStatus
  limit: number | null
  currency: string
  upsellHook: string | null
  conditions: string | null
  upsellPressure: 'none' | 'low' | 'medium' | 'high'
}

interface Candidate {
  card_id: string
  name: string
  network: string
  imageUrl: string | null
}

interface ApiResponse {
  meta: {
    slug: string
    card: { name: string; issuer: string | null; network: string; imageUrl: string | null }
  }
  summary: {
    status: CoverageStatus
    covered_count: number
    gap_count: number
    trip_gap_amount: { trip_amount: number; card_limit: number; gap: number; currency: string } | null
  }
  coverage: Record<CoverageCategory, CoverageItem>
  error?: { code: string; message: string; candidates?: Candidate[]; bin_info?: { network: string; bank: string; brand?: string } }
}

const PAYLOAD_URL = 'https://hellosafe.com'

const DEMO_CARDS = [
  {
    label: 'Capital One Platinum',
    cardId: 'platinum',
    imageUrl: `${PAYLOAD_URL}/api/media/file/Capital%20One%20Platinum-300x189.avif`,
  },
  {
    label: 'BofA Unlimited Cash',
    cardId: 'unlimited-cash-rewards',
    imageUrl: `${PAYLOAD_URL}/api/media/file/bank-of-america-unlimited-cash-rewards-300x189.png`,
  },
  {
    label: 'Citi Diamond Preferred',
    cardId: 'diamond-preferred',
    imageUrl: `${PAYLOAD_URL}/api/media/file/citi-diamond-preferred-credit-card_306x192-300x188.webp`,
  },
]

function formatCardNumber(value: string): string {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})/g, '$1 ').trim()
}

function detectNetwork(digits: string): string | null {
  if (/^4/.test(digits)) return 'Visa'
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'Amex'
  if (/^6011|^65|^64[4-9]/.test(digits)) return 'Discover'
  return null
}

function NetworkLogo({ network }: { network: string }) {
  if (network === 'Visa') return <span className="text-[11px] font-black italic text-blue-700 tracking-tight">VISA</span>
  if (network === 'Mastercard') return (
    <div className="flex items-center -space-x-1.5">
      <div className="w-4 h-4 rounded-full bg-red-500 opacity-90" />
      <div className="w-4 h-4 rounded-full bg-amber-400 opacity-90" />
    </div>
  )
  if (network === 'Amex') return <span className="text-[10px] font-black text-blue-600 tracking-widest">AMEX</span>
  if (network === 'Discover') return <span className="text-[10px] font-black text-orange-500">DISC</span>
  return null
}

const STATUS_CONFIG = {
  covered: {
    bg: 'bg-emerald-500',
    light: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    label: 'Covered',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  partial: {
    bg: 'bg-amber-400',
    light: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    label: 'Partially covered',
    icon: <span className="text-white font-bold text-sm">~</span>,
  },
  not_covered: {
    bg: 'bg-red-500',
    light: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    label: 'Not covered',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  },
  unknown: {
    bg: 'bg-gray-400',
    light: 'bg-gray-50',
    border: 'border-gray-200',
    text: 'text-gray-600',
    label: 'Unknown',
    icon: <span className="text-white font-bold">?</span>,
  },
}

const ROW_STATUS = {
  covered: { dot: 'bg-emerald-400', text: 'text-emerald-600', label: 'Covered' },
  partial: { dot: 'bg-amber-400', text: 'text-amber-600', label: 'Partial' },
  not_covered: { dot: 'bg-red-400', text: 'text-red-500', label: 'Not covered' },
  unknown: { dot: 'bg-gray-300', text: 'text-gray-400', label: '—' },
}

function BinLookupWidget() {
  const searchParams = useSearchParams()
  const primaryColor = decodeURIComponent(searchParams.get('color') ?? '#5B47E0')
  const categoriesParam = searchParams.get('categories') ?? 'cdw,theft'
  const ctaLabel = searchParams.get('cta_label') ?? 'Add travel protection'
  const ctaUrl = searchParams.get('cta_url') ?? '#'
  const showUpsell = searchParams.get('upsell') !== 'false'
  const tripAmount = searchParams.get('trip_amount') ?? null
  const context = searchParams.get('context') ?? 'this rental'
  const titlePrefix = searchParams.get('title_prefix') ?? 'Does your credit card cover'
  const subtitle1 = searchParams.get('subtitle1') ?? "Instant credit card benefits' checker."
  const subtitle2 = searchParams.get('subtitle2') ?? 'Enter your first 8 digits, we check instantly.'
  const buttonLabel = searchParams.get('button_label') ?? 'Check my coverage'
  const inputPlaceholder = searchParams.get('input_placeholder') ?? 'Card number'
  const demoSectionLabel = searchParams.get('demo_label') ?? 'Try a demo card'

  const categories = categoriesParam.split(',').filter(Boolean) as CoverageCategory[]

  const [rawInput, setRawInput] = useState('')
  const [detectedNetwork, setDetectedNetwork] = useState<string | null>(null)
  const [widgetState, setWidgetState] = useState<'idle' | 'scanning' | 'result' | 'ambiguous' | 'error'>('idle')
  const [apiData, setApiData] = useState<ApiResponse | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [binInfo, setBinInfo] = useState<{ network: string; bank: string; brand?: string } | null>(null)

  const callApi = useCallback(async (bin: string) => {
    setWidgetState('scanning')
    setApiData(null)
    setErrorMsg(null)
    try {
      const params = new URLSearchParams({ bin, categories: categoriesParam })
      if (tripAmount) params.set('trip_amount', tripAmount)
      const res = await fetch(`/api/v1/coverage?${params.toString()}`)
      const data: ApiResponse = await res.json()
      if (data.error?.code === 'BIN_AMBIGUOUS') {
        setCandidates(data.error.candidates ?? [])
        setBinInfo(data.error.bin_info ?? null)
        setWidgetState('ambiguous')
      } else if (!res.ok || data.error) {
        setErrorMsg(data.error?.message ?? 'Card not recognized')
        setWidgetState('error')
      } else {
        setApiData(data)
        setWidgetState('result')
      }
    } catch {
      setErrorMsg('Connection error: please try again')
      setWidgetState('error')
    }
  }, [categoriesParam, tripAmount])

  const handleInput = (value: string) => {
    const formatted = formatCardNumber(value)
    setRawInput(formatted)
    const digits = formatted.replace(/\D/g, '')
    setDetectedNetwork(detectNetwork(digits))
    if (digits.length >= 8) callApi(digits)
    else { setWidgetState('idle'); setApiData(null) }
  }

  const useDemoCard = (cardId: string) => {
    setWidgetState('scanning')
    const params = new URLSearchParams({ card_id: cardId, categories: categoriesParam })
    if (tripAmount) params.set('trip_amount', tripAmount)
    fetch(`/api/v1/coverage?${params.toString()}`)
      .then(r => r.json())
      .then((data: ApiResponse) => {
        if (data.error) { setErrorMsg(data.error.message); setWidgetState('error') }
        else { setApiData(data); setWidgetState('result') }
      })
      .catch(() => { setErrorMsg('Connection error'); setWidgetState('error') })
  }

  const reset = () => {
    setRawInput(''); setWidgetState('idle'); setApiData(null)
    setErrorMsg(null); setCandidates([]); setBinInfo(null); setDetectedNetwork(null)
  }

  const confirmCandidate = (cardId: string) => {
    setWidgetState('scanning')
    const params = new URLSearchParams({ card_id: cardId, categories: categoriesParam })
    if (tripAmount) params.set('trip_amount', tripAmount)
    fetch(`/api/v1/coverage?${params.toString()}`)
      .then(r => r.json())
      .then((data: ApiResponse) => {
        if (data.error) { setErrorMsg(data.error.message); setWidgetState('error') }
        else { setApiData(data); setWidgetState('result') }
      })
      .catch(() => { setErrorMsg('Connection error'); setWidgetState('error') })
  }

  const summaryStatus = apiData?.summary?.status
  const card = apiData?.meta?.card
  const coverage = apiData?.coverage
  const tripGap = apiData?.summary?.trip_gap_amount
  const statusCfg = summaryStatus ? STATUS_CONFIG[summaryStatus] : null

  const coveredCats = coverage ? categories.filter(c => coverage[c]?.status === 'covered') : []
  const partialCats = coverage ? categories.filter(c => coverage[c]?.status === 'partial') : []
  const notCoveredCats = coverage ? categories.filter(c => coverage[c]?.status === 'not_covered') : []

  const topUpsellHook = showUpsell && coverage
    ? categories.filter(c => ['medium', 'high'].includes(coverage[c]?.upsellPressure ?? '')).map(c => coverage[c]?.upsellHook).find(Boolean)
    : null

  return (
    <div
      className="bg-white rounded-3xl overflow-hidden shadow-xl w-full flex flex-col"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
    >
      {/* ── IDLE ──────────────────────────────────────────────────────── */}
      {widgetState === 'idle' && (
        <>
          {/* Hero */}
          <div className="px-6 pt-7 pb-6" style={{ background: `linear-gradient(135deg, ${primaryColor}15 0%, ${primaryColor}05 100%)` }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0" style={{ backgroundColor: primaryColor }}>
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <p className="text-[17px] font-bold text-gray-900 leading-snug">
                {titlePrefix}{' '}
                <span className="px-2 py-0.5 rounded-lg text-white text-[15px]" style={{ backgroundColor: primaryColor }}>
                  {context}
                </span>
                ?
              </p>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed mt-3">
              {subtitle1}<br />
              {subtitle2}
            </p>
          </div>

          {/* Input */}
          <div className="px-6 pb-6">
            <div className="relative mt-4 mb-3">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <input
                type="text"
                value={rawInput}
                onChange={(e) => handleInput(e.target.value)}
                placeholder={inputPlaceholder}
                className="w-full pl-10 pr-14 py-3.5 border-2 border-gray-100 rounded-2xl text-sm font-mono tracking-widest text-gray-800 focus:outline-none focus:border-indigo-300 transition-colors placeholder:tracking-normal placeholder:font-sans placeholder:text-gray-300 bg-gray-50"
                maxLength={19}
                autoComplete="cc-number"
                inputMode="numeric"
              />
              {detectedNetwork && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <NetworkLogo network={detectedNetwork} />
                </div>
              )}
            </div>

            <button
              className="w-full py-3.5 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all hover:shadow-lg active:scale-[0.98]"
              style={{ backgroundColor: primaryColor, boxShadow: `0 4px 14px ${primaryColor}40` }}
              onClick={() => { const d = rawInput.replace(/\D/g,''); if (d.length >= 8) callApi(d) }}
            >
              {buttonLabel}
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>

            <div className="flex items-center gap-1.5 justify-center mt-3 mb-4">
              <svg className="w-3 h-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-[11px] text-gray-300">We only read the first 6–8 digits. Never your full number.</span>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <p className="text-[11px] text-gray-300 font-medium mb-3 uppercase tracking-wider">{demoSectionLabel}</p>
              <div className="flex gap-3">
                {DEMO_CARDS.map((d) => (
                  <button
                    key={d.cardId}
                    onClick={() => useDemoCard(d.cardId)}
                    className="flex flex-col items-center gap-1.5 transition-all group"
                    style={{ width: 100 }}
                  >
                    <div className="rounded-lg overflow-hidden bg-gray-100 shadow-sm" style={{ width: 100, height: 63 }}>
                      <img
                        src={d.imageUrl}
                        alt={d.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-gray-500 group-hover:text-indigo-600 text-center leading-tight">{d.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── SCANNING ──────────────────────────────────────────────────── */}
      {widgetState === 'scanning' && (
        <div className="px-6 py-12 flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-10 rounded-xl shadow-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-white opacity-60 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-white opacity-80 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
            <div className="absolute -inset-2 rounded-2xl animate-ping opacity-20" style={{ backgroundColor: primaryColor }} />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-800">Scanning your card</p>
            <p className="text-xs text-gray-400 mt-1">Checking coverage against HelloSafe data</p>
          </div>
        </div>
      )}

      {/* ── AMBIGUOUS ─────────────────────────────────────────────────── */}
      {widgetState === 'ambiguous' && (
        <div className="px-6 py-6">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
              <svg className="w-4 h-4" style={{ color: primaryColor }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-800">Which card is yours?</p>
          </div>
          <p className="text-xs text-gray-400 mb-4 ml-9">
            {binInfo?.bank ? `We found ${candidates.length} ${binInfo.bank} cards.` : `We found ${candidates.length} matching cards.`}
            {binInfo?.brand ? ` (${binInfo.brand})` : ''}
          </p>
          <div className="flex flex-col gap-2 mb-4">
            {candidates.map((c) => (
              <button
                key={c.card_id}
                onClick={() => confirmCandidate(c.card_id)}
                className="flex items-center gap-3 p-3 rounded-2xl border-2 border-gray-100 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left group"
              >
                {/* Card image */}
                <div className="flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 shadow-sm" style={{ width: 64, height: 40 }}>
                  {c.imageUrl
                    ? <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.network}</p>
                </div>
                <svg className="w-4 h-4 flex-shrink-0 text-gray-300 group-hover:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
          <button onClick={reset} className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
            Try again
          </button>
        </div>
      )}

      {/* ── ERROR ─────────────────────────────────────────────────────── */}
      {widgetState === 'error' && (
        <div className="px-6 py-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-gray-700 mb-1">Card not found</p>
          <p className="text-xs text-gray-400 mb-5">{errorMsg}</p>
          <button onClick={reset} className="text-xs font-medium text-indigo-600 hover:underline">Try again</button>
        </div>
      )}

      {/* ── RESULT ────────────────────────────────────────────────────── */}
      {widgetState === 'result' && apiData && card && coverage && statusCfg && (() => {
        const heroBg =
          summaryStatus === 'covered'     ? 'linear-gradient(135deg,#059669,#10b981)' :
          summaryStatus === 'not_covered' ? 'linear-gradient(135deg,#dc2626,#ef4444)' :
                                            'linear-gradient(135deg,#d97706,#f59e0b)'
        const gapCount = notCoveredCats.length + partialCats.length
        return (
        <>
          {/* ══ HERO compact ══ */}
          <div className="relative overflow-hidden px-5 py-4" style={{ background: heroBg }}>
            <button onClick={reset} className="absolute top-3 right-4 text-white/50 hover:text-white transition-colors text-base leading-none z-10">✕</button>
            <div className="flex items-center gap-4">
              {/* card photo */}
              <div className="flex-shrink-0 rounded-xl overflow-hidden shadow-xl" style={{ width: 96, aspectRatio: '8/5', background: 'rgba(0,0,0,0.15)' }}>
                {card.imageUrl
                  ? <img src={card.imageUrl} alt={card.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                    </div>
                }
              </div>
              {/* info */}
              <div className="flex-1 min-w-0 pr-6">
                <p className="text-white font-bold text-sm leading-tight truncate">{card.name}</p>
                <p className="text-white/60 text-[11px] mb-2">{[card.issuer, card.network].filter(Boolean).join(' · ')}</p>
                {summaryStatus === 'covered'
                  ? <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <span className="text-white font-bold text-sm">Fully covered</span>
                      <span className="text-white/60 text-xs">· {coveredCats.length}/{categories.length}</span>
                    </div>
                  : <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008z" /></svg>
                      </div>
                      <span className="text-white font-bold text-sm">{gapCount} gap{gapCount > 1 ? 's' : ''} detected</span>
                      <span className="text-white/60 text-xs">· {gapCount}/{categories.length}</span>
                    </div>
                }
              </div>
            </div>
          </div>

          {/* ══ BODY: même design covered + gaps ══ */}
          <div className="px-5 py-4 flex flex-col gap-3">
            {/* All categories: même style de card, couleur selon statut */}
            {summaryStatus === 'covered' && (
              <>
                <div className="flex flex-col gap-2">
                  {categories.map((cat) => {
                    const item = coverage[cat]; if (!item) return null
                    return (
                      <div key={cat} className="rounded-xl border border-emerald-200 overflow-hidden">
                        <div className="flex items-center gap-3 px-3 py-2.5 bg-emerald-50">
                          <div className="w-6 h-6 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                          </div>
                          <p className="flex-1 font-semibold text-[13px] text-emerald-900">{CATEGORY_LABELS[cat]}</p>
                          <div className="flex items-center gap-2">
                            {item.limit && <span className="text-[11px] text-emerald-600 font-medium">${item.limit.toLocaleString()}</span>}
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-700">Covered</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {topUpsellHook && (
                  <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 flex gap-2">
                    <span className="text-amber-400 flex-shrink-0">⚠</span>
                    <p className="text-xs text-amber-700 leading-relaxed">{topUpsellHook}</p>
                  </div>
                )}
                <button className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 bg-emerald-500 transition-all hover:shadow-lg active:scale-[0.98]" style={{ boxShadow: '0 4px 20px rgba(16,185,129,0.4)' }}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  Continue: I&apos;m covered
                </button>
                <button onClick={reset} className="w-full text-xs text-gray-400 text-center py-1 hover:text-gray-600 transition-colors">Check another card</button>
              </>
            )}

            {(summaryStatus === 'partial' || summaryStatus === 'not_covered') && (
              <div className={showUpsell ? 'flex gap-3 items-start' : ''}>

                {/* LEFT: catégories */}
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  {categories.map((cat) => {
                    const item = coverage[cat]; if (!item) return null
                    const isCovered = item.status === 'covered'
                    const isPartial = item.status === 'partial'
                    const bgClass = isCovered ? 'bg-emerald-50' : isPartial ? 'bg-amber-50' : 'bg-red-50'
                    const borderClass = isCovered ? 'border-emerald-200' : isPartial ? 'border-amber-200' : 'border-red-200'
                    const iconBg = isCovered ? 'bg-emerald-500' : isPartial ? 'bg-amber-400' : 'bg-red-500'
                    const badgeBg = isCovered ? 'bg-emerald-200 text-emerald-700' : isPartial ? 'bg-amber-200 text-amber-700' : 'bg-red-200 text-red-700'
                    const labelColor = isCovered ? 'text-emerald-900' : isPartial ? 'text-amber-900' : 'text-red-900'
                    const badge = isCovered ? 'Covered' : isPartial ? 'Partial' : 'Not covered'
                    return (
                      <div key={cat} className={`rounded-xl border overflow-hidden ${borderClass}`}>
                        <div className={`flex items-center gap-2.5 px-3 py-2 ${bgClass}`}>
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                            {isCovered
                              ? <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                              : isPartial
                              ? <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008z" /></svg>
                              : <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            }
                          </div>
                          <p className={`flex-1 font-semibold text-[12px] truncate ${labelColor}`}>{CATEGORY_LABELS[cat]}</p>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {item.limit && <span className={`text-[10px] font-medium ${isCovered ? 'text-emerald-600' : isPartial ? 'text-amber-600' : 'text-red-500'}`}>${item.limit.toLocaleString()}</span>}
                            <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${badgeBg}`}>{badge}</span>
                          </div>
                        </div>
                        {!isCovered && item.upsellHook && (
                          <div className={`px-3 py-1.5 border-t text-[10px] leading-relaxed ${isPartial ? 'bg-amber-50/50 border-amber-100 text-amber-700' : 'bg-red-50/50 border-red-100 text-red-600'}`}>
                            {item.upsellHook}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {/* Trip gap */}
                  {tripGap && tripGap.gap > 0 && (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-2 flex items-center gap-2 mt-1">
                      <div className="w-5 h-5 rounded-md bg-orange-400 flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-[10px]">$</span>
                      </div>
                      <p className="text-[11px] text-orange-700">
                        Covered to <strong>${tripGap.card_limit.toLocaleString()}</strong> · Trip: <strong>${tripGap.trip_amount.toLocaleString()}</strong> · Gap: <strong>${tripGap.gap.toLocaleString()}</strong>
                      </p>
                    </div>
                  )}

                  {/* CTA pleine largeur si pas d'upsell */}
                  {!showUpsell && (
                    <div className="flex flex-col gap-2 pt-2">
                      <a href={ctaUrl || '#'} className="w-full py-3 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:shadow-lg active:scale-[0.98] no-underline" style={{ backgroundColor: primaryColor, boxShadow: `0 4px 20px ${primaryColor}40` }}>
                        {ctaLabel}
                      </a>
                      <button onClick={reset} className="w-full text-xs text-gray-400 text-center py-1 hover:text-gray-600 transition-colors">Continue anyway</button>
                    </div>
                  )}
                </div>

                {/* RIGHT: CTA upsell collant */}
                {showUpsell && (
                  <div className="flex-shrink-0 flex flex-col gap-2" style={{ width: 160 }}>
                    <div className="rounded-2xl overflow-hidden" style={{ background: `linear-gradient(160deg,${primaryColor},${primaryColor}bb)`, boxShadow: `0 6px 24px ${primaryColor}40` }}>
                      <div className="p-3.5">
                        <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center mb-2.5">
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                        </div>
                        <p className="text-white font-black text-sm leading-snug mb-1">
                          {gapCount} gap{gapCount > 1 ? 's' : ''} to fill
                        </p>
                        <p className="text-white/70 text-[11px] leading-relaxed mb-3">Add a complementary plan and travel worry-free.</p>
                        <a href={ctaUrl || '#'} className="w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:shadow-lg active:scale-[0.98] no-underline" style={{ backgroundColor: 'white', color: primaryColor }}>
                          {ctaLabel}
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                        </a>
                      </div>
                    </div>
                    <button onClick={reset} className="w-full text-[10px] text-gray-400 text-center hover:text-gray-600 transition-colors py-1">Continue anyway</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
        )
      })()}

      {/* ── POWERED BY: toujours visible ─────────────────────────── */}
      <div className="px-6 py-4 flex items-center justify-center gap-2 border-t border-gray-50 mt-auto">
        <img src="https://hellosafe.com/favicon.ico" alt="HelloSafe" className="w-4 h-4 rounded-sm" />
        <span className="text-[11px] text-gray-300 font-medium">Powered by HelloSafe</span>
      </div>
    </div>
  )
}

export default function BinLookupWidgetPage() {
  return (
    <div className="min-h-screen flex items-start justify-center p-6 pt-8" style={{ background: '#f1f1f5' }}>
      <div className="w-full" style={{ maxWidth: 680 }}>
        <Suspense fallback={
          <div className="bg-white rounded-3xl p-8 text-center text-sm text-gray-400 shadow-xl">Loading...</div>
        }>
          <BinLookupWidget />
        </Suspense>
      </div>
    </div>
  )
}
