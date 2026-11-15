import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { PageContainer } from '@/components/layout/PageContainer'

export default function NotFound() {
  return (
    <PageContainer>
      <div className="py-20 text-center">
        <p className="font-heading text-7xl font-semibold text-brass">404</p>
        <h1 className="mt-4 text-3xl font-semibold">That note isn&apos;t on this piano</h1>
        <p className="mt-3 text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Button asChild size="xl" className="mt-8">
          <Link to="/">Back home</Link>
        </Button>
      </div>
    </PageContainer>
  )
}
