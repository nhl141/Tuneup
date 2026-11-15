import { GoogleIcon } from '@/components/brand/GoogleIcon'
import { Button } from '@/components/ui/button'
import { signIn } from '@/lib/api'
import { cn } from '@/lib/utils'

export function SignInCard({
  title = 'Sign in to continue',
  description = 'We use your Google account so you can see and manage your bookings.',
  returnTo,
  className,
}: {
  title?: string
  description?: string
  returnTo?: string
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl border bg-card p-6 text-center shadow-sm sm:p-8', className)}>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      <Button size="xl" variant="outline" className="mt-5 bg-card" onClick={() => signIn(returnTo)}>
        <GoogleIcon className="size-5" />
        Continue with Google
      </Button>
    </div>
  )
}
