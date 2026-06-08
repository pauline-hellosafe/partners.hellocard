'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PartnerCategory, WidgetType } from '@/types'
import { cn } from '@/lib/utils'

const CATEGORIES: { value: PartnerCategory; icon: string; label: string }[] = [
  { value: 'car_rental', icon: '🚗', label: 'Car rental / Transportation' },
  { value: 'airline', icon: '✈️', label: 'Airline / Travel booking' },
  { value: 'ota', icon: '🌐', label: 'OTA / Travel agency' },
  { value: 'blog', icon: '📝', label: 'Travel blog / Media' },
  { value: 'fintech', icon: '💳', label: 'Fintech / Neobank' },
  { value: 'hotel', icon: '🏨', label: 'Hotel / Hospitality' },
  { value: 'insurance', icon: '🔒', label: 'Insurance / Comparison' },
  { value: 'other', icon: '⚙️', label: 'Other' },
]

const WIDGET_RECOMMENDATIONS: Record<PartnerCategory, WidgetType> = {
  car_rental: 'bin_lookup',
  airline: 'bin_lookup',
  ota: 'bin_lookup',
  blog: 'comparator',
  fintech: 'coverage',
  hotel: 'coverage',
  insurance: 'comparator',
  other: 'bin_lookup',
}

const WIDGETS: { value: WidgetType; icon: string; title: string; description: string; tag: string }[] = [
  {
    value: 'bin_lookup',
    icon: '🔍',
    title: 'BIN Lookup',
    description: 'User enters card number — instant coverage check and gap display at checkout.',
    tag: 'For booking funnels',
  },
  {
    value: 'coverage',
    icon: '📋',
    title: 'Card Coverage',
    description: 'Display full coverage of one or several cards in your app or article.',
    tag: 'For apps & content',
  },
  {
    value: 'comparator',
    icon: '⚖️',
    title: 'Card Comparator',
    description: 'Side-by-side comparison of 2–3 cards across all coverage categories.',
    tag: 'For editorial & blogs',
  },
]

export default function OnboardingPage() {
  const [step, setStep] = useState(1)
  const [category, setCategory] = useState<PartnerCategory | null>(null)
  const [widgetType, setWidgetType] = useState<WidgetType | null>(null)

  const recommendedWidget = category ? WIDGET_RECOMMENDATIONS[category] : null

  return (
    <div className="min-h-screen bg-[#f8f8fb] flex flex-col items-center px-4 py-12">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <span className="text-white text-sm font-bold">H</span>
        </div>
        <span className="font-semibold text-gray-900">HelloCard Partners</span>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-10">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all',
              step > s ? 'bg-indigo-600 text-white' :
              step === s ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' :
              'bg-gray-100 text-gray-400'
            )}>
              {step > s ? '✓' : s}
            </div>
            {s < 3 && <div className={cn('w-12 h-0.5', step > s ? 'bg-indigo-600' : 'bg-gray-200')} />}
          </div>
        ))}
      </div>

      <div className="w-full max-w-2xl">

        {/* Step 1 — Category */}
        {step === 1 && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">What best describes your business?</h1>
              <p className="text-sm text-gray-500 mt-2">We'll recommend the right widget for you.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-2xl border text-left transition-all',
                    category === c.value
                      ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                      : 'border-gray-200 bg-white hover:border-indigo-200 hover:bg-indigo-50/30'
                  )}
                >
                  <span className="text-2xl">{c.icon}</span>
                  <span className="text-sm font-medium text-gray-800">{c.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setStep(2)} disabled={!category}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* Step 2 — Widget type */}
        {step === 2 && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Which widget fits your use case?</h1>
              <p className="text-sm text-gray-500 mt-2">You can add more widgets later.</p>
            </div>
            <div className="flex flex-col gap-4">
              {WIDGETS.map((w) => (
                <button
                  key={w.value}
                  onClick={() => setWidgetType(w.value)}
                  className={cn(
                    'flex items-start gap-4 p-5 rounded-2xl border text-left transition-all relative',
                    widgetType === w.value
                      ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                      : 'border-gray-200 bg-white hover:border-indigo-200'
                  )}
                >
                  <span className="text-2xl mt-0.5">{w.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">{w.title}</span>
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{w.tag}</span>
                      {recommendedWidget === w.value && (
                        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                          Recommended for you
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{w.description}</p>
                  </div>
                  {widgetType === w.value && (
                    <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)} disabled={!widgetType}>Continue</Button>
            </div>
          </div>
        )}

        {/* Step 3 — Configure */}
        {step === 3 && widgetType && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Configure your widget</h1>
              <p className="text-sm text-gray-500 mt-2">You can change everything later from your dashboard.</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <p className="text-sm text-gray-500 text-center py-8">
                Widget configurator for <strong>{widgetType}</strong> — coming in next step
              </p>
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
              <Button onClick={() => window.location.href = '/dashboard'}>
                Go to dashboard
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
