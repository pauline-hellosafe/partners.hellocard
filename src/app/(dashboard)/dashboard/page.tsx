import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CATALOG } from '@/modules/widget-store/catalog'

const ACTIVE_WIDGET_IDS = ['hellocard-bin-lookup']

const stats = [
  { label: 'Active widgets', value: '1' },
  { label: 'Impressions (30d)', value: '4,821' },
  { label: 'CTA clicks (30d)', value: '312' },
  { label: 'CTR', value: '6.4%' },
]

const activeWidgets = CATALOG.filter((p) => ACTIVE_WIDGET_IDS.includes(p.id))

export default function DashboardPage() {
  return (
    <div className="flex-1 px-8 py-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">Welcome back</p>
        </div>
        <Link href="/dashboard/widgets">
          <Button>+ Add widget</Button>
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

      {/* Active widgets */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">Active widgets</h2>
        <Link href="/dashboard/widgets" className="text-sm text-indigo-600 hover:underline">
          View all available →
        </Link>
      </div>

      <div className="flex flex-col gap-3 mb-10">
        {activeWidgets.map((w) => (
          <Card key={w.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-xl">
                  {w.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 text-sm">{w.name}</span>
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{w.categoryLabel}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{w.tagline}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/widgets/${w.id}`}>
                  <Button variant="secondary" size="sm">Edit</Button>
                </Link>
                <Link href={`/dashboard/widgets/${w.id}/snippet`}>
                  <Button size="sm">Get snippet</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Widget store teaser */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">
              {CATALOG.filter(p => p.status === 'available' && !ACTIVE_WIDGET_IDS.includes(p.id)).length} more widgets available
            </h3>
            <p className="text-sm text-gray-500">
              Travel insurance comparator, card coverage display, card comparator and more.
            </p>
          </div>
          <Link href="/dashboard/widgets">
            <Button variant="secondary">Browse widgets →</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
