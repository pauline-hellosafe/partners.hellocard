'use client'

import React, { useState } from 'react'
import { ChevronDown, AlertTriangle, Check, X } from 'lucide-react'
import formatCurrency from '../compat/formatCurrency'

export type GuaranteeStatus = 'covered' | 'insufficient' | 'notCovered'

export type GuaranteeCardData = {
  featureKey: string
  label: string
  status: GuaranteeStatus
  value: number | null | undefined
  isActualCosts?: boolean
  recommendedValue: number | null | undefined
  tag1?: string | null
  tag2?: string | null
  description: string | null | undefined       // body paragraph
  franchiseValue?: number | null               // deductible
  franchiseDisplayText?: string | null
  inclusions?: string | null                   // one per line → "What's covered"
  conditions: string | null | undefined        // amber warning box
  exclusions?: string | null                   // one per line → "What's not covered"
  note?: string | null
  currency: string
  formatLocale: string
  actualCostsLabel: string
  recommendedLabel: string
  statusLabel: string
  franchiseLabel: string
  noFranchiseLabel: string
  coveredReasonsLabel: string
  notCoveredReasonsLabel: string
  excellentLabel: string
  isLast?: boolean
}

// ─── Colour maps ──────────────────────────────────────────────────────────────

const BADGE: Record<GuaranteeStatus, { bg: string; color: string; border: string; fontSize: number; fontWeight: number; letterSpacing: string; lineHeight: number }> = {
  covered:     { bg: 'rgb(230, 248, 242)', color: 'rgb(15, 122, 92)',  border: '1px solid rgb(157, 229, 201)', fontSize: 12, fontWeight: 700, letterSpacing: '-0.005em', lineHeight: 1 },
  insufficient: { bg: 'rgb(255, 244, 229)', color: 'rgb(161, 74, 0)',  border: '1px solid rgb(255, 214, 153)', fontSize: 12, fontWeight: 700, letterSpacing: '-0.005em', lineHeight: 1 },
  notCovered:  { bg: 'rgb(253, 237, 234)', color: 'rgb(178, 46, 15)', border: '1px solid rgb(248, 185, 172)', fontSize: 12, fontWeight: 700, letterSpacing: '-0.005em', lineHeight: 1 },
}

// Notes are almost always caveats/warnings — never positive confirmations.
// covered   → amber caution  (important limitation on an otherwise covered benefit)
// others    → red alert      (not covered or misleading)
const ALERT: Record<GuaranteeStatus, { bg: string; color: string }> = {
  covered:      { bg: 'rgb(255, 251, 235)', color: 'rgb(146, 96, 0)'  },   // amber
  insufficient:  { bg: 'rgb(253, 237, 234)', color: 'rgb(178, 46, 15)' },  // red
  notCovered:    { bg: 'rgb(253, 237, 234)', color: 'rgb(178, 46, 15)' },  // red
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function formatNumber(value: number, currency: string, locale: string): string {
  return formatCurrency(value, locale, currency || 'EUR')
}

// ─── Component ────────────────────────────────────────────────────────────────

const GuaranteeCard = ({
  label,
  status,
  value,
  isActualCosts = false,
  recommendedValue,
  tag1,
  tag2,
  description,
  franchiseValue,
  franchiseDisplayText,
  inclusions,
  conditions,
  exclusions,
  note,
  currency,
  formatLocale,
  actualCostsLabel,
  recommendedLabel,
  statusLabel,
  franchiseLabel,
  noFranchiseLabel,
  coveredReasonsLabel,
  notCoveredReasonsLabel,
  excellentLabel,
  isLast = false,
}: GuaranteeCardData) => {
  const [open, setOpen] = useState(false)

  const showFranchise = franchiseValue != null && franchiseDisplayText !== 'notAvailable'
  const inclusionLines = inclusions ? inclusions.split('\n').filter(Boolean) : []
  const exclusionLines = exclusions ? exclusions.split('\n').filter(Boolean) : []

  // Always expandable — deductible is shown for every feature when open
  const hasDetails = true

  const badge = BADGE[status]
  const alert = ALERT[status]

  const valueDisplay = isActualCosts
    ? actualCostsLabel
    : value != null
    ? formatNumber(value as number, currency, formatLocale)
    : null

  const subtitle = [tag1, tag2].filter(Boolean).join(' · ')

  return (
    <div className={!isLast ? 'border-b border-[#E8EDF5]' : ''} style={{ background: open ? 'rgb(250, 250, 253)' : 'white' }}>

      {/* ── Main row ── */}
      <div
        className="grid grid-cols-[1fr_auto_auto] md:grid-cols-[1.5fr_140px_1.4fr_24px] gap-4 md:gap-5 px-4 py-[14px] md:px-6 md:py-[18px]"
        style={{ width: '100%', border: '0px', cursor: 'pointer', textAlign: 'left', alignItems: 'center' }}
        onClick={() => setOpen((o) => !o)}
      >
        {/* Col 1 — feature name + subtitle + value (mobile only) */}
        <div className="min-w-0">
          <p style={{ fontSize: 15, fontWeight: 700, color: 'rgb(12, 37, 67)', letterSpacing: '-0.01em' }}>{label}</p>
          {subtitle && (
            <p style={{ fontSize: 13, color: 'rgb(139, 149, 167)', fontWeight: 500, letterSpacing: '-0.005em' }}>{subtitle}</p>
          )}
          {valueDisplay && (
            <p className="md:hidden text-sm font-bold text-[#0C2543] mt-0.5">{valueDisplay}</p>
          )}
        </div>

        {/* Col 2 — status badge */}
        <div>
          <span
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 999, background: badge.bg, color: badge.color, border: badge.border, fontSize: badge.fontSize, fontWeight: badge.fontWeight, letterSpacing: badge.letterSpacing, lineHeight: badge.lineHeight, whiteSpace: 'nowrap' }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: badge.color, flexShrink: 0 }} />
            {statusLabel}
          </span>
        </div>

        {/* Col 3 — value (desktop only) */}
        <div className="hidden md:block">
          {valueDisplay && (
            <p className="text-sm font-bold text-[#0C2543] whitespace-nowrap">{valueDisplay}</p>
          )}
        </div>

        {/* Col 4 — chevron */}
        <div className="flex items-center justify-center">
          <ChevronDown
            className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
            style={{ color: '#94A3B8' }}
          />
        </div>
      </div>

      {/* ── Note — always visible for any status ── */}
      {note && (
        <div className="px-4 pb-[14px] md:px-6 md:pb-4">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 10, background: alert.bg, color: alert.color, fontSize: 13, fontWeight: 500, lineHeight: 1.5 }}>
            <AlertTriangle style={{ width: 13, height: 13, flexShrink: 0, marginTop: 2, color: alert.color }} />
            <span>{note}</span>
          </div>
        </div>
      )}

      {/* ── All open content — single container with consistent gaps ── */}
      {open && (
        <div className="px-4 pb-4 md:px-6 md:pb-5 flex flex-col gap-3">


          {/* Deductible — always first */}
          <p style={{ fontSize: 13, color: 'rgb(75, 90, 110)' }}>
            {franchiseLabel}:{' '}
            <span style={{ color: 'rgb(30, 24, 99)', fontWeight: 700 }}>
              {showFranchise ? formatNumber(franchiseValue as number, currency, formatLocale) : noFranchiseLabel}
            </span>
          </p>

          {/* Body description */}
          {description && (
            <p className="text-sm leading-relaxed" style={{ color: '#475569' }}>
              {description}
            </p>
          )}

          {/* What's covered + What's not covered */}
          {(inclusionLines.length > 0 || exclusionLines.length > 0) && (
            <div style={{ border: '1px solid rgb(239, 239, 245)', borderRadius: 12, overflow: 'hidden', background: 'rgb(255, 255, 255)' }}>

              {/* Inclusions */}
              {inclusionLines.length > 0 && (
                <div style={{ padding: '14px 18px', borderBottom: exclusionLines.length > 0 ? '1px solid rgb(239, 239, 245)' : '0px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgb(15, 122, 92)' }}>
                    <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'rgb(230, 248, 242)', color: 'rgb(15, 122, 92)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <Check style={{ width: 10, height: 10 }} />
                    </span>
                    {coveredReasonsLabel}
                  </div>
                  <ul className="flex flex-col gap-1">
                    {inclusionLines.map((line, i) => (
                      <li key={i} style={{ position: 'relative', paddingLeft: 16, fontSize: 13, color: 'rgb(12, 37, 67)', lineHeight: 1.55 }}>
                        <span style={{ position: 'absolute', left: 0, top: 7, width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Exclusions */}
              {exclusionLines.length > 0 && (
                <div style={{ padding: '14px 18px', borderBottom: '0px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgb(178, 46, 15)' }}>
                    <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'rgb(253, 237, 234)', color: 'rgb(178, 46, 15)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <X style={{ width: 10, height: 10 }} />
                    </span>
                    {notCoveredReasonsLabel}
                  </div>
                  <ul className="flex flex-col gap-1">
                    {exclusionLines.map((line, i) => (
                      <li key={i} style={{ position: 'relative', paddingLeft: 16, fontSize: 13, color: 'rgb(12, 37, 67)', lineHeight: 1.55 }}>
                        <span style={{ position: 'absolute', left: 0, top: 7, width: 6, height: 6, borderRadius: '50%', background: '#DC2626' }} />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          )}

          {/* Recommended value */}
          {recommendedValue != null && (
            <p className="text-xs" style={{ color: '#94A3B8' }}>
              {recommendedLabel}: {formatCurrency(recommendedValue, formatLocale, currency || 'EUR')}
            </p>
          )}

        </div>
      )}

    </div>
  )
}

export default GuaranteeCard
