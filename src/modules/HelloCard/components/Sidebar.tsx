'use client'

import React from 'react'
import { useCurrentCard } from './providers/CurrentCardProvider'
import type { TabKey } from '../types'

type Props = {
  activeTab: TabKey
  ctaUrl?: string
}

const Sidebar = ({ activeTab, ctaUrl }: Props) => {
  const { currentCard } = useCurrentCard()
  if (!currentCard) return null

  const cardName = currentCard.cardName
  const price = currentCard.price
  const score = currentCard.score

  const tabLabels: Record<TabKey, string> = {
    travelInsurance: 'Travel Insurance',
    carRental: 'Car Rental',
    winterSports: 'Winter Sports',
    protection: 'Protection',
  }

  const tabData = currentCard?.[activeTab as string] ?? null
  const tabScore = tabData?.reviews?.score ?? null
  const tabSummary = tabData?.reviews?.summary ?? null

  return (
    <div
      className="flex flex-col gap-4"
      style={{ position: 'sticky', top: 88 }}
    >
      {/* Score card */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'linear-gradient(135deg, #14094F 0%, #2A1280 100%)',
          border: '1px solid rgba(86,59,255,0.3)',
        }}
      >
        <p
          style={{
            fontSize: 10,
            fontWeight: 800,
            color: 'rgba(255,255,255,0.55)',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            margin: '0 0 6px',
          }}
        >
          {tabLabels[activeTab]} Score
        </p>
        <div className="flex items-baseline gap-1 mb-3">
          <span
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: '#fff',
              lineHeight: 1,
            }}
          >
            {tabScore != null ? tabScore.toFixed(1) : score != null ? score.toFixed(1) : '—'}
          </span>
          <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>/5</span>
        </div>
        {tabSummary && (
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, margin: 0 }}>
            {tabSummary.slice(0, 180)}{tabSummary.length > 180 ? '…' : ''}
          </p>
        )}
      </div>

      {/* CTA block (only if ctaUrl is provided) */}
      {ctaUrl && (
        <div
          className="rounded-2xl p-5"
          style={{
            background: '#fff',
            border: '1.5px solid #E8EDF5',
            boxShadow: '0 1px 3px rgba(12,37,67,0.06)',
          }}
        >
          <p
            style={{
              fontSize: 10,
              fontWeight: 800,
              color: '#563BFF',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              margin: '0 0 6px',
            }}
          >
            Travel Insurance that picks up exactly where your card stops.
          </p>
          <p style={{ fontSize: 15, fontWeight: 800, color: '#0C2543', margin: '0 0 14px' }}>
            Cover what your card leaves out
          </p>
          <a
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              width: '100%',
              padding: '12px 16px',
              borderRadius: 12,
              background: 'rgb(86,59,255)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
              textAlign: 'center',
              textDecoration: 'none',
            }}
          >
            Complete my card coverage →
          </a>
          <p style={{ fontSize: 10, color: '#9CA3AF', textAlign: 'center', marginTop: 8, marginBottom: 0 }}>
            No commitment · Compare 15+ insurers
          </p>
        </div>
      )}

      {/* Card info */}
      <div
        className="rounded-2xl p-4"
        style={{
          background: '#F4F6FA',
          border: '1px solid #E8EDF5',
        }}
      >
        <p style={{ fontSize: 11, color: '#8B95A7', margin: '0 0 2px' }}>Annual fee</p>
        <p style={{ fontSize: 18, fontWeight: 800, color: '#0C2543', margin: 0 }}>
          {price != null ? `$${price}/yr` : 'N/A'}
        </p>
        <p style={{ fontSize: 11, color: '#8B95A7', marginTop: 6, marginBottom: 0 }}>
          {cardName}
        </p>
      </div>
    </div>
  )
}

export default Sidebar
