import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { takePostLoginRedirect } from '@/lib/api'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

/** Spring always lands on "/" after Google sign-in; send the user back where they started. */
function usePostLoginRedirect() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname !== '/') return
    const target = takePostLoginRedirect()
    if (target && target !== '/') navigate(target, { replace: true })
    // only on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // wait a frame so the target section is rendered
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [pathname, hash])
}

export function AppLayout() {
  usePostLoginRedirect()
  useScrollOnNavigate()
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
