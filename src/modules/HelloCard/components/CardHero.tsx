'use client'

import React, { useMemo } from 'react'
import { useTranslations, useLocale } from '../compat/i18n'
import { Car, Mountain, Plane, Shield, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCurrentCard } from './providers/CurrentCardProvider'
import { useHelloCardAppSettings } from './providers/HelloCardAppSettingsProvider'
import { createCopyResolver } from '../compat/resolveCopy'
import { TAB_KEYS, type TabKey } from '../types'
import formatCurrency from '../compat/formatCurrency'
import CardIllustration from './CardIllustration'

const TAB_ICONS: Record<TabKey, LucideIcon> = {
  travelInsurance: Plane,
  carRental: Car,
  winterSports: Mountain,
  protection: Shield,
}

function getScoreColor(score: number | null | undefined): string {
  if (score == null) return 'rgba(255,255,255,0.25)'
  if (score >= 4) return '#20C997'
  if (score >= 3) return '#FFBC0F'
  if (score >= 2) return '#F97316'
  return '#EF4444'
}

function StarRating({ score }: { score: number | null | undefined }) {
  if (score == null) return null
  const pct = (score / 5) * 100
  return (
    <div className="relative flex leading-none select-none" style={{ fontSize: '11px' }}>
      <span className="text-white/20 tracking-tight">★★★★★</span>
      <span
        className="absolute inset-0 overflow-hidden whitespace-nowrap tracking-tight"
        style={{ width: `${pct}%`, color: 'rgb(255,112,73)' }}
      >
        ★★★★★
      </span>
    </div>
  )
}

const CardHero = () => {
  const { currentCard } = useCurrentCard()
  const appSettings = useHelloCardAppSettings()
  const t = useTranslations('HelloCard')
  const locale = useLocale()
  const copy = useMemo(() => createCopyResolver(appSettings, t), [appSettings, t])

  if (!currentCard) return null

  const bank = typeof currentCard.bank === 'object' ? currentCard.bank : null
  const bankName = bank?.name ?? null
  const bankImageUrl =
    bank?.image != null && typeof bank.image === 'object'
      ? (bank.image as import('../compat/types').Media).url ?? null
      : null
  const cardImageUrl = (() => {
    const main = (currentCard as any).cardMainImage
    if (main != null && typeof main === 'object' && typeof main.url === 'string') return main.url
    const img = (currentCard as any).image
    if (img != null && typeof img === 'object' && typeof img.url === 'string') return img.url
    return null
  })()
  const priceCurrency = (currentCard as any).currency ?? 'EUR'
  const cardName = currentCard.cardName
  const network = (currentCard as any).network as string | null | undefined
  const price = currentCard.price
  const pricePerYearLabel = copy('general.pricePerYearLabel')
  const insurerName =
    currentCard.insurer != null && typeof currentCard.insurer === 'object'
      ? (currentCard.insurer as any).name as string
      : null

  const seoH1 = (currentCard as any).seo?.h1 as string | null | undefined

  const heroBadge = copy('sectionLabels.heroBadge')
  const titleBefore = copy('hero.titleBefore')
  const titleAfter = copy('hero.titleAfter')

  const tabScores = TAB_KEYS.map((key) => ({
    key,
    label: copy(`tabs.${key}.label`),
    score: (currentCard as any)[key]?.reviews?.score as number | null | undefined,
  }))

  const scoredTabs = tabScores.filter((tab) => tab.score != null)
  const bestTab = scoredTabs.length > 0
    ? scoredTabs.reduce((a, b) => ((a.score ?? 0) >= (b.score ?? 0) ? a : b))
    : null
  const worstTab = scoredTabs.length > 0
    ? scoredTabs.reduce((a, b) => ((a.score ?? 10) <= (b.score ?? 10) ? a : b))
    : null
  const hasStrong = bestTab != null && (bestTab.score ?? 0) >= 8
  const hasGap = worstTab != null && worstTab !== bestTab && (worstTab.score ?? 10) < 6

  const autoTag = [
    hasStrong && bestTab ? `Strong ${bestTab.label}.` : null,
    hasGap && worstTab ? `${worstTab.label} gap.` : null,
  ].filter(Boolean).join(' ')

  const subtitleParts: React.ReactNode[] = []
  if (bankName) subtitleParts.push(<b key="bank" style={{ color: '#FFFFFF', fontWeight: 700 }}>{bankName}</b>)
  if (price != null) subtitleParts.push(<span key="price">{formatCurrency(price, locale, priceCurrency)}{pricePerYearLabel}</span>)
  if (network) subtitleParts.push(<span key="network">{network}</span>)
  if (insurerName) subtitleParts.push(<span key="insurer">{insurerName}</span>)

  return (
    <div
      className="relative overflow-hidden rounded-2xl px-5 py-6 md:px-7 md:py-6"
      style={{ background: 'linear-gradient(120deg, #14094F 0%, #2A1280 50%, #3D1FA8 100%)' }}
    >
      {/* Right-side radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 90% at 100% 50%, rgba(100,60,220,0.4) 0%, transparent 65%)' }}
      />

      <div className="relative flex items-center gap-8">
        {/* ── Left content ── */}
        <div className="flex-1 min-w-0 md:[flex:13] flex flex-col gap-3">

          {/* Badge */}
          {heroBadge && (
            <span
              style={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                width: 'fit-content',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 9px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: 'rgb(255, 255, 255)',
                fontSize: '10px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              <ShieldCheck className="w-3 h-3" />
              {heroBadge}
            </span>
          )}

          {/* H1 — uses seo.h1 when set, falls back to auto-generated template */}
          <h1 className="font-black text-white text-2xl md:text-[36px]" style={{ lineHeight: '1.1' }}>
            {seoH1 ? seoH1 : (
              <>
                {titleBefore}{' '}
                <span style={{ color: '#FFB39A' }}>{cardName}</span>{' '}
                <span style={{ color: '#FFB39A' }}>{bankName}</span>{' '}
                {titleAfter}
              </>
            )}
          </h1>

          {/* Subtitle row: bank · price · network · insurer */}
          {subtitleParts.length > 0 && (
            <p className="flex items-center flex-wrap text-white/55 font-medium" style={{ fontSize: '12px' }}>
              {subtitleParts.map((part, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span style={{ color: 'rgba(255,255,255,0.3)', margin: '0 4px' }}>·</span>}
                  {part}
                </React.Fragment>
              ))}
            </p>
          )}

          {/* Score box */}
          <div
            className={`self-start ${scoredTabs.length > 0 ? 'w-full md:w-[65%]' : 'w-fit'}`}
            style={{
              padding: '12px 14px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(255, 112, 73, 0.16), rgba(255, 112, 73, 0.03))',
              border: '1.5px solid rgba(255, 112, 73, 0.45)',
            }}
          >
            <div className="flex flex-col sm:flex-row items-stretch gap-0">
              {/* Left: big score + stars + auto-tag */}
              <div className={`flex flex-col items-center gap-2 flex-1 min-w-0${scoredTabs.length > 0 ? ' pb-3 sm:pb-0 sm:pr-4 sm:border-r border-b sm:border-b-0 mb-3 sm:mb-0' : ''}`}
                style={{ borderColor: 'rgba(255,255,255,0.12)' }}
              >
                <div className="flex flex-col items-center">
                  <div className="flex items-baseline gap-1 leading-none">
                    <span className="font-black tracking-tight text-4xl md:text-[42px]" style={{ color: 'rgba(255,255,255,0.9)' }}>
                      {currentCard.score != null ? currentCard.score.toFixed(1) : '—'}
                    </span>
                    <span className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.35)' }}>/5</span>
                  </div>
                  <div className="mt-1.5">
                    <StarRating score={currentCard.score} />
                  </div>
                </div>
                {autoTag && (
                  <span
                    className="inline-flex uppercase"
                    style={{ padding: '2px 8px', borderRadius: '999px', background: 'rgba(255,112,73,0.22)', color: 'rgb(255,179,154)', fontSize: '9px', fontWeight: 800, letterSpacing: '0.1em', textAlign: 'center', justifyContent: 'center' }}
                  >
                    {autoTag}
                  </span>
                )}
              </div>

              {/* Right: per-tab scores — only shown when at least one tab has a score */}
              {scoredTabs.length > 0 && (
                <div className="flex flex-col justify-center flex-1 min-w-0 sm:pl-4" style={{ gap: '6px' }}>
                  {scoredTabs.map(({ key, label, score }) => {
                    const color = getScoreColor(score)
                    return (
                      <div key={key} className="flex items-center gap-2" style={{ lineHeight: 1 }}>
                        <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: color }} />
                        <span className="text-xs flex-1 font-medium" style={{ color: '#ffffff', lineHeight: 1 }}>{label}</span>
                        <span className="text-sm font-black text-white tabular-nums" style={{ lineHeight: 1 }}>
                          {score != null ? score.toFixed(1) : '—'}
                          <span className="font-semibold text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>/5</span>
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Right: card image ── */}
        <div className="hidden md:flex md:[flex:7] items-center justify-center">
          {cardImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cardImageUrl}
              alt={cardName}
              style={{
                width: 300,
                height: 'auto',
                filter: 'drop-shadow(0px 18px 28px rgba(0,0,0,0.45))',
                transform: 'rotate(-6deg)',
                borderRadius: 14,
              }}
            />
          ) : (
            <CardIllustration
              bankName={bankName ?? ''}
              cardName={cardName}
              network={network}
              bankImageUrl={bankImageUrl}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default CardHero
