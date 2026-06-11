'use client'
import { useState } from 'react'
import Link from 'next/link'
import { use } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BinLookupPreview } from '@/components/widgets/BinLookupPreview'
import { CardCoveragePreview } from '@/components/widgets/CardCoveragePreview'
import { ComparatorPreview } from '@/components/widgets/ComparatorPreview'
import { CATALOG } from '@/modules/widget-store/catalog'
import {
  BinLookupWidgetConfig,
  DEFAULT_CONFIG,
  buildSnippet,
} from '@/modules/configurator/bin-lookup-config'
import {
  CardCoverageWidgetConfig,
  DEFAULT_COVERAGE_CONFIG,
  buildCoverageSnippet,
  ALL_SECTIONS,
  SECTION_LABELS,
  CoverageSection,
} from '@/modules/configurator/card-coverage-config'
import { CoverageCategory, CATEGORY_LABELS, CATEGORY_PRESETS, CATEGORY_GROUPS } from '@/types'
import { cn } from '@/lib/utils'

const PARTNER_ID = 'hertz-us-k7x9' // will come from auth session

const WIDGET_PREVIEW_URLS: Record<string, string> = {
  'hellocard-bin-lookup':  '/widget/bin-lookup',
  'hellocard-coverage':    '/widget/card-coverage',
  'hellocard-comparator':  '/widget/card-comparator',
}

const PRESETS = [
  { label: 'Car rental', categories: CATEGORY_PRESETS.car_rental as CoverageCategory[] },
  { label: 'OTA', categories: CATEGORY_PRESETS.ota as CoverageCategory[] },
  { label: 'Airline', categories: CATEGORY_PRESETS.airline as CoverageCategory[] },
  { label: 'Winter sports', categories: CATEGORY_PRESETS.winter_sports as CoverageCategory[] },
]

type Tab = 'coverage' | 'upsell' | 'appearance' | 'integration'

const TABS: { id: Tab; label: string }[] = [
  { id: 'coverage', label: 'Coverage' },
  { id: 'upsell', label: 'Upsell' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'integration', label: 'Integration' },
]

export default function WidgetConfigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const product = CATALOG.find((p) => p.id === id)

  const isCoverage = id === 'hellocard-coverage'

  const [config, setConfig] = useState<BinLookupWidgetConfig>(DEFAULT_CONFIG)
  const [coverageConfig, setCoverageConfig] = useState<CardCoverageWidgetConfig>(DEFAULT_COVERAGE_CONFIG)
  const [tab, setTab] = useState<Tab>('coverage')
  const [domain, setDomain] = useState('')
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  const update = (partial: Partial<BinLookupWidgetConfig>) =>
    setConfig((prev) => ({ ...prev, ...partial }))

  const updateCoverage = (partial: Partial<CardCoverageWidgetConfig>) =>
    setCoverageConfig((prev) => ({ ...prev, ...partial }))

  const toggleSection = (s: CoverageSection) => {
    updateCoverage({
      sections: coverageConfig.sections.includes(s)
        ? coverageConfig.sections.filter((x) => x !== s)
        : [...coverageConfig.sections, s],
    })
  }

  const toggleCategory = (cat: CoverageCategory) => {
    update({
      categories: config.categories.includes(cat)
        ? config.categories.filter((c) => c !== cat)
        : [...config.categories, cat],
    })
  }

  const addDomain = () => {
    if (domain && !config.allowedDomains.includes(domain)) {
      update({ allowedDomains: [...config.allowedDomains, domain] })
      setDomain('')
    }
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleCopy = () => {
    const snippet = isCoverage
      ? buildCoverageSnippet(coverageConfig, PARTNER_ID)
      : buildSnippet(config, PARTNER_ID)
    navigator.clipboard.writeText(snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!product) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        Widget not found
      </div>
    )
  }

  const snippet = isCoverage
    ? buildCoverageSnippet(coverageConfig, PARTNER_ID)
    : buildSnippet(config, PARTNER_ID)

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/widgets" className="text-gray-400 hover:text-gray-600 text-sm">
            ← Widgets
          </Link>
          <span className="text-gray-200">/</span>
          <div className="flex items-center gap-2">
            <span className="text-lg">{product.icon}</span>
            <span className="font-semibold text-gray-900 text-sm">{product.name}</span>
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{product.categoryLabel}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {WIDGET_PREVIEW_URLS[id] && (
            <Link
              href={WIDGET_PREVIEW_URLS[id]}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 border border-gray-200 hover:border-indigo-300 rounded-lg px-3 py-1.5 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Open preview
            </Link>
          )}
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? '✓ Copied' : 'Copy snippet'}
          </Button>
          <Button size="sm" onClick={handleSave}>
            {saved ? '✓ Saved' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Config panel */}
        <div className="w-[400px] flex-shrink-0 border-r border-gray-100 bg-white flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 px-4 pt-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'px-3 py-2 text-sm font-medium border-b-2 transition-colors mr-1',
                  tab === t.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto px-5 py-5">

            {/* ── CARD COVERAGE CONFIG ─────────────────────────────── */}
            {isCoverage && tab === 'coverage' && (
              <div className="flex flex-col gap-5">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Sections to display</p>
                  <div className="flex flex-col gap-2">
                    {ALL_SECTIONS.map((s) => (
                      <label key={s} className="flex items-center gap-3 cursor-pointer group">
                        <div
                          onClick={() => toggleSection(s)}
                          className={cn(
                            'w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors cursor-pointer',
                            coverageConfig.sections.includes(s)
                              ? 'bg-indigo-600 border-indigo-600'
                              : 'border-gray-300 group-hover:border-indigo-400'
                          )}
                        >
                          {coverageConfig.sections.includes(s) && (
                            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className="text-sm text-gray-700">{SECTION_LABELS[s]}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isCoverage && tab === 'upsell' && (
              <div className="flex flex-col gap-5">
                <Input
                  label="CTA label"
                  value={coverageConfig.ctaLabel}
                  onChange={(e) => updateCoverage({ ctaLabel: e.target.value })}
                  placeholder="Get full coverage"
                />
                <Input
                  label="CTA URL"
                  value={coverageConfig.ctaUrl}
                  onChange={(e) => updateCoverage({ ctaUrl: e.target.value })}
                  placeholder="https://yoursite.com/insurance"
                  hint="Shown at the bottom of each section tab"
                />
              </div>
            )}

            {isCoverage && tab === 'appearance' && (
              <div className="flex flex-col gap-5">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Primary color</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={coverageConfig.primaryColor}
                      onChange={(e) => updateCoverage({ primaryColor: e.target.value })}
                      className="w-10 h-10 rounded-xl border border-gray-200 cursor-pointer p-0.5 flex-shrink-0"
                    />
                    <Input
                      value={coverageConfig.primaryColor}
                      onChange={(e) => updateCoverage({ primaryColor: e.target.value })}
                      className="font-mono"
                    />
                  </div>
                  <div className="flex gap-2 mt-3">
                    {['#5B47E0', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#0f172a'].map((c) => (
                      <button
                        key={c}
                        onClick={() => updateCoverage({ primaryColor: c })}
                        className={cn(
                          'w-7 h-7 rounded-full border-2 transition-transform hover:scale-110',
                          coverageConfig.primaryColor === c ? 'border-gray-900 scale-110' : 'border-transparent'
                        )}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Language</p>
                  <select
                    value={coverageConfig.language}
                    onChange={(e) => updateCoverage({ language: e.target.value as 'en' | 'fr' | 'es' })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                  </select>
                </div>
              </div>
            )}

            {isCoverage && tab === 'integration' && (
              <div className="flex flex-col gap-5">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Embed mode</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['js', 'iframe'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => updateCoverage({ mode: m })}
                        className={cn(
                          'py-3 rounded-xl border text-sm font-medium transition-colors',
                          coverageConfig.mode === m
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 text-gray-500 hover:border-indigo-200'
                        )}
                      >
                        {m === 'js' ? '⚡ JavaScript' : '🖼 iFrame'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1.5">Allowed domains</p>
                  <div className="flex gap-2">
                    <Input
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      placeholder="yoursite.com"
                      className="flex-1"
                      onKeyDown={(e) => e.key === 'Enter' && (() => {
                        if (domain && !coverageConfig.allowedDomains.includes(domain)) {
                          updateCoverage({ allowedDomains: [...coverageConfig.allowedDomains, domain] })
                          setDomain('')
                        }
                      })()}
                    />
                    <Button variant="secondary" size="sm" onClick={() => {
                      if (domain && !coverageConfig.allowedDomains.includes(domain)) {
                        updateCoverage({ allowedDomains: [...coverageConfig.allowedDomains, domain] })
                        setDomain('')
                      }
                    }}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {coverageConfig.allowedDomains.map((d) => (
                      <div key={d} className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full">
                        {d}
                        <button onClick={() => updateCoverage({ allowedDomains: coverageConfig.allowedDomains.filter((x) => x !== d) })} className="text-gray-400 hover:text-red-500">×</button>
                      </div>
                    ))}
                    {coverageConfig.allowedDomains.length === 0 && (
                      <p className="text-xs text-amber-600">⚠ No domains added yet</p>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1.5">Partner ID</p>
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
                    <code className="text-sm font-mono text-gray-700 flex-1">{PARTNER_ID}</code>
                    <button onClick={() => navigator.clipboard.writeText(PARTNER_ID)} className="text-xs text-gray-400 hover:text-indigo-600">Copy</button>
                  </div>
                </div>
              </div>
            )}

            {/* ── BIN LOOKUP CONFIG ────────────────────────────────── */}
            {!isCoverage && tab === 'coverage' && (
              <div className="flex flex-col gap-5">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Presets</p>
                  <div className="flex gap-2 flex-wrap">
                    {PRESETS.map((p) => (
                      <button
                        key={p.label}
                        onClick={() => update({ categories: p.categories })}
                        className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Categories <span className="text-indigo-600">({config.categories.length} selected)</span>
                  </p>
                  {CATEGORY_GROUPS.map((group) => (
                    <div key={group.label}>
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-xs font-semibold text-gray-500">{group.label}</p>
                        <button
                          onClick={() => {
                            const allSelected = group.categories.every(c => config.categories.includes(c))
                            if (allSelected) {
                              update({ categories: config.categories.filter(c => !group.categories.includes(c)) })
                            } else {
                              const merged = [...new Set([...config.categories, ...group.categories])]
                              update({ categories: merged })
                            }
                          }}
                          className="text-xs text-indigo-500 hover:text-indigo-700"
                        >
                          {group.categories.every(c => config.categories.includes(c)) ? 'Deselect all' : 'Select all'}
                        </button>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {group.categories.map((cat) => (
                          <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                            <div
                              onClick={() => toggleCategory(cat)}
                              className={cn(
                                'w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors cursor-pointer',
                                config.categories.includes(cat)
                                  ? 'bg-indigo-600 border-indigo-600'
                                  : 'border-gray-300 group-hover:border-indigo-400'
                              )}
                            >
                              {config.categories.includes(cat) && (
                                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            <span className="text-sm text-gray-700">{CATEGORY_LABELS[cat]}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* UPSELL TAB: BIN Lookup only */}
            {!isCoverage && tab === 'upsell' && (
              <div className="flex flex-col gap-5">
                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Show upsell hooks on covered cards</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Highlights conditions and exclusions even when covered: maximizes conversion on complementary insurance.
                    </p>
                  </div>
                  <div
                    onClick={() => update({ showUpsellHooks: !config.showUpsellHooks })}
                    className={cn(
                      'w-10 h-6 rounded-full transition-colors cursor-pointer flex-shrink-0 relative mt-0.5',
                      config.showUpsellHooks ? 'bg-indigo-600' : 'bg-gray-200'
                    )}
                  >
                    <div className={cn(
                      'w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm',
                      config.showUpsellHooks ? 'translate-x-5' : 'translate-x-1'
                    )} />
                  </div>
                </label>

                <Input
                  label="CTA label"
                  value={config.ctaLabel}
                  onChange={(e) => update({ ctaLabel: e.target.value })}
                  placeholder="Add protection"
                />

                <Input
                  label="CTA URL"
                  value={config.ctaUrl}
                  onChange={(e) => update({ ctaUrl: e.target.value })}
                  placeholder="https://yoursite.com/insurance"
                  hint="Where users go when they click the upsell button"
                />

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Trip amount</p>
                  <div className="flex flex-col gap-2">
                    {(['none', 'fixed', 'dynamic'] as const).map((m) => (
                      <label key={m} className="flex items-start gap-3 cursor-pointer">
                        <div
                          onClick={() => update({ tripAmountMode: m })}
                          className={cn(
                            'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer mt-0.5 flex-shrink-0',
                            config.tripAmountMode === m ? 'border-indigo-600' : 'border-gray-300'
                          )}
                        >
                          {config.tripAmountMode === m && (
                            <div className="w-2 h-2 rounded-full bg-indigo-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-gray-700">
                            {m === 'none' ? 'Not applicable' : m === 'fixed' ? 'Fixed amount' : 'Dynamic'}
                          </p>
                          {m === 'dynamic' && (
                            <p className="text-xs text-gray-400">Injected at runtime via <code className="font-mono bg-gray-100 px-1 rounded">data-trip-amount</code></p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                  {config.tripAmountMode === 'fixed' && (
                    <div className="mt-3">
                      <Input
                        value={config.tripAmountFixed?.toString() ?? ''}
                        onChange={(e) => update({ tripAmountFixed: Number(e.target.value) })}
                        placeholder="e.g. 6500"
                        type="number"
                        hint="Amount in USD"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* APPEARANCE TAB: BIN Lookup only */}
            {!isCoverage && tab === 'appearance' && (
              <div className="flex flex-col gap-5">

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1.5">Context label</p>
                  <p className="text-xs text-gray-400 mb-2">Appears in: &quot;Does your card cover ___?&quot;</p>
                  <div className="flex gap-2 flex-wrap mb-2">
                    {['this rental', 'this trip', 'this purchase', 'your booking'].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => update({ context: opt })}
                        className={cn(
                          'text-xs px-3 py-1.5 rounded-full border transition-colors',
                          config.context === opt
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 text-gray-500 hover:border-indigo-300'
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <Input
                    value={config.context}
                    onChange={(e) => update({ context: e.target.value })}
                    placeholder="this rental"
                    hint="Custom text"
                  />
                </div>

                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Text</p>
                  <Input label="Title prefix" value={config.titlePrefix} onChange={(e) => update({ titlePrefix: e.target.value })} hint='Before the context badge: "Does your credit card cover"' />
                  <Input label="Subtitle line 1" value={config.subtitle1} onChange={(e) => update({ subtitle1: e.target.value })} />
                  <Input label="Subtitle line 2" value={config.subtitle2} onChange={(e) => update({ subtitle2: e.target.value })} />
                  <Input label="Button label" value={config.buttonLabel} onChange={(e) => update({ buttonLabel: e.target.value })} />
                  <Input label="Input placeholder" value={config.inputPlaceholder} onChange={(e) => update({ inputPlaceholder: e.target.value })} />
                  <Input label="Demo section label" value={config.demoSectionLabel} onChange={(e) => update({ demoSectionLabel: e.target.value })} />
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Primary color</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={config.primaryColor}
                      onChange={(e) => update({ primaryColor: e.target.value })}
                      className="w-10 h-10 rounded-xl border border-gray-200 cursor-pointer p-0.5 flex-shrink-0"
                    />
                    <Input
                      value={config.primaryColor}
                      onChange={(e) => update({ primaryColor: e.target.value })}
                      className="font-mono"
                    />
                  </div>
                  {/* Color presets */}
                  <div className="flex gap-2 mt-3">
                    {['#5B47E0', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#0f172a'].map((c) => (
                      <button
                        key={c}
                        onClick={() => update({ primaryColor: c })}
                        className={cn(
                          'w-7 h-7 rounded-full border-2 transition-transform hover:scale-110',
                          config.primaryColor === c ? 'border-gray-900 scale-110' : 'border-transparent'
                        )}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Language</p>
                  <select
                    value={config.language}
                    onChange={(e) => update({ language: e.target.value as 'en' | 'fr' | 'es' })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                  </select>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Size</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['compact', 'standard', 'full'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => update({ size: s })}
                        className={cn(
                          'py-2.5 rounded-xl border text-xs font-medium transition-colors capitalize',
                          config.size === s
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 text-gray-500 hover:border-indigo-200'
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {config.size === 'compact' && 'Single line: card name + status only'}
                    {config.size === 'standard' && 'Balanced: main categories + CTA'}
                    {config.size === 'full' && 'Detailed: all categories + conditions + CTA'}
                  </p>
                </div>
              </div>
            )}

            {/* INTEGRATION TAB: BIN Lookup only */}
            {!isCoverage && tab === 'integration' && (
              <div className="flex flex-col gap-5">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Embed mode</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['js', 'iframe'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => update({ mode: m })}
                        className={cn(
                          'py-3 rounded-xl border text-sm font-medium transition-colors',
                          config.mode === m
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 text-gray-500 hover:border-indigo-200'
                        )}
                      >
                        {m === 'js' ? '⚡ JavaScript' : '🖼 iFrame'}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {config.mode === 'js'
                      ? 'Recommended: full control, native look, better performance'
                      : 'Simpler integration: sandboxed, no JS access required'}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1.5">Allowed domains</p>
                  <p className="text-xs text-gray-400 mb-2">Widget only loads on these domains</p>
                  <div className="flex gap-2">
                    <Input
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      placeholder="yoursite.com"
                      className="flex-1"
                      onKeyDown={(e) => e.key === 'Enter' && addDomain()}
                    />
                    <Button variant="secondary" size="sm" onClick={addDomain}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {config.allowedDomains.map((d) => (
                      <div key={d} className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full">
                        {d}
                        <button
                          onClick={() => update({ allowedDomains: config.allowedDomains.filter((x) => x !== d) })}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {config.allowedDomains.length === 0 && (
                      <p className="text-xs text-amber-600">⚠ No domains added yet: widget won't load anywhere</p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1.5">Partner ID</p>
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
                    <code className="text-sm font-mono text-gray-700 flex-1">{PARTNER_ID}</code>
                    <button
                      onClick={() => navigator.clipboard.writeText(PARTNER_ID)}
                      className="text-xs text-gray-400 hover:text-indigo-600"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview + snippet */}
        <div className="flex-1 flex flex-col bg-[#f8f8fb] overflow-y-auto">
          {/* Preview */}
          <div className="flex-1 flex flex-col items-center justify-start px-8 pt-8 pb-4">
            <div className="w-full max-w-xl">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 text-center">
                Live preview
              </p>
              {id === 'hellocard-bin-lookup' && (
                <BinLookupPreview
                  categories={config.categories}
                  primaryColor={config.primaryColor}
                  ctaLabel={config.ctaLabel}
                  showUpsellHooks={config.showUpsellHooks}
                  language={config.language}
                  context={config.context}
                  titlePrefix={config.titlePrefix}
                  subtitle1={config.subtitle1}
                  subtitle2={config.subtitle2}
                  buttonLabel={config.buttonLabel}
                  inputPlaceholder={config.inputPlaceholder}
                  demoSectionLabel={config.demoSectionLabel}
                />
              )}
              {id === 'hellocard-coverage' && (
                <CardCoveragePreview
                  sections={coverageConfig.sections}
                  primaryColor={coverageConfig.primaryColor}
                  ctaLabel={coverageConfig.ctaLabel}
                  ctaUrl={coverageConfig.ctaUrl}
                  language={coverageConfig.language}
                />
              )}
              {id === 'hellocard-comparator' && (
                <ComparatorPreview primaryColor={config.primaryColor} />
              )}
            </div>
          </div>

          {/* Snippet */}
          <div className="px-8 pb-8">
            <div className="bg-gray-900 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 opacity-70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-70" />
                  <div className="w-3 h-3 rounded-full bg-green-500 opacity-70" />
                  <span className="text-xs text-gray-500 ml-2 font-mono">
                    {(isCoverage ? coverageConfig.mode : config.mode) === 'js' ? 'index.html' : 'embed.html'}
                  </span>
                </div>
                <button
                  onClick={handleCopy}
                  className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded-lg transition-colors"
                >
                  {copied ? '✓ Copied!' : 'Copy snippet'}
                </button>
              </div>
              <pre className="px-5 py-4 text-xs text-green-400 font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {snippet}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
