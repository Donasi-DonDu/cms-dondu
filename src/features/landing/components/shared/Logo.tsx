interface LogoProps {
  className?: string
  href?: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_STYLES = {
  sm: 'h-8',
  md: 'h-10 sm:h-12',
  lg: 'h-[72px] sm:h-[80px]',
} as const

export function Logo({ className = '', href = '#beranda', size = 'md' }: LogoProps) {
  return (
    <a
      href={href}
      className={['inline-flex shrink-0 items-center', className].filter(Boolean).join(' ')}
      aria-label="Dondu — kembali ke beranda"
    >
      <img
        src="/images/dondu-logo-green.png"
        alt=""
        className={[SIZE_STYLES[size], 'w-auto object-contain'].join(' ')}
      />
    </a>
  )
}
