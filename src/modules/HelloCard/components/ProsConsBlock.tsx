'use client'

import React, { useMemo } from 'react'
import { useTranslations } from '../compat/i18n'
import { AlertTriangle, CheckCircle } from 'lucide-react'
import { useCurrentCard } from './providers/CurrentCardProvider'
import { useHelloCardAppSettings } from './providers/HelloCardAppSettingsProvider'
import { createCopyResolver } from '../compat/resolveCopy'
import type { Card } from '../compat/types'
import type { TabKey } from '../types'

function getTabReviews(card: Card, tab: TabKey) {
  const tabData = {
    travelInsurance: card.travelInsurance,
    carRental: card.carRental,
    winterSports: card.winterSports,
    protection: card.protection,
  }[tab]
  return tabData?.reviews ?? null
}

function parseLines(text: string | null | undefined): string[] {
  if (!text) return []
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
}

type Props = {
  activeTab: TabKey
}

const ProsConsBlock = ({ activeTab }: Props) => {
  const { currentCard } = useCurrentCard()
  const appSettings = useHelloCardAppSettings()
  const t = useTranslations('HelloCard')
  const copy = useMemo(() => createCopyResolver(appSettings, t), [appSettings, t])

  if (!currentCard) return null

  const reviews = getTabReviews(currentCard, activeTab)
  const cons = parseLines(reviews?.cons)
  const pros = parseLines(reviews?.pros)

  if (cons.length === 0 && pros.length === 0) return null

  const hasCons = cons.length > 0
  const hasPros = pros.length > 0

  const prosLabel = copy('sectionLabels.usersReviewsWhatWorkedTitle')
  const consLabel = copy('sectionLabels.usersReviewsWhatDidntTitle')

  return (
    <div>
      {/* Separator */}
      <div className="mx-8 border-t border-[#E8EDF5]" />

      {/* Panels */}
      <div className="p-6 flex flex-col md:flex-row gap-3">

        {/* Pros — left, mint green */}
        {hasPros && (
          <div className="flex-1 rounded-xl p-5" style={{ background: '#EDFAF2' }}>
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="flex-shrink-0" style={{ width: 14, height: 14, color: '#166534' }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#166534', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
                {prosLabel}
              </span>
            </div>
            <ul className="flex flex-col gap-3">
              {pros.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle className="flex-shrink-0" style={{ width: 14, height: 14, color: '#166534', marginTop: 3 }} />
                  <span style={{ fontSize: '14px', color: '#1E293B', lineHeight: 1.5 }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Cons — right, warm cream */}
        {hasCons && (
          <div className="flex-1 rounded-xl p-5" style={{ background: '#FEF9ED' }}>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="flex-shrink-0" style={{ width: 14, height: 14, color: '#92400E' }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
                {consLabel}
              </span>
            </div>
            <ul className="flex flex-col gap-3">
              {cons.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <AlertTriangle className="flex-shrink-0" style={{ width: 14, height: 14, color: '#92400E', marginTop: 3 }} />
                  <span style={{ fontSize: '14px', color: '#1E293B', lineHeight: 1.5 }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

      </div>
    </div>
  )
}

export default ProsConsBlock
