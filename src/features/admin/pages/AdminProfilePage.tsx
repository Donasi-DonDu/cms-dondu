import { useMemo, useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { getInitials } from '@/features/admin/utils/formatters'

/**
 * Profil Admin (PRD 4.11): identitas akun Administrator, keamanan kata sandi,
 * dan riwayat aktivitas yang dilakukan oleh akun ini.
 */
export default function AdminProfilePage() {
  const { profile, activityLogs, updateAdminProfile, pushToast } = useAdminSimulation()

  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [phone, setPhone] = useState(profile.phone)
  const [profileError, setProfileError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordDone, setPasswordDone] = useState(false)

  const nameId = useId()
  const emailId = useId()
  const phoneId = useId()
  const currentId = useId()
  const newId = useId()
  const confirmId = useId()

  const myLogs = useMemo(
    () => activityLogs.filter((log) => log.adminName === profile.name).slice(0, 8),
    [activityLogs, profile.name],
  )

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3) {
      setProfileError('Nama Administrator minimal 3 karakter.')
      return
    }
    if (!email.trim().includes('@')) {
      setProfileError('Format email Administrator tidak valid.')
      return
    }
    setProfileError('')
    updateAdminProfile({ name: name.trim(), email: email.trim(), phone: phone.trim() })
    pushToast('success', 'Profil Administrator berhasil diperbarui.')
  }

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault()
    setPasswordDone(false)
    if (currentPassword.length < 6) {
      setPasswordError('Kata sandi saat ini wajib diisi minimal 6 karakter.')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('Kata sandi baru minimal 8 karakter.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi kata sandi tidak sama dengan kata sandi baru.')
      return
    }
    setPasswordError('')
    setPasswordDone(true)
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    pushToast('success', 'Kata sandi Administrator berhasil diperbarui.')
  }

  return (
    <AdminShell title="Profil Admin">
      <PageHeader
        title="Profil Admin"
        description="Identitas akun Administrator yang dicatat pada setiap tindakan Log Aktivitas, beserta pengaturan keamanan kata sandi dan riwayat aktivitas akun ini."
        actions={
          <Link to="/admin/log-aktivitas" className="admin-btn admin-btn--quiet">
            Buka Log Aktivitas
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Peran Aktif" value="Admin" hint={profile.roleLabel} />
        <StatCard label="Tindakan Tercatat" value={String(myLogs.length)} hint="Pada halaman ini" />
        <StatCard
          label="Log Seluruhnya"
          value={String(activityLogs.length)}
          hint="Seluruh tindakan platform"
        />
        <StatCard label="Sesi Terakhir" value={profile.lastLoginAt} hint="Waktu masuk terakhir" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="admin-card p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center gap-4 border-b border-[#F0F0F0] pb-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#06865D] text-[15px] font-semibold text-white">
              {getInitials(profile.name)}
            </span>
            <div className="min-w-0">
              <h2 className="admin-section-title truncate">{profile.name}</h2>
              <p className="truncate text-[13px] text-[#616161]">
                {profile.email} · {profile.roleLabel}
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={nameId} className="admin-field-label">
                  Nama Administrator
                </label>
                <input
                  id={nameId}
                  className="admin-input"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setProfileError('')
                  }}
                  aria-invalid={Boolean(profileError)}
                />
              </div>
              <div>
                <label htmlFor={emailId} className="admin-field-label">
                  Email Administrator
                </label>
                <input
                  id={emailId}
                  type="email"
                  className="admin-input"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setProfileError('')
                  }}
                />
              </div>
              <div>
                <label htmlFor={phoneId} className="admin-field-label">
                  Telepon
                </label>
                <input
                  id={phoneId}
                  type="tel"
                  className="admin-input admin-tabular"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    setProfileError('')
                  }}
                />
              </div>
            </div>

            {profileError && (
              <p role="alert" className="admin-field-hint font-medium text-[#B42318]">
                {profileError}
              </p>
            )}

            <div className="flex justify-end border-t border-[#F0F0F0] pt-4">
              <button type="submit" className="admin-btn admin-btn--primary">
                Simpan Profil
              </button>
            </div>
          </form>
        </section>

        <div className="space-y-6 lg:col-span-5">
          <section className="admin-card p-5 sm:p-6">
            <h2 className="admin-section-title">Keamanan Akun</h2>
            <p className="mt-1 text-[13px] text-[#616161]">
              Perbarui kata sandi Administrator secara berkala.
            </p>

            <form onSubmit={handlePasswordSubmit} className="space-y-4 pt-4">
              <div>
                <label htmlFor={currentId} className="admin-field-label">
                  Kata Sandi Saat Ini
                </label>
                <input
                  id={currentId}
                  type="password"
                  className="admin-input"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value)
                    setPasswordError('')
                    setPasswordDone(false)
                  }}
                  autoComplete="current-password"
                />
              </div>
              <div>
                <label htmlFor={newId} className="admin-field-label">
                  Kata Sandi Baru
                </label>
                <input
                  id={newId}
                  type="password"
                  className="admin-input"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    setPasswordError('')
                    setPasswordDone(false)
                  }}
                  autoComplete="new-password"
                />
                <p className="admin-field-hint">Minimal 8 karakter.</p>
              </div>
              <div>
                <label htmlFor={confirmId} className="admin-field-label">
                  Ulangi Kata Sandi Baru
                </label>
                <input
                  id={confirmId}
                  type="password"
                  className="admin-input"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setPasswordError('')
                    setPasswordDone(false)
                  }}
                  autoComplete="new-password"
                />
              </div>

              {passwordError && (
                <p role="alert" className="admin-field-hint font-medium text-[#B42318]">
                  {passwordError}
                </p>
              )}
              {passwordDone && (
                <p role="status" className="admin-field-hint font-medium text-[#056B4A]">
                  Kata sandi berhasil diperbarui.
                </p>
              )}

              <div className="flex justify-end border-t border-[#F0F0F0] pt-4">
                <button type="submit" className="admin-btn admin-btn--primary">
                  Perbarui Kata Sandi
                </button>
              </div>
            </form>
          </section>

          <section className="admin-card p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
              <h2 className="admin-section-title">Riwayat Aktivitas</h2>
              <Link
                to="/admin/log-aktivitas"
                className="text-[12.5px] font-medium text-[#06865D] hover:underline"
              >
                Semua log
              </Link>
            </div>

            <ul className="mt-2 divide-y divide-[#F0F0F0]">
              {myLogs.length === 0 ? (
                <li className="py-4 text-[13.5px] text-[#616161]">
                  Belum ada tindakan yang tercatat pada akun ini.
                </li>
              ) : (
                myLogs.map((log) => (
                  <li key={log.id} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13.5px] font-medium text-black">{log.activityType}</p>
                      <span className="admin-tabular text-[12px] text-[#616161]">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-[#616161]">{log.targetObject}</p>
                    {log.nextStatus && (
                      <div className="mt-1.5">
                        <StatusBadge status={log.nextStatus} />
                      </div>
                    )}
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </div>
    </AdminShell>
  )
}
