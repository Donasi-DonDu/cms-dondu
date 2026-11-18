import type { ReactNode, SVGProps } from 'react'
import type { LandingIconName } from '@/features/landing/types'

/** Ikon yang digambar solid (tanpa stroke). */
const FILLED_ICONS: ReadonlySet<LandingIconName> = new Set(['quote', 'leaf'])

const ICONS: Record<LandingIconName, ReactNode> = {
  'arrow-right': <path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" />,
  'arrow-left': <path d="M20 12H5m0 0 5.5-5.5M5 12l5.5 5.5" />,
  'arrow-up-right': <path d="M7 17 17 7M8 7h9v9" />,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-right': <path d="m9 6 6 6-6 6" />,
  'chevron-left': <path d="m15 6-6 6 6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.6-3.6" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  'check-circle': (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.4 12.2 2.4 2.4 4.8-4.9" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  bookmark: <path d="M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-4.2L5.5 20V5a1 1 0 0 1 1-1Z" />,
  'heart-hand': (
    <>
      <path d="M12 20.3s-6.6-3.9-6.6-8.6a3.8 3.8 0 0 1 6.6-2.5 3.8 3.8 0 0 1 6.6 2.5c0 4.7-6.6 8.6-6.6 8.6Z" />
      <path d="M12 9.2c0-2.4 1.2-4.2 3.6-4.8M12 9.2c0-2.4-1.2-4.2-3.6-4.8" />
    </>
  ),
  hand: (
    <>
      <path d="M8.5 11V5.8a1.6 1.6 0 0 1 3.2 0V11m0-1.2a1.6 1.6 0 0 1 3.2 0V12m0-1a1.6 1.6 0 0 1 3.2 0v4.4c0 3.2-2.3 5.6-5.6 5.6h-1.6c-1.7 0-3-.8-3.9-2L4.5 15a1.7 1.7 0 0 1 2.6-2.1l1.4 1.6" />
    </>
  ),
  leaf: (
    <path d="M20.5 3.5c.4 8.7-4.6 15.2-12.4 15.2-1.2 0-2.3-.2-3.3-.6C3.2 10.7 10 4 20.5 3.5Z" />
  ),
  quote: (
    <path d="M9.2 6.5c-2.9 0-5.2 2.3-5.2 5.2v5.3h5.2v-5.3H6.5c0-1.5 1.2-2.7 2.7-2.7V6.5Zm10.4 0c-2.9 0-5.2 2.3-5.2 5.2v5.3h5.2v-5.3h-2.7c0-1.5 1.2-2.7 2.7-2.7V6.5Z" />
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.4" />
      <path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" />
    </>
  ),
  'shield-check': (
    <>
      <path d="M12 3 4.8 6v5.4c0 4.3 3 7.8 7.2 9.4 4.2-1.6 7.2-5.1 7.2-9.4V6L12 3Z" />
      <path d="m8.8 11.8 2.2 2.2 4.2-4.3" />
    </>
  ),
  wallet: (
    <>
      <path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h11.5A2.5 2.5 0 0 1 20 8.5v7A2.5 2.5 0 0 1 17.5 18H6a2.5 2.5 0 0 1-2.5-2.5v-7Z" />
      <path d="M3.5 9.5H20M15.5 13h2" />
    </>
  ),
  package: (
    <>
      <path d="M12 3.5 20 7.6v8.8L12 20.5 4 16.4V7.6l8-4.1Z" />
      <path d="m4.3 7.7 7.7 4 7.7-4M12 11.7v8.6M8 5.6l8 4.1" />
    </>
  ),
  chart: <path d="M4 19h16M7.5 16V9.5M12 16V5.5M16.5 16v-4.5" />,
  'file-text': (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5" />
    </>
  ),
  users: (
    <>
      <path d="M15.5 19v-1.4a3.6 3.6 0 0 0-3.6-3.6H6.6A3.6 3.6 0 0 0 3 17.6V19" />
      <circle cx="9.3" cy="8" r="3.4" />
      <path d="M21 19v-1.4a3.6 3.6 0 0 0-2.7-3.5M15.6 4.7a3.4 3.4 0 0 1 0 6.6" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" />
      <circle cx="12" cy="12" r="3.9" />
      <path d="M16.9 7.1h.01" />
    </>
  ),
  tiktok: (
    <>
      <path d="M14.5 3.5v10.6a3.6 3.6 0 1 1-3.1-3.6" />
      <path d="M14.5 5.3c.7 2 2.3 3.3 4.4 3.5" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.5 11.7a8.4 8.4 0 0 1-12.4 7.5L3.5 20.5l1.4-4.4A8.4 8.4 0 1 1 20.5 11.7Z" />
      <path d="M9 8.6c-.5.4-.6 1.1-.3 1.9a7.4 7.4 0 0 0 3.9 3.8c.9.4 1.6.3 2-.3l.3-.6c.2-.4 0-.7-.3-.9l-1-.6c-.3-.2-.6-.1-.8.2l-.3.4a5.5 5.5 0 0 1-2.1-2l.4-.3c.3-.2.4-.5.2-.8l-.5-.9c-.2-.3-.5-.4-.8-.3l-.5.3Z" />
    </>
  ),
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: LandingIconName
  size?: number
}

export function Icon({ name, size = 20, className, ...rest }: IconProps) {
  const isFilled = FILLED_ICONS.has(name)

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill={isFilled ? 'currentColor' : 'none'}
      stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {ICONS[name]}
    </svg>
  )
}
