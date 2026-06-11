import { WidgetStore } from '@/modules/widget-store/WidgetStore'

export default function WidgetsPage() {
  return (
    <div className="flex-1 px-8 py-8 max-w-6xl mx-auto w-full">
      <WidgetStore activeWidgetIds={['hellocard-bin-lookup']} />
    </div>
  )
}
