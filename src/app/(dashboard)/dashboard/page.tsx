import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

const stats = [
  { label: 'Active widgets', value: '1' },
  { label: 'Impressions (30d)', value: '4,821' },
  { label: 'CTA clicks (30d)', value: '312' },
  { label: 'CTR', value: '6.4%' },
]

const mockWidgets = [
  {
    id: 'wgt_abc123',
    name: 'Checkout — Car rental US',
    type: 'BIN Lookup',
    typeColor: 'bg-indigo-100 text-indigo-700',
    categories: ['CDW', 'Theft'],
    lastSeen: '2 hours ago',
    impressions: 4821,
    active: true,
  },
]

export default function DashboardPage() {
  return (
    <div className="flex-1 px-8 py-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">Welcome back, Hertz US</p>
        </div>
        <Link href="/dashboard/widgets/new">
          <Button>+ New widget</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="py-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Widgets */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">Your widgets</h2>
        <Link href="/dashboard/widgets" className="text-sm text-indigo-600 hover:underline">View all</Link>
      </div>

      <div className="flex flex-col gap-3">
        {mockWidgets.map((w) => (
          <Card key={w.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${w.active ? 'bg-emerald-400' : 'bg-gray-300'}`} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 text-sm">{w.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${w.typeColor}`}>{w.type}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Categories: {w.categories.join(', ')} · Last seen {w.lastSeen}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-semibold text-gray-900">{w.impressions.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">impressions</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/dashboard/widgets/${w.id}`}>
                    <Button variant="secondary" size="sm">Edit</Button>
                  </Link>
                  <Link href={`/dashboard/widgets/${w.id}/snippet`}>
                    <Button size="sm">Get snippet</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {mockWidgets.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🧩</p>
            <p className="font-medium text-gray-600 mb-1">No widgets yet</p>
            <p className="text-sm mb-4">Create your first widget to get started</p>
            <Link href="/dashboard/widgets/new">
              <Button>+ New widget</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
