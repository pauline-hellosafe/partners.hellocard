import Link from 'next/link'
import { Button } from '@/components/ui/button'

const widgets = [
  {
    icon: '🔍',
    title: 'BIN Lookup',
    description: 'User enters card number at checkout — instant coverage check and gap display.',
    tag: 'For booking funnels',
    color: 'bg-indigo-50 border-indigo-100',
    tagColor: 'bg-indigo-100 text-indigo-700',
  },
  {
    icon: '📋',
    title: 'Card Coverage',
    description: 'Display the full insurance coverage of one or several cards in your app or article.',
    tag: 'For apps & content',
    color: 'bg-emerald-50 border-emerald-100',
    tagColor: 'bg-emerald-100 text-emerald-700',
  },
  {
    icon: '⚖️',
    title: 'Card Comparator',
    description: 'Side-by-side comparison of 2–3 cards across all coverage categories.',
    tag: 'For editorial & blogs',
    color: 'bg-amber-50 border-amber-100',
    tagColor: 'bg-amber-100 text-amber-700',
  },
]

const useCases = [
  { icon: '🚗', label: 'Car rental' },
  { icon: '✈️', label: 'Airlines' },
  { icon: '🌐', label: 'OTA' },
  { icon: '📝', label: 'Travel blogs' },
  { icon: '💳', label: 'Fintech' },
  { icon: '🏨', label: 'Hotels' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f8f8fb]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">H</span>
          </div>
          <span className="font-semibold text-gray-900">HelloCard</span>
          <span className="text-gray-400 text-sm ml-1">Partners</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">Log in</Button>
          </Link>
          <Link href="/signup">
            <Button size="sm">Get started free</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-8 pt-20 pb-16 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-indigo-100">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
          Powered by HelloSafe data
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-5">
          Embed card insurance data<br />into your product.
        </h1>
        <p className="text-lg text-gray-500 mb-8 max-w-xl mx-auto">
          Show travelers what their credit card already covers — and what it does not.
          3 widgets, any platform, no dev expertise required.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/signup">
            <Button size="lg">Get started free</Button>
          </Link>
          <Link href="#widgets">
            <Button variant="secondary" size="lg">See widgets</Button>
          </Link>
        </div>
        <p className="text-xs text-gray-400 mt-4">Free to start · No credit card required</p>
      </section>

      {/* Widgets */}
      <section id="widgets" className="px-8 pb-20 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {widgets.map((w) => (
            <div key={w.title} className={`rounded-2xl border p-6 ${w.color}`}>
              <div className="text-3xl mb-4">{w.icon}</div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${w.tagColor} mb-3 inline-block`}>
                {w.tag}
              </span>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{w.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{w.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="px-8 pb-20 max-w-4xl mx-auto text-center">
        <p className="text-sm text-gray-400 mb-6 uppercase tracking-wider font-medium">Used by</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {useCases.map((u) => (
            <div key={u.label} className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600 shadow-sm">
              <span>{u.icon}</span>
              {u.label}
            </div>
          ))}
        </div>
      </section>

      {/* CTA bottom */}
      <section className="px-8 pb-24 max-w-2xl mx-auto text-center">
        <div className="bg-indigo-600 rounded-3xl p-10 text-white">
          <h2 className="text-2xl font-bold mb-3">Ready to integrate?</h2>
          <p className="text-indigo-200 mb-6 text-sm">
            Configure your widget in 5 minutes. Copy a snippet. You are live.
          </p>
          <Link href="/signup">
            <Button className="bg-white text-indigo-600 hover:bg-indigo-50" size="lg">
              Create your free account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
