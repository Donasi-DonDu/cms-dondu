import { useId, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import '@/features/admin/styles/admin.css'

import { AdminLogo } from '@/features/admin/components/AdminLogo'
import { startSimulatedAdminSession } from '@/features/admin/utils/adminAuth'
import { login } from '@/features/auth/api'
import { formatAuthError } from '@/features/auth/validation'
import { persistAuthSession } from '@/shared/lib/auth'

type AuthView = 'login' | 'forgot' | 'reset'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as { from?: string; notice?: string } | null
  const redirectTarget =
    locationState?.from && locationState.from.startsWith('/admin')
      ? locationState.from
      : '/admin'

  const [view, setView] = useState<AuthView>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [noticeMsg, setNoticeMsg] = useState<string | null>(
    locationState?.notice ?? null,
  )

  const emailId = useId()
  const passwordId = useId()
  const forgotId = useId()
  const codeId = useId()
  const newPassId = useId()

  const enterSimulatedAdmin = () => {
    startSimulatedAdminSession()
    navigate(redirectTarget, { replace: true })
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setNoticeMsg(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email Admin yang valid.')
      return
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.')
      return
    }

    setSubmitting(true)
    try {
      const response = await login({ email: trimmedEmail, password })
      if (response.data.role !== 'admin') {
        setErrorMsg('Akun ini tidak memiliki hak akses Administrator DonDu.')
        return
      }
      persistAuthSession(response.data.token, {
        id: response.data.id,
        username: response.data.username,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
        is_fundraiser: response.data.is_fundraiser,
      })
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      setErrorMsg(
        `${formatAuthError(err, 'login')} Gunakan mode simulasi di bawah jika belum terhubung ke server API.`,
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (!resetEmail.trim().includes('@')) {
      setErrorMsg('Masukkan email Admin untuk meminta kode pemulihan.')
      return
    }
    setNoticeMsg(
      `Kode pemulihan simulasi dikirim ke ${resetEmail.trim()}. Lanjutkan pengaturan ulang sandi.`,
    )
    setView('reset')
  }

  const handleResetSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (resetCode.trim().length < 4) {
      setErrorMsg('Masukkan kode verifikasi minimal 4 karakter.')
      return
    }
    if (newPassword.length < 8) {
      setErrorMsg('Kata sandi baru minimal 8 karakter.')
      return
    }
    setNoticeMsg('Kata sandi Admin berhasil diperbarui. Silakan masuk kembali.')
    setPassword('')
    setView('login')
  }

  return (
    <div
      className="admin-root flex min-h-svh w-full flex-col items-center justify-center px-4 py-10"
      style={{
        backgroundImage:
          'radial-gradient(56rem 24rem at 50% 0%, rgba(6, 134, 93, 0.08), transparent 70%)',
      }}
    >
      <div className="w-full max-w-[410px]">
        <div className="mb-6 flex items-center justify-between">
          <AdminLogo />
          <Link
            to="/"
            className="text-[13px] font-medium text-[#5A6861] hover:text-[#06865D]"
          >
            Kembali ke Situs
          </Link>
        </div>

        <main className="admin-hairline-card p-6 sm:p-7">
          <h1 className="text-[20px] font-semibold text-[#111815]">
            {view === 'login'
              ? 'Masuk ke Admin Dashboard'
              : view === 'forgot'
                ? 'Pemulihan Kata Sandi'
                : 'Atur Ulang Kata Sandi'}
          </h1>
          <p className="mt-1 text-[13.5px] text-[#5A6861]">
            {view === 'login'
              ? 'Akses terbatas untuk pengelolaan dan moderasi platform DonDu.'
              : view === 'forgot'
                ? 'Masukkan email Admin terdaftar untuk menerima kode.'
                : 'Masukkan kode verifikasi dan kata sandi baru.'}
          </p>

          {noticeMsg && (
            <div
              role="status"
              className="mt-4 rounded-[10px] border border-[#06865D]/25 bg-[#EEFFFA] px-3.5 py-2.5 text-[13px] text-[#056B4A]"
            >
              {noticeMsg}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-[10px] border border-[#D92D20]/25 bg-[#FFF1F1] px-3.5 py-2.5 text-[13px] text-[#B42318]"
            >
              {errorMsg}
            </div>
          )}

          {view === 'login' && (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor={emailId}
                  className="mb-1.5 block text-[13px] font-medium text-[#111815]"
                >
                  Email Admin
                </label>
                <input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@dondu.id"
                  className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor={passwordId}
                    className="text-[13px] font-medium text-[#111815]"
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null)
                      setNoticeMsg(null)
                      setView('forgot')
                    }}
                    className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <input
                  id={passwordId}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] w-full rounded-[10px] bg-[#06865D] px-5 text-[14px] font-semibold text-white hover:bg-[#056B4A] disabled:opacity-60"
              >
                {submitting ? 'Memverifikasi...' : 'Masuk'}
              </button>

              <div className="border-t border-[#E6EBE8] pt-3 text-center">
                <button
                  type="button"
                  onClick={enterSimulatedAdmin}
                  className="text-[13px] font-medium text-[#056B4A] hover:underline"
                >
                  Masuk dalam Mode Simulasi MVP
                </button>
              </div>
            </form>
          )}

          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor={forgotId}
                  className="mb-1.5 block text-[13px] font-medium text-[#111815]"
                >
                  Email Admin Terdaftar
                </label>
                <input
                  id={forgotId}
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@dondu.id"
                  className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] w-full rounded-[10px] bg-[#06865D] px-5 text-[14px] font-semibold text-white hover:bg-[#056B4A]"
              >
                Kirim Kode Pemulihan
              </button>
              <button
                type="button"
                onClick={() => setView('login')}
                className="w-full py-1.5 text-[13px] font-medium text-[#5A6861] hover:text-[#111815]"
              >
                Kembali ke Login
              </button>
            </form>
          )}

          {view === 'reset' && (
            <form onSubmit={handleResetSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor={codeId}
                  className="mb-1.5 block text-[13px] font-medium text-[#111815]"
                >
                  Kode Verifikasi
                </label>
                <input
                  id={codeId}
                  type="text"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Contoh: 482910"
                  className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor={newPassId}
                  className="mb-1.5 block text-[13px] font-medium text-[#111815]"
                >
                  Kata Sandi Baru
                </label>
                <input
                  id={newPassId}
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] w-full rounded-[10px] bg-[#06865D] px-5 text-[14px] font-semibold text-white hover:bg-[#056B4A]"
              >
                Simpan Kata Sandi Baru
              </button>
              <button
                type="button"
                onClick={() => setView('login')}
                className="w-full py-1.5 text-[13px] font-medium text-[#5A6861] hover:text-[#111815]"
              >
                Batal
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  )
}
