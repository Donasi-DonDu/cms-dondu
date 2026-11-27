interface ProgressProps {
  /** Nilai 0-100. */
  value: number
  /** Label aksesibilitas, mis. "Capaian campaign". */
  label: string
  tone?: 'brand' | 'white'
  className?: string
}

const TONE_STYLES = {
  brand: { track: 'bg-[#e9edeb]', bar: 'bg-brand-500' },
  white: { track: 'bg-white/25', bar: 'bg-white' },
} as const

export function Progress({ value, label, tone = 'brand', className = '' }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const styles = TONE_STYLES[tone]

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={['h-1.5 w-full overflow-hidden rounded-full', styles.track, className]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className={['relative h-full overflow-hidden rounded-full transition-[width] duration-700 ease-out', styles.bar].join(' ')}
        style={{ width: `${clamped}%` }}
      >
        {clamped > 0 && (
          <span
            aria-hidden="true"
            className="landing-progress-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/35 to-transparent"
          />
        )}
      </div>
    </div>
  )
}
