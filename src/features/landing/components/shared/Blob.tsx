interface BlobProps {
  className?: string
  tone?: 'mint' | 'brand' | 'soft'
}

const TONES = {
  mint: 'bg-[#a9dcc9]',
  brand: 'bg-[#9ad6c1]',
  soft: 'bg-[#cbe7dd]',
} as const

/** Bentuk lingkaran blur dekoratif yang muncul di beberapa section desain. */
export function Blob({ className = '', tone = 'mint' }: BlobProps) {
  return (
    <div
      aria-hidden="true"
      className={['pointer-events-none absolute aspect-square rounded-full blur-3xl', TONES[tone], className]
        .filter(Boolean)
        .join(' ')}
    />
  )
}
