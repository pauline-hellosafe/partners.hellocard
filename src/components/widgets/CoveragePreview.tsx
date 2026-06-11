'use client'

interface Props {
  primaryColor: string
}

const MOCK_COVERAGE = [
  { category: 'Trip Cancellation', status: 'covered', limit: '$10,000' },
  { category: 'Flight Delay', status: 'covered', limit: 'After 6h' },
  { category: 'Lost Baggage', status: 'covered', limit: '$3,000' },
  { category: 'Medical Expenses', status: 'partial', limit: '$5,000', note: 'Excludes pre-existing conditions' },
  { category: 'Medical Evacuation', status: 'not_covered', limit: null },
  { category: 'Cancel for Any Reason', status: 'not_covered', limit: null },
]

const STATUS_CONFIG = {
  covered: { icon: '✓', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100', iconBg: 'bg-emerald-500' },
  partial: { icon: '~', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', iconBg: 'bg-amber-500' },
  not_covered: { icon: '✗', bg: 'bg-gray-50', text: 'text-gray-400', border: 'border-gray-100', iconBg: 'bg-gray-300' },
}

export function CoveragePreview({ primaryColor }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden font-sans">
      <div className="px-4 pt-4 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-5 rounded bg-blue-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">V</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Chase Sapphire Reserve</p>
            <p className="text-xs text-gray-400">Visa Infinite · Travel coverage</p>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-2">
        {MOCK_COVERAGE.map((item) => {
          const config = STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG]
          return (
            <div key={item.category} className={`flex items-center justify-between p-2.5 rounded-xl border ${config.bg} ${config.border}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-5 h-5 rounded-full ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white text-xs font-bold">{config.icon}</span>
                </div>
                <div>
                  <p className={`text-xs font-medium ${item.status === 'not_covered' ? 'text-gray-400' : 'text-gray-800'}`}>
                    {item.category}
                  </p>
                  {item.note && <p className="text-xs text-amber-600 mt-0.5">{item.note}</p>}
                </div>
              </div>
              <span className={`text-xs font-medium ${config.text}`}>
                {item.limit ?? 'Not included'}
              </span>
            </div>
          )
        })}
      </div>

      <div className="px-4 pb-4">
        <button
          className="w-full py-2.5 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: primaryColor }}
        >
          See full coverage details
        </button>
        <div className="mt-3 flex items-center justify-center gap-1">
          <span className="text-xs text-gray-400">Powered by</span>
          <div className="w-4 h-4 rounded flex items-center justify-center bg-indigo-600">
            <span className="text-white font-bold" style={{ fontSize: 8 }}>H</span>
          </div>
          <span className="text-xs font-semibold text-gray-500">HelloCard</span>
        </div>
      </div>
    </div>
  )
}
