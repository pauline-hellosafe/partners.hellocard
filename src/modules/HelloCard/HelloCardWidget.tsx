'use client'

/**
 * HelloCardWidget — embeddable card coverage widget for partners.hellocard.
 * Uses the exact same components as hellosafe.com/credit-card-insurance.
 *
 * Data flow:
 *  1. allCards (server-fetched) populates the card selector
 *  2. On card select, fetches full card data from /api/v1/card?slug=...
 *  3. Passes card data to CurrentCardProvider → all child components read from context
 */

import React, { useState, useCallback, useTransition } from 'react'
import { CurrentCardProvider } from './components/providers/CurrentCardProvider'
import { HelloCardAppSettingsProvider } from './components/providers/HelloCardAppSettingsProvider'
import { ComparisonDataProvider } from './components/providers/ComparisonDataProvider'
import CardHero from './components/CardHero'
import TabsBar from './components/TabsBar'
import CardIntro from './components/CardIntro'
import ProsConsBlock from './components/ProsConsBlock'
import GuaranteesBlock from './components/GuaranteesBlock'
import SideBySideBlock from './components/SideBySideBlock'
import Sidebar from './components/Sidebar'
import type { TabKey } from './types'

// ── Types ─────────────────────────────────────────────────────────────────────

export type SimpleCardOption = {
  slug: string
  name: string
  bankId: string
  bankName: string
  network: string | null
}

type Props = {
  allCards: SimpleCardOption[]
  /** Optional pre-selected slug */
  initialSlug?: string
  /** CTA URL shown in the sidebar — leave empty to hide the CTA block */
  ctaUrl?: string
}

// ── Grouped card selector ─────────────────────────────────────────────────────

function groupByBank(cards: SimpleCardOption[]): Map<string, SimpleCardOption[]> {
  const map = new Map<string, SimpleCardOption[]>()
  for (const c of cards) {
    const k = c.bankName || 'Other'
    if (!map.has(k)) map.set(k, [])
    map.get(k)!.push(c)
  }
  return new Map([...map.entries()].sort((a, b) => a[0].localeCompare(b[0])))
}

// ── Main Widget ───────────────────────────────────────────────────────────────

export default function HelloCardWidget({ allCards, initialSlug, ctaUrl = '' }: Props) {
  const [selectedSlug, setSelectedSlug] = useState<string>(initialSlug ?? '')
  const [cardData, setCardData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabKey>('travelInsurance')
  const [bankFilter, setBankFilter] = useState('')

  const grouped = groupByBank(allCards)
  const bankNames = [...grouped.keys()]

  const loadCard = useCallback(async (slug: string) => {
    if (!slug) { setCardData(null); return }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/v1/card?slug=${encodeURIComponent(slug)}`)
      if (!res.ok) throw new Error('Card not found')
      const data = await res.json()
      setCardData(data)
      // Switch to first available tab
      const tabs: TabKey[] = ['travelInsurance', 'carRental', 'winterSports', 'protection']
      const firstTab = tabs.find((t) => (data?.sections?.[t]?.features?.length ?? 0) > 0)
      if (firstTab) setActiveTab(firstTab)
    } catch (e: any) {
      setError(e.message ?? 'Failed to load card')
      setCardData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSlugChange = useCallback((slug: string) => {
    setSelectedSlug(slug)
    loadCard(slug)
  }, [loadCard])

  // Build a Card-like object from our API response so the travel components work
  const cardForProvider = cardData ? {
    id:              cardData.slug, // id not critical here
    slug:            cardData.slug,
    cardName:        cardData.name,
    bank:            { id: 0, slug: '', name: cardData.bank, country: 'US' },
    cardMainImage:   cardData.imageUrl ? { url: cardData.imageUrl, thumbnailURL: cardData.imageUrl } : null,
    network:         cardData.network,
    price:           null, // not in our API yet
    currency:        'USD',
    score:           cardData.score ?? null,
    seo:             null,
    // Section data — merge sections into the card root so components can read card.travelInsurance etc.
    ...(cardData.sections ?? {}),
    radarScores:     cardData.radarScores ?? null,
  } : null

  return (
    // appSettings = null → copy resolver falls back to EN JSON translations
    <HelloCardAppSettingsProvider helloCardAppSettings={null as any}>
      <ComparisonDataProvider comparisonCards={[]}>
        {/* ── Card selector ─────────────────────────────────────────── */}
        <div
          className="bg-white rounded-2xl p-4 mb-4 flex flex-col sm:flex-row gap-3"
          style={{ border: '1px solid #E8EDF5', boxShadow: '0 1px 2px rgba(12,37,67,0.04)' }}
        >
          <select
            value={bankFilter}
            onChange={(e) => setBankFilter(e.target.value)}
            className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">All banks</option>
            {bankNames.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={selectedSlug}
            onChange={(e) => handleSlugChange(e.target.value)}
            className="flex-[2] rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Select a card…</option>
            {(bankFilter
              ? (grouped.get(bankFilter) ?? [])
              : allCards
            ).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.bankName ? `${c.bankName} · ` : ''}{c.name}
              </option>
            ))}
          </select>
        </div>

        {/* ── Loading / Error ────────────────────────────────────────── */}
        {loading && (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-400" style={{ border: '1px solid #E8EDF5' }}>
            Loading card data…
          </div>
        )}
        {error && (
          <div className="bg-white rounded-2xl p-6 text-center text-sm text-red-500" style={{ border: '1px solid #FEE2E2' }}>
            {error}
          </div>
        )}

        {/* ── Empty state ────────────────────────────────────────────── */}
        {!loading && !error && !cardData && (
          <div className="bg-white rounded-2xl p-8 text-center" style={{ border: '1px solid #E8EDF5' }}>
            <p className="text-gray-400 text-sm">Select a card above to view its insurance analysis.</p>
          </div>
        )}

        {/* ── Card view ─────────────────────────────────────────────── */}
        {!loading && !error && cardData && (
          <CurrentCardProvider currentCard={cardForProvider} onCardChange={handleSlugChange}>
            <div className="flex flex-col gap-5 w-full">
              <CardHero />
              <TabsBar activeTab={activeTab} onTabChange={setActiveTab} />

              {/* Two-column layout */}
              <div
                className="flex flex-col md:grid gap-5"
                style={{ gridTemplateColumns: '1fr 320px', alignItems: 'flex-start' }}
              >
                {/* Main content */}
                <div className="flex flex-col gap-5 w-full min-w-0 overflow-hidden">
                  <div
                    className="bg-white rounded-2xl"
                    style={{ border: '1px solid #E8EDF5', boxShadow: '0 1px 2px rgba(12,37,67,0.04)' }}
                  >
                    <CardIntro activeTab={activeTab} />
                    <ProsConsBlock activeTab={activeTab} />
                  </div>
                  <GuaranteesBlock activeTab={activeTab} />
                  <SideBySideBlock />
                </div>

                {/* Sidebar */}
                <Sidebar activeTab={activeTab} ctaUrl={ctaUrl} />
              </div>
            </div>
          </CurrentCardProvider>
        )}
      </ComparisonDataProvider>
    </HelloCardAppSettingsProvider>
  )
}
