import { STORAGE_KEYS } from '@/shared/constants/storage'
import { getStoredAuthUser } from '@/shared/lib/auth'

const SIM_ADMIN_STORAGE_KEY = 'dondu_admin_sim_session'
const LEGACY_SIM_TOKEN = 'sim-admin-token'

export interface AdminSessionUser {
  name: string
  email: string
  role: 'admin'
}

/**
 * Membersihkan jejak sesi simulasi Admin lama: kunci `dondu_admin_sim_session`
 * dan token `sim-admin-token` yang masih tersisa di `dondu_token`.
 * Tanpa pembersihan ini, /admin masih bisa dibuka lewat localStorage tanpa login.
 */
function clearLegacySimulation(): void {
  try {
    localStorage.removeItem(SIM_ADMIN_STORAGE_KEY)
    if (localStorage.getItem(STORAGE_KEYS.token) === LEGACY_SIM_TOKEN) {
      localStorage.removeItem(STORAGE_KEYS.token)
      localStorage.removeItem(STORAGE_KEYS.user)
      localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt)
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia.
  }
}

export function clearAdminSession(): void {
  clearLegacySimulation()
  try {
    localStorage.removeItem(STORAGE_KEYS.token)
    localStorage.removeItem(STORAGE_KEYS.refreshToken)
    localStorage.removeItem(STORAGE_KEYS.user)
    localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt)
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia.
  }
}

/**
 * Sesi Admin yang sah hanya berasal dari login backend dengan `role === 'admin'`.
 * Tidak ada pintu masuk lain.
 */
export function getActiveAdminSession(): AdminSessionUser | null {
  clearLegacySimulation()

  const realUser = getStoredAuthUser()
  if (realUser?.role !== 'admin') return null

  return {
    name: realUser.name,
    email: realUser.email ?? 'admin@dondu.id',
    role: 'admin',
  }
}
