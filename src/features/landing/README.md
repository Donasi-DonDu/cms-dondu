# Landing Page — `src/features/landing/`

Seluruh UI landing page DONDU (mengikuti desain Figma `Design Dondu`). Dibangun
dengan React 19 + TypeScript + Vite + Tailwind CSS v4, tanpa API/autentikasi
sendiri.

## Struktur

```text
src/features/landing/
├── components/
│   ├── Navbar.tsx                 # logo, nav, search, Masuk/Daftar
│   ├── HeroSection.tsx            # hero foto penuh + overlay + CTA
│   ├── CampaignSection.tsx        # filter kategori + kartu campaign + galeri
│   ├── DonationInfoSection.tsx    # "Lebih Dekat dengan Perjalanan Donasimu"
│   ├── HowToDonateSection.tsx     # stepper Donasi Uang & Donasi Barang
│   ├── DonationTrackingSection.tsx# "Donasi Yang Kamu Berikan, Bisa Kamu Pantau"
│   ├── TestimonialSection.tsx     # 6 cerita donatur
│   ├── FAQSection.tsx             # akordeon FAQ (aria-expanded + region)
│   ├── CTASection.tsx             # banner "Mulai Galang Dana"
│   ├── Footer.tsx
│   └── shared/                    # komponen reusable
│       ├── Button.tsx             # Button & ButtonLink
│       ├── buttonStyles.ts
│       ├── CampaignCard.tsx
│       ├── Icon.tsx               # ikon SVG inline
│       ├── Logo.tsx
│       ├── Progress.tsx
│       ├── SectionHeading.tsx
│       └── format.ts              # format rupiah/angka/persentase
├── data/                          # data dummy, terpisah dari komponen
│   ├── campaigns.ts
│   ├── donation.ts
│   ├── faq.ts
│   ├── site.ts
│   └── testimonials.ts
├── pages/
│   └── LandingPage.tsx            # komposisi section + state pencarian & auth
├── styles/
│   └── landing.css                # Tailwind v4 + design token + font Poppins
└── types/
    └── index.ts                   # tipe data & kontrak props AuthModal
```

## Integrasi AuthModal (anggota 2)

Landing **tidak** membuat AuthModal. Kontrak props ada di `types/index.ts`:

```ts
export interface AuthModalProps {
  isOpen: boolean
  mode: 'login' | 'register'
  onClose: () => void
  onSwitchMode?: (mode: 'login' | 'register') => void
}
```

Pemakaian dari router/`src/app/`:

```tsx
import LandingPage from '@/features/landing/pages/LandingPage'
import AuthModal from '@/features/auth/components/AuthModal'

<LandingPage AuthModal={AuthModal} onOpenAuth={(mode) => console.log(mode)} />
```

- `Navbar`, `CTASection`, dan tombol "Donasi Sekarang" memanggil
  `onOpenAuth('login' | 'register')`.
- `LandingPage` menyimpan state `isOpen`/`mode` dan meneruskannya ke `AuthModal`
  (`onClose`, `onSwitchMode`).
- Bila `AuthModal` belum tersedia, klik tombol hanya memanggil `onOpenAuth`.

## Catatan teknis

- `src/App.tsx` merender landing page sampai `src/app/router.tsx` siap.
- `src/index.css` (milik tim lain) belum memuat Tailwind, sehingga
  `@import 'tailwindcss'` ada di `styles/landing.css` yang diimpor
  `LandingPage.tsx`.
- `#root` dari scaffold Vite diberi override scoped (`#root:has(> .landing-root)`)
  agar landing memakai lebar penuh tanpa menyentuh `src/index.css`.
- Foto campaign disimpan di `public/landing/`.
- Pencarian navbar memfilter kartu campaign di sisi klien (tanpa API).
