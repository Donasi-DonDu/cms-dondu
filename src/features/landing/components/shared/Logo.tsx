import { FOOTER_TAGLINE } from '@/features/landing/data/site'

interface LogoProps {
  className?: string
  href?: string
  size?: 'sm' | 'md' | 'lg'
  withTagline?: boolean
}

const SIZE_STYLES = {
  sm: 'text-[20px]',
  md: 'text-[26px]',
  lg: 'text-[34px] sm:text-[40px]',
} as const

export function Logo({ className = '', href = '#beranda', size = 'md', withTagline = false }: LogoProps) {
  return (
    <a
      href={href}
      className={['inline-flex flex-col text-brand-500', className].filter(Boolean).join(' ')}
      aria-label="Dondu — kembali ke beranda"
    >
      <span className={['leading-none font-bold tracking-[0.01em]', SIZE_STYLES[size]].join(' ')}>
        DONDU
      </span>
      {withTagline ? (
        <span className="mt-1.5 text-[11px] font-normal text-brand-500/90">{FOOTER_TAGLINE}</span>
      ) : null}
    </a>
  )
}
