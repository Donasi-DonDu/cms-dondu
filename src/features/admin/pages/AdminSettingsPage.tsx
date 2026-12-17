import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminSystemSettings } from '@/features/admin/types/admin'

interface SectionProps {
  settings: AdminSystemSettings
  onSave: (next: AdminSystemSettings) => void
  formVersion: number
}

/** Kartu satu bagian pengaturan: judul, isi, dan tombol simpan sendiri. */
function SettingSection({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <section className="admin-card p-5 sm:p-6">
      <div className="border-b border-[#F0F0F0] pb-4">
        <h2 className="admin-section-title">{title}</h2>
        <p className="mt-1 max-w-[70ch] text-[13px] leading-relaxed text-[#616161]">
          {description}
        </p>
      </div>
      <div className="pt-4">{children}</div>
      {footer && (
        <div className="mt-5 flex justify-end border-t border-[#F0F0F0] pt-4">{footer}</div>
      )}
    </section>
  )
}

function ToggleRow({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string
  label: string
  hint: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-[#FAFAFA]"
    >
      <span className="min-w-0">
        <span className="block text-[13.5px] font-medium text-black">{label}</span>
        <span className="mt-0.5 block text-[12.5px] text-[#616161]">{hint}</span>
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-5 w-9 rounded-full bg-[#D6D6D6] transition-colors peer-checked:bg-[#06865D] peer-focus-visible:ring-2 peer-focus-visible:ring-[#06865D] peer-focus-visible:ring-offset-2" />
        <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  )
}

function PlatformInfoForm({ settings, onSave, formVersion }: SectionProps) {
  const [platformName, setPlatformName] = useState(settings.platformName)
  const [platformDescription, setPlatformDescription] = useState(settings.platformDescription)
  const [contactEmail, setContactEmail] = useState(settings.contactEmail)
  const [contactPhone, setContactPhone] = useState(settings.contactPhone)
  const nameId = useId()
  const descId = useId()
  const emailId = useId()
  const phoneId = useId()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({ ...settings, platformName, platformDescription, contactEmail, contactPhone })
  }

  return (
    <form key={`platform-${formVersion}`} onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={nameId} className="admin-field-label">
            Nama Platform
          </label>
          <input
            id={nameId}
            className="admin-input"
            value={platformName}
            onChange={(e) => setPlatformName(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={descId} className="admin-field-label">
            Deskripsi Platform
          </label>
          <textarea
            id={descId}
            rows={2}
            className="admin-textarea"
            value={platformDescription}
            onChange={(e) => setPlatformDescription(e.target.value)}
          />
          <p className="admin-field-hint">Ditampilkan pada halaman publik dan footer DonDu.</p>
        </div>
        <div>
          <label htmlFor={emailId} className="admin-field-label">
            Email Kontak
          </label>
          <input
            id={emailId}
            type="email"
            className="admin-input"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor={phoneId} className="admin-field-label">
            Telepon Kontak
          </label>
          <input
            id={phoneId}
            type="tel"
            className="admin-input admin-tabular"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end border-t border-[#F0F0F0] pt-4">
        <button type="submit" className="admin-btn admin-btn--primary">
          Simpan Informasi
        </button>
      </div>
    </form>
  )
}

function ModerationPolicyForm({ settings, onSave, formVersion }: SectionProps) {
  const [requireManual, setRequireManual] = useState(settings.requireManualGoodsModeration)
  const [autoMaskNik, setAutoMaskNik] = useState(settings.autoMaskCitizenId)
  const [minWithdrawal, setMinWithdrawal] = useState(String(settings.minWithdrawalAmount))
  const [slaHours, setSlaHours] = useState(String(settings.slaModerationHours))
  const [goodsPolicy, setGoodsPolicy] = useState(settings.goodsModerationPolicy)
  const [withdrawalPolicy, setWithdrawalPolicy] = useState(settings.withdrawalPolicy)
  const [reportPolicy, setReportPolicy] = useState(settings.reportHandlingPolicy)
  const goodsId = useId()
  const wdrId = useId()
  const rptId = useId()
  const manualId = useId()
  const maskId = useId()
  const minId = useId()
  const slaId = useId()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({
      ...settings,
      requireManualGoodsModeration: requireManual,
      autoMaskCitizenId: autoMaskNik,
      minWithdrawalAmount: Math.max(10000, Number(minWithdrawal) || 100000),
      slaModerationHours: Math.max(1, Number(slaHours) || 24),
      goodsModerationPolicy: goodsPolicy,
      withdrawalPolicy,
      reportHandlingPolicy: reportPolicy,
    })
  }

  return (
    <form key={`moderation-${formVersion}`} onSubmit={handleSubmit} className="space-y-5">
      <div className="divide-y divide-[#F0F0F0] rounded-xl border border-[#E6E6E6]">
        <ToggleRow
          id={manualId}
          label="Wajib moderasi manual barang baru"
          hint="Barang tidak tampil di katalog sebelum disetujui Admin."
          checked={requireManual}
          onChange={setRequireManual}
        />
        <ToggleRow
          id={maskId}
          label="Masking otomatis NIK dan rekening"
          hint="Menutup data sensitif pada daftar pengajuan penggalang."
          checked={autoMaskNik}
          onChange={setAutoMaskNik}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={minId} className="admin-field-label">
            Minimal pencairan dana (Rp)
          </label>
          <input
            id={minId}
            type="number"
            min={10000}
            step={10000}
            className="admin-input admin-tabular"
            value={minWithdrawal}
            onChange={(e) => setMinWithdrawal(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor={slaId} className="admin-field-label">
            Target SLA moderasi (jam)
          </label>
          <input
            id={slaId}
            type="number"
            min={1}
            max={168}
            className="admin-input admin-tabular"
            value={slaHours}
            onChange={(e) => setSlaHours(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor={goodsId} className="admin-field-label">
          Kebijakan moderasi barang
        </label>
        <textarea
          id={goodsId}
          rows={2}
          className="admin-textarea"
          value={goodsPolicy}
          onChange={(e) => setGoodsPolicy(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={wdrId} className="admin-field-label">
          Kebijakan pencairan dana
        </label>
        <textarea
          id={wdrId}
          rows={2}
          className="admin-textarea"
          value={withdrawalPolicy}
          onChange={(e) => setWithdrawalPolicy(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={rptId} className="admin-field-label">
          Kebijakan penanganan laporan
        </label>
        <textarea
          id={rptId}
          rows={2}
          className="admin-textarea"
          value={reportPolicy}
          onChange={(e) => setReportPolicy(e.target.value)}
        />
      </div>

      <div className="flex justify-end border-t border-[#F0F0F0] pt-4">
        <button type="submit" className="admin-btn admin-btn--primary">
          Simpan Kebijakan
        </button>
      </div>
    </form>
  )
}

function SecurityForm({ settings, onSave, formVersion }: SectionProps) {
  const [requireTwoFactor, setRequireTwoFactor] = useState(settings.requireTwoFactor)
  const [sessionTimeout, setSessionTimeout] = useState(String(settings.sessionTimeoutMinutes))
  const [allowedEmails, setAllowedEmails] = useState(settings.allowedAdminEmails)
  const twoFaId = useId()
  const timeoutId = useId()
  const emailsId = useId()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({
      ...settings,
      requireTwoFactor,
      sessionTimeoutMinutes: Math.max(5, Number(sessionTimeout) || 30),
      allowedAdminEmails: allowedEmails,
    })
  }

  return (
    <form key={`security-${formVersion}`} onSubmit={handleSubmit} className="space-y-5">
      <div className="divide-y divide-[#F0F0F0] rounded-xl border border-[#E6E6E6]">
        <ToggleRow
          id={twoFaId}
          label="Wajibkan verifikasi dua langkah"
          hint="Admin harus memasukkan kode tambahan saat masuk."
          checked={requireTwoFactor}
          onChange={setRequireTwoFactor}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={timeoutId} className="admin-field-label">
            Batas waktu sesi (menit)
          </label>
          <input
            id={timeoutId}
            type="number"
            min={5}
            max={480}
            className="admin-input admin-tabular"
            value={sessionTimeout}
            onChange={(e) => setSessionTimeout(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor={emailsId} className="admin-field-label">
          Email yang diizinkan masuk sebagai Admin
        </label>
        <textarea
          id={emailsId}
          rows={2}
          className="admin-textarea"
          value={allowedEmails}
          onChange={(e) => setAllowedEmails(e.target.value)}
        />
        <p className="admin-field-hint">Pisahkan beberapa alamat dengan koma.</p>
      </div>

      <div className="flex justify-end border-t border-[#F0F0F0] pt-4">
        <button type="submit" className="admin-btn admin-btn--primary">
          Simpan Keamanan
        </button>
      </div>
    </form>
  )
}

export default function AdminSettingsPage() {
  const { settings, updateSystemSettings, resetSimulation, activityLogs } = useAdminSimulation()
  const [formVersion, setFormVersion] = useState(0)
  const [resetOpen, setResetOpen] = useState(false)

  return (
    <AdminShell title="Pengaturan Sistem">
      <PageHeader
        title="Pengaturan Sistem"
        description="Atur informasi platform, kebijakan moderasi dan pencairan, keamanan akses Admin, serta pantau koneksi payment gateway. Setiap perubahan tersimpan pada data simulasi MVP."
      />

      <div className="space-y-6">
        <SettingSection
          title="Informasi Platform"
          description="Identitas DonDu yang tampil di halaman publik dan dapat dihubungi pengguna."
        >
          <PlatformInfoForm
            settings={settings}
            formVersion={formVersion}
            onSave={(next) => {
              updateSystemSettings(next)
              setFormVersion((v) => v + 1)
            }}
          />
        </SettingSection>

        <SettingSection
          title="Kebijakan dan Moderasi"
          description="Aturan operasional untuk moderasi barang, batas pencairan, penanganan laporan, serta perlindungan data pengguna."
        >
          <ModerationPolicyForm
            settings={settings}
            formVersion={formVersion}
            onSave={(next) => {
              updateSystemSettings(next)
              setFormVersion((v) => v + 1)
            }}
          />
        </SettingSection>

        <SettingSection
          title="Keamanan dan Akses"
          description="Kontrol masuk Admin: verifikasi dua langkah, batas sesi, dan daftar email yang diizinkan."
        >
          <SecurityForm
            settings={settings}
            formVersion={formVersion}
            onSave={(next) => {
              updateSystemSettings(next)
              setFormVersion((v) => v + 1)
            }}
          />
        </SettingSection>

        <SettingSection
          title="Koneksi Payment Gateway"
          description="Status integrasi Midtrans untuk pembayaran donasi uang. Halaman ini tidak menampilkan maupun menyimpan kunci API."
          footer={
            <Link to="/admin/donasi-uang" className="admin-btn admin-btn--secondary">
              Lihat Transaksi Donasi Uang
            </Link>
          }
        >
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="admin-panel p-4">
              <dt className="admin-eyebrow">Status Koneksi</dt>
              <dd className="mt-2">
                <StatusBadge status={settings.midtransConnected ? 'Aktif' : 'Nonaktif'} />
              </dd>
            </div>
            <div className="admin-panel p-4">
              <dt className="admin-eyebrow">Mode</dt>
              <dd className="mt-2 text-[14px] font-semibold text-black">
                {settings.midtransMode}
              </dd>
            </div>
            <div className="admin-panel p-4">
              <dt className="admin-eyebrow">Log Aktivitas</dt>
              <dd className="admin-tabular mt-2 text-[14px] font-semibold text-black">
                {activityLogs.length} entri
              </dd>
            </div>
          </dl>
          <p className="admin-field-hint">
            Webhook pembayaran dicatat pada halaman Transaksi Donasi Uang beserta status setiap
            transaksi.
          </p>
        </SettingSection>

        <SettingSection
          title="Data Simulasi MVP"
          description="Tindakan ini mengembalikan seluruh data moderasi, laporan, pencairan, pengguna, dan pengaturan ke kondisi awal simulasi. Perhatian: perubahan yang sudah Anda buat akan hilang."
          footer={
            <button
              type="button"
              className="admin-btn admin-btn--danger-quiet"
              onClick={() => setResetOpen(true)}
            >
              Reset Data Simulasi
            </button>
          }
        >
          <p className="text-[13.5px] leading-relaxed text-[#616161]">
            Gunakan reset saat ingin mengulang alur pengujian verifikasi penggalang, moderasi
            barang, dan pencairan dana sejak awal.
          </p>
        </SettingSection>
      </div>

      {resetOpen && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setResetOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi reset data simulasi"
            className="admin-elevated-shadow relative z-10 w-full max-w-[420px] rounded-2xl bg-white p-6"
          >
            <h2 className="text-[18px] font-semibold text-black">Reset data simulasi?</h2>
            <p className="mt-1.5 text-[13.5px] text-[#616161]">
              Seluruh status moderasi, laporan, pencairan, pengguna, kategori, dan pengaturan akan
              kembali ke kondisi awal. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="admin-btn admin-btn--quiet"
                onClick={() => setResetOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--danger"
                onClick={() => {
                  resetSimulation()
                  setResetOpen(false)
                  setFormVersion((v) => v + 1)
                }}
              >
                Ya, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
