import type { FooterColumn, NavLink, SocialLink } from '@/shared/types'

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
      { label: 'Syarat dan Ketentuan', href: '/syarat-dan-ketentuan' },
      { label: 'Kebijakan Privasi', href: '/kebijakan-privasi' },
    ],
  },
]

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/dondu.peduli?bqrl=dnNraG1zMDB2bHV1',
    icon: 'instagram',
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@dondu.peduli?_r=1&_t=ZS-9C8DftHpsWa',
    icon: 'tiktok',
  },
  { label: 'WhatsApp', href: 'https://wa.me/622150001234', icon: 'whatsapp' },
]

export const CONTACT = {
  email: 'halo@dondu.id',
  phone: '+62 21 5000 1234',
} as const

export const FOOTER_DESCRIPTION =
  'Platform yang mempertemukan mereka yang ingin membantu dengan mereka yang sedang membutuhkan bantuan melalui donasi uang maupun barang.'