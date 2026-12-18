import { useNavigate } from 'react-router-dom'
import { AccountShell } from '@/features/account/components/AccountShell'

export function FundraiserApplicationPage() {
  const navigate = useNavigate()

  const handleStartRegistration = () => {
    navigate('/pengajuan-penggalang-dana/pendaftaran')
  }

  return (
    <AccountShell activeTab="fundraiser">
      <div>
        <h2 className="text-[18px] font-semibold text-black">Menjadi Penggalang Donasi</h2>
        <p className="mt-1 text-[14px] text-black/80">
          Lengkapi persyaratan berikut untuk mengajukan diri sebagai Penggalang Donasi.
        </p>

        <div className="flex flex-col items-center justify-center py-8 border-t border-b border-line my-6">
          <div className="flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 mb-4 shadow-2xs">
            ✓
          </div>
          <h3 className="text-[16px] font-bold text-ink">Siapkan akunmu terlebih dahulu</h3>
          <p className="text-[12.5px] text-muted text-center max-w-md mt-1">
            Untuk menjadi Penggalang Donasi, kamu perlu melengkapi beberapa informasi dan melakukan verifikasi identitas. Proses ini dilakukan untuk memastikan keamanan dan keabsahan setiap Penggalang Donasi di Dondu.
          </p>
        </div>

        <div className="mb-8">
          <h4 className="text-[13.5px] font-bold text-ink mb-4">Yang perlu untuk dipersiapkan</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
              <div>
                <h5 className="text-[12.5px] font-bold text-ink">Email Aktif</h5>
                <p className="text-[11.5px] text-muted mt-0.5">Digunakan untuk proses verifikasi akun.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
              <div>
                <h5 className="text-[12.5px] font-bold text-ink">Identitas Diri</h5>
                <p className="text-[11.5px] text-muted mt-0.5">Siapkan KTP yang masih berlaku dan dapat dibaca dengan jelas.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
              <div>
                <h5 className="text-[12.5px] font-bold text-ink">Verifikasi Wajah</h5>
                <p className="text-[11.5px] text-muted mt-0.5">Wajah akan diverifikasi untuk mencocokkan identitas.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl border border-line bg-white">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-[11px] font-bold">✓</div>
              <div>
                <h5 className="text-[12.5px] font-bold text-ink">Rekening Bank</h5>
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
    </AccountShell>
  )
}

export default FundraiserApplicationPage
