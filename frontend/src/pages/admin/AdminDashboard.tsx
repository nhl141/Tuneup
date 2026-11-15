import { addDays, endOfDay, isToday, startOfDay } from 'date-fns'
import { Ban, CalendarClock, CheckCheck, CircleDollarSign, Hourglass, RefreshCw, Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { PageContainer } from '@/components/layout/PageContainer'
import { RequireAdmin } from '@/components/layout/guards'
import { StatusBadge } from '@/components/StatusBadge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAdminAction, useAdminBookings } from '@/hooks/queries'
import { dateShort, money, pianoLabels, statusLabels, timeRange } from '@/lib/format'
import type { Booking, BookingStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

type Range = 'upcoming' | 'today' | 'week' | 'past' | 'all'
const ranges: Record<Range, string> = {
  upcoming: 'Upcoming',
  today: 'Today',
  week: 'Next 7 days',
  past: 'Past',
  all: 'All time',
}
const STATUSES: BookingStatus[] = ['PENDING_PAYMENT', 'CONFIRMED', 'COMPLETED', 'CANCELLED']

function inRange(b: Booking, range: Range, now: Date) {
  const start = new Date(b.startsAt)
  switch (range) {
    case 'upcoming': return new Date(b.endsAt) >= now
    case 'today': return start >= startOfDay(now) && start <= endOfDay(now)
    case 'week': return start >= startOfDay(now) && start <= endOfDay(addDays(now, 7))
    case 'past': return new Date(b.endsAt) < now
    case 'all': return true
  }
}

function Stat({ icon, label, value, hint }: { icon: ReactNode; label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm">{label}</span>
        {icon}
      </div>
      <p className="mt-3 font-heading text-3xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

type PendingAction = { kind: 'complete' | 'cancel'; booking: Booking } | null

function Actions({ b, onAction }: { b: Booking; onAction: (a: PendingAction) => void }) {
  const canComplete = b.status === 'CONFIRMED'
  const canCancel = b.status === 'CONFIRMED' || b.status === 'PENDING_PAYMENT'
  if (!canComplete && !canCancel) return <span className="text-xs text-muted-foreground">—</span>
  return (
    <div className="flex justify-end gap-1.5">
      {canComplete && (
        <Button size="sm" variant="outline" onClick={() => onAction({ kind: 'complete', booking: b })}>
          <CheckCheck /> Complete
        </Button>
      )}
      {canCancel && (
        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onAction({ kind: 'cancel', booking: b })}>
          <Ban /> Cancel
        </Button>
      )}
    </div>
  )
}

function Dashboard() {
  const { data, isPending, isError, refetch, isFetching } = useAdminBookings()
  const complete = useAdminAction('complete')
  const cancel = useAdminAction('cancel')
  const [range, setRange] = useState<Range>('upcoming')
  const [status, setStatus] = useState<BookingStatus | 'ALL'>('ALL')
  const [q, setQ] = useState('')
  const [pending, setPending] = useState<PendingAction>(null)

  const now = new Date()
  const all = data ?? []

  const stats = useMemo(() => {
    const list = data ?? []
    const t = new Date()
    return {
      today: list.filter((b) => isToday(new Date(b.startsAt)) && b.status !== 'CANCELLED').length,
      upcoming: list.filter((b) => b.status === 'CONFIRMED' && new Date(b.startsAt) >= t).length,
      awaiting: list.filter((b) => b.status === 'PENDING_PAYMENT').length,
      deposits: list
        .filter((b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
        .reduce((sum, b) => sum + b.depositCents, 0),
    }
  }, [data])

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const filtered = all.filter(
      (b) =>
        inRange(b, range, now) &&
        (status === 'ALL' || b.status === status) &&
        (!needle ||
          b.customerEmail.toLowerCase().includes(needle) ||
          b.address.toLowerCase().includes(needle) ||
          b.serviceName.toLowerCase().includes(needle)),
    )
    // API sorts ascending; past views read better newest-first
    return range === 'past' ? filtered.reverse() : filtered
  }, [all, range, status, q]) // eslint-disable-line react-hooks/exhaustive-deps

  const countFor = (s: BookingStatus | 'ALL') =>
    all.filter((b) => inRange(b, range, now) && (s === 'ALL' || b.status === s)).length

  const confirmAction = async () => {
    if (!pending) return
    const { kind, booking } = pending
    setPending(null)
    try {
      await (kind === 'complete' ? complete : cancel).mutateAsync(booking.id)
      toast.success(kind === 'complete' ? 'Marked as completed' : 'Booking cancelled', {
        description: `${booking.serviceName} · ${booking.customerEmail}`,
      })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Action failed')
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isPending ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <Stat icon={<CalendarClock className="size-4" />} label="Today" value={stats.today} hint="visits scheduled" />
            <Stat icon={<CheckCheck className="size-4" />} label="Upcoming" value={stats.upcoming} hint="confirmed" />
            <Stat icon={<Hourglass className="size-4" />} label="Awaiting payment" value={stats.awaiting} hint="checkout in progress" />
            <Stat icon={<CircleDollarSign className="size-4" />} label="Deposits" value={money(stats.deposits)} hint="confirmed + completed" />
          </>
        )}
      </div>

      {/* Filters */}
      <div className="mt-10 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customer, address or service"
            className="h-10 pl-9"
            aria-label="Search bookings"
          />
        </div>
        <div className="flex gap-2">
          <Select value={range} onValueChange={(v) => setRange(v as Range)}>
            <SelectTrigger className="h-10 w-40" aria-label="Date range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(ranges) as Range[]).map((r) => (
                <SelectItem key={r} value={r}>{ranges[r]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon-lg" className="size-10" onClick={() => refetch()} aria-label="Refresh">
            <RefreshCw className={cn(isFetching && 'animate-spin')} />
          </Button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {(['ALL', ...STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={status === s}
            onClick={() => setStatus(s)}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
              status === s ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {s === 'ALL' ? 'All' : statusLabels[s]}
            <span className="ml-1.5 tabular-nums opacity-60">{countFor(s)}</span>
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="mt-5">
        {isPending ? (
          <Skeleton className="h-80 rounded-2xl" />
        ) : isError ? (
          <div className="rounded-2xl border p-8 text-center">
            <p className="text-muted-foreground">Couldn&apos;t load bookings.</p>
            <Button variant="outline" className="mt-4" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
            No bookings match these filters.
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="pl-5">When</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Deposit</TableHead>
                    <TableHead className="pr-5 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="pl-5">
                        <div className="font-medium">{dateShort(b.startsAt)}</div>
                        <div className="text-xs text-muted-foreground">{timeRange(b.startsAt, b.endsAt)}</div>
                      </TableCell>
                      <TableCell className="max-w-48 truncate">{b.customerEmail}</TableCell>
                      <TableCell>
                        <div>{b.serviceName}</div>
                        <div className="text-xs text-muted-foreground">{pianoLabels[b.pianoType]}</div>
                      </TableCell>
                      <TableCell className="max-w-56 truncate" title={b.address}>{b.address}</TableCell>
                      <TableCell><StatusBadge status={b.status} /></TableCell>
                      <TableCell className="text-right tabular-nums">{money(b.depositCents)}</TableCell>
                      <TableCell className="pr-5"><Actions b={b} onAction={setPending} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {rows.map((b) => (
                <div key={b.id} className="rounded-2xl border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{dateShort(b.startsAt)}</p>
                      <p className="text-xs text-muted-foreground">{timeRange(b.startsAt, b.endsAt)}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-3 text-sm">{b.serviceName} · {pianoLabels[b.pianoType]}</p>
                  <p className="truncate text-sm text-muted-foreground">{b.customerEmail}</p>
                  <p className="truncate text-sm text-muted-foreground">{b.address}</p>
                  <div className="mt-3 flex items-center justify-between border-t pt-3">
                    <span className="text-sm tabular-nums">{money(b.depositCents)}</span>
                    <Actions b={b} onAction={setPending} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.kind === 'complete' ? 'Mark this visit as completed?' : 'Cancel this booking?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending && (
                <>
                  {pending.booking.serviceName} for {pending.booking.customerEmail} on {dateShort(pending.booking.startsAt)},{' '}
                  {timeRange(pending.booking.startsAt, pending.booking.endsAt)}.
                  {pending.kind === 'cancel' && ' This frees the time slot. Deposits are not refunded automatically.'}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep as is</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction}
              className={cn(pending?.kind === 'cancel' && 'bg-destructive text-white hover:bg-destructive/90')}
            >
              {pending?.kind === 'complete' ? 'Mark completed' : 'Cancel booking'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default function AdminDashboard() {
  return (
    <PageContainer>
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-brass">Admin</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Bookings dashboard</h1>
      </div>
      <RequireAdmin>{() => <Dashboard />}</RequireAdmin>
    </PageContainer>
  )
}
