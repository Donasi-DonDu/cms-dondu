import type { IconName } from '@/types'

/**
 * Tipe khusus fitur landing (footer, navigasi, konten section).
 *
 * Tipe yang dipakai lintas fitur — `IconName`, `AuthMode`, `Category*`,
 * `Campaign` — berada di `@/types`, bukan di sini.
 */

export interface NavLink {
  label: string
  href: string
  /** Bila diisi, tautan diarahkan ke route halaman lain (bukan scroll anchor). */
  route?: string
}

export interface FooterColumn {
  title: string
  links: NavLink[]
}

export interface SocialLink {
  label: string
  href: string
  icon: IconName
}

export interface JourneyStep {
  id: string
  title: string
  description: string
  image: string
  icon: IconName
}

export interface DonationStep {
  id: string
  title: string
  description: string
  icon: IconName
  /** Langkah yang sedang disorot (kartu hijau penuh). */
  active?: boolean
}

export interface TrackingFeature {
  id: string
  title: string
  description: string
  icon: IconName
}

export interface Testimonial {
  id: string
  quote: string
  name: string
  city: string
  initials: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}
