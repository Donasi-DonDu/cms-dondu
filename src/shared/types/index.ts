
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
  progressPercentage?: number
}

export interface NavLink {
  label: string
  href: string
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
