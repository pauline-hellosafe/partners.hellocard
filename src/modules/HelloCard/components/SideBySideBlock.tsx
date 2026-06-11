'use client'

import React, { useMemo, useState, useRef, useEffect } from 'react'
import { useCurrentCard } from './providers/CurrentCardProvider'
import { useComparisonData } from './providers/ComparisonDataProvider'
import type { ComparisonCardData, ComparisonFeature } from '../utilities/getComparisonCards'
import { ScoreTooltip } from './ScoreTooltip'

// ─── Row definitions ──────────────────────────────────────────────────────────

type RowDef = { key: string; tab: string; label: string; sub: string }

const HERO_ROWS: RowDef[] = [
  { key: 'cancelTrip',             tab: 'travelInsurance', label: 'Trip cancellation',    sub: 'Per person, per trip cap' },
  { key: 'hospitalFeesAbroad',     tab: 'travelInsurance', label: 'Emergency medical',    sub: 'Hospital bills abroad' },
  { key: 'rapatriationAssistance', tab: 'travelInsurance', label: 'Emergency evacuation', sub: 'Air ambulance + repatriation' },
  { key: 'transportDelay',         tab: 'travelInsurance', label: 'Trip delay trigger',   sub: 'Hours before benefits kick in' },
  { key: 'damageInsurance',        tab: 'carRental',       label: 'Rental CDW',           sub: 'Primary or secondary' },
]

const TRAVEL_EXTRA: RowDef[] = [
  { key: 'stayInterruption',  tab: 'travelInsurance', label: 'Trip interruption',  sub: 'Covered amount' },
  { key: 'baggageLoss',       tab: 'travelInsurance', label: 'Lost luggage',        sub: 'Per person cap' },
  { key: 'suitcaseInsurance', tab: 'travelInsurance', label: 'Baggage delay',       sub: 'Hours trigger / per diem' },
  { key: 'privateRc',         tab: 'travelInsurance', label: 'Travel accident',     sub: 'Common carrier coverage' },
]

const RENTAL_EXTRA: RowDef[] = [
  { key: 'primaryOrSecondary',    tab: 'carRental', label: 'Primary or secondary',  sub: 'Coverage trigger' },
  { key: 'liabilityCovered',      tab: 'carRental', label: 'Liability',              sub: 'Third-party damage' },
  { key: 'roadsideAssistance',    tab: 'carRental', label: 'Roadside assistance',    sub: 'Towing / lockout' },
  { key: 'rentalPersonalEffects', tab: 'carRental', label: 'Personal effects',       sub: 'Items stolen from rental' },
]

const PROTECTION_EXTRA: RowDef[] = [
  { key: 'goodsProtection',     tab: 'protection', label: 'Purchase protection', sub: 'Per item / year cap' },
  { key: 'extendedWarranty',    tab: 'protection', label: 'Extended warranty',   sub: 'Additional months' },
  { key: 'cellPhoneProtection', tab: 'protection', label: 'Device / cell phone', sub: 'Per claim cap' },
  { key: 'returnProtection',    tab: 'protection', label: 'Return protection',   sub: "Merchant won't accept return" },
  { key: 'identityTheft',       tab: 'protection', label: 'Identity theft',      sub: 'Resolution + monitoring' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const HELLOSAFE_QUOTE_URL = 'https://hellosafe.com/travel-insurance/app'

function gapUrl(featureKey: string) {
  return `${HELLOSAFE_QUOTE_URL}?utm_source=hellocard&utm_medium=gap&utm_content=gap_${featureKey}`
}

type CellData = { label: string; tag1: string | null; badge: string }

function getCell(features: ComparisonFeature[] | undefined, key: string): CellData {
  const f = features?.find((x) => x.feature === key)
  if (!f) return { label: 'Not covered', tag1: null, badge: 'not_covered' }

  const badge = f.badge ?? (f.displayText === 'notAvailable' ? 'not_covered' : 'covered')
  const rawValue = f.compareValue === '—' ? null : f.compareValue
  const label = rawValue ?? (badge === 'not_covered' ? 'Not covered' : 'Covered')
  return { label, tag1: f.tag1 ?? null, badge }
}

function getThisCardFeatures(card: any, tab: string): ComparisonFeature[] {
  const tabData = card?.[tab]
  return Array.isArray(tabData?.features) ? tabData.features : []
}

const BADGE_COLOR: Record<string, string> = {
  covered:     '#16a34a',
  excellent:   '#16a34a',
  misleading:  '#D97706',
  not_covered: '#DC2626',
}

const BADGE_DOT: Record<string, string> = {
  covered:     '#16a34a',
  excellent:   '#16a34a',
  misleading:  '#F59E0B',
  not_covered: '#EF4444',
}

// ─── Auto-select comparison cards ────────────────────────────────────────────

function autoSelectCards(
  currentCard: any,
  allCards: ComparisonCardData[],
): ComparisonCardData[] {
  const price    = currentCard?.price ?? 0
  const bankId   = typeof currentCard?.bank === 'object' ? currentCard.bank?.id : currentCard?.bank

  const others = allCards.filter((c) => c.id !== currentCard?.id)

  // 1. Best from same bank
  const sameBank = others
    .filter((c) => c.bank.id === bankId)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]

  // 2. Best from different bank, similar tier (±$150)
  const seen = new Set([sameBank?.id])
  const sameTier = others
    .filter((c) => c.bank.id !== bankId && Math.abs((c.price ?? 0) - price) <= 150 && !seen.has(c.id))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]

  seen.add(sameTier?.id)

  // 3. Top overall (not yet selected)
  const topCard = others
    .filter((c) => !seen.has(c.id))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]

  return [sameBank, sameTier, topCard].filter((c): c is ComparisonCardData => !!c)
}

// ─── Cell component ───────────────────────────────────────────────────────────

function Cell({ cell, isThisCard, featureKey }: {
  cell: CellData
  isThisCard: boolean
  featureKey: string
}) {
  const color  = BADGE_COLOR[cell.badge] ?? '#9CA3AF'
  const dot    = BADGE_DOT[cell.badge]   ?? '#9CA3AF'
  const isGap  = cell.badge === 'not_covered'

  return (
    <td className="py-4 px-4 align-top" style={{ minWidth: 130, backgroundColor: isThisCard ? 'rgba(86,59,255,0.03)' : 'transparent' }}>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: dot, flexShrink: 0, display: 'inline-block' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color, lineHeight: 1.3 }}>
            {cell.label}
          </span>
        </div>
        {cell.tag1 && cell.badge !== 'not_covered' && (
          <p style={{ fontSize: 11, color: '#6B7280', marginLeft: 14, lineHeight: 1.4 }}>{cell.tag1}</p>
        )}
        {/* Cover this gap badge — only on this card's not_covered cells */}
        {isThisCard && isGap && (
          <a
            href={gapUrl(featureKey)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display:        'inline-flex',
              alignItems:     'center',
              gap:            4,
              marginLeft:     14,
              marginTop:      2,
              fontSize:       10,
              fontWeight:     700,
              color:          '#563BFF',
              textDecoration: 'none',
            }}
          >
            Cover this gap →
          </a>
        )}
      </div>
    </td>
  )
}

// ─── Section header row ───────────────────────────────────────────────────────

function SectionRow({ label, colCount }: { label: string; colCount: number }) {
  const totalCols = 1 + 1 + colCount + (colCount < 3 ? 1 : 0)
  return (
    <tr style={{ backgroundColor: '#F8FAFC' }}>
      <td
        colSpan={totalCols}
        style={{ padding: '8px 16px', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9CA3AF' }}
      >
        {label}
      </td>
    </tr>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

const SideBySideBlock = () => {
  const { currentCard }     = useCurrentCard()
  const { comparisonCards } = useComparisonData()

  const [expanded,       setExpanded]    = useState(false)
  const [userCardIds,    setUserCardIds] = useState<string[] | null>(null)
  const [showPicker,     setShowPicker]  = useState(false)
  const [pickerQuery,    setPickerQuery] = useState('')
  const [pickerPos,      setPickerPos]   = useState<{ top: number; left: number } | null>(null)
  const pickerAnchorRef = useRef<HTMLButtonElement>(null)

  if (!currentCard) return null

  // Auto-selected defaults + user overrides
  const autoCards = useMemo(() => autoSelectCards(currentCard, comparisonCards), [currentCard, comparisonCards])

  // Initialise userCardIds with autoCards on first render
  useEffect(() => {
    if (userCardIds === null) {
      setUserCardIds(autoCards.slice(0, 3).map((c) => String(c.id)))
    }
  }, [autoCards, userCardIds])

  const activeIds = userCardIds ?? autoCards.slice(0, 3).map((c) => String(c.id))
  const compCols  = activeIds.map((id) => comparisonCards.find((c) => String(c.id) === id)).filter(Boolean) as ComparisonCardData[]
  const colCount  = compCols.length

  const cardLastWord = useMemo(() => {
    const w = (currentCard.cardName ?? '').trim().split(/\s+/)
    return w[w.length - 1] || currentCard.cardName
  }, [currentCard])

  const totalRows = HERO_ROWS.length + TRAVEL_EXTRA.length + RENTAL_EXTRA.length + PROTECTION_EXTRA.length

  // Picker list — exclude current card + already-selected comp cards
  const excludedIds = new Set([currentCard.id, ...compCols.map((c) => c.id)])
  const pickerCards = useMemo(() =>
    comparisonCards
      .filter((c) => !excludedIds.has(c.id))
      .filter((c) => {
        const q = pickerQuery.toLowerCase()
        return !q || c.cardName.toLowerCase().includes(q) || c.bank.name.toLowerCase().includes(q)
      })
      .sort((a, b) => `${a.bank.name} ${a.cardName}`.localeCompare(`${b.bank.name} ${b.cardName}`)),
  [comparisonCards, excludedIds, pickerQuery])

  function addCard(id: string) {
    setUserCardIds([...activeIds, id].slice(0, 3))
    setShowPicker(false)
    setPickerQuery('')
  }

  function removeCard(id: string) {
    setUserCardIds(activeIds.filter((x) => x !== id))
  }

  // ─── Render a table row ──────────────────────────────────────────────────

  function renderRow(row: RowDef, idx: number, isLast: boolean) {
    const thisFeatures = getThisCardFeatures(currentCard, row.tab)
    const thisCell     = getCell(thisFeatures, row.key)

    return (
      <tr key={row.key} style={{ borderBottom: isLast ? 'none' : '1px solid #F0F3F9' }}>
        {/* Label column */}
        <td className="py-4 pr-4 pl-5 align-top" style={{ minWidth: 160 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#1E1863', lineHeight: 1.3 }}>{row.label}</p>
          <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{row.sub}</p>
        </td>

        {/* This card */}
        <Cell cell={thisCell} isThisCard featureKey={row.key} />

        {/* Comparison cards */}
        {compCols.map((comp) => {
          const compFeatures = (comp.featuresByTab as any)[row.tab] ?? []
          const compCell     = getCell(compFeatures, row.key)
          return <Cell key={comp.id} cell={compCell} isThisCard={false} featureKey={row.key} />
        })}

        {/* Empty cell to match placeholder column header */}
        {compCols.length < 3 && <td />}
      </tr>
    )
  }

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="bg-white rounded-2xl border border-[#E8EDF5] shadow-[0_1px_2px_rgba(12,37,67,0.04)]">

      {/* Header */}
      <div className="px-6 pt-8 pb-5 border-b border-[#F0F3F9]">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] leading-none mb-1.5" style={{ color: '#563BFF' }}>
          Side-by-side comparison
        </p>
        <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'rgb(30,24,99)', margin: 0, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
          How the {cardLastWord} stacks up against the alternatives
        </h2>
        <p style={{ fontSize: 13, color: '#6B7280', marginTop: 6 }}>
          Same {expanded ? totalRows : HERO_ROWS.length} coverage dimensions, ranked head-to-head against the cards most {cardLastWord} shoppers also consider.
        </p>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600, tableLayout: 'fixed' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #E8EDF5' }}>
              {/* Empty label column */}
              <th className="px-5 py-4 text-left align-top" style={{ width: 180, verticalAlign: 'top' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9CA3AF' }}>
                  Card
                </span>
              </th>

              {/* This card column */}
              <th className="px-4 pt-4 pb-5 text-left" style={{ borderTop: '3px solid #563BFF', backgroundColor: 'rgba(86,59,255,0.03)', verticalAlign: 'top' }}>
                {/* Row 1: badge (fixed 20px) */}
                <div style={{ height: 20, marginBottom: 14 }}>
                  <span style={{ fontSize: 8, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '2px 6px', borderRadius: 4, backgroundColor: '#563BFF', color: 'white', display: 'inline-block' }}>
                    This card
                  </span>
                </div>
                {/* Row 2: image (fixed 58px) */}
                <div style={{ height: 58, marginBottom: 10 }}>
                  <div style={{ width: 90, height: 58, borderRadius: 6, overflow: 'hidden', backgroundColor: '#F0F0F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {(currentCard as any).cardMainImage?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={(currentCard as any).cardMainImage.url} alt={currentCard.cardName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      <span style={{ fontSize: 9, fontWeight: 700, color: '#9CA3AF' }}>
                        {typeof currentCard.bank === 'object' ? (currentCard.bank as any).name?.slice(0, 5).toUpperCase() : ''}
                      </span>
                    )}
                  </div>
                </div>
                {/* Row 3: name */}
                <p style={{ fontSize: 13, fontWeight: 800, color: '#1E1863', lineHeight: 1.25, margin: '0 0 4px' }}>{currentCard.cardName}</p>
                {/* Row 4: bank · price */}
                <p style={{ fontSize: 11, color: '#6B7280', margin: '0 0 8px' }}>
                  {typeof currentCard.bank === 'object' ? (currentCard.bank as any).name : ''}{(currentCard as any).price != null ? ` · $${(currentCard as any).price}/yr` : ''}
                </p>
                {/* Row 5: score + tooltip */}
                {(currentCard as any).score != null && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 22, fontWeight: 800, color: '#1E1863', lineHeight: 1 }}>
                      {Number((currentCard as any).score).toFixed(1)}
                      <span style={{ fontSize: 12, fontWeight: 400, color: '#9CA3AF' }}>/5</span>
                    </span>
                    <ScoreTooltip
                      score={Number((currentCard as any).score)}
                      breakdown={{
                        travel:     (currentCard as any).travelInsurance?.reviews?.score ?? null,
                        rental:     (currentCard as any).carRental?.reviews?.score ?? null,
                        protection: (currentCard as any).protection?.reviews?.score ?? null,
                      }}
                    />
                  </div>
                )}
              </th>

              {/* Comparison card columns */}
              {compCols.map((comp) => (
                <th key={comp.id} className="px-4 pt-4 pb-5 text-left" style={{ verticalAlign: 'top' }}>
                  {/* Row 1: spacer (fixed 20px, aligns with "This card" badge) */}
                  <div style={{ height: 20, marginBottom: 14 }} />
                  {/* Row 2: image (fixed 58px) with remove ✕ top-right */}
                  <div style={{ height: 58, marginBottom: 10 }}>
                    <div style={{ position: 'relative', width: 90, height: 58 }}>
                      <div style={{ width: 90, height: 58, borderRadius: 6, overflow: 'hidden', backgroundColor: '#F4F6FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {comp.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={comp.imageUrl} alt={comp.cardName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        ) : (
                          <span style={{ fontSize: 9, fontWeight: 700, color: '#9CA3AF' }}>{comp.bank.name.slice(0, 5).toUpperCase()}</span>
                        )}
                      </div>
                      <button
                        onClick={() => removeCard(String(comp.id))}
                        title="Remove"
                        style={{
                          position: 'absolute', top: -6, right: -6,
                          width: 18, height: 18, borderRadius: '50%',
                          backgroundColor: '#E5E7EB', border: 'none',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 9, color: '#6B7280', lineHeight: 1, padding: 0,
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#EF4444'; (e.currentTarget as HTMLButtonElement).style.color = 'white' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#E5E7EB'; (e.currentTarget as HTMLButtonElement).style.color = '#6B7280' }}
                      >✕</button>
                    </div>
                  </div>
                  {/* Row 3: name */}
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#1E1863', lineHeight: 1.25, margin: '0 0 4px' }}>{comp.cardName}</p>
                  {/* Row 4: bank · price */}
                  <p style={{ fontSize: 11, color: '#6B7280', margin: '0 0 8px' }}>
                    {comp.bank.name}{comp.price != null ? ` · $${comp.price}/yr` : ''}
                  </p>
                  {/* Row 5: score + tooltip */}
                  {comp.score != null && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#1E1863', lineHeight: 1 }}>
                        {Number(comp.score).toFixed(1)}
                        <span style={{ fontSize: 12, fontWeight: 400, color: '#9CA3AF' }}>/5</span>
                      </span>
                      <ScoreTooltip score={Number(comp.score)} />
                    </div>
                  )}
                </th>
              ))}

              {/* Placeholder column when fewer than 3 comp cards */}
              {compCols.length < 3 && (
                <th className="px-4 pt-4 pb-5 align-top" style={{ verticalAlign: 'top' }}>
                  {/* Same top spacer as comp cards for alignment */}
                  <div style={{ height: 20, marginBottom: 14 }} />
                  <button
                    ref={pickerAnchorRef}
                    onClick={() => {
                      const rect = pickerAnchorRef.current?.getBoundingClientRect()
                      if (rect) setPickerPos({ top: rect.bottom + 8, left: rect.left })
                      setShowPicker((v) => !v)
                      setPickerQuery('')
                    }}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                    title="Add a card to compare"
                  >
                    <div
                      style={{ width: 90, height: 58, borderRadius: 6, border: '1.5px dashed #D1D5DB', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'border-color 0.15s' }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#563BFF')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#D1D5DB')}
                    >
                      <span style={{ fontSize: 18, color: '#D1D5DB' }}>+</span>
                    </div>
                  </button>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {/* Hero rows (always visible) */}
            {HERO_ROWS.map((row, i) => renderRow(row, i, !expanded && i === HERO_ROWS.length - 1))}

            {/* Expanded rows */}
            {expanded && (
              <>
                <SectionRow label="✈️  Travel" colCount={colCount} />
                {TRAVEL_EXTRA.map((row, i) => renderRow(row, i, i === TRAVEL_EXTRA.length - 1))}

                <SectionRow label="🚗  Rental" colCount={colCount} />
                {RENTAL_EXTRA.map((row, i) => renderRow(row, i, i === RENTAL_EXTRA.length - 1))}

                <SectionRow label="🛡️  Protection" colCount={colCount} />
                {PROTECTION_EXTRA.map((row, i) => renderRow(row, i, i === PROTECTION_EXTRA.length - 1))}
              </>
            )}
          </tbody>
        </table>
      </div>

      {/* Picker dropdown — fixed, anchored to the + button in the header */}
      {showPicker && pickerPos && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 9998 }} onClick={() => setShowPicker(false)} />
          <div style={{
            position: 'fixed', top: pickerPos.top, left: pickerPos.left,
            width: 300, zIndex: 9999, borderRadius: 12,
            border: '1.5px solid #E8EDF5', backgroundColor: 'white',
            boxShadow: '0 8px 24px rgba(12,37,67,0.14)',
          }}>
            <div style={{ padding: 8, borderBottom: '1px solid #F0F3F9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, backgroundColor: '#F4F6FA' }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round">
                  <circle cx="6.5" cy="6.5" r="4.5" /><path d="M10 10l3 3" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  placeholder="Search card or bank…"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 12, color: '#1E1863' }}
                />
              </div>
            </div>
            <div style={{ maxHeight: 280, overflowY: 'auto' }}>
              {pickerCards.length === 0 ? (
                <p style={{ padding: '12px 16px', fontSize: 12, color: '#9CA3AF', textAlign: 'center' }}>No cards found</p>
              ) : pickerCards.map((card) => (
                <button
                  key={card.id}
                  onClick={() => addCard(String(card.id))}
                  style={{ width: '100%', textAlign: 'left', padding: '8px 12px', border: 'none', borderBottom: '1px solid #F0F3F9', background: 'none', cursor: 'pointer' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F4F6FA')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <p style={{ fontSize: 10, color: '#9CA3AF', margin: 0 }}>{card.bank.name}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#1E1863' }}>{card.cardName}</span>
                    {card.price != null && <span style={{ fontSize: 11, color: '#9CA3AF' }}>${card.price}/yr</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Footer */}
      <div style={{ padding: '14px 20px 16px', borderTop: '1px solid #F0F3F9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
          <button
            onClick={() => setExpanded((v) => !v)}
            style={{ fontSize: 12, fontWeight: 600, color: '#563BFF', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            {expanded ? `▲ Show fewer` : `▼ See all ${totalRows} guarantees`}
          </button>
        </div>

        {/* Bottom row: legend + source */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            {[
              { dot: '#16a34a', label: 'Strong' },
              { dot: '#F59E0B', label: 'Limited / misleading' },
              { dot: '#EF4444', label: 'Not covered' },
            ].map((l) => (
              <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#6B7280' }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: l.dot, display: 'inline-block' }} />
                {l.label}
              </span>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#9CA3AF', margin: 0 }}>
            Data verified against each card's Guide to Benefits, May 2026.
          </p>
        </div>
      </div>
    </div>
  )
}

export default SideBySideBlock
