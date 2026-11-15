import { Link } from 'react-router'
import { Logo } from '@/components/brand/Logo'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <Logo className="text-lg" />
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Piano tuning and repair, at your home, by appointment.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/#services" className="hover:text-foreground">Services</Link>
          <Link to="/book" className="hover:text-foreground">Book a visit</Link>
          <Link to="/bookings" className="hover:text-foreground">My bookings</Link>
          <Link to="/#faq" className="hover:text-foreground">FAQ</Link>
        </nav>
      </div>
      <div className="keys h-1.5 opacity-[0.07]" />
    </footer>
  )
}
