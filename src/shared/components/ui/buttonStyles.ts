export type ButtonVariant = 'primary' | 'outline' | 'outlineBrand' | 'white' | 'hero' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-500 text-white shadow-[0_12px_26px_-14px_rgba(6,134,93,0.9)] hover:bg-brand-600',
  outline: 'border border-line bg-white text-ink hover:border-brand-300 hover:text-brand-700',
  outlineBrand: 'border border-brand-500 bg-white text-brand-600 hover:bg-brand-50',
  white: 'bg-white text-brand-600 shadow-[0_12px_26px_-16px_rgba(6,58,43,0.7)] hover:bg-brand-50',
  hero: 'border border-white/45 bg-white/0 text-white hover:bg-white/15',
  ghost: 'text-ink hover:bg-brand-50 hover:text-brand-700',
}

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-[12px]',
  md: 'px-5 py-2.5 text-[13px]',
  lg: 'px-6 py-3 text-[13.5px]',
}

/** Kelas tombol yang dipakai bersama oleh Button (button) dan ButtonLink (anchor). */
export function buttonClass(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className = '',
): string {
  return [
    'inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition duration-200 disabled:pointer-events-none disabled:opacity-50',
    VARIANT_STYLES[variant],
    SIZE_STYLES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ')
}
