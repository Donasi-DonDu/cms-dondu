import type { FooterColumn, NavLink, SocialLink } from '@/features/landing/types'

export const NAV_LINKS: NavLink[] = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Katalog', href: '#kampanye', route: '/katalog' },
  { label: 'Cara Berdonasi', href: '#cara-berdonasi', route: '/cara-berdonasi' },
  { label: 'Bantuan', href: '#faq', route: '/bantuan' },
]

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Bantuan',
    links: [
      { label: 'Pusat Bantuan', href: '/bantuan' },
      { label: 'Panduan', href: '/cara-berdonasi' },
      { label: 'Hubungi Kami', href: 'mailto:halo@dondu.id' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Syarat dan Ketentuan', href: '#footer' },
      { label: 'Kebijakan Privasi', href: '#footer' },
    ],
  },
]

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'Instagram', href: 'https://instagram.com', icon: 'instagram' },
  { label: 'TikTok', href: 'https://tiktok.com', icon: 'tiktok' },
  { label: 'WhatsApp', href: 'https://wa.me/622150001234', icon: 'whatsapp' },
]

export const CONTACT = {
  email: 'halo@dondu.id',
  phone: '+62 21 5000 1234',
} as const

export const FOOTER_DESCRIPTION =
  'Platform yang mempertemukan mereka yang ingin membantu dengan mereka yang sedang membutuhkan bantuan melalui donasi uang maupun barang.'

export const FOOTER_TAGLINE = 'Donasi Lebih Mudah, Kebaikan Lebih Luas.'
