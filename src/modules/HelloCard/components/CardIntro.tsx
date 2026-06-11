'use client'

import React, { useMemo } from 'react'
import Image from 'next/image'
import { useTranslations } from '../compat/i18n'
import { useCurrentCard } from './providers/CurrentCardProvider'
import { useHelloCardAppSettings } from './providers/HelloCardAppSettingsProvider'
import { createCopyResolver } from '../compat/resolveCopy'
import type { Card } from '../compat/types'
import type { TabKey } from '../types'

function getTabSummary(card: Card, tab: TabKey): string | null | undefined {
  const map = {
    travelInsurance: card.travelInsurance,
    carRental: card.carRental,
    winterSports: card.winterSports,
    protection: card.protection,
  }
  return map[tab]?.reviews?.summary
}

type Props = {
  activeTab: TabKey
}

const CardIntro = ({ activeTab }: Props) => {
  const { currentCard } = useCurrentCard()
  const appSettings = useHelloCardAppSettings()
  const t = useTranslations('HelloCard')
  const copy = useMemo(() => createCopyResolver(appSettings, t), [appSettings, t])

  if (!currentCard) return null

  const cardName = currentCard.cardName
  const summary = getTabSummary(currentCard, activeTab)

  const ourVerdictLabel = copy('general.ourVerdictLabel')
  const tabLabel = copy(`tabs.${activeTab}.label`)
  const headline = copy('sectionLabels.expertReviewTitle', { cardName, tabLabel })
  const expertOpinionLabel = copy('sectionLabels.reviewSectionTag')
  const expertBio = copy('sectionLabels.authorFunction')

  return (
    <div className="p-8 flex flex-col gap-5">

      {/* Eyebrow + Headline — tight 6px gap */}
      <div className="flex flex-col gap-[6px]">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.1em] leading-none"
          style={{ color: '#563BFF' }}
        >
          {ourVerdictLabel} · {tabLabel}
        </p>

        <h2
          style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.15, color: 'rgb(30, 24, 99)', letterSpacing: '-0.02em', margin: 0 }}
        >
          {headline}
        </h2>
      </div>

      {/* Expert attribution */}
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <Image
          src="/images/pauline-laurore.png"
          alt="Pauline Laurore"
          width={36}
          height={36}
          className="rounded-full object-cover flex-shrink-0"
        />
        <div className="flex flex-col gap-[2px]">
          <p style={{ fontSize: '10px', fontWeight: 800, color: 'rgb(86, 59, 255)', textTransform: 'uppercase', letterSpacing: '0.14em', margin: 0 }}>
            {expertOpinionLabel} · Pauline Laurore
          </p>
          <p style={{ fontSize: '12px', color: 'rgb(139, 149, 167)', margin: 0 }}>
            {expertBio}
          </p>
        </div>
      </div>

      {/* Summary body */}
      {summary && (
        <p style={{ fontSize: '14px', lineHeight: 1.75, color: '#0C2543', margin: 0 }}>
          {summary}
        </p>
      )}

    </div>
  )
}

export default CardIntro
