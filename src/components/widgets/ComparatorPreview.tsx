'use client'

interface Props {
  primaryColor: string
}

const CARDS = [
  { name: 'Chase Sapphire Reserve', short: 'CSR', color: '#1a1a2e' },
  { name: 'Amex Platinum', short: 'AMX', color: '#b8860b' },
  { name: 'Citi Premier', short: 'CTI', color: '#003087' },
]

const ROWS = [
  { category: 'Trip Cancellation', values: ['$10,000', '$10,000', '$5,000'] },
  { category: 'Flight Delay', values: ['After 6h', 'After 6h', 'After 12h'] },
  { category: 'Medical Evacuation', values: ['Included', 'Included', null] },
  { category: 'Lost Baggage', values: ['$3,000', '$2,000', '$1,500'] },
  { category: 'CDW', values: ['Primary', 'Secondary', null] },
]

export function ComparatorPreview({ primaryColor }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden font-sans">
      {/* Card headers */}
      <div className="grid grid-cols-4 border-b border-gray-100">
        <div className="p-3" />
        {CARDS.map((card) => (
          <div key={card.name} className="p-3 text-center border-l border-gray-100">
            <div
              className="w-7 h-4 rounded mx-auto mb-1 flex items-center justify-center"
              style={{ backgroundColor: card.color }}
            >
              <span className="text-white text-xs font-bold" style={{ fontSize: 7 }}>{card.short}</span>
            </div>
            <p className="text-xs font-medium text-gray-700 leading-tight" style={{ fontSize: 9 }}>
              {card.name.split(' ').slice(0, 2).join(' ')}
            </p>
          </div>
        ))}
      </div>

      {/* Rows */}
      {ROWS.map((row, i) => (
        <div key={row.category} className={`grid grid-cols-4 ${i < ROWS.length - 1 ? 'border-b border-gray-50' : ''}`}>
          <div className="p-3 flex items-center">
            <span className="text-xs text-gray-600 font-medium">{row.category}</span>
          </div>
          {row.values.map((val, j) => (
            <div key={j} className="p-3 border-l border-gray-50 flex items-center justify-center">
              {val ? (
                <span className="text-xs text-emerald-700 font-medium text-center">{val}</span>
              ) : (
                <span className="text-xs text-gray-300">N/A</span>
              )}
            </div>
          ))}
        </div>
      ))}

      <div className="px-4 py-3 border-t border-gray-100">
        <div className="flex items-center justify-center gap-1">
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
