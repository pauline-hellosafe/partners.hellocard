'use client'

import React, { useMemo } from 'react'
import { useTranslations, useLocale } from '../compat/i18n'
import { FileText } from 'lucide-react'
import { useCurrentCard } from './providers/CurrentCardProvider'
import { useHelloCardAppSettings } from './providers/HelloCardAppSettingsProvider'
import { createCopyResolver } from '../compat/resolveCopy'
import GuaranteeCard, { type GuaranteeStatus } from './GuaranteeCard'
import { getFormatLocale } from '../compat/countryDefaults'
import type { Card, Media } from '../compat/types'
import type { TabKey } from '../types'

// TEMPORARY FIX — France cards use the old per-field feature groups instead of the new features array.
// Remove once French card data has been migrated to the new features array format.
const OLD_FEATURE_KEYS: Record<TabKey, string[]> = {
  travelInsurance: ['cancelTrip', 'stayInterruption', 'suitcaseInsurance', 'transportDelay', 'hospitalFeesAbroad', 'rapatriationAssistance', 'privateRc', 'earlyReturn'],
  carRental: ['damageInsurance', 'carTheft'],
  winterSports: ['mountainRescue', 'skiMedicalFees', 'personalSkiEquipement', 'rentedSkiEquipement', 'skiPackageRefund', 'skiRc'],
  protection: ['goodsProtection', 'paymentMethod'],
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTabData(card: Card, tab: TabKey): Record<string, any> | null {
  const map: Record<TabKey, any> = {
    travelInsurance: card.travelInsurance,
    carRental:       card.carRental,
    winterSports:    card.winterSports,
    protection:      card.protection,
  }
  return map[tab] ?? null
}

function resolveStatus(feature: any): GuaranteeStatus {
  if (!feature || feature.displayText === 'notAvailable') return 'notCovered'
  if (feature.displayText === 'actualCosts') return 'covered'
  if (feature.value == null && feature.recommendedValue != null) return 'notCovered'
  if (feature.value == null) return 'covered'
  if (feature.recommendedValue != null && feature.value < feature.recommendedValue) return 'insufficient'
  return 'covered'
}

// ─── Quality legend ───────────────────────────────────────────────────────────

const QUALITY_DOTS = ['#6DC49A', '#8DD4B0', '#F5A35E', '#D4503C']

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  activeTab: TabKey
}

const GuaranteesBlock = ({ activeTab }: Props) => {
  const { currentCard } = useCurrentCard()
  const appSettings = useHelloCardAppSettings()
  const t = useTranslations('HelloCard')
  const locale = useLocale()
  const copy = useMemo(() => createCopyResolver(appSettings, t), [appSettings, t])

  if (!currentCard) return null

  const tabData = getTabData(currentCard, activeTab)
  if (!tabData) return null

  const currency = (currentCard.currency as string) ?? 'EUR'
  const bankCountry = currentCard.bank && typeof currentCard.bank === 'object'
    ? ((currentCard.bank as any).country as string | undefined) ?? ''
    : ''
  const formatLocale = getFormatLocale(locale, bankCountry)

  // TEMPORARY FIX — France cards: use old named feature groups instead of the new features array.
  // Remove once French card data has been migrated to the new features array format.
  const isFranceCard = bankCountry.toUpperCase() === 'FR'
  const displayFeatures: any[] = isFranceCard
    ? (OLD_FEATURE_KEYS[activeTab] ?? [])
        .map((name) => ({ feature: name, ...(tabData[name] ?? {}) }))
        .filter((f) => f.value != null || f.displayText != null)
    : (tabData.features as any[]) ?? []

  const actualCostsLabel     = copy('guaranteeLabels.actualCostsLabel')
  const recommendedLabel     = copy('guaranteeLabels.recommendedLabel')
  const coveredLabel         = copy('statusLabels.covered')
  const insufficientLabel    = copy('statusLabels.insufficient')
  const notCoveredLabel      = copy('statusLabels.notCovered')
  const tabLabel             = copy(`tabs.${activeTab}.label`)
  const guaranteesLabel      = copy('general.guaranteesLabel')
  const franchiseLabelText     = copy('guaranteeLabels.franchiseLabel')
  const noFranchiseLabelText   = copy('guaranteeLabels.noFranchiseLabel')
  const coveredReasonsLabel  = copy('sectionLabels.coveredReasonsTitle')
  const notCoveredReasonsLabel = copy('sectionLabels.notCoveredReasonsTitle')
  const excellentLabel       = copy('guaranteeLabels.excellentLabel')
  const qualityLegendLabel   = copy('guaranteeLabels.qualityLegendLabel')

  const statusLabel: Record<GuaranteeStatus, string> = {
    covered:      coveredLabel,
    insufficient: insufficientLabel,
    notCovered:   notCoveredLabel,
  }

  // featuresSectionTitle from the card tab data, with translated fallback
  const bank = typeof currentCard.bank === 'object' ? currentCard.bank : null
  const bankName = (bank as any)?.name ?? ''
  const cardName = currentCard.cardName ?? ''
  const featuresSectionTitle = (tabData.featuresSectionTitle as string | null | undefined)
    || copy('sectionLabels.featuresSectionTitleDefault', { bankName, cardName, tabLabel })

  // Source + PDF (pdfFiles is localized — returns locale-specific array)
  const source = (currentCard as any).source as string | null | undefined
  const localizedPdfFiles = currentCard.pdfFiles ?? []
  const firstPdfFile = localizedPdfFiles[0]?.file
  const pdfUrl = (firstPdfFile != null && typeof firstPdfFile === 'object')
    ? ((firstPdfFile as Media).url ?? null)
    : null
  const viewPdfText = copy('footerActions.viewPdfText')
  const sourceLabel = copy('footerActions.sourceLabel')

  return (
    <div className="bg-white rounded-2xl border border-[#E8EDF5] shadow-[0_1px_2px_rgba(12,37,67,0.04)] overflow-hidden">

      {/* ── Block header ── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between px-4 py-5 md:px-6" style={{ borderBottom: '1px solid rgb(239, 239, 245)' }}>
        <div className="flex flex-col gap-1.5 min-w-0">
          {/* Eyebrow */}
          <p
            className="text-[11px] font-bold uppercase tracking-[0.1em] leading-none"
            style={{ color: '#563BFF' }}
          >
            {tabLabel} · {displayFeatures.length} {guaranteesLabel}
          </p>
          {/* Title */}
          <h2
            style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.15, color: 'rgb(30, 24, 99)', letterSpacing: '-0.02em', margin: 0 }}
          >
            {featuresSectionTitle}
          </h2>
        </div>

        {/* Quality legend — below H2 on mobile, right side on desktop */}
        <div className="flex flex-shrink-0 mt-3 md:mt-0" style={{ gap: 12, alignItems: 'center' }}>
          <p style={{ fontSize: 11, color: 'rgb(139, 149, 167)', fontWeight: 600, margin: 0 }}>
            {qualityLegendLabel}
          </p>
          <div className="flex items-center gap-1">
            {QUALITY_DOTS.map((color, i) => (
              <span key={i} style={{ width: 12, height: 12, borderRadius: 3, background: color, display: 'inline-block' }} />
            ))}
          </div>
        </div>
      </div>

      {/* ── Column headers ── */}
      <div
        className="grid grid-cols-[1fr_auto_auto] md:grid-cols-[1.5fr_140px_1.4fr_24px] gap-4 md:gap-5 px-4 py-3 md:px-6"
        style={{ borderBottom: '1px solid rgb(239, 239, 245)', background: 'rgb(250, 250, 253)' }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
          {copy('sectionLabels.guaranteeDetailsTitle')}
        </p>
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
          {copy('guaranteeLabels.statusLabel')}
        </p>
        <p className="hidden md:block text-[11px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
          {copy('guaranteeLabels.ceilingLabel')}
        </p>
        <div className="hidden md:block" />
      </div>

      {/* ── Feature rows ── */}
      <div>
        {displayFeatures.map((feature, idx) => {
          const status = resolveStatus(feature)
          return (
            <GuaranteeCard
              key={feature.id ?? idx}
              featureKey={feature.feature ?? ''}
              label={feature.feature ? copy(`features.${feature.feature}`) : ''}
              status={status}
              value={feature.value ?? null}
              isActualCosts={feature.displayText === 'actualCosts'}
              recommendedValue={feature.recommendedValue ?? null}
              tag1={feature.tag1 ?? null}
              tag2={feature.tag2 ?? null}
              description={feature.description ?? null}
              franchiseValue={feature.franchiseValue ?? null}
              franchiseDisplayText={feature.franchiseDisplayText ?? null}
              inclusions={feature.inclusions ?? null}
              conditions={feature.conditions ?? null}
              exclusions={feature.exclusions ?? null}
              note={feature.note ?? null}
              currency={currency}
              formatLocale={formatLocale}
              actualCostsLabel={actualCostsLabel}
              recommendedLabel={recommendedLabel}
              statusLabel={statusLabel[status]}
              franchiseLabel={franchiseLabelText}
              noFranchiseLabel={noFranchiseLabelText}
              coveredReasonsLabel={coveredReasonsLabel}
              notCoveredReasonsLabel={notCoveredReasonsLabel}
              excellentLabel={excellentLabel}
              isLast={idx === displayFeatures.length - 1}
            />
          )
        })}
      </div>

      {/* ── Footer: source + PDF ── */}
      {(source || pdfUrl) && (
        <div className="px-4 py-4 md:px-6" style={{ borderTop: '1px solid rgb(239, 239, 245)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, background: 'rgb(250, 250, 253)' }}>
          {source ? (
            <p style={{ fontSize: 12, color: 'rgb(139, 149, 167)' }}>
              {sourceLabel} : {source}
            </p>
          ) : (
            <div />
          )}
          {pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 14px', borderRadius: 10, border: '1px solid rgb(220, 222, 232)', background: 'rgb(255, 255, 255)', color: 'rgb(30, 24, 99)', fontSize: 13, fontWeight: 700, textDecoration: 'none', cursor: 'pointer', flexShrink: 0 }}
            >
              <FileText size={13} />
              {viewPdfText}
            </a>
          )}
        </div>
      )}

    </div>
  )
}

export default GuaranteesBlock
