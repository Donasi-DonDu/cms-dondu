interface BlobProps {
  className?: string
  tone?: 'strong' | 'mint' | 'brand' | 'soft'
  edge?: 'left' | 'right' | 'top' | 'bottom'
}

const COLORS = {
  strong: 'rgba(96, 186, 156, 0.82)',
  mint: 'rgba(120, 198, 170, 0.6)',
  brand: 'rgba(120, 198, 170, 0.5)',
  soft: 'rgba(150, 208, 186, 0.38)',
} as const

const DIRECTIONS = {
  left: 'to right',
  right: 'to left',
  top: 'to bottom',
  bottom: 'to top',
} as const

export function Blob({ className = '', tone = 'mint', edge = 'left' }: BlobProps) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundImage: `linear-gradient(${DIRECTIONS[edge]}, ${COLORS[tone]}, rgba(255, 255, 255, 0) 85%)` }}
      className={['landing-blob-float pointer-events-none absolute -z-10 aspect-square rounded-full', className]
        .filter(Boolean)
        .join(' ')}
    />
  )
}
