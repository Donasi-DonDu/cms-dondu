import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SiteNavbar } from '@/app/layouts/SiteNavbar'
import { SiteFooter } from '@/app/layouts/SiteFooter'
import { ChevronLeft } from 'lucide-react'

export function FundraiserApplicationPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleStartRegistration = () => {
    navigate('/pengajuan-penggalang-dana/pendaftaran')
  }

  return (
    <div className="landing-root catalog-root min-h-screen w-full bg-[#f8fafc] text-ink">
      <SiteNavbar query={searchQuery} onQueryChange={setSearchQuery} />

      <main className="container-x py-6 sm:py-8">
        <div className="mb-4">
          <Link
            to="/profil"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            <ChevronLeft className="size-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-card">
          <div className="mb-6">
            <h1 className="text-[20px] font-bold text-ink">Pengaturan</h1>
            <p className="text-[13px] text-muted mt-1">
              Menjadi Penggalang Donasi
            </p>
            <p className="text-[12px] text-muted">
              Lengkapi persyaratan berikut untuk mengajukan diri sebagai Penggalang Donasi.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-8 border-t border-b border-line my-6">
            <div className="flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 mb-4 shadow-2xs">
              ✓
            </div>
            <h2 className="text-[16px] font-bold text-ink">Siapkan akunmu terlebih dahulu</h2>
            <p className="text-[12.5px] text-muted text-center max-w-md mt-1">
              Untuk menjadi Penggalang Donasi, kamu perlu melengkapi beberapa informasi dan melakukan verifikasi identitas. Proses ini dilakukan untuk memastikan keamanan dan keabsahan setiap Penggalang Donasi di Dondu.
            </p>
          </div>

          <div className="mb-8">
            <h3 className="text-[13.5px] font-bold text-ink mb-4">Yang perlu untuk dipersiapkan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
                <div>
                  <h4 className="text-[12.5px] font-bold text-ink">Email Aktif</h4>
                  <p className="text-[11.5px] text-muted mt-0.5">Digunakan untuk proses verifikasi akun.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
                <div>
                  <h4 className="text-[12.5px] font-bold text-ink">Identitas Diri</h4>
                  <p className="text-[11.5px] text-muted mt-0.5">Siapkan KTP yang masih berlaku dan dapat dibaca dengan jelas.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
                <div>
                  <h4 className="text-[12.5px] font-bold text-ink">Verifikasi Wajah</h4>
                  <p className="text-[11.5px] text-muted mt-0.5">Wajah akan diverifikasi untuk mencocokkan identitas.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
                <div>
                  <h4 className="text-[12.5px] font-bold text-ink">Rekening Bank</h4>
                  <p className="text-[11.5px] text-muted mt-0.5">Gunakan rekening bank atas nama sendiri.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center pt-2">
            <span className="text-[11.5px] text-muted mb-3">Sudah menyiapkan persyaratan di atas?</span>
            <button
              type="button"
              onClick={handleStartRegistration}
              className="rounded-xl bg-brand-600 px-8 py-3 text-[13px] font-bold text-white shadow-sm hover:bg-brand-700 transition-colors"
            >
              Ajukan Menjadi Penggalang Donasi
            </button>
            <span className="text-[10.5px] text-muted mt-2">Proses pengajuan akan dilakukan secara bertahap.</span>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

export default FundraiserApplicationPage