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
│   ├── CampaignCarousel.tsx       # carousel kartu campaign
│   └── SectionHeading.tsx         # judul section + label kategori
├── data/                          # data dummy, terpisah dari komponen
│   ├── donation.ts
│   ├── faq.ts
│   └── testimonials.ts
├── pages/
│   └── LandingPage.tsx            # komposisi section + state pencarian
└── types/
    └── index.ts                   # tipe khusus landing (JourneyStep, Testimonial, ...)
```

Primitif yang dipakai lintas fitur — `Button`, `Icon`, `Blob`, `Progress`,
`CampaignCard`, `format.ts` — berada di `src/shared/components/ui/` dan
`src/shared/utils/`, begitu pula tipe bersama (`IconName`, `Campaign`,
`AuthMode`, `Category*`) di `src/shared/types/`.

Data yang dipakai lintas fitur tidak lagi menetap di fitur ini: daftar campaign
(`campaigns.ts`) dan chrome situs (`site.ts`) berada di `src/shared/constants/`,
karena juga dikonsumsi `features/catalog` dan `SiteFooter`.

## Navigasi & autentikasi

Landing **tidak** memiliki modal auth sendiri. `Navbar` memanggil
`openAuth('login' | 'register')`, yang di `LandingPage` diteruskan ke rute
`/login` atau `/register`. Navbar global (`src/app/layouts/SiteNavbar`) sudah
menautkan *Masuk* / *Daftar* ke rute yang sama.

Tombol "Mulai Galang Dana" pada `CTASection` tidak lagi membuka auth: ia
langsung menavigasi ke rute `/pengajuan-penggalang-dana` (halaman pengajuan
menjadi penggalang donasi).

Tombol "Donasi Sekarang" pada card kampanye berbeda: ia memakai
`useDonationFlow` (`src/shared/hooks/`), sehingga belum login akan menampilkan
modal **Login diperlukan** dari `features/auth`, sedangkan sudah login akan
menampilkan modal pilihan **Donasi Uang / Barang**.

## Catatan teknis

- Rute landing didefinisikan secara lazy di `src/app/router/index.tsx` dan
  dikomposisikan oleh `src/app/App.tsx`.
- `src/styles/index.css` (milik tim lain) belum memuat Tailwind, sehingga
  `@import 'tailwindcss'` ada di `src/styles/landing.css` yang diimpor
  `LandingPage.tsx`.
- `#root` dari scaffold Vite diberi override scoped (`#root:has(> .landing-root)`)
  agar landing memakai lebar penuh tanpa menyentuh `src/styles/index.css`.
- Foto campaign disimpan di `public/landing/`.
- Pencarian navbar memfilter kartu campaign di sisi klien (tanpa API).
