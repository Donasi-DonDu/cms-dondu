import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { Info, RefreshCw, Save, ShieldCheck } from 'lucide-react'

import { getAdminSettings, updateAdminSettings } from '@/features/admin/api/adminSettingsApi'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminInfoNotice, AdminPageHeader } from '@/features/admin/components/console/AdminConsole'
import { AdminReasonModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import '@/features/admin/styles/admin-pages.css'

const KNOWN_KEYS = new Set(['platform_name', 'platform_fee_percent', 'maintenance_mode'])
const SENSITIVE_KEY_PATTERN = /(secret|token|password|server_key|api_key|private)/i

function settingText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return fallback
}

function isMaintenanceEnabled(value: unknown): boolean {
  if (typeof value === 'boolean') return value
  const normalized = settingText(value).trim().toLowerCase()
  return normalized === 'true' || normalized === '1' || normalized === 'yes'
}

function formatSettingLabel(key: string): string {
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (char) => char.toUpperCase())
}

export default function AdminSettingsPage() {
  const { pushToast } = useAdminSimulation()
  const { data, status, error, reload } = useAdminQuery('admin-settings', getAdminSettings)

  const [platformName, setPlatformName] = useState('')
  const [feePercent, setFeePercent] = useState('0')
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [baseline, setBaseline] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; fee?: string }>({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const nameId = useId()
  const feeId = useId()

  useEffect(() => {
    if (status !== 'success' || !data) return
    const nextName = settingText(data.platform_name, 'DonDu')
    const nextFee = settingText(data.platform_fee_percent, '0')
    const nextMaintenance = isMaintenanceEnabled(data.maintenance_mode)
    setPlatformName(nextName)
    setFeePercent(nextFee)
    setMaintenanceMode(nextMaintenance)
    setBaseline(JSON.stringify([nextName, nextFee, nextMaintenance]))
    setFieldErrors({})
  }, [data, status])

  const snapshot = JSON.stringify([platformName, feePercent, maintenanceMode])
  const isDirty = status === 'success' && snapshot !== baseline

  const extraKeys = useMemo(() => {
    if (!data) return []
    return Object.keys(data).filter((key) => !KNOWN_KEYS.has(key))
  }, [data])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: { name?: string; fee?: string } = {}
    if (!platformName.trim()) nextErrors.name = 'Nama platform wajib diisi.'

    const parsedFee = Number(feePercent.replace(',', '.'))
    if (!feePercent.trim() || !Number.isFinite(parsedFee)) {
      nextErrors.fee = 'Persentase biaya platform harus berupa angka.'
    } else if (parsedFee < 0 || parsedFee > 100) {
      nextErrors.fee = 'Persentase biaya platform harus di antara 0 dan 100.'
    }

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setConfirmOpen(true)
  }

  const handleConfirmSave = async () => {
    const payload: Record<string, string> = {
      platform_name: platformName.trim(),
      platform_fee_percent: feePercent.trim().replace(',', '.'),
      maintenance_mode: maintenanceMode ? 'true' : 'false',
    }
    await updateAdminSettings(payload)
    pushToast('success', 'Pengaturan platform berhasil disimpan.')
    reload()
  }

  return (
    <AdminShell title="Pengaturan" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Pengaturan"
          description="Atur identitas platform, biaya layanan, dan mode pemeliharaan DonDu."
        />

        {status === 'loading' && (
          <div className="admu-section-gap" role="status" aria-live="polite">
            <span className="sr-only">Memuat pengaturan platform</span>
            {[0, 1].map((card) => (
              <section key={card} className="admu-card">
                <div className="admu-card__head">
                  <span className="admu-skeleton admu-skeleton--line admu-skeleton--w30" />
                </div>
                <div className="admu-card__body">
                  <div className="admu-detail-skeleton__grid">
                    {[0, 1, 2, 3].map((cell) => (
                      <div key={cell} className="admu-detail-skeleton__cell">
                        <span className="admu-skeleton admu-skeleton--line admu-skeleton--w40" />
                        <span className="admu-skeleton admu-skeleton--line admu-skeleton--w80" />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}

        {status === 'error' && (
          <section className="admu-card">
            <div className="admu-state" role="alert">
              <h2 className="admu-state__title">Pengaturan belum bisa dimuat</h2>
              <p className="admu-state__text">{error}</p>
              <button type="button" className="admu-btn admu-btn--quiet" onClick={reload}>
                <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
                Coba lagi
              </button>
            </div>
          </section>
        )}

        {status === 'success' && (
          <form
            id="admin-settings-form"
            className="admu-section-gap"
            onSubmit={handleSubmit}
            noValidate
          >
            <section className="admu-card" aria-labelledby="settings-general-title">
              <div className="admu-card__head">
                <div>
                  <h2 id="settings-general-title" className="admu-card__title">
                    Pengaturan umum
                  </h2>
                  <p className="admu-card__desc">
                    Informasi ini tampil pada antarmuka publik dan memengaruhi perhitungan biaya
                    layanan donasi.
                  </p>
                </div>
              </div>
              <div className="admu-card__body">
                <div className="admu-form-grid">
                  <div className="admu-field">
                    <label htmlFor={nameId} className="admu-field__label">
                      Nama platform
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      className="admu-input"
                      value={platformName}
                      onChange={(event) => {
                        setPlatformName(event.target.value)
                        if (fieldErrors.name) {
                          setFieldErrors((previous) => ({ ...previous, name: undefined }))
                        }
                      }}
                      placeholder="DonDu"
                      aria-invalid={fieldErrors.name ? 'true' : undefined}
                    />
                    {fieldErrors.name ? (
                      <p className="admu-form-error" role="alert">
                        {fieldErrors.name}
                      </p>
                    ) : (
                      <p className="admu-field__hint">
                        Nama yang digunakan pada judul halaman, email, dan metadata platform.
                      </p>
                    )}
                  </div>

                  <div className="admu-field">
                    <label htmlFor={feeId} className="admu-field__label">
                      Persentase biaya platform
                    </label>
                    <input
                      id={feeId}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={100}
                      step="0.01"
                      className="admu-input"
                      value={feePercent}
                      onChange={(event) => {
                        setFeePercent(event.target.value)
                        if (fieldErrors.fee) {
                          setFieldErrors((previous) => ({ ...previous, fee: undefined }))
                        }
                      }}
                      placeholder="0"
                      aria-invalid={fieldErrors.fee ? 'true' : undefined}
                    />
                    {fieldErrors.fee ? (
                      <p className="admu-form-error" role="alert">
                        {fieldErrors.fee}
                      </p>
                    ) : (
                      <p className="admu-field__hint">
                        Potongan biaya layanan dari setiap donasi uang yang berhasil. Isi 0 jika
                        tidak ada potongan.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="admu-card" aria-labelledby="settings-system-title">
              <div className="admu-card__head">
                <div>
                  <h2 id="settings-system-title" className="admu-card__title">
                    Pengaturan sistem
                  </h2>
                  <p className="admu-card__desc">
                    Kendalikan akses sementara ke platform saat pemeliharaan dilakukan.
                  </p>
                </div>
              </div>
              <div className="admu-card__body">
                <label className="admu-checkbox-row" htmlFor="settings-maintenance">
                  <input
                    id="settings-maintenance"
                    type="checkbox"
                    checked={maintenanceMode}
                    onChange={(event) => setMaintenanceMode(event.target.checked)}
                  />
                  <span className="admu-checkbox-row__text">
                    <span className="admu-checkbox-row__label">Aktifkan mode pemeliharaan</span>
                    <span className="admu-checkbox-row__desc">
                      Pengguna akan melihat halaman pemeliharaan saat mode ini aktif. Admin tetap
                      dapat mengakses panel pengelolaan.
                    </span>
                  </span>
                </label>
              </div>
            </section>

            {extraKeys.length > 0 && (
              <section className="admu-card" aria-labelledby="settings-extra-title">
                <div className="admu-card__head">
                  <div>
                    <h2 id="settings-extra-title" className="admu-card__title">
                      Pengaturan lain dari server
                    </h2>
                    <p className="admu-card__desc">
                      Nilai berikut tersedia dari konfigurasi backend. Rahasia dan kredensial
                      layanan tidak ditampilkan di panel admin.
                    </p>
                  </div>
                </div>
                <div className="admu-card__body">
                  <div className="admu-role-list">
                    {extraKeys.map((key) => {
                      const value = data?.[key]
                      const hidden = SENSITIVE_KEY_PATTERN.test(key)
                      return (
                        <div key={key} className="admu-role-row">
                          <p className="admu-role-row__label">{formatSettingLabel(key)}</p>
                          <p className="admu-role-row__value">
                            {hidden ? 'Disembunyikan' : settingText(value, '-')}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )}

            <section className="admu-card">
              <div className="admu-card__body admu-header--row">
                <AdminInfoNotice icon={Info}>
                  Perubahan pengaturan dicatat di log audit admin. Detail koneksi payment gateway
                  dan layanan verifikasi KYC dikelola melalui konfigurasi server.
                </AdminInfoNotice>
                <div className="admu-header__actions">
                  <button
                    type="button"
                    className="admu-btn admu-btn--quiet"
                    onClick={() => {
                      if (!data) return
                      setPlatformName(settingText(data.platform_name, 'DonDu'))
                      setFeePercent(settingText(data.platform_fee_percent, '0'))
                      setMaintenanceMode(isMaintenanceEnabled(data.maintenance_mode))
                      setFieldErrors({})
                    }}
                    disabled={!isDirty}
                  >
                    Batalkan perubahan
                  </button>
                  <button
                    type="submit"
                    className="admu-btn admu-btn--primary"
                    disabled={!isDirty}
                  >
                    <Save size={15} strokeWidth={1.9} aria-hidden="true" />
                    Simpan perubahan
                  </button>
                </div>
              </div>
            </section>
          </form>
        )}
      </div>

      {confirmOpen && (
        <AdminReasonModal
          title="Simpan pengaturan platform?"
          description={
            <>
              Perubahan akan diterapkan segera untuk seluruh pengguna DonDu. Mode pemeliharaan{' '}
              <strong>{maintenanceMode ? 'aktif' : 'tidak aktif'}</strong> dan biaya layanan{' '}
              <strong>{feePercent.trim().replace(',', '.') || '0'}%</strong>.
            </>
          }
          confirmLabel="Simpan perubahan"
          requireReason={false}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirmSave}
        >
          <AdminInfoNotice icon={ShieldCheck}>
            Perubahan hanya dapat dilakukan oleh admin dan tercatat di log audit.
          </AdminInfoNotice>
        </AdminReasonModal>
      )}
    </AdminShell>
  )
}
