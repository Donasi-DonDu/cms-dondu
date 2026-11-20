# Dondu — Frontend Web Platform

> Platform donasi uang & barang: temukan campaign, salurkan bantuan, dan pantau perjalanan donasi dalam satu tempat.

[![Live](https://img.shields.io/badge/live-dondu.websocket.web.id-06865d?style=flat-square)](https://dondu.websocket.web.id)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

---

## Ringkasan

**Dondu** adalah aplikasi web untuk penggalangan dan penyaluran donasi. Repositori ini berisi **frontend** Dondu: landing page publik, alur autentikasi pengguna (masuk, daftar, lupa password, verifikasi OTP, ubah password), serta dokumen legal (Syarat & Ketentuan dan Kebijakan Privasi) yang ditampilkan langsung di dalam aplikasi.

Antarmuka dibangun dari desain visual Dondu dengan pendekatan **fluid layout**: satu set ukuran (`clamp()`) yang menyesuaikan diri dari ponsel ~360 px hingga monitor 1920 px, tanpa lompatan breakpoint dan tanpa penskalaan paksa.

| | |
|---|---|
| **URL produksi** | https://dondu.websocket.web.id |
| **Stack** | React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · React Router 7 |
| **Arsitektur** | Single Page Application (statis, tanpa server rendering) |
| **Bahasa UI** | Bahasa Indonesia |

---

## Daftar Isi

- [Tampilan](#tampilan)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan Proyek](#menjalankan-proyek)
- [Konfigurasi](#konfigurasi)
- [Alur Autentikasi](#alur-autentikasi)
- [Sistem Desain & Responsivitas](#sistem-desain--responsivitas)
- [Build & Deployment](#build--deployment)
- [Kualitas Kode](#kualitas-kode)
- [Batasan & Rencana Lanjutan](#batasan--rencana-lanjutan)
- [Lisensi](#lisensi)

---

## Tampilan

| Masuk (1280×720) | Daftar (1280×720) |
|---|---|
| ![Halaman masuk](docs/screenshots/login.jpg) | ![Halaman daftar](docs/screenshots/register.jpg) |

![Halaman masuk pada 1440 px](docs/screenshots/login-wide.jpg)

---

## Fitur

### Landing page
- Hero dengan pencarian campaign, grid campaign, dan carousel.
- Seksi informasi donasi, panduan cara berdonasi, pelacakan donasi, testimoni, dan FAQ.
- Navigasi responsif; CTA mengarah ke halaman masuk/daftar.

### Autentikasi

| Halaman / Modal | Cakupan |
|---|---|
| **Masuk** | Email + password, toggle visibilitas password, tautan lupa password |
| **Daftar** | Nama lengkap, email, nomor telepon, password + konfirmasi, persetujuan S&K |
| **Lupa Password** | Input email, kirim kode OTP |
| **Verifikasi OTP** | 6 kotak input (auto-focus, paste 6 digit, submit otomatis), hitung mundur kirim ulang |
| **Ubah Password** | Password baru + konfirmasi dengan validasi kesesuaian |

### Dokumen legal
- **Syarat dan Ketentuan** (5 pasal) dan **Kebijakan Privasi** (6 pasal), konten terpisah di `src/features/auth/data/`.
- Modal dengan header tetap, isi yang dapat di-scroll, dan aksi *Setuju & Kembali* yang selalu terlihat.
- Menyetujui dokumen otomatis mencentang persetujuan pada form pendaftaran.

### Kualitas antarmuka
- Layout fluid `clamp()` — satu basis ukuran untuk semua lebar layar.
- Transisi halaman halus (CSS animation + View Transitions API) dan animasi modal.
- Menghormati `prefers-reduced-motion`.
- Form dengan label eksplisit, `aria-label` pada kontrol ikon, dan pesan error ber-`role="alert"`.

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

Tidak ada state manager eksternal maupun UI kit pihak ketiga — komponen dan token desain ditulis di dalam repositori.

---

## Struktur Proyek

```text
cms-dondu/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── landing/                  # aset gambar campaign (jpg)
├── src/
│   ├── assets/
│   │   └── hero.png              # aset latar (putih polos, siap diganti)
│   ├── components/ui/
│   │   └── Modal.tsx             # shell modal: portal, ESC, scrim, dua mode scroll
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api.ts            # panggilan auth (saat ini dummy)
│   │   │   ├── components/
│   │   │   │   ├── AuthInput.tsx
│   │   │   │   ├── AuthModal.tsx # orkestrasi 3 langkah reset password
│   │   │   │   └── modals/
│   │   │   │       ├── ForgotPasswordModal.tsx
│   │   │   │       ├── VerifyOtpModal.tsx
│   │   │   │       ├── ChangePasswordForm.tsx
│   │   │   │       ├── LegalModal.tsx        # basis modal dokumen legal
│   │   │   │       ├── TermsModal.tsx
│   │   │   │       └── PrivacyPolicyModal.tsx
│   │   │   ├── data/            # konten S&K & kebijakan privasi
│   │   │   ├── hooks/useAuthModal.ts
│   │   │   ├── pages/           # LoginPage.tsx, RegisterPage.tsx
│   │   │   ├── styles/auth.css  # tipografi auth, animasi, override autofill
│   │   │   └── types/index.ts
│   │   └── landing/
│   │       ├── components/      # section landing + komponen bersama
│   │       ├── data/            # data campaign, FAQ, testimoni, donasi
│   │       ├── pages/LandingPage.tsx
│   │       ├── styles/landing.css   # token desain + Tailwind entry
│   │       └── types/index.ts
│   ├── lib/
│   │   ├── api-client.ts        # pembungkus fetch + ApiError
│   │   └── constants.ts         # storage keys
│   ├── App.tsx                  # definisi route
│   ├── main.tsx                 # entry point
│   └── index.css                # CSS base
├── DEPLOY.md
├── server.py                    # static server + SPA fallback (produksi)
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

**Routing** (`src/App.tsx`): `/` → landing, `/login`, `/register`, selain itu dialihkan ke `/`.

**Alias impor**: `@/` → `src/` (dikonfigurasi di `vite.config.ts` dan `tsconfig.app.json`).

---

## Menjalankan Proyek

**Prasyarat:** Node.js ≥ 20.19 (disarankan Node 22 LTS) dan npm ≥ 10.

```bash
# 1. Dependensi
npm install

# 2. Mode pengembangan (HMR) — http://localhost:5173
npm run dev

# 3. Build produksi → dist/
npm run build

# 4. Pratinjau hasil build — http://localhost:4173
npm run preview
```

Menjalankan hasil build dengan server yang mendukung SPA fallback:

```bash
python3 server.py     # http://127.0.0.1:8101
```

`server.py` wajib dipakai (bukan `python -m http.server`) karena aplikasi memakai *client-side routing*: refresh di `/login` atau `/register` harus tetap mengembalikan `index.html`.

---

## Konfigurasi

Variabel lingkungan dibaca dari `.env` (Vite, prefiks `VITE_`):

| Variabel | Default | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/` | Basis URL untuk seluruh panggilan API di `src/lib/api-client.ts` |

Contoh `.env`:

```dotenv
VITE_API_BASE_URL=https://api.dondu.example/api/
```

> Saat ini `src/features/auth/api.ts` masih memakai implementasi **dummy** (tanpa backend). Kode verifikasi OTP yang diterima adalah **`123456`**, dan password minimal 8 karakter.

---

## Alur Autentikasi

Reset password berjalan sebagai satu modal tiga langkah (`AuthModal.tsx`) sehingga pengguna tidak kehilangan konteks:

```mermaid
flowchart LR
    A[LoginPage] -->|Lupa Password?| B[Lupa Password<br/>input email]
    B -->|Kirim| C[Verifikasi OTP<br/>6 digit + hitung mundur]
    C -->|Kode benar| D[Ubah Password<br/>password baru + konfirmasi]
    C -->|Kirim ulang| C
    D -->|Kirim| E[Tutup modal + notifikasi]
```

Poin implementasi:
- Kode OTP di-submit otomatis ketika enam digit terisi lengkap.
- Kotak OTP mendukung navigasi panah, *backspace* antar kotak, dan *paste* enam digit sekaligus.
- Hitung mundur kirim ulang berjalan 25 detik.
- Validasi konfirmasi password dilakukan di sisi klien sebelum permintaan dikirim.
- Pesan kegagalan API dinormalisasi oleh `formatError()` (mendukung galat per-field dari `ApiError`).

---

## Sistem Desain & Responsivitas

Token dan aturan tata letak berada di `src/features/landing/styles/landing.css` (Tailwind entry + `@theme`) dan `src/features/auth/styles/auth.css` (tipografi auth, animasi, override autofill).

**Prinsip ukuran.** Seluruh ukuran halaman auth memakai `clamp(min, preferensi, max)` sehingga skala mengikuti lebar (dan tinggi) viewport:

| Elemen | Nilai |
|---|---|
| Lebar kartu | `clamp(360px, 33.75vw, 648px)` |
| Judul utama | `clamp(28px, 2.5vw, 48px)` |
| Teks isi | `clamp(13.5px, 0.78vw, 15px)` |
| Tinggi input | `clamp(34px, 4.6vh, 44px)` |
| Lebar modal | `min(92vw, clamp(360px, 41.8vw, 802px))` |

Jarak vertikal pada halaman pendaftaran diikat ke `vh` agar form lima kolom tetap ringkas di layar pendek.

**Warna utama**: brand `#06865d` (hover `#05724f`), teks `#171717`, garis `#bdbdbd` / `#e9edeb`, latar `#ffffff`.

**Tipografi**: Poppins (300–700) untuk halaman auth; landing memakai token `--font-sans` yang sama.

**Motion**: transisi masuk halaman (fade + geser) dan animasi modal (fade + scale), ditambah *cross-fade* antar halaman melalui View Transitions API pada tautan Login ⇄ Register. Semua animasi dinonaktifkan saat `prefers-reduced-motion: reduce`.

**Catatan teknis.** `src/index.css` masih membawa gaya template Vite (lebar `#root`, perataan tengah). Halaman auth karena itu dirender sebagai layer `position: fixed` dengan kelas `.auth-page` yang me-reset tipografi secara lokal, tanpa mengubah gaya landing page.

---

## Build & Deployment

Ringkasan langkah produksi (detail ada di [`DEPLOY.md`](./DEPLOY.md)):

```bash
npm ci
npm run build
pm2 start /usr/bin/python3 --name dondu-web --cwd "$PWD" -- "$PWD/server.py"
```

- **Artefak**: `dist/` (~3,4 MB, tanpa server rendering).
- **Penyajian**: `server.py` pada `127.0.0.1:8101` — static server dengan SPA fallback, menonaktifkan directory listing.
- **Publikasi**: Cloudflare Tunnel `dondu` (`/root/.cloudflared/configdondu.yml`) → `http://localhost:8101` → `https://dondu.websocket.web.id`.
- **Cache**: aset diberi hash oleh Vite (`assets/index-<hash>.js|css`), sehingga pembaruan dapat diverifikasi dengan mencocokkan hash pada HTML publik dengan isi `dist/assets/`.

---

## Kualitas Kode

```bash
npx tsc -b        # pemeriksaan tipe (strict)
npm run lint      # oxlint
npm run build     # tsc -b && vite build
```

- TypeScript `strict` aktif; build gagal bila ada tipe/`import` yang tidak valid.
- Komponen mengikuti pemisahan per fitur (`features/<domain>/components|pages|data|styles`).
- Data statis (campaign, FAQ, testimoni, konten legal) dipisahkan dari komponen agar mudah diganti sumber API.

---

## Batasan & Rencana Lanjutan

| Area | Status saat ini | Rencana |
|---|---|---|
| Autentikasi | Dummy di `api.ts`, OTP `123456` | Integrasi endpoint `/login`, `/register`, `/reset-password` |
| Sesi | Belum ada penyimpanan token | Simpan token di `STORAGE_KEYS` + proteksi route |
| Landing data | Statis di `features/landing/data` | Ambil dari API campaign |
| Berkas sisa template | `components/ui/{Button,Input}.tsx`, `features/auth/components/PasswordInput.tsx`, `src/app/*` tidak terpakai | Dihapus pada pembersihan berikutnya |

---

## Lisensi

Repositori privat — hak cipta Dondu. Dilarang mendistribusikan ulang tanpa izin tertulis dari pemilik proyek.
