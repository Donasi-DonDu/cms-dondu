import type { ComponentType } from 'react'

/* -------------------------------------------------------------------------- */
/*  Autentikasi                                                                */
/*  Kontrak props untuk AuthModal milik anggota 2. Landing tidak membuat modal. */
/* -------------------------------------------------------------------------- */

export type AuthMode = 'login' | 'register'

export interface AuthModalProps {
  /** Modal terbuka atau tidak. */
  isOpen: boolean
  /** Tab yang aktif saat modal dibuka. */
  mode: AuthMode
  /** Dipanggil saat pengguna menutup modal (backdrop / tombol close / Esc). */
  onClose: () => void
  /** Dipanggil saat pengguna berpindah tab Masuk <-> Daftar. */
  onSwitchMode?: (mode: AuthMode) => void
}

export interface LandingPageProps {
  /** Hook opsional: dipanggil setiap tombol Masuk/Daftar diklik. */
  onOpenAuth?: (mode: AuthMode) => void
  /** AuthModal milik anggota 2; dirender LandingPage bila tersedia. */
  AuthModal?: ComponentType<AuthModalProps>
}

/* -------------------------------------------------------------------------- */
/*  Ikon                                                                       */
/* -------------------------------------------------------------------------- */

export type LandingIconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up-right'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'search'
  | 'menu'
  | 'close'
  | 'plus'
  | 'minus'
  | 'check'
  | 'check-circle'
  | 'clock'
  | 'bookmark'
  | 'heart-hand'
  | 'hand'
  | 'leaf'
  | 'quote'
  | 'lock'
  | 'shield-check'
  | 'wallet'
  | 'package'
  | 'chart'
  | 'file-text'
  | 'users'
  | 'user-round'
  | 'badge-check'
  | 'send'
  | 'map-pin'
  | 'instagram'
  | 'tiktok'
  | 'whatsapp'

/* -------------------------------------------------------------------------- */
/*  Konten umum                                                                */
/* -------------------------------------------------------------------------- */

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
  icon: LandingIconName
}

/* -------------------------------------------------------------------------- */
/*  Kampanye                                                                   */
/* -------------------------------------------------------------------------- */

export type CategoryId = 'bencana' | 'kesehatan' | 'pendidikan' | 'sosial'

export type CategoryFilter = CategoryId | 'all'

export interface Category {
  id: CategoryId
  label: string
}

export interface Campaign {
  id: string
  title: string
  excerpt: string
  organizer: string
  category: string
  tags: string[]
  image: string
  imageAlt: string
  raised: number
  target: number
  donors: number
  daysLeft: number
}

/* -------------------------------------------------------------------------- */
/*  Section lain                                                               */
/* -------------------------------------------------------------------------- */

export interface JourneyStep {
  id: string
  title: string
  description: string
  image: string
  icon: LandingIconName
}

export interface DonationStep {
  id: string
  title: string
  description: string
  icon: LandingIconName
  /** Langkah yang sedang disorot (kartu hijau penuh). */
  active?: boolean
}

export interface TrackingFeature {
  id: string
  title: string
  description: string
  icon: LandingIconName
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
