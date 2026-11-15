import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { pianoLabels } from '@/lib/format'
import type { PianoType } from '@/lib/types'
import { cn } from '@/lib/utils'
import { detailsSchema, type DetailsValues } from '../detailsSchema'
import { StepHeading } from './ServiceStep'

const pianoHints: Record<PianoType, string> = {
  SPINET: 'Under 40" tall',
  UPRIGHT: 'Console or studio',
  BABY_GRAND: 'Under 5\'6" long',
  GRAND: 'Parlor to concert',
}

function PianoGlyph({ type }: { type: PianoType }) {
  const common = 'fill-none stroke-current'
  const shapes: Record<PianoType, React.ReactNode> = {
    SPINET: <rect x="10" y="18" width="28" height="18" rx="2" className={common} strokeWidth="2" />,
    UPRIGHT: <rect x="10" y="8" width="28" height="28" rx="2" className={common} strokeWidth="2" />,
    BABY_GRAND: <path d="M8 30h22c6 0 10-4 10-9s-4-7-9-7c-4 0-5-4-10-4H8z" className={common} strokeWidth="2" />,
    GRAND: <path d="M4 30h28c7 0 12-4 12-10s-5-8-11-8c-5 0-6-6-14-6H4z" className={common} strokeWidth="2" />,
  }
  return (
    <svg viewBox="0 0 48 40" className="h-10 w-12" aria-hidden>
      {shapes[type]}
      <path d="M8 36v2M36 36v2" className="stroke-current" strokeWidth="2" />
    </svg>
  )
}

export function DetailsStep({
  defaults,
  serverErrors,
  onChange,
  formId,
  onValid,
}: {
  defaults: DetailsValues
  serverErrors?: Record<string, string>
  onChange: (values: Partial<DetailsValues>) => void
  formId: string
  onValid: () => void
}) {
  const form = useForm<DetailsValues>({ resolver: zodResolver(detailsSchema), defaultValues: defaults, mode: 'onTouched' })
  const { register, control, handleSubmit, formState, setError, watch } = form

  // Keep the draft in sync as the user types
  useEffect(() => {
    const sub = watch((v) => onChange(v as Partial<DetailsValues>))
    return () => sub.unsubscribe()
  }, [watch, onChange])

  useEffect(() => {
    for (const [field, message] of Object.entries(serverErrors ?? {})) {
      if (field in defaults) setError(field as keyof DetailsValues, { message })
    }
  }, [serverErrors, setError, defaults])

  const notes = watch('pianoNotes') ?? ''

  return (
    <form id={formId} onSubmit={handleSubmit(onValid)} noValidate>
      <StepHeading title="Tell us about your piano" subtitle="This helps the technician bring the right tools." />

      <div className="space-y-7">
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Piano type</legend>
          <Controller
            control={control}
            name="pianoType"
            render={({ field }) => (
              <div role="radiogroup" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(Object.keys(pianoLabels) as PianoType[]).map((t) => {
                  const selected = field.value === t
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => field.onChange(t)}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-xl border bg-card px-3 py-4 text-center transition-colors hover:border-foreground/30',
                        selected && 'border-brass bg-accent ring-2 ring-brass/40',
                      )}
                    >
                      <span className={cn('text-muted-foreground', selected && 'text-foreground')}>
                        <PianoGlyph type={t} />
                      </span>
                      <span className="text-sm font-medium">{pianoLabels[t]}</span>
                      <span className="text-xs text-muted-foreground">{pianoHints[t]}</span>
                    </button>
                  )
                })}
              </div>
            )}
          />
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="address">Visit address</Label>
          <Input
            id="address"
            autoComplete="street-address"
            placeholder="123 Main St, Apt 4, Springfield"
            aria-invalid={!!formState.errors.address}
            className="h-11"
            {...register('address')}
          />
          {formState.errors.address && <p className="text-sm text-destructive">{formState.errors.address.message}</p>}
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="pianoNotes">
              Notes <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <span className={cn('text-xs tabular-nums text-muted-foreground', notes.length > 1000 && 'text-destructive')}>
              {notes.length}/1000
            </span>
          </div>
          <Textarea
            id="pianoNotes"
            rows={4}
            placeholder="Make and model, when it was last tuned, sticky keys, buzzing notes, stairs or parking info…"
            aria-invalid={!!formState.errors.pianoNotes}
            {...register('pianoNotes')}
          />
          {formState.errors.pianoNotes && <p className="text-sm text-destructive">{formState.errors.pianoNotes.message}</p>}
        </div>
      </div>
    </form>
  )
}
