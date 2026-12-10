/**
 * Tipe bersama lintas fitur.
 *
 * Hanya tipe yang dipakai oleh lebih dari satu fitur (atau oleh
 * `shared/` & `app/`) yang boleh ada di sini. Tipe milik satu fitur tetap
 * berada di `features/<fitur>/types/`.
 */

/**
 * Nama ikon yang tersedia di `shared/components/ui/Icon.tsx`.
 * Dipakai landing, help, how-to-donate, dan komponen layout.
 */
export type IconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up-right'
  | 'chevron-down'
  | 'question'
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
  | 'user-circle'
  | 'history'
  | 'settings'
  | 'sliders'
  | 'progress-check'
  | 'bell'
  | 'log-out'
  | 'badge-check'
  | 'camera'
  | 'smile'
  | 'send'
  | 'map-pin'
  | 'instagram'
  | 'tiktok'
  | 'whatsapp'

export type AuthMode = 'login' | 'register'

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
  /** Persentase capaian dari `progress_percentage` backend, bila tersedia. */
  progressPercentage?: number
}

/** Tautan navigasi pada navbar & footer situs (chrome lintas halaman). */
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
