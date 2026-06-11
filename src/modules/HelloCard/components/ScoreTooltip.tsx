'use client'

import React, { useState } from 'react'

// ─── Score methodology tooltip ─────────────────────────────────────────────────
// Shows on hover next to any score. Explains what brings a score up or down.

type Props = {
  score: number
  breakdown?: {
    travel?: number | null
    rental?: number | null
    protection?: number | null
  }
}

export function ScoreTooltip({ score, breakdown }: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {/* Info icon */}
      <span
        style={{
          display:        'inline-flex',
          alignItems:     'center',
          justifyContent: 'center',
          width:          14,
          height:         14,
          borderRadius:   '50%',
          border:         '1.5px solid #C4CAD4',
          fontSize:       9,
          fontWeight:     700,
          color:          '#9CA3AF',
          cursor:         'default',
          userSelect:     'none',
          flexShrink:     0,
        }}
      >
        ?
      </span>

      {/* Tooltip bubble */}
      {visible && (
        <div
          style={{
            position:        'absolute',
            bottom:          '100%',
            right:           0,
            marginBottom:    8,
            width:           190,
            backgroundColor: 'rgb(30,24,99)',
            borderRadius:    10,
            padding:         '10px 12px',
            zIndex:          9999,
            boxShadow:       '0 4px 16px rgba(0,0,0,0.18)',
            pointerEvents:   'none',
          }}
        >
          {/* Arrow */}
          <div style={{
            position:        'absolute',
            top:             '100%',
            left:            '50%',
            transform:       'translateX(-50%)',
            width:           0,
            height:          0,
            borderLeft:      '6px solid transparent',
            borderRight:     '6px solid transparent',
            borderTop:       '6px solid rgb(30,24,99)',
          }} />

          {/* Score */}
          <p style={{ fontSize: 13, fontWeight: 800, color: 'white', margin: '0 0 6px' }}>
            {score.toFixed(1)}<span style={{ fontSize: 10, fontWeight: 400, color: 'rgba(255,255,255,0.6)' }}>/5</span>
          </p>

          {/* Dimension breakdown if available */}
          {breakdown && (
            <div style={{ marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {breakdown.travel   != null && <ScoreRow label="Travel"     value={breakdown.travel} />}
              {breakdown.rental   != null && <ScoreRow label="Rental"     value={breakdown.rental} />}
              {breakdown.protection != null && <ScoreRow label="Protection" value={breakdown.protection} />}
            </div>
          )}

          {/* Methodology note */}
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', margin: 0, lineHeight: 1.5 }}>
            5 = excellent limits, no restrictions.
            Deductions for exclusions, conditions, and deductibles.
          </p>
        </div>
      )}
    </span>
  )
}

function ScoreRow({ label, value }: { label: string; value: number }) {
  const color = value >= 4 ? '#4ade80' : value >= 2.5 ? '#fbbf24' : '#f87171'
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)' }}>{label}</span>
      <span style={{ fontSize: 10, fontWeight: 700, color }}>{value.toFixed(1)}</span>
    </div>
  )
}
