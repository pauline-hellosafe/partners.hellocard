'use client'

import React, { useMemo } from 'react'
import { useTranslations } from '../compat/i18n'
import { Car, Mountain, Plane, Shield } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCurrentCard } from './providers/CurrentCardProvider'
import { useHelloCardAppSettings } from './providers/HelloCardAppSettingsProvider'
import { createCopyResolver } from '../compat/resolveCopy'
import { TAB_KEYS, type TabKey } from '../types'

// TEMPORARY FIX — France cards use the old per-field feature groups instead of the new features array.
// Remove once French card data has been migrated to the new features array format.
const OLD_FEATURE_KEYS: Record<TabKey, string[]> = {
  travelInsurance: ['cancelTrip', 'stayInterruption', 'suitcaseInsurance', 'transportDelay', 'hospitalFeesAbroad', 'rapatriationAssistance', 'privateRc', 'earlyReturn'],
  carRental: ['damageInsurance', 'carTheft'],
  winterSports: ['mountainRescue', 'skiMedicalFees', 'personalSkiEquipement', 'rentedSkiEquipement', 'skiPackageRefund', 'skiRc'],
  protection: ['goodsProtection', 'paymentMethod'],
}

const TAB_ICONS: Record<TabKey, LucideIcon> = {
  travelInsurance: Plane,
  carRental: Car,
  winterSports: Mountain,
  protection: Shield,
}

function getScoreBadgeStyle(score: number | null | undefined, isActive: boolean) {
  if (isActive) {
    return {
      background: 'rgba(255,255,255,0.15)',
      color: '#ffffff',
    }
  }
  if (score == null) return { background: 'rgba(0,0,0,0.05)', color: '#94A3B8' }
  if (score >= 4) return { background: 'rgba(32,201,151,0.12)', color: '#12A67A' }
  if (score >= 3) return { background: 'rgba(255,188,15,0.15)', color: '#B88200' }
  if (score >= 2) return { background: 'rgba(249,115,22,0.12)', color: '#C05A00' }
  return { background: 'rgba(239,68,68,0.12)', color: '#C91F1F' }
}

type Props = {
  activeTab: TabKey
  onTabChange: (tab: TabKey) => void
}

const TabsBar = ({ activeTab, onTabChange }: Props) => {
  const [hoveredKey, setHoveredKey] = React.useState<TabKey | null>(null)
  const { currentCard } = useCurrentCard()
  const appSettings = useHelloCardAppSettings()
  const t = useTranslations('HelloCard')
  const copy = useMemo(() => createCopyResolver(appSettings, t), [appSettings, t])

  // TEMPORARY FIX — France cards: all tabs always show using old feature groups (static, always present).
  // Remove once French card data has been migrated to the new features array format.
  const bankCountry = currentCard?.bank && typeof currentCard.bank === 'object'
    ? ((currentCard.bank as any).country as string | undefined) ?? ''
    : ''
  const isFranceCard = bankCountry.toUpperCase() === 'FR'

  const tabs = TAB_KEYS.map((key) => {
    const enabled = appSettings?.tabs?.[key]?.enabled !== false
    const label = copy(`tabs.${key}.label`)
    const score = (currentCard as any)?.[key]?.reviews?.score as number | null | undefined
    const guaranteeCount = isFranceCard
      ? OLD_FEATURE_KEYS[key].length
      : ((currentCard as any)?.[key]?.features as any[])?.length ?? 0
    return { key, enabled, label, score, guaranteeCount }
  }).filter((tab) => tab.enabled && tab.guaranteeCount > 0)

  const guaranteesLabel = copy('general.guaranteesLabel') || t('general.guaranteesLabel')

  return (
    <div
      style={{
        background: 'rgb(255, 255, 255)',
        borderRadius: '16px',
        padding: '6px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'stretch',
        gap: '4px',
        boxShadow: 'rgba(20, 11, 122, 0.04) 0px 1px 2px',
        border: '1px solid rgb(239, 239, 245)',
      }}
    >
      {tabs.map(({ key, label, score, guaranteeCount }, idx) => {
        const Icon = TAB_ICONS[key]
        const isActive = activeTab === key
        const badgeStyle = getScoreBadgeStyle(score, isActive)
        const isLast = idx === tabs.length - 1

        return (
          <button
            key={key}
            type="button"
            onClick={() => onTabChange(key)}
            className="flex flex-row items-center justify-center gap-2 py-3 px-2 md:justify-start md:gap-3 md:py-[14px] md:px-[18px]"
            style={{
              flex: '1 1 0%',
              borderRadius: '12px',
              border: '0px',
              background: isActive ? 'rgb(86, 59, 255)' : hoveredKey === key ? 'rgba(86, 59, 255, 0.06)' : 'rgb(255, 255, 255)',
              color: isActive ? 'rgb(255, 255, 255)' : 'rgb(30, 24, 99)',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: 700,
              transition: '180ms',
              textAlign: 'left',
              boxShadow: isActive ? 'rgba(86, 59, 255, 0.35) 0px 8px 22px' : 'none',
            }}
            onMouseEnter={() => !isActive && setHoveredKey(key)}
            onMouseLeave={() => setHoveredKey(null)}
          >
            {/* Icon */}
            <span
              className="flex-shrink-0 flex items-center justify-center rounded-lg"
              style={{
                width: 36,
                height: 36,
                background: isActive ? 'rgba(255,255,255,0.18)' : 'rgba(86,59,255,0.08)',
                color: isActive ? '#ffffff' : '#563BFF',
              }}
            >
              <Icon size={16} />
            </span>

            {/* Label + guarantee count — desktop only */}
            <span className="hidden md:flex flex-col gap-0.5 flex-1 min-w-0">
              <span
                className="font-bold text-sm leading-tight truncate"
                style={{ color: isActive ? '#ffffff' : '#0C2543' }}
              >
                {label}
              </span>
              <span
                className="text-xs leading-tight"
                style={{ color: isActive ? 'rgba(255,255,255,0.65)' : '#94A3B8' }}
              >
                {guaranteeCount} {t('general.guaranteesLabel')}
              </span>
            </span>

            {/* Score badge — desktop only */}
            {score != null && (
              <span
                className="hidden md:inline-flex flex-shrink-0 text-xs font-black tabular-nums rounded-lg px-2 py-1"
                style={badgeStyle}
              >
                {score.toFixed(1)}
                <span className="font-semibold" style={{ opacity: 0.6 }}>/5</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default TabsBar
