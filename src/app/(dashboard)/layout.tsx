import Link from 'next/link'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '◻' },
  { href: '/dashboard/widgets', label: 'Widgets', icon: '🧩' },
  { href: '/dashboard/analytics', label: 'Analytics', icon: '📊' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8f8fb] flex">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-gray-100 bg-white flex flex-col py-6 px-3">
        <Link href="/" className="flex items-center gap-2 px-3 mb-8">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">H</span>
          </div>
          <span className="font-semibold text-gray-900 text-sm">HelloCard</span>
          <span className="text-gray-400 text-xs">Partners</span>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors',
                'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="px-3">
          <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500">
            <p className="font-medium text-gray-700 mb-0.5">Hertz US</p>
            <p>Free plan</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-auto">
        {children}
      </main>
    </div>
  )
}
