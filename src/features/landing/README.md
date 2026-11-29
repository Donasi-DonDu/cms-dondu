# Landing Page — `src/features/landing/`

Seluruh UI landing page DONDU (mengikuti desain Figma `Design Dondu`). Dibangun
dengan React 19 + TypeScript + Vite + Tailwind CSS v4, tanpa API/autentikasi
sendiri.

## Struktur

```text
src/features/landing/
├── components/
│   ├── HeroSection.tsx            # hero foto penuh + overlay + CTA
│   ├── CampaignSection.tsx        # filter kategori + kartu campaign + galeri
│   ├── DonationInfoSection.tsx    # "Lebih Dekat dengan Perjalanan Donasimu"
│   ├── HowToDonateSection.tsx     # stepper Donasi Uang & Donasi Barang
│   ├── DonationTrackingSection.ts# "Donasi Yang Kamu Berikan, Bisa Kamu Pantau"
│   ├── TestimonialSection.tsx     # 6 cerita donatur
│   ├── FAQSection.tsx             # akordeon FAQ (aria-expanded + region)
│   ├── CTASection.tsx             # banner "Mulai Galang Dana"
│   └── shared/                    # komponen khusus landing
│       ├── CampaignCarousel.tsx   # carousel kartu campaign
│       └── SectionHeading.tsx     # judul section + label kategori
├── data/                          # data dummy, terpisah dari komponen
│   ├── campaigns.ts
│   ├── donation.ts
│   ├── faq.ts
│   ├── site.ts                    # link navigasi & footer (dipakai SiteNavbar/SiteFooter)
│   └── testimonials.ts
├── pages/
│   └── LandingPage.tsx            # komposisi section + state pencarian
├── styles/
│   └── landing.css                # Tailwind v4 + design token + font Poppins
└── types/
    └── index.ts                   # tipe khusus landing (JourneyStep, Testimonial, ...)
```

Primitif yang dipakai lintas fitur — `Button`, `Icon`, `Blob`, `Progress`,
`CampaignCard`, `format.ts` — berada di `src/components/ui/`, begitu pula tipe
bersama (`IconName`, `Campaign`, `AuthMode`, `Category*`) di `src/types/`.

## Navigasi & autentikasi

Landing **tidak** memiliki modal auth sendiri. `Navbar`, `CTASection`, dan tombol
"Donasi Sekarang" memanggil `openAuth('login' | 'register')`, yang di
`LandingPage` diteruskan ke rute `/login` atau `/register`. Navbar global
(`src/components/layout/SiteNavbar`) sudah menautkan *Masuk* / *Daftar* ke rute
yang sama.

## Catatan teknis

- `src/App.tsx` merender landing page sampai `src/app/router.tsx` siap.
- `src/index.css` (milik tim lain) belum memuat Tailwind, sehingga
  `@import 'tailwindcss'` ada di `styles/landing.css` yang diimpor
  `LandingPage.tsx`.
- `#root` dari scaffold Vite diberi override scoped (`#root:has(> .landing-root)`)
  agar landing memakai lebar penuh tanpa menyentuh `src/index.css`.
- Foto campaign disimpan di `public/landing/`.
- Pencarian navbar memfilter kartu campaign di sisi klien (tanpa API).
