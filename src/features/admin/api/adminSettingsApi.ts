import { adminGet, adminPut, asRecord, unwrapData } from './adminShared'

export type AdminSettingsMap = Record<string, unknown>

function normalizeSettingsPayload(payload: unknown): AdminSettingsMap {
  const data = unwrapData(payload)
  if (!asRecord(data)) return {}
  const root = asRecord(data) as AdminSettingsMap
  const nested = asRecord(root.settings)
  if (nested) {
    return { ...nested }
  }
  if (asRecord(root.values)) {
    return { ...(asRecord(root.values) as AdminSettingsMap) }
  }
  return { ...root }
}

export async function getAdminSettings(): Promise<AdminSettingsMap> {
  const payload = await adminGet<unknown>('admin/settings')
  return normalizeSettingsPayload(payload)
}

export async function updateAdminSettings(values: Record<string, string>): Promise<void> {
  await adminPut<unknown>('admin/settings', values)
}
