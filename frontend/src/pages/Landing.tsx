import { ArrowRight, CalendarCheck, CreditCard, Home, Music2, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { ServiceCard } from '@/components/ServiceCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useServices } from '@/hooks/queries'

const steps = [
  { icon: Music2, title: 'Pick a service', text: 'Routine tuning, a pitch raise for neglected pianos, or a repair diagnostic.' },
  { icon: CalendarCheck, title: 'Choose a time', text: 'Select a day and a start time that suits you. We come to your home.' },
  { icon: CreditCard, title: 'Hold it with a deposit', text: 'A small secure deposit via Stripe confirms your slot. Pay the rest after the visit.' },
]

// Placeholder FAQ copy: replace with your real policies before launch
const faqs = [
  {
    q: 'How often should my piano be tuned?',
    a: 'Most pianos benefit from tuning once or twice a year. Seasonal humidity changes are the biggest reason pianos drift.',
  },
  {
    q: "What's a pitch raise?",
    a: "If a piano hasn't been tuned in a long time it can sit well below standard pitch. A pitch raise brings it up in stages so it holds a fine tuning.",
  },
  {
    q: 'Is the deposit refundable?',
    a: "Your deposit counts toward the service price. For changes or cancellations, please contact us.",
  },
  {
    q: 'What happens after I pay the deposit?',
    a: "Your booking is confirmed as soon as the payment clears (usually a few seconds) and appears under My bookings.",
  },
]

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_80%_-10%,color-mix(in_oklch,var(--brass)_22%,transparent),transparent)]"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pb-24 md:pt-24">
        <div className="animate-in fade-in slide-in-from-bottom-3 duration-700">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-brass" /> In-home piano tuning &amp; repair
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
            Bring your piano back <em className="font-normal text-brass">in tune.</em>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Book an in-home visit in minutes. Choose a service, pick a time, and hold your
            appointment with a small deposit.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="xl" variant="brass">
              <Link to="/book">
                Book a tuning <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link to="/#services">See services &amp; prices</Link>
            </Button>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><Home className="size-4" /> We come to you</div>
            <div className="flex items-center gap-2"><ShieldCheck className="size-4" /> Secure Stripe payments</div>
          </dl>
        </div>
        <PianoArt />
      </div>
    </section>
  )
}

/** Decorative keyboard with a "tuning" wave, pure SVG so it adapts to light/dark. */
function PianoArt() {
  const white = Array.from({ length: 10 })
  const blackAfter = [0, 1, 3, 4, 5, 7, 8]
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md animate-in fade-in zoom-in-95 duration-1000">
      <div className="rounded-3xl border bg-card p-5 shadow-xl shadow-foreground/5">
        <svg viewBox="0 0 400 120" className="w-full">
          <path
            d="M0 60 Q 25 20 50 60 T 100 60 T 150 60 T 200 60 T 250 60 T 300 60 T 350 60 T 400 60"
            fill="none"
            className="stroke-brass"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <animate
              attributeName="d"
              dur="3s"
              repeatCount="indefinite"
              values="M0 60 Q 25 20 50 60 T 100 60 T 150 60 T 200 60 T 250 60 T 300 60 T 350 60 T 400 60;
                      M0 60 Q 25 45 50 60 T 100 60 T 150 60 T 200 60 T 250 60 T 300 60 T 350 60 T 400 60;
                      M0 60 Q 25 20 50 60 T 100 60 T 150 60 T 200 60 T 250 60 T 300 60 T 350 60 T 400 60"
            />
          </path>
          <line x1="0" y1="60" x2="400" y2="60" className="stroke-border" strokeDasharray="4 6" />
        </svg>
        <div className="mt-3 flex items-baseline justify-between px-1 text-xs text-muted-foreground">
          <span>A4</span>
          <span className="font-heading text-2xl font-semibold text-foreground">440.0 Hz</span>
          <span className="text-emerald-600 dark:text-emerald-400">in tune</span>
        </div>
        <svg viewBox="0 0 400 150" className="mt-4 w-full">
          {white.map((_, i) => (
            <rect key={i} x={i * 40 + 1} y="0" width="38" height="150" rx="5" className="fill-[oklch(0.985_0.008_85)] stroke-[oklch(0.85_0.012_80)]" />
          ))}
          {blackAfter.map((i) => (
            <rect key={i} x={i * 40 + 27} y="0" width="26" height="92" rx="4" className="fill-[oklch(0.19_0.012_60)]" />
          ))}
        </svg>
      </div>
    </div>
  )
}

function Services() {
  const { data: services, isPending, isError, refetch } = useServices()
  return (
    <section id="services" className="scroll-mt-20 border-y bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-widest text-brass">Services</p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Simple, upfront pricing</h2>
          <p className="mt-3 text-muted-foreground">
            Every visit includes an inspection and recommendations. You pay a deposit to book and the balance after.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {isPending &&
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
          {isError && (
            <div className="col-span-full rounded-2xl border bg-card p-8 text-center">
              <p className="text-muted-foreground">We couldn&apos;t load services right now.</p>
              <Button variant="outline" className="mt-4" onClick={() => refetch()}>Try again</Button>
            </div>
          )}
          {services?.map((s, i) => (
            <ServiceCard
              key={s.id}
              service={s}
                            footer={
                <Button asChild className="w-full" size="lg" variant={i === 0 ? 'default' : 'outline'}>
                  <Link to={`/book?service=${s.id}`}>
                    Book this <ArrowRight />
                  </Link>
                </Button>
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <p className="text-sm font-medium uppercase tracking-widest text-brass">How it works</p>
      <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Three steps to a better-sounding piano</h2>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="relative rounded-2xl border bg-card p-6">
            <span className="absolute right-5 top-4 font-heading text-5xl font-semibold text-muted-foreground/15">
              {i + 1}
            </span>
            <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
              <s.icon className="size-5" />
            </span>
            <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-8 sm:px-6">
      <h2 className="text-center text-3xl font-semibold">Questions</h2>
      <div className="mt-8 divide-y rounded-2xl border bg-card">
        {faqs.map((f) => (
          <details key={f.q} className="group px-6 py-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <span className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-14 rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
        <h2 className="text-3xl font-semibold">Ready when you are</h2>
        <p className="mx-auto mt-3 max-w-md opacity-80">Booking takes about two minutes.</p>
        <Button asChild size="xl" variant="brass" className="mt-7">
          <Link to="/book">
            Book a visit <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  )
}

export default function Landing() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Services />
      <div className="h-20" />
      <Faq />
    </>
  )
}
