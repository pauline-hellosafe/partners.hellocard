'use client'
import Link from 'next/link'
import { CATALOG, CATALOG_BY_CATEGORY, CATEGORY_ORDER, Product } from './catalog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface WidgetStoreProps {
  // IDs of widgets already configured by this partner — fetch from Payload
  activeWidgetIds: string[]
  // Base path for the configure page — e.g. '/perks/widgets' in Atlas
  basePath?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  hellocard: 'HelloCard',
  hellosafe_travel: 'HelloSafe Travel',
  hellosafe_health: 'HelloSafe Health',
  hellosafe_home: 'HelloSafe Home',
}

function ProductCard({
  product,
  isActive,
  basePath,
}: {
  product: Product
  isActive: boolean
  basePath: string
}) {
  const isAvailable = product.status === 'available'

  return (
    <div className={cn(
      'bg-white rounded-2xl border transition-all flex flex-col',
      isActive ? 'border-indigo-200 ring-2 ring-indigo-100' : 'border-gray-100',
      !isAvailable && 'opacity-60'
    )}>
      <div className="p-5 flex-1">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0',
            isActive ? 'bg-indigo-50' : 'bg-gray-50'
          )}>
            {product.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-gray-900 text-sm">{product.name}</span>
              {product.badge && (
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                  {product.badge}
                </span>
              )}
              {isActive && (
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  Active
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{product.tagline}</p>
          </div>
        </div>

        <p className="text-sm text-gray-500 leading-relaxed mb-4">{product.description}</p>

        <div>
          <p className="text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Best for</p>
          <div className="flex flex-wrap gap-1.5">
            {product.bestFor.map((tag) => (
              <span key={tag} className="text-xs bg-gray-50 text-gray-500 border border-gray-100 px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 py-4 border-t border-gray-50 flex items-center gap-2">
        {product.status === 'coming_soon' ? (
          <button className="text-sm text-gray-400 hover:text-indigo-600 transition-colors">
            Notify me when available →
          </button>
        ) : isActive ? (
          <>
            <Link href={`${basePath}/${product.id}`} className="flex-1">
              <Button variant="secondary" size="sm" className="w-full">Edit configuration</Button>
            </Link>
            <Link href={`${basePath}/${product.id}?tab=snippet`}>
              <Button size="sm">Get snippet</Button>
            </Link>
          </>
        ) : (
          <>
            <Link href={`${basePath}/${product.id}`} className="flex-1">
              <Button size="sm" className="w-full">Configure →</Button>
            </Link>
            {product.docsUrl && (
              <Link href={product.docsUrl}>
                <Button variant="ghost" size="sm">Docs</Button>
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export function WidgetStore({ activeWidgetIds, basePath = '/dashboard/widgets' }: WidgetStoreProps) {
  const activeCount = CATALOG.filter((p) => activeWidgetIds.includes(p.id)).length
  const availableCount = CATALOG.filter((p) => p.status === 'available').length

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Available widgets</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {activeCount} active · {availableCount} available · {CATALOG.length - availableCount} coming soon
          </p>
        </div>
      </div>


      {/* Catalog */}
      {CATEGORY_ORDER.map((category) => {
        const products = CATALOG_BY_CATEGORY[category]
        if (!products?.length) return null
        return (
          <div key={category} className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-sm font-semibold text-gray-700">{CATEGORY_LABELS[category]}</h2>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isActive={activeWidgetIds.includes(product.id)}
                  basePath={basePath}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
