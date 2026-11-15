import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useMe } from '@/hooks/queries'
import type { Me } from '@/lib/types'
import { SignInCard } from './SignInCard'

function PageSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

/** Pages are public at the HTTP level; this gate decides what to render. The APIs stay protected server-side. */
export function RequireAuth({ children }: { children: (me: Me) => ReactNode }) {
  const { data: me, isPending } = useMe()
  if (isPending) return <PageSkeleton />
  if (!me) return <SignInCard className="mx-auto max-w-md" />
  return <>{children(me)}</>
}

export function RequireAdmin({ children }: { children: (me: Me) => ReactNode }) {
  return (
    <RequireAuth>
      {(me) =>
        me.admin ? (
          children(me)
        ) : (
          <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center">
            <ShieldAlert className="mx-auto size-10 text-muted-foreground" />
            <h2 className="mt-3 text-xl font-semibold">Admins only</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {me.email} isn&apos;t an admin account.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/">Back home</Link>
            </Button>
          </div>
        )
      }
    </RequireAuth>
  )
}
