import {
  adminDelete,
  adminGet,
  adminPost,
  adminPut,
  asBool,
  asNumber,
  asRecord,
  asText,
  extractList,
  unwrapData,
  type AdminRecord,
} from './adminShared'

export interface AdminCampaignCategory {
  id: string
  name: string
  slug: string
  icon: string | null
  raw: AdminRecord
}

export interface AdminItemCategory {
  id: string
  name: string
  slug: string
  type: string
  defaultUnit: string | null
  icon: string | null
  minQuantity: number
  requiresExpiry: boolean
  raw: AdminRecord
}

export interface CampaignCategoryInput {
  name: string
  slug: string
  icon: string
}

export interface ItemCategoryInput {
  name: string
  type: 'food' | 'goods'
  unit: string
  icon: string
  minQuantity: number
  requiresExpiry: boolean
}

function normalizeCampaignCategory(raw: unknown): AdminCampaignCategory | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const id = asText(entry.id, entry.category_id)
  if (!id) return null
  return {
    id,
    name: asText(entry.name, entry.title, entry.label) ?? 'Tanpa nama',
    slug: asText(entry.slug) ?? '-',
    icon: asText(entry.icon),
    raw: entry,
  }
}

function normalizeItemCategory(raw: unknown): AdminItemCategory | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const id = asText(entry.id, entry.category_id)
  if (!id) return null
  return {
    id,
    name: asText(entry.name, entry.title, entry.label) ?? 'Tanpa nama',
    slug: asText(entry.slug) ?? '-',
    type: (asText(entry.type, entry.category_type) ?? 'goods').toLowerCase(),
    defaultUnit: asText(entry.default_unit, entry.unit),
    icon: asText(entry.icon),
    minQuantity: asNumber(entry.min_quantity, entry.min_qty) ?? 1,
    requiresExpiry: asBool(entry.requires_expiry) ?? false,
    raw: entry,
  }
}

function normalizeInputText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function listAdminCampaignCategories(): Promise<AdminCampaignCategory[]> {
  const payload = await adminGet<unknown>('admin/campaign-categories')
  const { items } = extractList(payload, ['campaign_categories', 'categories'])
  return items
    .map(normalizeCampaignCategory)
    .filter((row): row is AdminCampaignCategory => row !== null)
}

export async function listAdminItemCategories(): Promise<AdminItemCategory[]> {
  const payload = await adminGet<unknown>('admin/item-categories')
  const { items } = extractList(payload, ['item_categories', 'categories'])
  return items
    .map(normalizeItemCategory)
    .filter((row): row is AdminItemCategory => row !== null)
}

export async function createAdminCampaignCategory(input: CampaignCategoryInput): Promise<void> {
  await adminPost<unknown>('admin/campaign-categories', {
    name: input.name.trim(),
    slug: input.slug.trim(),
    icon: input.icon.trim(),
  })
}

export async function updateAdminCampaignCategory(
  id: string,
  input: CampaignCategoryInput,
): Promise<void> {
  await adminPut<unknown>(`admin/campaign-categories/${encodeURIComponent(id)}`, {
    name: input.name.trim(),
    slug: input.slug.trim(),
    icon: input.icon.trim(),
  })
}

export async function deleteAdminCampaignCategory(id: string): Promise<void> {
  await adminDelete<unknown>(`admin/campaign-categories/${encodeURIComponent(id)}`)
}

export async function createAdminItemCategory(input: ItemCategoryInput): Promise<void> {
  const unit = input.unit.trim()
  await adminPost<unknown>('admin/item-categories', {
    name: input.name.trim(),
    type: input.type,
    unit,
    default_unit: unit,
    icon: input.icon.trim(),
    min_quantity: input.minQuantity,
    requires_expiry: input.requiresExpiry,
  })
}

export async function updateAdminItemCategory(
  id: string,
  input: ItemCategoryInput,
): Promise<void> {
  const unit = input.unit.trim()
  await adminPut<unknown>(`admin/item-categories/${encodeURIComponent(id)}`, {
    name: input.name.trim(),
    type: input.type,
    unit,
    default_unit: unit,
    icon: input.icon.trim(),
    min_quantity: input.minQuantity,
    requires_expiry: input.requiresExpiry,
  })
}

export async function deleteAdminItemCategory(id: string): Promise<void> {
  await adminDelete<unknown>(`admin/item-categories/${encodeURIComponent(id)}`)
}

export async function getAdminItemCategory(id: string): Promise<AdminItemCategory | null> {
  const payload = await adminGet<unknown>(`admin/item-categories/${encodeURIComponent(id)}`)
  const data = unwrapData(payload)
  const root = asRecord(data)
  const nested = root ? asRecord(root.item_category) : null
  const candidate = root && nested ? { ...root, ...nested } : data
  return normalizeItemCategory(candidate)
}

export function toSlug(value: string): string {
  return normalizeInputText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
