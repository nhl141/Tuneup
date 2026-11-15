import { ServiceCard } from '@/components/ServiceCard'
import { Skeleton } from '@/components/ui/skeleton'
import type { Service } from '@/lib/types'

export function ServiceStep({
  services,
  loading,
  selectedId,
  onSelect,
}: {
  services: Service[] | undefined
  loading: boolean
  selectedId?: number
  onSelect: (id: number) => void
}) {
  return (
    <div>
      <StepHeading title="What does your piano need?" subtitle="Not sure? A standard tuning is right for most pianos played regularly." />
      <div className="grid gap-4 sm:grid-cols-2">
        {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
        {services?.map((s) => (
          <ServiceCard key={s.id} service={s} selected={s.id === selectedId} onSelect={() => onSelect(s.id)} />
        ))}
      </div>
    </div>
  )
}

export function StepHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
    </div>
  )
}
