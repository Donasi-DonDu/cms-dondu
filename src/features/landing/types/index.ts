import type { IconName } from '@/shared/types'

/**
 * Tipe khusus fitur landing (konten section).
 *
 * Tipe yang dipakai lintas fitur — `IconName`, `AuthMode`, `Category*`,
 * `Campaign`, serta chrome situs (`NavLink`, `FooterColumn`, `SocialLink`) —
 * berada di `@/shared/types`, bukan di sini.
 */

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

export interface LegalSection {
  number: string
  title: string
  paragraphs: string[]
}

export type TermsSection = LegalSection

export type PrivacySection = LegalSection
