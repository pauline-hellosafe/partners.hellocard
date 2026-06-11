'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard/widgets',   label: 'Widgets',   icon: '🧩', badge: '4'  },
  { href: '/dashboard/analytics', label: 'Analytics', icon: '📊', badge: null },
  { href: '/dashboard/settings',  label: 'Settings',  icon: '⚙️', badge: null },
]


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-[#f8f8fb] flex">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-gray-100 bg-white flex flex-col py-6 px-3">

        {/* Logo */}
        <Link href="/dashboard/widgets" className="flex items-center gap-2 px-3 mb-6">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">H</span>
          </div>
          <span className="font-semibold text-gray-900 text-sm">HelloSafe</span>
          <span className="text-gray-400 text-xs">Partners</span>
        </Link>

        {/* Country selector — US only for now */}
        <div className="px-3 mb-5">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Market</p>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
            <span className="text-base leading-none">🇺🇸</span>
            <span className="text-sm font-semibold text-gray-800">United States</span>
          </div>
        </div>

        {/* Nav — Widgets only */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.filter(item => item.href === '/dashboard/widgets').map((item) => {
            const active = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors',
                  active
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </div>
                {item.badge && (
                  <span className={cn(
                    'text-xs font-semibold px-1.5 py-0.5 rounded-full',
                    active ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'
                  )}>
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-auto">
        {children}
      </main>
    </div>
  )
}
