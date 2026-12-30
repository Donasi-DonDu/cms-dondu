import {
  adminGet,
  asNumber,
  asRecord,
  asText,
  buildQuery,
  unwrapData,
  type AdminRecord,
} from './adminShared'

export interface AdminDashboardMetrics {
  users: {
    total: number
    active: number
    inactive: number
  }
  fundraisers: {
    pending: number
    approved: number
    rejected: number
  }
  campaigns: {
    draft: number
    pendingVerification: number
    revisionNeeded: number
    active: number
    completed: number
    rejected: number
    deactivated: number
    total: number
  }
  donations: {
    moneyTotal: number
    itemTotalQuantity: number
  }
  withdrawals: {
    pending: number
    disbursed: number
    rejected: number
  }
}

export interface AdminChartPoint {
  label: string
  value: number
  date: string | null
}

export type DashboardPeriod = 'day' | 'month' | 'year'
export type DashboardDonationType = 'money' | 'item'

function readGroup(root: AdminRecord, keys: string[]): AdminRecord {
  for (const key of keys) {
    const candidate = asRecord(root[key])
    if (candidate) return candidate
  }
  return {}
}

function sumValues(...values: Array<number | null>): number {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0)
}

export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  const payload = await adminGet<unknown>('admin/dashboard')
  const data = unwrapData(payload)
  const root = asRecord(data) ?? {}

  const users = readGroup(root, ['users', 'user'])
  const fundraisers = readGroup(root, ['fundraisers', 'fundraiser', 'fundraiser_verifications'])
  const campaigns = readGroup(root, ['campaigns', 'campaign'])
  const donations = readGroup(root, ['donations', 'donation'])
  const withdrawals = readGroup(root, ['withdrawals', 'withdrawal'])

  const userActive = asNumber(users.active, users.active_count) ?? 0
  const userInactive = asNumber(users.inactive, users.inactive_count) ?? 0
  const userTotal =
    asNumber(users.total, users.total_count, users.count) ?? userActive + userInactive
  const fundraiserPending =
    asNumber(
      fundraisers.pending,
      fundraisers.pending_verification,
      fundraisers.pending_count,
    ) ?? 0
  const fundraiserApproved = asNumber(fundraisers.approved, fundraisers.approved_count) ?? 0
  const fundraiserRejected = asNumber(fundraisers.rejected, fundraisers.rejected_count) ?? 0
  const campaignDraft = asNumber(campaigns.draft, campaigns.draft_count) ?? 0
  const campaignPending =
    asNumber(
      campaigns.pending_verification,
      campaigns.pending,
      campaigns.pending_verification_count,
    ) ?? 0
  const campaignRevision =
    asNumber(campaigns.revision_needed, campaigns.revision, campaigns.revision_count) ?? 0
  const campaignActive = asNumber(campaigns.active, campaigns.active_count) ?? 0
  const campaignCompleted = asNumber(campaigns.completed, campaigns.completed_count) ?? 0
  const campaignRejected = asNumber(campaigns.rejected, campaigns.rejected_count) ?? 0
  const campaignDeactivated = asNumber(
    campaigns.deactivated,
    campaigns.inactive,
    campaigns.deactivated_count,
  ) ?? 0
  const campaignTotal =
    asNumber(campaigns.total, campaigns.total_count) ??
    sumValues(
      campaignDraft,
      campaignPending,
      campaignRevision,
      campaignActive,
      campaignCompleted,
      campaignRejected,
      campaignDeactivated,
    )

  return {
    users: {
      total: userTotal,
      active: userActive,
      inactive: userInactive,
    },
    fundraisers: {
      pending: fundraiserPending,
      approved: fundraiserApproved,
      rejected: fundraiserRejected,
    },
    campaigns: {
      draft: campaignDraft,
      pendingVerification: campaignPending,
      revisionNeeded: campaignRevision,
      active: campaignActive,
      completed: campaignCompleted,
      rejected: campaignRejected,
      deactivated: campaignDeactivated,
      total: campaignTotal,
    },
    donations: {
      moneyTotal: asNumber(
        donations.money_total,
        donations.total_money,
        donations.money,
        donations.total_money_amount,
      ) ?? 0,
      itemTotalQuantity: asNumber(
        donations.item_total_quantity,
        donations.item_total,
        donations.total_item_quantity,
        donations.items,
      ) ?? 0,
    },
    withdrawals: {
      pending: asNumber(withdrawals.pending, withdrawals.pending_count) ?? 0,
      disbursed: asNumber(withdrawals.disbursed, withdrawals.disbursed_count) ?? 0,
      rejected: asNumber(withdrawals.rejected, withdrawals.rejected_count) ?? 0,
    },
  }
}

function pointFromValue(value: unknown, label: unknown, index: number): AdminChartPoint | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return {
      label: asText(label) ?? String(index + 1),
      value,
      date: null,
    }
  }
  if (asRecord(value)) {
    const entry = asRecord(value) as AdminRecord
    const numeric =
      asNumber(
        entry.total,
        entry.value,
        entry.amount,
        entry.count,
        entry.total_amount,
        entry.total_donations,
        entry.collected_amount,
        entry.quantity,
        entry.sum,
        entry.y,
      ) ?? null
    if (numeric === null) return null
    const labelText = asText(
      label,
      entry.label,
      entry.name,
      entry.period,
      entry.date,
      entry.month,
      entry.year,
      entry.day,
      entry.x,
      entry.category,
    )
    return {
      label: labelText ?? String(index + 1),
      value: numeric,
      date: asText(entry.date, entry.period, entry.created_at, entry.recorded_at),
    }
  }
  return null
}

function extractChartPoints(data: unknown, depth = 0): AdminChartPoint[] {
  if (depth > 3 || data === null || data === undefined) return []

  if (Array.isArray(data)) {
    return data
      .map((entry, index) => pointFromValue(entry, null, index))
      .filter((point): point is AdminChartPoint => point !== null)
  }

  if (!asRecord(data)) return []
  const record = asRecord(data) as AdminRecord

  const labels = Array.isArray(record.labels)
    ? record.labels
    : Array.isArray(record.categories)
      ? record.categories
      : Array.isArray(record.x_labels)
        ? record.x_labels
        : null
  const primitiveValues = Array.isArray(record.values)
    ? record.values
    : Array.isArray(record.data) && record.data.every((entry) => !asRecord(entry))
      ? record.data
      : null

  if (labels && primitiveValues && labels.length === primitiveValues.length) {
    return primitiveValues
      .map((value, index) => pointFromValue(value, labels[index], index))
      .filter((point): point is AdminChartPoint => point !== null)
  }

  if (Array.isArray(record.datasets)) {
    const dataset = record.datasets
      .map((entry) => asRecord(entry))
      .find((entry) => entry && Array.isArray(entry.data))
    if (dataset && Array.isArray(dataset.data)) {
      const datasetLabels = Array.isArray(dataset.labels) ? dataset.labels : labels
      return dataset.data
        .map((value, index) =>
          pointFromValue(value, datasetLabels ? datasetLabels[index] : null, index),
        )
        .filter((point): point is AdminChartPoint => point !== null)
    }
  }

  for (const key of ['data', 'points', 'series', 'chart', 'timeline', 'rows', 'items', 'history']) {
    const candidate = record[key]
    if (!candidate) continue
    const nested = extractChartPoints(candidate, depth + 1)
    if (nested.length > 0) return nested
  }

  if (Array.isArray(record.labels) && asRecord(record.series)) {
    const series = asRecord(record.series) as AdminRecord
    const firstSeries = Object.values(series).find(Array.isArray)
    if (Array.isArray(firstSeries)) {
      const labelsList = record.labels as unknown[]
      return firstSeries
        .map((value, index) => pointFromValue(value, labelsList[index], index))
        .filter((point): point is AdminChartPoint => point !== null)
    }
  }

  const numericEntries = Object.entries(record).filter(
    ([, value]) => typeof value === 'number' && Number.isFinite(value),
  )
  if (numericEntries.length > 0) {
    return numericEntries.map(([key, value]) => ({
      label: key,
      value: value as number,
      date: null,
    }))
  }

  return []
}

export async function getAdminDashboardChart(
  period: DashboardPeriod,
  donationType: DashboardDonationType,
): Promise<AdminChartPoint[]> {
  const query = buildQuery({ period, donation_type: donationType })
  const payload = await adminGet<unknown>(`admin/dashboard/chart${query}`)
  const data = unwrapData(payload)
  return extractChartPoints(data)
}
