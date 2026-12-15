import { useId, useState, type FormEvent } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminProfileState, AdminSystemSettings } from '@/features/admin/types/admin'

interface ProfileFormProps {
  profile: AdminProfileState
  onSave: (next: Partial<AdminProfileState>) => void
  onInvalid: (message: string) => void
}

function ProfileSettingsForm({ profile, onSave, onInvalid }: ProfileFormProps) {
  const [adminName, setAdminName] = useState(profile.name)
  const [adminEmail, setAdminEmail] = useState(profile.email)
  const nameId = useId()
  const emailId = useId()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!adminName.trim() || !adminEmail.trim().includes('@')) {
      onInvalid('Nama dan email Admin harus diisi dengan format valid.')
      return
    }
    onSave({
      name: adminName.trim(),
      email: adminEmail.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="admin-hairline-card p-6">
      <div className="space-y-4">
        <div>
          <label htmlFor={nameId} className="mb-1.5 block text-[13px] font-medium text-[#111815]">
            Nama Administrator
          </label>
          <input
            id={nameId}
            type="text"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={emailId} className="mb-1.5 block text-[13px] font-medium text-[#111815]">
            Email Administrator
          </label>
          <input
            id={emailId}
            type="email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EBE8] pt-4">
        <span className="text-[12.5px] text-[#5A6861]">Peran aktif: {profile.roleLabel}</span>
        <button
          type="submit"
          className="min-h-[40px] rounded-[10px] bg-[#06865D] px-5 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
        >
          Simpan Profil
        </button>
      </div>
    </form>
  )
}

interface PolicyFormProps {
  settings: AdminSystemSettings
  onSave: (next: AdminSystemSettings) => void
}

function PlatformPolicyForm({ settings, onSave }: PolicyFormProps) {
  const [requireManual, setRequireManual] = useState(settings.requireManualGoodsModeration)
  const [autoMaskNik, setAutoMaskNik] = useState(settings.autoMaskCitizenId)
  const [minWithdrawal, setMinWithdrawal] = useState(String(settings.minWithdrawalAmount))
  const [slaHours, setSlaHours] = useState(String(settings.slaModerationHours))

  const manualModId = useId()
  const maskNikId = useId()
  const minWdrId = useId()
  const slaId = useId()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({
      requireManualGoodsModeration: requireManual,
      autoMaskCitizenId: autoMaskNik,
      minWithdrawalAmount: Math.max(10000, Number(minWithdrawal) || 100000),
      slaModerationHours: Math.max(1, Number(slaHours) || 24),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="admin-hairline-card p-6">
      <div className="space-y-5">
        <div className="divide-y divide-[#E6EBE8] rounded-xl border border-[#E6EBE8]">
          <label
            htmlFor={manualModId}
            className="flex cursor-pointer items-start justify-between gap-4 p-4 transition-colors hover:bg-[#F8FAF9]"
          >
            <span className="min-w-0">
              <span className="block text-[13.5px] font-medium text-[#111815]">
                Wajib Moderasi Manual Barang Baru
              </span>
              <span className="mt-0.5 block text-[12.5px] text-[#5A6861]">
                Barang tidak tampil di marketplace sebelum disetujui Admin.
              </span>
            </span>
            <span className="relative mt-0.5 inline-flex shrink-0 items-center">
              <input
                id={manualModId}
                type="checkbox"
                checked={requireManual}
                onChange={(e) => setRequireManual(e.target.checked)}
                className="peer sr-only"
              />
              <span className="h-5 w-9 rounded-full bg-[#D7DFDA] transition-colors peer-checked:bg-[#06865D] peer-focus-visible:ring-2 peer-focus-visible:ring-[#06865D] peer-focus-visible:ring-offset-2" />
              <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
            </span>
          </label>

          <label
            htmlFor={maskNikId}
            className="flex cursor-pointer items-start justify-between gap-4 p-4 transition-colors hover:bg-[#F8FAF9]"
          >
            <span className="min-w-0">
              <span className="block text-[13.5px] font-medium text-[#111815]">
                Masking Otomatis NIK & Rekening
              </span>
              <span className="mt-0.5 block text-[12.5px] text-[#5A6861]">
                Melindungi data sensitif pada daftar pengajuan penggalang.
              </span>
            </span>
            <span className="relative mt-0.5 inline-flex shrink-0 items-center">
              <input
                id={maskNikId}
                type="checkbox"
                checked={autoMaskNik}
                onChange={(e) => setAutoMaskNik(e.target.checked)}
                className="peer sr-only"
              />
              <span className="h-5 w-9 rounded-full bg-[#D7DFDA] transition-colors peer-checked:bg-[#06865D] peer-focus-visible:ring-2 peer-focus-visible:ring-[#06865D] peer-focus-visible:ring-offset-2" />
              <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
            </span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={minWdrId} className="mb-1.5 block text-[13px] font-medium text-[#111815]">
              Minimal Penarikan (Rp)
            </label>
            <input
              id={minWdrId}
              type="number"
              min={10000}
              step={10000}
              value={minWithdrawal}
              onChange={(e) => setMinWithdrawal(e.target.value)}
              className="admin-tabular h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={slaId} className="mb-1.5 block text-[13px] font-medium text-[#111815]">
              Target SLA Moderasi (Jam)
            </label>
            <input
              id={slaId}
              type="number"
              min={1}
              max={168}
              value={slaHours}
              onChange={(e) => setSlaHours(e.target.value)}
              className="admin-tabular h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end border-t border-[#E6EBE8] pt-4">
        <button
          type="submit"
          className="min-h-[40px] rounded-[10px] bg-[#06865D] px-5 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
        >
          Simpan Kebijakan
        </button>
      </div>
    </form>
  )
}

export default function AdminSettingsPage() {
  const {
    profile,
    settings,
    updateAdminProfile,
    updateSystemSettings,
    resetSimulation,
    pushToast,
  } = useAdminSimulation()

  const [formVersion, setFormVersion] = useState(0)

  const handleResetSimulation = () => {
    resetSimulation()
    setFormVersion((v) => v + 1)
  }

  return (
    <AdminShell
      title="Pengaturan"
      subtitle="Identitas Administrator serta parameter kebijakan moderasi dan pencairan DonDu."
    >
      <div className="max-w-[960px] space-y-8">
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-[15.5px] font-semibold text-[#111815]">Profil Administrator</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5A6861]">
              Nama dan email ini dicatat sebagai pelaku tindakan pada setiap entri Log Aktivitas.
            </p>
          </div>
          <div className="lg:col-span-8">
            <ProfileSettingsForm
              key={`profile-${formVersion}`}
              profile={profile}
              onSave={updateAdminProfile}
              onInvalid={(msg) => pushToast('error', msg)}
            />
          </div>
        </section>

        <section className="grid gap-6 border-t border-[#E6EBE8] pt-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-[15.5px] font-semibold text-[#111815]">Kebijakan Platform</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5A6861]">
              Kontrol moderasi barang, masking identitas KTP, batas minimal penarikan, dan target SLA.
            </p>
          </div>
          <div className="lg:col-span-8">
            <PlatformPolicyForm
              key={`policy-${formVersion}`}
              settings={settings}
              onSave={updateSystemSettings}
            />
          </div>
        </section>

        <section className="grid gap-6 border-t border-[#E6EBE8] pt-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-[15.5px] font-semibold text-[#111815]">Data Simulasi MVP</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5A6861]">
              Perhatian: tindakan ini mengembalikan seluruh status moderasi, laporan, pencairan,
              dan pengaturan ke kondisi awal simulasi.
            </p>
          </div>
          <div className="lg:col-span-8">
            <div className="admin-hairline-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-[#111815]">
                  Atur Ulang Data Simulasi
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#5A6861]">
                  Gunakan saat ingin mengulang alur pengujian moderasi dan verifikasi dari awal.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetSimulation}
                className="min-h-[40px] shrink-0 rounded-[10px] border border-[#E6EBE8] bg-white px-4 text-[13px] font-medium text-[#B42318] transition-colors hover:border-[#D92D20]/40 hover:bg-[#FFF1F1]"
              >
                Reset Data Simulasi
              </button>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  )
}
