import { adminGet, asNumber, asRecord, asText, extractArray, unwrapData, type AdminRecord } from './adminShared'

export interface AdminMonitoringSummary {
  totalMoneyDonations: number
  totalItemDonations: number
  totalCollected: number
  totalWithdrawn: number
  campaignsTotal: number
}

export interface AdminMonitoringCampaign {
  id: string
  title: string
  status: string
  targetAmount: number
  collectedAmount: number
  disbursedAmount: number
  remainingBalance: number
  raw: AdminRecord
}

export interface AdminMonitoringReport {
  id: string
  campaignTitle: string | null
  title: string
  description: string | null
  amount: number
  date: string | null
  status: string | null
  raw: AdminRecord
}

export interface AdminMonitoringResult {
  summary: AdminMonitoringSummary
  campaigns: AdminMonitoringCampaign[]
  reports: AdminMonitoringReport[]
}

function findArray(root: AdminRecord | null, keys: string[]): unknown[] {
  if (!root) return []
  for (const key of keys) {
    const value = root[key]
    if (Array.isArray(value)) return value
    if (asRecord(value)) {
      const nested = extractArray(value)
      if (nested.length > 0) return nested
    }
  }
  return []
}

function normalizeCampaign(raw: unknown): AdminMonitoringCampaign | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const campaign = asRecord(entry.campaign) ?? {}
  const id = asText(entry.id, entry.campaign_id, campaign.id, entry.slug)
  if (!id) return null

  const target = asNumber(entry.target_amount, entry.target, campaign.target_amount) ?? 0
  const collected =
    asNumber(
      entry.collected_amount,
      entry.total_collected,
      entry.collected,
      entry.raised_amount,
      campaign.collected_amount,
    ) ?? 0
  const disbursed =
    asNumber(
      entry.disbursed_amount,
      entry.total_disbursed,
      entry.withdrawn_amount,
      entry.disbursed,
      entry.withdrawn,
    ) ?? 0
  const remaining =
    asNumber(
      entry.remaining_balance,
      entry.available_balance,
      entry.remaining_amount,
      entry.balance,
      campaign.available_balance,
    ) ?? Math.max(0, collected - disbursed)

  return {
    id,
    title:
      asText(entry.title, entry.name, entry.campaign_title, campaign.title, campaign.name) ??
      'Tanpa judul',
    status: (asText(entry.status, entry.campaign_status, campaign.status) ?? 'active').toLowerCase(),
    targetAmount: target,
    collectedAmount: collected,
    disbursedAmount: disbursed,
    remainingBalance: remaining,
    raw: entry,
  }
}

function normalizeReport(raw: unknown): AdminMonitoringReport | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const campaign = asRecord(entry.campaign) ?? {}
  const id = asText(entry.id, entry.report_id, entry.disbursement_id)
  if (!id) return null

  return {
    id,
    campaignTitle: asText(
      campaign.title,
      campaign.name,
      entry.campaign_title,
      entry.campaign_name,
    ),
    title:
      asText(entry.title, entry.report_title, entry.name, entry.disbursement_title) ??
      'Laporan penggunaan dana',
    description: asText(entry.description, entry.notes, entry.summary),
    amount: asNumber(entry.amount, entry.amount_used, entry.nominal, entry.total_amount) ?? 0,
    date: asText(entry.date, entry.created_at, entry.reported_at, entry.disbursed_at),
    status: asText(entry.status, entry.review_status),
    raw: entry,
  }
}

export async function getAdminMonitoring(): Promise<AdminMonitoringResult> {
  const payload = await adminGet<unknown>('admin/monitoring')
  const data = unwrapData(payload)
  const root = asRecord(data)

  const rawCampaigns = findArray(root, [
    'campaigns',
    'campaign_summaries',
    'campaign_summary',
    'per_campaign',
    'campaign_breakdown',
    'items',
  ])
  const campaigns = rawCampaigns
    .map(normalizeCampaign)
    .filter((row): row is AdminMonitoringCampaign => row !== null)

  const rawReports = findArray(root, [
    'usage_reports',
    'disbursements',
    'recent_disbursements',
    'reports',
    'transparency_reports',
  ])
  const reports = rawReports
    .map(normalizeReport)
    .filter((row): row is AdminMonitoringReport => row !== null)

  const summaryCandidate =
    asRecord(root?.summary) ??
    asRecord(root?.stats) ??
    asRecord(root?.statistics) ??
    asRecord(root?.overview) ??
    root ??
    {}
  const donations = asRecord(summaryCandidate.donations) ?? {}
  const campaignStats =
    asRecord(summaryCandidate.campaigns) ?? asRecord(summaryCandidate.campaign) ?? {}
  const withdrawals =
    asRecord(summaryCandidate.withdrawals) ?? asRecord(summaryCandidate.withdrawal) ?? {}

  const computedCollected = campaigns.reduce((sum, row) => sum + row.collectedAmount, 0)
  const computedDisbursed = campaigns.reduce((sum, row) => sum + row.disbursedAmount, 0)

  const totalCollected =
    asNumber(
      summaryCandidate.total_collected,
      summaryCandidate.total_funds_collected,
      summaryCandidate.total_dana_terkumpul,
      summaryCandidate.total_raised,
      summaryCandidate.collected_amount,
      donations.total_collected,
      donations.collected_amount,
      root?.total_collected,
    ) ?? computedCollected

  const summary: AdminMonitoringSummary = {
    totalMoneyDonations:
      asNumber(
        summaryCandidate.total_money_donations,
        summaryCandidate.money_donations_total,
        summaryCandidate.total_money,
        summaryCandidate.total_donasi_uang,
        summaryCandidate.donation_money_total,
        donations.money_total,
        donations.total_money,
        donations.money_total_amount,
        root?.total_money_donations,
      ) ?? totalCollected,
    totalItemDonations:
      asNumber(
        summaryCandidate.total_item_donations,
        summaryCandidate.item_donations_total,
        summaryCandidate.total_items,
        summaryCandidate.total_barang,
        summaryCandidate.total_donasi_barang,
        donations.item_total_quantity,
        donations.item_total,
        donations.total_items,
        root?.total_item_donations,
      ) ?? 0,
    totalCollected,
    totalWithdrawn:
      asNumber(
        summaryCandidate.total_withdrawn,
        summaryCandidate.total_disbursed,
        summaryCandidate.total_dana_dicairkan,
        summaryCandidate.withdrawn_amount,
        summaryCandidate.disbursed_amount,
        withdrawals.disbursed_amount,
        root?.total_withdrawn,
      ) ?? computedDisbursed,
    campaignsTotal:
      asNumber(
        summaryCandidate.campaigns_count,
        summaryCandidate.campaigns_total,
        summaryCandidate.total_campaigns,
        summaryCandidate.total_campaign,
        summaryCandidate.campaign_total,
        campaignStats.total,
        campaignStats.count,
        root?.campaigns_count,
      ) ?? campaigns.length,
  }

  return { summary, campaigns, reports }
}
