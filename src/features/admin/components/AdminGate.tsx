import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { getActiveAdminSession } from '@/features/admin/utils/adminAuth'
import { getStoredAuthUser } from '@/shared/lib/auth'

/**
 * Penjaga route Admin Dashboard: mengizinkan hanya akun ber-role `admin`
 * hasil login backend. Pengunjung tanpa sesi diarahkan ke `/login` umum,
 * membawa rute asal agar kembali ke halaman Admin setelah berhasil masuk.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const location = useLocation()
  const adminSession = getActiveAdminSession()

  if (!adminSession) {
    const currentUser = getStoredAuthUser()
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          notice:
            currentUser && currentUser.role !== 'admin'
              ? 'Akses ditolak. Halaman ini khusus akun Administrator DonDu.'
              : undefined,
        }}
      />
    )
  }

  return <>{children}</>
}
