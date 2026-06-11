# Integration in Atlas

## 1. Fetch active widgets from Payload

```ts
// lib/getPartnerWidgets.ts
export async function getPartnerWidgets(partnerId: string): Promise<string[]> {
  const res = await fetch(
    `${process.env.PAYLOAD_URL}/api/partners?where[partner_id][equals]=${partnerId}&depth=0`,
    { headers: { Authorization: `Bearer ${process.env.PAYLOAD_API_KEY}` } }
  )
  const data = await res.json()
  return data.docs[0]?.activeWidgetIds ?? []
}
```

## 2. Page in Atlas

```tsx
// app/dashboard/perks/widgets/page.tsx  (Atlas)
import { WidgetStore } from '@hellosafe/partners/modules/widget-store/WidgetStore'
import { getPartnerWidgets } from '@/lib/getPartnerWidgets'
import { getCurrentPartnerId } from '@/lib/auth'

export default async function WidgetsPage() {
  const partnerId = await getCurrentPartnerId()
  const activeWidgetIds = await getPartnerWidgets(partnerId)

  return (
    <div className="px-8 py-8 max-w-6xl mx-auto">
      <WidgetStore
        activeWidgetIds={activeWidgetIds}
        basePath="/dashboard/perks/widgets"
      />
    </div>
  )
}
```

## 3. Configure page

```tsx
// app/dashboard/perks/widgets/[id]/page.tsx  (Atlas)
import { ConfiguratorPage } from '@hellosafe/partners/modules/configurator/ConfiguratorPage'

export default function Page({ params }: { params: { id: string } }) {
  return <ConfiguratorPage productId={params.id} returnPath="/dashboard/perks/widgets" />
}
```

## Payload collection: partners

```ts
{
  slug: 'partners',
  fields: [
    { name: 'partner_id', type: 'text' },
    { name: 'activeWidgetIds', type: 'array', fields: [{ name: 'widgetId', type: 'text' }] },
    { name: 'widgetConfigs', type: 'json' },  // config per widget
  ]
}
```
