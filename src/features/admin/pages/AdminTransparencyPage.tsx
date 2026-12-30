import { useState } from 'react'
import { ArrowLeftRight, Box, Megaphone, RefreshCw, TrendingUp, Wallet } from 'lucide-react'

import { getAdminMonitoring } from '@/features/admin/api/adminMonitoringApi'
import { AdminShell } from '@/features/admin/components/AdminShell'
import {
  AdminInfoNotice,
  AdminPageHeader,
  AdminSearchInput,
  AdminStatGrid,
  AdminStatusPill,
  AdminTableMessage,
  type AdminStatItem,
  type StatusTone,
} from '@/features/admin/components/console/AdminConsole'
import { AdminFilterMenu } from '@/features/admin/components/console/AdminFilterMenu'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import {
  formatDateShort,
  formatNumber,
  formatPercent,
  formatRupiah,
} from '@/features/admin/utils/formatters'
import '@/features/admin/styles/admin-pages.css'

const CAMPAIGN_STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  draft: { label: 'Draf', tone: 'neutral' },
  pending_verification: { label: 'Menunggu verifikasi', tone: 'warning' },
  revision_needed: { label: 'Perlu revisi', tone: 'info' },
  active: { label: 'Aktif', tone: 'success' },
  completed: { label: 'Selesai', tone: 'neutral' },
  rejected: { label: 'Ditolak', tone: 'danger' },
  deactivated: { label: 'Dinonaktifkan', tone: 'neutral' },
}

function campaignStatusMeta(status: string) {
  return (
    CAMPAIGN_STATUS_META[status] ?? {
      label: status || 'Tidak diketahui',
      tone: 'neutral' as StatusTone,
    }
  )
}

function progressOf(target: number, collected: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.max(0, (collected / target) * 100))
}

const CAMPAIGN_STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'pending_verification', label: 'Menunggu verifikasi' },
  { value: 'revision_needed', label: 'Perlu revisi' },
  { value: 'draft', label: 'Draf' },
  { value: 'active', label: 'Aktif' },
  { value: 'completed', label: 'Selesai' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'deactivated', label: 'Dinonaktifkan' },
]

function reportStatusLabel(status: string): string {
  const normalized = status.replace(/_/g, ' ')
  return normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

export default function AdminTransparencyPage() {
  const { data, status, error, reload } = useAdminQuery('admin-monitoring', getAdminMonitoring)
  const [campaignSearch, setCampaignSearch] = useState('')
  const [campaignStatus, setCampaignStatus] = useState('')
  const [reportSearch, setReportSearch] = useState('')
  const [reportStatus, setReportStatus] = useState('')

  const summaryItems: AdminStatItem[] = data
    ? [
        {
          label: 'Total donasi uang',
          value: formatRupiah(data.summary.totalMoneyDonations),
          hint: 'Akumulasi donasi uang yang tercatat sistem',
          icon: Wallet,
        },
        {
          label: 'Total donasi barang',
          value: formatNumber(data.summary.totalItemDonations),
          hint: 'Jumlah barang yang didonasikan',
          icon: Box,
        },
        {
          label: 'Dana terkumpul',
          value: formatRupiah(data.summary.totalCollected),
          hint: `${formatNumber(data.summary.campaignsTotal)} campaign terdaftar`,
          icon: TrendingUp,
        },
        {
          label: 'Dana disalurkan',
          value: formatRupiah(data.summary.totalWithdrawn),
          hint: 'Total pencairan yang sudah diproses',
          icon: ArrowLeftRight,
        },
      ]
    : []

  const campaigns = data?.campaigns ?? []
  const reports = data?.reports ?? []

  const hasCampaignFilter = Boolean(campaignSearch.trim() || campaignStatus)
  const hasReportFilter = Boolean(reportSearch.trim() || reportStatus)

  const campaignSearchTerm = campaignSearch.trim().toLowerCase()
  const filteredCampaigns = campaigns.filter((campaign) => {
    if (campaignStatus && campaign.status !== campaignStatus) return false
    if (campaignSearchTerm && !campaign.title.toLowerCase().includes(campaignSearchTerm)) {
      return false
    }
    return true
  })

  const reportSearchTerm = reportSearch.trim().toLowerCase()
  const filteredReports = reports.filter((report) => {
    if (reportStatus && (report.status ?? '') !== reportStatus) return false
    if (reportSearchTerm) {
      const haystack = `${report.title} ${report.description ?? ''} ${report.campaignTitle ?? ''}`
      if (!haystack.toLowerCase().includes(reportSearchTerm)) return false
    }
    return true
  })

  const reportStatusOptions = [
    { value: '', label: 'Semua status' },
    ...Array.from(
      new Set(
        reports
          .map((report) => report.status)
          .filter((reportStatusValue): reportStatusValue is string =>
            Boolean(reportStatusValue),
          ),
      ),
    ).map((reportStatusValue) => ({
      value: reportStatusValue,
      label: reportStatusLabel(reportStatusValue),
    })),
  ]

  const resetCampaignFilters = () => {
    setCampaignSearch('')
    setCampaignStatus('')
  }

  const resetReportFilters = () => {
    setReportSearch('')
    setReportStatus('')
  }

  return (
    <AdminShell title="Monitoring & Transparansi" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Monitoring & Transparansi"
          description="Pantau ringkasan donasi, dana terkumpul, dan penyaluran dana pada setiap campaign DonDu."
        />

        {status === 'loading' && (
          <div className="admu-stats" role="status" aria-live="polite">
            <span className="sr-only">Memuat ringkasan monitoring</span>
            {[0, 1, 2, 3].map((item) => (
              <article key={item} className="admu-stat">
                <div className="admu-stat__text">
                  <span className="admu-skeleton admu-skeleton--line admu-skeleton--w40" />
                  <span
                    className="admu-skeleton admu-skeleton--line admu-skeleton--w80"
                    style={{ marginTop: 10, height: 18 }}
                  />
                  <span
                    className="admu-skeleton admu-skeleton--line admu-skeleton--w60"
                    style={{ marginTop: 10 }}
                  />
                </div>
              </article>
            ))}
          </div>
        )}

        {status === 'error' && (
          <section className="admu-card">
            <div className="admu-state" role="alert">
              <h2 className="admu-state__title">Data monitoring belum bisa dimuat</h2>
              <p className="admu-state__text">{error}</p>
              <button type="button" className="admu-btn admu-btn--quiet" onClick={reload}>
                <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
                Coba lagi
              </button>
            </div>
          </section>
        )}

        {status === 'success' && data && (
          <div className="admu-section-gap">
            <AdminStatGrid items={summaryItems} />

            <AdminInfoNotice>
              Ringkasan dan rincian di halaman ini mengikuti data monitoring terbaru dari server.
              Halaman ini bersifat baca saja untuk menjaga integritas catatan keuangan.
            </AdminInfoNotice>

            <section className="admu-card" aria-labelledby="monitoring-campaign-title">
              <div className="admu-card__head">
                <div>
                  <h2 id="monitoring-campaign-title" className="admu-card__title">
                    Rincian dana per campaign
                  </h2>
                  <p className="admu-card__desc">
                    Perbandingan target, dana terkumpul, dana disalurkan, dan sisa saldo setiap
                    campaign.
                  </p>
                </div>
                <AdminStatusPill tone="neutral">
                  <Megaphone size={13} strokeWidth={1.9} aria-hidden="true" />
                  {formatNumber(filteredCampaigns.length)} campaign
                </AdminStatusPill>
              </div>

              <div className="admu-toolbar">
                <AdminSearchInput
                  value={campaignSearch}
                  onChange={setCampaignSearch}
                  placeholder="Cari nama campaign"
                  label="Cari campaign pada monitoring dana"
                />
                <AdminFilterMenu
                  panelLabel="Filter status campaign pada monitoring dana"
                  fields={[
                    {
                      id: 'campaign-status',
                      label: 'Status campaign',
                      value: campaignStatus,
                      options: CAMPAIGN_STATUS_OPTIONS,
                      onChange: setCampaignStatus,
                    },
                  ]}
                />
              </div>

              <div className="admu-table-wrap">
                <table className="admu-table admu-table--fluid admu-table--xwide">
                  <caption className="sr-only">Rincian dana per campaign</caption>
                  <thead>
                    <tr>
                      <th scope="col">Campaign</th>
                      <th scope="col">Target</th>
                      <th scope="col">Terkumpul</th>
                      <th scope="col">Disalurkan</th>
                      <th scope="col">Sisa saldo</th>
                      <th scope="col">Progres</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns.length === 0 ? (
                      <AdminTableMessage
                        colSpan={6}
                        title="Belum ada data campaign"
                        text="Ringkasan dana campaign akan muncul di sini setelah campaign tersedia."
                      />
                    ) : filteredCampaigns.length === 0 ? (
                      <AdminTableMessage
                        colSpan={6}
                        title="Tidak ada campaign yang cocok"
                        text="Coba kata kunci lain atau atur ulang filter status campaign."
                        action={
                          hasCampaignFilter ? (
                            <button
                              type="button"
                              className="admu-btn admu-btn--quiet"
                              onClick={resetCampaignFilters}
                            >
                              Atur ulang filter
                            </button>
                          ) : undefined
                        }
                      />
                    ) : (
                      filteredCampaigns.map((campaign) => {
                        const statusInfo = campaignStatusMeta(campaign.status)
                        const progress = progressOf(
                          campaign.targetAmount,
                          campaign.collectedAmount,
                        )
                        return (
                          <tr key={campaign.id}>
                            <td className="admu-cell">
                              <div className="admu-cell-stack">
                                <p className="admu-cell-title">{campaign.title}</p>
                                <div>
                                  <AdminStatusPill tone={statusInfo.tone}>
                                    {statusInfo.label}
                                  </AdminStatusPill>
                                </div>
                              </div>
                            </td>
                            <td className="admu-cell admu-nowrap admu-tabular">
                              {formatRupiah(campaign.targetAmount)}
                            </td>
                            <td className="admu-cell admu-nowrap admu-tabular">
                              {formatRupiah(campaign.collectedAmount)}
                            </td>
                            <td className="admu-cell admu-nowrap admu-tabular">
                              {formatRupiah(campaign.disbursedAmount)}
                            </td>
                            <td className="admu-cell admu-nowrap admu-tabular">
                              {formatRupiah(campaign.remainingBalance)}
                            </td>
                            <td className="admu-cell">
                              <div className="admu-cell-stack">
                                <p className="admu-cell-sub admu-tabular">
                                  {formatPercent(progress, 1)}
                                </p>
                                <div
                                  className="admu-meter"
                                  role="progressbar"
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-valuenow={Math.round(progress)}
                                  aria-label={`Progres dana campaign ${campaign.title}`}
                                >
                                  <div
                                    className="admu-meter__fill"
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {reports.length > 0 && (
              <section className="admu-card" aria-labelledby="monitoring-report-title">
                <div className="admu-card__head">
                  <div>
                    <h2 id="monitoring-report-title" className="admu-card__title">
                      Laporan penggunaan dana
                    </h2>
                    <p className="admu-card__desc">
                      Catatan penyaluran dan penggunaan dana yang dilaporkan untuk campaign.
                    </p>
                  </div>
                </div>

                <div className="admu-toolbar">
                  <AdminSearchInput
                    value={reportSearch}
                    onChange={setReportSearch}
                    placeholder="Cari laporan atau nama campaign"
                    label="Cari laporan penggunaan dana"
                  />
                  <AdminFilterMenu
                    panelLabel="Filter status laporan penggunaan dana"
                    fields={[
                      {
                        id: 'report-status',
                        label: 'Status laporan',
                        value: reportStatus,
                        options: reportStatusOptions,
                        onChange: setReportStatus,
                      },
                    ]}
                  />
                </div>

                <div className="admu-table-wrap">
                  <table className="admu-table admu-table--fluid admu-table--wide">
                    <caption className="sr-only">Laporan penggunaan dana campaign</caption>
                    <thead>
                      <tr>
                        <th scope="col">Laporan</th>
                        <th scope="col">Campaign</th>
                        <th scope="col">Nominal</th>
                        <th scope="col">Tanggal</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReports.length === 0 ? (
                        <AdminTableMessage
                          colSpan={5}
                          title="Tidak ada laporan yang cocok"
                          text="Coba kata kunci lain atau atur ulang filter status laporan."
                          action={
                            hasReportFilter ? (
                              <button
                                type="button"
                                className="admu-btn admu-btn--quiet"
                                onClick={resetReportFilters}
                              >
                                Atur ulang filter
                              </button>
                            ) : undefined
                          }
                        />
                      ) : (
                        filteredReports.map((report) => (
                          <tr key={report.id}>
                            <td className="admu-cell">
                              <div className="admu-cell-stack">
                                <p className="admu-cell-title">{report.title}</p>
                                {report.description && (
                                  <p
                                    className="admu-cell-sub admu-clamp"
                                    title={report.description}
                                  >
                                    {report.description}
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="admu-cell">{report.campaignTitle ?? '-'}</td>
                            <td className="admu-cell admu-nowrap admu-tabular">
                              {formatRupiah(report.amount)}
                            </td>
                            <td className="admu-cell admu-nowrap">
                              {formatDateShort(report.date)}
                            </td>
                            <td className="admu-cell">
                              {report.status ? (
                                <AdminStatusPill tone="neutral">
                                  {reportStatusLabel(report.status)}
                                </AdminStatusPill>
                              ) : (
                                '-'
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

      </div>
    </AdminShell>
  )
}
