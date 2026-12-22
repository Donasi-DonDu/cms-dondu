<a id="readme-top"></a>

<div align="center">

# Dondu

**Platform donasi uang & barang — temukan campaign, salurkan bantuan, dan pantau perjalanan donasi dalam satu tempat.**

[![React][react-shield]][react-url]
[![TypeScript][ts-shield]][ts-url]
[![Vite][vite-shield]][vite-url]
[![Tailwind CSS][tailwind-shield]][tailwind-url]
[![React Router][router-shield]][router-url]
[![Oxlint][oxlint-shield]][oxlint-url]

<sub>Repositori privat · frontend <em>single page application</em> · Bahasa Indonesia</sub>

</div>

---

## Daftar Isi

- [Ringkasan](#ringkasan)
- [Sorotan](#sorotan)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Arsitektur & Routing](#arsitektur--routing)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan Proyek](#menjalankan-proyek)
- [Konfigurasi](#konfigurasi)
- [Alur Autentikasi](#alur-autentikasi)
- [Sistem Desain & Responsivitas](#sistem-desain--responsivitas)
- [Kualitas Kode](#kualitas-kode)
- [Batasan & Rencana Lanjutan](#batasan--rencana-lanjutan)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)
- [Kredit](#kredit)

---

## Ringkasan

**Dondu** adalah platform penggalangan dan penyaluran donasi. Repositori ini berisi **frontend** Dondu berupa *single page application*: landing page publik, alur autentikasi (masuk, daftar, lupa password, verifikasi OTP, ubah password), serta dokumen legal — Syarat & Ketentuan dan Kebijakan Privasi — yang ditampilkan langsung di dalam aplikasi.

| Aspek | Keterangan |
|---|---|
| Jenis proyek | Frontend SPA — hasil build statis, tanpa server rendering |
| Stack | React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · React Router 7 |
| Halaman | `/` landing · `/login` · `/register` · path lain dialihkan ke `/` |
| Bahasa antarmuka | Bahasa Indonesia |
| Data landing | Statis, terpusat di `src/features/landing/data/` |
| Sumber data auth | `VITE_API_BASE_URL` (lihat [Konfigurasi](#konfigurasi)) |
| Status repositori | Privat — **tidak menyediakan tautan demo maupun server publik** |

> Aplikasi dijalankan sepenuhnya secara lokal. Langkahnya ada di [Menjalankan Proyek](#menjalankan-proyek).

### Sorotan

- **Satu skala untuk semua layar** — ukuran halaman auth memakai `clamp()`, menyesuaikan dari ponsel ±360 px hingga monitor 1920 px tanpa lompatan breakpoint.
- **Reset password satu alur** — tiga langkah (email → OTP → password baru) di dalam satu modal, sehingga pengguna tidak kehilangan konteks.
- **Dokumen legal siap pakai** — Syarat & Ketentuan serta Kebijakan Privasi dibaca pada modal bertinggi tetap, dan persetujuan otomatis tercentang di form pendaftaran.
- **Navigasi landing adaptif** — scroll-spy dengan indikator bergerak, deep-link ke seksi, serta perilaku navbar saat halaman digulir.
- **Ramah aksesibilitas** — label eksplisit, `role="alert"` / `aria-live`, fokus terkelola di dalam modal, dan animasi dinonaktifkan pada `prefers-reduced-motion`.
- **Tanpa UI kit & state manager eksternal** — seluruh komponen dan token desain ditulis di dalam repositori.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Fitur

### Landing page

- **Navbar** — logo, tautan seksi dengan scroll-spy, pencarian cepat, serta tombol *Masuk* / *Daftar* yang mengarah ke `/login` dan `/register`.
- **Hero** — foto penuh dengan overlay, kolom pencarian campaign, dan CTA utama.
- **Campaign** — filter kategori, grid kartu campaign (target, terkumpul, progres), dan carousel.
- **Informasi & panduan** — seksi "Lebih Dekat dengan Perjalanan Donasimu", stepper donasi uang & donasi barang, serta pelacakan donasi.
- **Sosial proof** — enam testimoni donatur.
- **FAQ** — akordeon dengan `aria-expanded` dan region yang konsisten.
- **Penutup** — banner "Mulai Galang Dana", footer, dan tautan legal.

### Autentikasi

| Halaman / Modal | Cakupan |
|---|---|
| **Masuk** (`/login`) | Email + password, toggle visibilitas password, tautan *Lupa Password?* |
| **Daftar** (`/register`) | Nama lengkap, username, email, nomor telepon, password + konfirmasi, persetujuan S&K |
| **Lupa Password** | Input email, kirim kode OTP |
| **Verifikasi OTP** | Enam kotak input (auto-focus, navigasi panah, *paste* 6 digit, submit otomatis), hitung mundur kirim ulang 25 detik, tautan kembali ke input email |
| **Ubah Password** | Password baru + konfirmasi, validasi kesesuaian di sisi klien |

Seluruh alur reset password diorkestrasi oleh `AuthModal.tsx` sehingga berjalan sebagai satu modal tiga langkah.

### Dokumen legal

- `LegalModal.tsx` menjadi basis tampilan: header tetap, isi yang dapat di-scroll, dan aksi *Setuju & Kembali* yang selalu terlihat.
- **Syarat & Ketentuan** (5 pasal) dan **Kebijakan Privasi** (6 pasal), kontennya terpisah di `src/features/auth/data/`.
- Menyetujui dokumen otomatis mencentang persetujuan pada form pendaftaran.

### Kualitas antarmuka

- Layout fluid berbasis `clamp()` — satu basis ukuran untuk semua lebar layar.
- Transisi halaman (CSS animation) dan *cross-fade* antar rute Login ⇄ Register memakai View Transitions API.
- Animasi dinonaktifkan saat pengguna memilih `prefers-reduced-motion: reduce`.
- Form dengan label eksplisit, `aria-label` pada kontrol ikon, pesan galat ber-`role="alert"`, dan banner sukses ber-`role="status"`.
- Modal memakai portal, dapat ditutup dengan `Esc` maupun klik scrim, dan menyediakan dua mode tinggi isi (mengikuti konten atau area scroll tetap).

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Tech Stack

| Kategori | Teknologi | Versi |
|---|---|---|
| UI library | React DOM | 19.3 |
| Bahasa | TypeScript | 7.0 |
| Build tool | Vite | 8.3 |
| Styling | Tailwind CSS (`@tailwindcss/vite`) | 4.3 |
| Routing | React Router DOM | 7.18 |
| Linter | Oxlint | 1.90 |

Catatan:

- Tidak ada UI kit pihak ketiga maupun state manager eksternal — komponen, token desain, dan utilitas ditulis di repositori.
- Tailwind dimuat sebagai plugin Vite; token warna, tipografi, dan animasi dideklarasikan lewat `@theme` di `src/styles/landing.css`.
- HTTP layer dibungkus `src/shared/lib/api-client.ts` (`apiPost` + `ApiError`), tanpa dependensi tambahan seperti Axios.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Arsitektur & Routing

```mermaid
flowchart TD
    Main["src/main.tsx"] --> App["src/app/App.tsx — BrowserRouter"]
    App --> Landing["/ — LandingPage"]
    App --> Login["/login — LoginPage"]
    App --> Register["/register — RegisterPage"]
    App --> Fallback["* — Navigate ke /"]

    Landing --> Navbar["Navbar"]
    Navbar --> Login
    Navbar --> Register

    Login --> AuthModal["AuthModal — Lupa Password"]
    AuthModal --> StepEmail["1. Input email"]
    StepEmail --> StepOtp["2. Verifikasi OTP"]
    StepOtp --> StepPassword["3. Ubah password"]

    Register --> Terms["TermsModal"]
    Register --> Privacy["PrivacyPolicyModal"]
```

- Rute didefinisikan di `src/app/router/index.tsx` (lazy import + `Routes`), dikomposisikan oleh `src/app/App.tsx` dengan `BrowserRouter`.
- Alias impor `@/` → `src/`, dikonfigurasi di `vite.config.ts` dan `tsconfig.app.json`.
- Karena memakai *client-side routing*, server produksi **wajib** mengembalikan `index.html` untuk `/login` dan `/register` (SPA fallback). Tanpa itu, refresh di kedua rute akan menghasilkan 404.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Struktur Proyek

```text
cms-dondu/
├── public/
│   ├── favicon.png
│   ├── images/                      # logo, ikon, ilustrasi, logo payment gateway
│   ├── how-to-donate/               # foto contoh donasi
│   └── landing/                     # 7 foto campaign (jpg)
├── src/
│   ├── app/                         # lapisan komposisi: routing, layout utama, bootstrap
│   │   ├── App.tsx                  # BrowserRouter + ResourceLoadingGate + Suspense
│   │   ├── router/index.tsx         # lazy import halaman, ScrollManager, daftar rute
│   │   └── layouts/                 # SiteNavbar, SiteFooter, NavbarUserActions
│   ├── assets/
│   │   └── images/hero.png          # foto latar Login & Register
│   ├── features/                    # satu folder per domain bisnis
│   │   ├── auth/
│   │   │   ├── api.ts               # login/register, Google OAuth, & alur reset password
│   │   │   ├── components/
│   │   │   │   ├── AuthInput.tsx
│   │   │   │   ├── AuthModal.tsx    # orkestrasi 3 langkah reset password
│   │   │   │   ├── GoogleAuthButton.tsx
│   │   │   │   ├── LoginRequiredModal.tsx
│   │   │   │   ├── modals/          # ForgotPasswordForm, VerifyOtpForm, ChangePasswordForm, legal
│   │   │   │   └── register/        # RegisterEmailStep, RegisterOtpModal, RegisterProfileStep
│   │   │   ├── data/                # konten S&K & kebijakan privasi
│   │   │   ├── pages/               # LoginPage.tsx, RegisterPage.tsx, GoogleCallbackPage.tsx
│   │   │   ├── styles/auth.css      # tipografi auth, animasi, override autofill
│   │   │   └── types/index.ts
│   │   ├── landing/
│   │   │   ├── components/          # section landing + CampaignCarousel, SectionHeading
│   │   │   ├── data/                # donation, faq, testimonials
│   │   │   ├── pages/LandingPage.tsx
│   │   │   └── types/index.ts       # tipe khusus landing
│   │   └── catalog/ · help/ · how-to-donate/ · how-to-fundraise/ · notifications/
│   ├── shared/                      # resource reusable lintas fitur, bebas dependensi fitur
│   │   ├── components/
│   │   │   ├── ui/                  # primitif lintas fitur
│   │   │   │   ├── Modal.tsx            # shell modal: portal, ESC, scrim, dua mode scroll
│   │   │   │   ├── Button.tsx · buttonStyles.ts
│   │   │   │   ├── Icon.tsx · Blob.tsx · Progress.tsx
│   │   │   │   ├── CampaignCard.tsx · ScrollReveal.tsx
│   │   │   │   ├── DonduLoadingOverlay.tsx · ResourceLoadingGate.tsx
│   │   │   │   └── ...
│   │   │   └── donation/            # alur donasi dipakai katalog & landing
│   │   │       ├── DonationModal.tsx      # pilihan "Donasikan Sekarang"
│   │   │       ├── qrPattern.ts           # pola QR bersama dua modal
│   │   │       ├── DonasiUangModal/       # modal donasi uang
│   │   │       │   ├── DonasiUangModal.tsx  # state & orkestrasi 3 step
│   │   │       │   ├── types.ts · data.ts   # interface & data statis
│   │   │       │   └── components/          # Stepper, Step1-Step3, metode bayar
│   │   │       └── DonasiBarang/          # modal donasi barang
│   │   │           ├── DonasiBarangModal.tsx  # state & orkestrasi 4 step
│   │   │           ├── types.ts · data.ts     # interface & data statis
│   │   │           └── components/            # Stepper, Step1-Step4, ikon, field
│   │   ├── constants/               # storage.ts (STORAGE_KEYS), site.ts, campaigns.ts
│   │   ├── hooks/                   # useSavedCampaigns.ts (wrapper store), useDonationFlow.tsx
│   │   ├── lib/                     # api-client.ts (HTTP), auth.ts (sesi lokal)
│   │   ├── stores/                  # state global: authStore.ts (sesi), savedCampaignsStore.ts (campaign tersimpan)
│   │   ├── types/index.ts           # tipe bersama lintas fitur (IconName, Campaign, AuthMode, ...)
│   │   └── utils/format.ts          # format rupiah/angka/persentase
│   ├── styles/
│   │   ├── index.css                # CSS base (masih membawa gaya template Vite)
│   │   └── landing.css              # token desain + @theme Tailwind (entry global)
│   └── main.tsx                     # entry point React
├── .oxlintrc.json
├── index.html
├── package.json
├── tsconfig.json · tsconfig.app.json · tsconfig.node.json
├── vite.config.ts
└── README.md
```

Arah dependensi: `main.tsx` → `app/` → `features/` → `shared/`. `shared/` tidak mengimpor `features/` maupun `app/`. Pengecualian yang sudah ada: `shared/api/donationsApi.ts`, `shared/api/donationHistoryApi.ts`, `shared/components/ui/ResourceLoadingGate.tsx`, dan `shared/stores/savedCampaignsStore.ts` (butuh API bookmark campaign).

Dokumentasi khusus landing page tersedia di `src/features/landing/README.md`.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Menjalankan Proyek

**Prasyarat:** Node.js ≥ 20.19 (disarankan Node 22 LTS) dan npm ≥ 10.

```bash
# 1. Pasang dependensi
npm install

# 2. Mode pengembangan (HMR) — http://localhost:5173
npm run dev

# 3. Build produksi → dist/
npm run build

# 4. Pratinjau hasil build — http://localhost:4173
npm run preview
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan Vite dev server dengan hot module replacement |
| `npm run build` | Pemeriksaan tipe (`tsc -b`) lalu build produksi ke `dist/` |
| `npm run preview` | Menyajikan hasil `dist/` secara lokal (SPA fallback aktif) |
| `npm run lint` | Menjalankan Oxlint pada seluruh berkas proyek |

> **SPA fallback.** Deploy statis apa pun harus mengarahkan seluruh path ke `index.html`. Tanpa rewrite tersebut, membuka atau me-refresh `/login` dan `/register` akan berakhir 404.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Konfigurasi

Variabel lingkungan dibaca dari `.env` (Vite, prefiks `VITE_`). Berkas `.env` dan `.env.*` sudah diabaikan git sehingga kredensial tidak ikut ter-commit.

| Variabel | Default | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/` | Basis URL seluruh panggilan API di `src/shared/lib/api-client.ts` |

Contoh `.env` untuk pengembangan lokal:

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api/
```

- `apiPost()` menormalkan garis miring di akhir URL, jadi `.../api` dan `.../api/` sama-sama valid.
- Respons galat backend berformat `{ message, errors: { field: [pesan] } }` dipetakan ke `ApiError` dan ditampilkan per field oleh `formatError()`.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Alur Autentikasi

Reset password berjalan sebagai satu modal tiga langkah (`AuthModal.tsx`) sehingga pengguna tidak kehilangan konteks:

```mermaid
flowchart LR
    A["LoginPage"] -->|"Lupa Password?"| B["Lupa Password<br/>input email"]
    B -->|"Kirim"| C["Verifikasi OTP<br/>6 digit + hitung mundur"]
    C -->|"Kode benar"| D["Ubah Password<br/>password baru + konfirmasi"]
    C -->|"Kirim ulang / kembali"| B
    D -->|"Kirim"| E["Modal ditutup + notifikasi"]
```

Poin implementasi:

- Kode OTP di-submit otomatis begitu enam digit terisi lengkap.
- Kotak OTP mendukung navigasi panah, *backspace* antar kotak, dan *paste* enam digit sekaligus.
- Hitung mundur kirim ulang berjalan **25 detik** (`RESEND_SECONDS`), dengan tombol **Kirim Ulang** dan tautan **Kembali ke email**.
- Validasi konfirmasi password dilakukan di sisi klien sebelum permintaan dikirim.
- Pesan kegagalan dinormalisasi oleh `formatError()` (mendukung galat per field dari `ApiError`), sedangkan pesan sukses ditampilkan pada banner `notice`.
- **Integrasi API.** Alur autentikasi (login, registrasi dengan OTP, lupa & ubah password, serta Google OAuth) telah terintegrasi penuh ke backend melalui `src/features/auth/api.ts` dan basis URL `VITE_API_BASE_URL`.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Sistem Desain & Responsivitas

Token dan aturan tata letak berada di `src/styles/landing.css` (Tailwind entry + `@theme`) dan `src/features/auth/styles/auth.css` (tipografi auth, animasi, override autofill).

**Prinsip ukuran.** Seluruh ukuran halaman auth memakai `clamp(min, preferensi, max)` sehingga skala mengikuti lebar (dan tinggi) viewport:

| Elemen | Nilai |
|---|---|
| Lebar kartu | `clamp(360px, 33.75vw, 648px)` |
| Judul utama | `clamp(28px, 2.5vw, 48px)` |
| Teks isi | `clamp(13.5px, 0.78vw, 15px)` |
| Tinggi input | `clamp(34px, 4.6vh, 44px)` |
| Lebar modal | `min(92vw, clamp(360px, 41.8vw, 802px))` |

Jarak vertikal pada halaman pendaftaran diikat ke `vh` agar form lima kolom tetap ringkas di layar pendek.

| Aspek | Nilai |
|---|---|
| Warna brand | `#06865d` (hover `#05724f`) |
| Warna teks | `#171717` (sekunder `#8a8a8a`) |
| Garis | `#bdbdbd` / `#e9edeb` |
| Latar | `#ffffff` (input OTP `#e6e6e6`) |
| Tipografi | Poppins 300–700 |

**Motion.** Transisi masuk halaman (fade + geser) dan animasi modal (fade + scale), ditambah *cross-fade* antar rute melalui View Transitions API. Semuanya dinonaktifkan pada `prefers-reduced-motion: reduce`.

**Catatan teknis.** `src/styles/index.css` masih membawa gaya template Vite (lebar `#root` 1126 px dan perataan tengah). Halaman auth karena itu dirender sebagai layer `position: fixed` dengan kelas `.auth-page` yang me-reset tipografi secara lokal, tanpa mengubah gaya landing page.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Kualitas Kode

```bash
npx tsc -b        # pemeriksaan tipe proyek (noEmit)
npm run lint      # oxlint (plugin: react, typescript, oxc)
npm run build     # tsc -b && vite build
```

- `tsconfig.app.json` mengaktifkan `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, dan `noFallthroughCasesInSwitch`; build gagal bila ada tipe atau impor yang tidak valid.
- Aturan Oxlint kustom (`.oxlintrc.json`): `react/rules-of-hooks` = error, `react/only-export-components` = warning.
- Batas tanggung jawab kode dijaga lewat tiga lapisan: `app/` (routing, layout utama, bootstrap), `features/<domain>/components|pages|data|hooks|styles|types`, dan `shared/` (primitif UI, hooks, konstanta, util, tipe, state global) yang bebas dependensi ke fitur.
- Data statis (campaign, FAQ, testimoni, konten legal) dipisahkan dari komponen agar mudah diganti sumber API.
- Belum ada test otomatis — belum ada skrip `test` di `package.json`; validasi saat ini mengandalkan pemeriksaan tipe, lint, dan build.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---


## Batasan & Rencana Lanjutan

| Area | Status saat ini | Rencana |
|---|---|---|
| Form masuk & daftar | Terintegrasi penuh ke API backend (`/api/login`, `/api/register/*`) | Penambahan validasi lanjutan jika diperlukan |
| Lupa password | Terintegrasi penuh ke API backend (`/api/forgot-password/*`, `/api/reset-password`) | Monitoring error rate |
| Masuk dengan Google | Frontend siap (`/api/auth/google/redirect`, callback `/auth/google/callback?code=...` → tukar kode sekali pakai via `POST /api/auth/google/exchange` → simpan token & user di `localStorage` → redirect) | Sinkronisasi OAuth client ID & secret di backend dan Google Cloud Console |
| Sesi pengguna | Token, refresh token (14 hari), & user tersimpan di `localStorage` (`dondu_token`, `dondu_refresh_token`, `dondu_user`); 401 ditangani di `api-client.ts` — `apiRequest` untuk request JSON dan `apiFetch` untuk `fetch` mentah (unggahan multipart, respons non-JSON) — menukar refresh token lalu ulangi request sekali, dengan lock dalam tab agar paralel 401 hanya memanggil `/api/auth/refresh` sekali; lock lintas tab (Web Locks + cek ulang storage) mencegah dua tab saling memakan rotasi; logout di tab lain ikut mengakhiri sesi di tab ini; state sesi hidup di `shared/stores/authStore.ts` (localStorage tetap sumber kebenaran, event sesi jadi penghubungnya) sehingga navbar dan seluruh halaman ikut berubah saat login/logout/401; navbar menyediakan fitur logout | Persistensi token + proteksi rute dashboard lanjutan |
| Data landing | Statis di `features/landing/data/`; data campaign & chrome situs di `shared/constants/` | Ambil dari API campaign jika backend sudah menyediakan endpoint |
| Berkas sisa template | Berkas mati telah dibersihkan | Menjaga repositori tetap ringkas dan bebas dead code |
| Styling global | `src/styles/index.css` masih memuat reset template | Dipindahkan ke `landing.css` / `auth.css` |
| Test | Belum ada | Tambahkan Vitest + Testing Library untuk alur auth |

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Kontribusi

Repositori ini privat dan dikelola secara internal. Alur kerja yang dipakai:

```bash
git switch -c feat/nama-fitur     # atau fix/nama-bug, docs/..., refactor/...
npm install
npm run dev
npm run lint && npm run build     # wajib lolos sebelum push
```

- **Pesan commit** mengikuti Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `chore:`.
- **Sebelum merge:** lint tanpa error, build sukses, dan perubahan UI disertai tangkapan layar pada deskripsi PR.
- **Jangan commit** `.env`, kredensial, atau artefak build (`dist/` sudah di-ignore).
- Perubahan besar sebaiknya didiskusikan lebih dulu lewat issue agar tidak tumpang tindih dengan pekerjaan lain.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Lisensi

Repositori privat — hak cipta Dondu. Dilarang menyalin, mendistribusikan ulang, atau mempublikasikan sebagian maupun seluruh kode tanpa izin tertulis dari pemilik proyek.

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

---

## Kredit

Dibangun dengan teknologi dan referensi berikut:

- [React](https://react.dev) · [TypeScript](https://www.typescriptlang.org) · [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com) · [React Router](https://reactrouter.com) · [Oxlint](https://oxc.rs)
- [Shields.io](https://shields.io) untuk badge, [Mermaid](https://mermaid.js.org) untuk diagram
- Struktur dokumentasi terinspirasi [Best-README-Template](https://github.com/othneildrew/Best-README-Template) dan [Make a README](https://www.makeareadme.com)

<p align="right">(<a href="#readme-top">kembali ke atas</a>)</p>

[react-shield]: https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white
[react-url]: https://react.dev
[ts-shield]: https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[ts-url]: https://www.typescriptlang.org
[vite-shield]: https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white
[vite-url]: https://vite.dev
[tailwind-shield]: https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white
[tailwind-url]: https://tailwindcss.com
[router-shield]: https://img.shields.io/badge/React_Router-7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white
[router-url]: https://reactrouter.com
[oxlint-shield]: https://img.shields.io/badge/Oxlint-1.90-1F2937?style=for-the-badge&logo=oxc&logoColor=white
[oxlint-url]: https://oxc.rs

