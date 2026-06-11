'use client'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  WidgetType,
  CoverageCategory,
  CATEGORY_LABELS,
  CATEGORY_PRESETS,
  WidgetAppearance,
  BinLookupConfig,
} from '@/types'
import { cn } from '@/lib/utils'
import { BinLookupPreview } from '@/components/widgets/BinLookupPreview'
import { CoveragePreview } from '@/components/widgets/CoveragePreview'
import { ComparatorPreview } from '@/components/widgets/ComparatorPreview'

const RENTAL_CATEGORIES: CoverageCategory[] = ['cdw', 'theft', 'loss_of_use']
const OTA_CATEGORIES: CoverageCategory[] = ['trip_cancellation', 'trip_interruption', 'flight_delay', 'baggage_loss', 'medical_expenses', 'medical_evacuation']
const AIRLINE_CATEGORIES: CoverageCategory[] = ['flight_delay', 'missed_connection', 'baggage_loss', 'baggage_delay']

const PRESETS = [
  { label: 'Car rental', categories: RENTAL_CATEGORIES },
  { label: 'OTA', categories: OTA_CATEGORIES },
  { label: 'Airline', categories: AIRLINE_CATEGORIES },
]

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as CoverageCategory[]

export default function ConfigurePage() {
  const [widgetType] = useState<WidgetType>('bin_lookup')

  // Appearance state
  const [appearance, setAppearance] = useState<WidgetAppearance>({
    primaryColor: '#5B47E0',
    language: 'en',
    size: 'standard',
  })

  // BIN Lookup config state
  const [categories, setCategories] = useState<CoverageCategory[]>(RENTAL_CATEGORIES)
  const [showUpsellHooks, setShowUpsellHooks] = useState(true)
  const [ctaLabel, setCtaLabel] = useState('Add protection')
  const [ctaUrl, setCtaUrl] = useState('')
  const [tripAmountMode, setTripAmountMode] = useState<'none' | 'fixed' | 'dynamic'>('none')
  const [tripAmountFixed, setTripAmountFixed] = useState('')
  const [mode, setMode] = useState<'js' | 'iframe'>('js')
  const [domain, setDomain] = useState('')
  const [domains, setDomains] = useState<string[]>([])

  const toggleCategory = (cat: CoverageCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const applyPreset = (cats: CoverageCategory[]) => setCategories(cats)

  const addDomain = () => {
    if (domain && !domains.includes(domain)) {
      setDomains([...domains, domain])
      setDomain('')
    }
  }

  const snippetJs = `<script
  src="https://widget.hellocard.com/v1.js"
  data-partner="YOUR_PARTNER_ID"
  data-widget="${widgetType}"
  data-categories="${categories.join(',')}"
  data-lang="${appearance.language}"
  data-primary-color="${appearance.primaryColor}"
  data-cta-label="${ctaLabel}"
  data-cta-url="${ctaUrl}"
  data-upsell="${showUpsellHooks}"
></script>`

  const snippetIframe = `<iframe
  src="https://widget.hellocard.com/embed?partner=YOUR_PARTNER_ID&widget=${widgetType}&categories=${categories.join(',')}&lang=${appearance.language}&color=${encodeURIComponent(appearance.primaryColor)}"
  width="100%"
  height="420"
  frameborder="0"
></iframe>`

  return (
    <div className="min-h-screen bg-[#f8f8fb]">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">H</span>
          </div>
          <span className="font-semibold text-gray-900 text-sm">HelloCard Partners</span>
          <span className="text-gray-300 mx-2">/</span>
          <span className="text-sm text-gray-500">Configure widget</span>
        </div>
        <Button onClick={() => window.location.href = '/dashboard'}>
          Save and go to dashboard
        </Button>
      </div>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Config panel */}
        <div className="w-[420px] flex-shrink-0 overflow-y-auto border-r border-gray-100 bg-white px-6 py-6">

          {/* Coverage categories */}
          <section className="mb-7">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Coverage categories
            </h3>
            <div className="flex gap-2 flex-wrap mb-3">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => applyPreset(p.categories)}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1.5">
              {ALL_CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div
                    onClick={() => toggleCategory(cat)}
                    className={cn(
                      'w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors cursor-pointer',
                      categories.includes(cat)
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'border-gray-300 group-hover:border-indigo-400'
                    )}
                  >
                    {categories.includes(cat) && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-700">{CATEGORY_LABELS[cat]}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Upsell */}
          <section className="mb-7">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Upsell
            </h3>
            <label className="flex items-center justify-between cursor-pointer mb-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Show upsell hooks on covered cards</p>
                <p className="text-xs text-gray-400 mt-0.5">Highlights conditions and exclusions even when covered</p>
              </div>
              <div
                onClick={() => setShowUpsellHooks(!showUpsellHooks)}
                className={cn(
                  'w-10 h-6 rounded-full transition-colors cursor-pointer flex-shrink-0 ml-3 relative',
                  showUpsellHooks ? 'bg-indigo-600' : 'bg-gray-200'
                )}
              >
                <div className={cn(
                  'w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm',
                  showUpsellHooks ? 'translate-x-5' : 'translate-x-1'
                )} />
              </div>
            </label>
            <Input
              label="CTA label"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Add protection"
            />
            <div className="mt-3">
              <Input
                label="CTA URL"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="https://yoursite.com/insurance"
                hint="Where users land when they click the upsell CTA"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Trip amount</p>
              <div className="flex flex-col gap-1.5">
                {(['none', 'fixed', 'dynamic'] as const).map((m) => (
                  <label key={m} className="flex items-center gap-2.5 cursor-pointer">
                    <div
                      onClick={() => setTripAmountMode(m)}
                      className={cn(
                        'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer',
                        tripAmountMode === m ? 'border-indigo-600' : 'border-gray-300'
                      )}
                    >
                      {tripAmountMode === m && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                    </div>
                    <span className="text-sm text-gray-700 capitalize">
                      {m === 'none' ? 'Not applicable' : m === 'fixed' ? 'Fixed amount' : 'Dynamic (injected by your code)'}
                    </span>
                  </label>
                ))}
              </div>
              {tripAmountMode === 'fixed' && (
                <div className="mt-2">
                  <Input
                    value={tripAmountFixed}
                    onChange={(e) => setTripAmountFixed(e.target.value)}
                    placeholder="e.g. 6500"
                    type="number"
                    hint="Amount in USD"
                  />
                </div>
              )}
              {tripAmountMode === 'dynamic' && (
                <div className="mt-2 bg-gray-50 rounded-xl p-3 text-xs text-gray-500">
                  Pass <code className="font-mono bg-gray-100 px-1 rounded">data-trip-amount</code> attribute dynamically in your code
                </div>
              )}
            </div>
          </section>

          {/* Appearance */}
          <section className="mb-7">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Appearance
            </h3>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1.5">Primary color</p>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={appearance.primaryColor}
                    onChange={(e) => setAppearance({ ...appearance, primaryColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5"
                  />
                  <Input
                    value={appearance.primaryColor}
                    onChange={(e) => setAppearance({ ...appearance, primaryColor: e.target.value })}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1.5">Language</p>
                <select
                  value={appearance.language}
                  onChange={(e) => setAppearance({ ...appearance, language: e.target.value as 'en' | 'fr' | 'es' })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="en">English</option>
                  <option value="fr">French</option>
                  <option value="es">Spanish</option>
                </select>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1.5">Size</p>
                <div className="flex gap-2">
                  {(['compact', 'standard', 'full'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setAppearance({ ...appearance, size: s })}
                      className={cn(
                        'flex-1 py-2 rounded-xl border text-xs font-medium transition-colors capitalize',
                        appearance.size === s
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 text-gray-500 hover:border-indigo-200'
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Integration */}
          <section className="mb-7">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Integration
            </h3>
            <div className="flex gap-2 mb-4">
              {(['js', 'iframe'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'flex-1 py-2 rounded-xl border text-xs font-medium transition-colors',
                    mode === m
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-500 hover:border-indigo-200'
                  )}
                >
                  {m === 'js' ? 'JavaScript snippet' : 'iFrame'}
                </button>
              ))}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1.5">Allowed domains</p>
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
                {domains.map((d) => (
                  <div key={d} className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full">
                    {d}
                    <button onClick={() => setDomains(domains.filter((x) => x !== d))} className="text-gray-400 hover:text-gray-600">x</button>
                  </div>
                ))}
              </div>
            </div>
          </section>

        </div>

        {/* Preview panel */}
        <div className="flex-1 flex flex-col bg-[#f8f8fb] overflow-y-auto">
          <div className="px-8 pt-8 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Live preview</h2>
              <p className="text-xs text-gray-400 mt-0.5">Updates as you configure</p>
            </div>
          </div>

          {/* Widget preview */}
          <div className="flex-1 flex items-start justify-center px-8 pb-8">
            <div className="w-full max-w-sm">
              {widgetType === 'bin_lookup' && (
                <BinLookupPreview
                  categories={categories}
                  primaryColor={appearance.primaryColor}
                  ctaLabel={ctaLabel}
                  showUpsellHooks={showUpsellHooks}
                  language={appearance.language}
                />
              )}
              {widgetType === 'coverage' && (
                <CoveragePreview primaryColor={appearance.primaryColor} />
              )}
              {widgetType === 'comparator' && (
                <ComparatorPreview primaryColor={appearance.primaryColor} />
              )}
            </div>
          </div>

          {/* Snippet */}
          <div className="px-8 pb-8">
            <div className="bg-gray-900 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-400 font-mono">
                  {mode === 'js' ? 'JavaScript' : 'iFrame'}
                </span>
                <button
                  onClick={() => navigator.clipboard.writeText(mode === 'js' ? snippetJs : snippetIframe)}
                  className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded-lg transition-colors"
                >
                  Copy snippet
                </button>
              </div>
              <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap leading-relaxed">
                {mode === 'js' ? snippetJs : snippetIframe}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
