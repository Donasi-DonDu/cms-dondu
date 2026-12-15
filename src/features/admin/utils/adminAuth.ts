import { STORAGE_KEYS } from '@/shared/constants/storage'
import { getStoredAuthUser } from '@/shared/lib/auth'

const SIM_ADMIN_STORAGE_KEY = 'dondu_admin_sim_session'
const LEGACY_SIM_TOKEN = 'sim-admin-token'

export interface AdminSessionUser {
  name: string
  email: string
  role: 'admin'
  isSimulation: boolean
}

/**
 * Membersihkan token simulasi lama jika masih tersisa di `dondu_token`
 * agar tidak memicu heartbeat 401 pada SessionWatchdog global.
 */
function clearLegacySimToken(): void {
  try {
    if (localStorage.getItem(STORAGE_KEYS.token) === LEGACY_SIM_TOKEN) {
      localStorage.removeItem(STORAGE_KEYS.token)
      localStorage.removeItem(STORAGE_KEYS.user)
      localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt)
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia.
  }
}

export function startSimulatedAdminSession(): void {
  clearLegacySimToken()
  try {
    localStorage.setItem(
      SIM_ADMIN_STORAGE_KEY,
      JSON.stringify({
        name: 'Admin Utama DonDu',
        email: 'admin@dondu.id',
        role: 'admin',
        isSimulation: true,
      }),
    )
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia.
  }
}

export function clearAdminSession(): void {
  clearLegacySimToken()
  try {
    localStorage.removeItem(SIM_ADMIN_STORAGE_KEY)
    const user = getStoredAuthUser()
    if (user?.role === 'admin') {
      localStorage.removeItem(STORAGE_KEYS.token)
      localStorage.removeItem(STORAGE_KEYS.user)
      localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt)
    }
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia.
  }
}

export function getActiveAdminSession(): AdminSessionUser | null {
  clearLegacySimToken()

  const realUser = getStoredAuthUser()
  if (realUser?.role === 'admin') {
    return {
      name: realUser.name,
      email: realUser.email ?? 'admin@dondu.id',
      role: 'admin',
      isSimulation: false,
    }
  }

  try {
    const raw = localStorage.getItem(SIM_ADMIN_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AdminSessionUser>
    if (parsed.role === 'admin') {
      return {
        name: parsed.name ?? 'Admin Utama DonDu',
        email: parsed.email ?? 'admin@dondu.id',
        role: 'admin',
        isSimulation: true,
      }
    }
  } catch {
    // Abaikan JSON korup.
  }

  return null
}
