import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminReport, ReportStatus } from '@/features/admin/types/admin'

type PageTab = 'reports' | 'transparency'
type TransparencyFilter = 'Semua' | 'Menunggu Verifikasi' | 'Terverifikasi'

export default function AdminReportsPage() {
  const {
    reports,
    usageReports,
    updateReportStatus,
    verifyUsageReport,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [tab, setTab] = useState<PageTab>('reports')
  const [statusFilter, setStatusFilter] = useState<'Semua' | ReportStatus>('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [transparencyFilter, setTransparencyFilter] = useState<TransparencyFilter>('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [actionTarget, setActionTarget] = useState<'Resolved' | 'Rejected' | null>(null)

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'Pending' || r.status === 'In Review').length,
    [reports],
  )
  const resolvedReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'Resolved').length,
    [reports],
  )
  const verifiedUsageCount = useMemo(
    () => usageReports.filter((u) => u.verifiedByAdmin).length,
    [usageReports],
  )

  const filteredReports = useMemo(() => {
    return reports.filter((rpt) => {
      if (statusFilter !== 'Semua' && rpt.status !== statusFilter) return false
      if (categoryFilter !== 'Semua' && rpt.category !== categoryFilter) return false
      return true
    })
  }, [reports, statusFilter, categoryFilter])

  const filteredUsageReports = useMemo(() => {
    return usageReports.filter((u) => {
      if (transparencyFilter === 'Terverifikasi') return u.verifiedByAdmin
      if (transparencyFilter === 'Menunggu Verifikasi') return !u.verifiedByAdmin
      return true
    })
  }, [usageReports, transparencyFilter])

  const selectedIndex = filteredReports.findIndex((r) => r.id === selectedId)
  const selectedReport: AdminReport | null =
    selectedIndex >= 0 ? filteredReports[selectedIndex] : null

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : tab === 'reports' && filteredReports.length === 0
        ? 'empty'
        : tab === 'transparency' && filteredUsageReports.length === 0
          ? 'empty'
          : 'normal'

  const hasReportFilters = statusFilter !== 'Semua' || categoryFilter !== 'Semua'

  return (
    <AdminShell
      title="Laporan & Transparansi"
      subtitle="Tangani pengaduan barang/transaksi dan verifikasi laporan penggunaan dana & penyaluran barang."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card grid grid-cols-1 divide-y divide-[#E6EBE8] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Laporan Terbuka</p>
            <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
              {openReportsCount}
            </p>
            <p className="mt-0.5 text-[12px] text-[#8C9992]">Menunggu & sedang ditinjau</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Laporan Selesai</p>
            <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
              {resolvedReportsCount}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#8C9992]">
              Dari {reports.length} laporan masuk
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">
              Laporan Transparansi Terverifikasi
            </p>
            <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#056B4A]">
              {verifiedUsageCount}
              <span className="text-[14px] font-normal text-[#8C9992]">
                {' '}
                / {usageReports.length}
              </span>
            </p>
            <p className="mt-0.5 text-[12px] text-[#8C9992]">Realisasi dana & penyaluran</p>
          </div>
        </div>

        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat laporan dan transparansi..."
          emptyTitle="Tidak ada laporan sesuai filter"
          onEmptyAction={() => {
            setStatusFilter('Semua')
            setCategoryFilter('Semua')
            setTransparencyFilter('Semua')
            setViewStateOverride('normal')
          }}
          onRetry={() => setViewStateOverride('normal')}
        >
          <AdminTableCard
            tabs={
              <UnderlineTabs
                value={tab}
                onChange={setTab}
                items={[
                  { id: 'reports', label: 'Laporan & Pengaduan', count: reports.length },
                  {
                    id: 'transparency',
                    label: 'Monitoring Transparansi',
                    count: usageReports.length,
                  },
                ]}
              />
            }
            toolbar={
              tab === 'reports' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label="Filter status laporan"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'Semua' | ReportStatus)}
                      className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Pending">Pending</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <select
                      aria-label="Filter jenis laporan"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                    >
                      <option value="Semua">Semua Jenis Laporan</option>
                      <option value="Barang tidak sesuai deskripsi">
                        Barang tidak sesuai deskripsi
                      </option>
                      <option value="Barang tidak layak">Barang tidak layak</option>
                      <option value="Pendonasi tidak menyerahkan barang">
                        Pendonasi tidak menyerahkan barang
                      </option>
                      <option value="Penerima tidak mengambil barang">
                        Penerima tidak mengambil barang
                      </option>
                      <option value="Tindakan mencurigakan">Tindakan mencurigakan</option>
                      <option value="Foto atau deskripsi melanggar">
                        Foto atau deskripsi melanggar
                      </option>
                      <option value="Penyalahgunaan platform">Penyalahgunaan platform</option>
                    </select>

                    {hasReportFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('Semua')
                          setCategoryFilter('Semua')
                        }}
                        className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                      >
                        Atur ulang
                      </button>
                    )}
                  </div>

                  <span className="admin-tabular text-[12px] text-[#5A6861]">
                    {filteredReports.length} laporan
                  </span>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label="Filter status verifikasi transparansi"
                      value={transparencyFilter}
                      onChange={(e) =>
                        setTransparencyFilter(e.target.value as TransparencyFilter)
                      }
                      className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                    >
                      <option value="Semua">Semua Status Verifikasi</option>
                      <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                      <option value="Terverifikasi">Terverifikasi</option>
                    </select>

                    {transparencyFilter !== 'Semua' && (
                      <button
                        type="button"
                        onClick={() => setTransparencyFilter('Semua')}
                        className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                      >
                        Atur ulang
                      </button>
                    )}
                  </div>

                  <span className="admin-tabular text-[12px] text-[#5A6861]">
                    {verifiedUsageCount} dari {usageReports.length} terverifikasi
                  </span>
                </>
              )
            }
            footerText={
              tab === 'reports'
                ? `Menampilkan ${filteredReports.length} dari ${reports.length} laporan & pengaduan`
                : `Menampilkan ${filteredUsageReports.length} dari ${usageReports.length} laporan transparansi`
            }
          >
            {tab === 'reports' ? (
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                    <th className="px-5 py-3">Laporan</th>
                    <th className="px-4 py-3">Pelapor & Terlapor</th>
                    <th className="px-4 py-3">Objek Terkait</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                  {filteredReports.map((rpt) => (
                    <tr
                      key={rpt.id}
                      onClick={() => setSelectedId(rpt.id)}
                      className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedId(rpt.id)
                          }}
                          className="text-left focus-visible:underline"
                        >
                          <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                            {rpt.category}
                          </p>
                          <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">{rpt.id}</p>
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-[#111815]">{rpt.reporterName}</p>
                        <p className="mt-0.5 text-[12px] text-[#5A6861]">
                          Terlapor: {rpt.reportedParty}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-[#111815]">{rpt.relatedObjectLabel}</p>
                        <p className="mt-0.5 text-[12px] text-[#5A6861]">{rpt.relatedObjectType}</p>
                      </td>
                      <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                        {rpt.submittedAt}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={rpt.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="divide-y divide-[#F0F3F1]">
                {filteredUsageReports.map((u) => (
                  <article
                    key={u.id}
                    className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#F4F8F6] sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="admin-tabular text-[12px] text-[#5A6861]">
                          {u.id} · {u.reportType} · {u.submittedAt}
                        </span>
                        <StatusBadge
                          status={u.verifiedByAdmin ? 'Terverifikasi' : 'Menunggu Verifikasi'}
                        />
                      </div>
                      <h3 className="mt-1.5 text-[14.5px] font-semibold text-[#111815]">
                        {u.campaignTitle}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#5A6861]">{u.summary}</p>
                      <p className="admin-tabular mt-1.5 text-[12px] font-medium text-[#111815]">
                        Realisasi: {u.amountUsedOrQty} · Bukti: {u.documentationLabel}
                      </p>
                    </div>

                    {!u.verifiedByAdmin && (
                      <button
                        type="button"
                        onClick={() => verifyUsageReport(u.id)}
                        className="min-h-[38px] shrink-0 rounded-[10px] bg-[#06865D] px-4 text-[13px] font-semibold text-white hover:bg-[#056B4A]"
                      >
                        Verifikasi
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </AdminTableCard>
        </DataStateBoundary>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedId(null)}
        title={selectedReport ? `${selectedReport.id} · ${selectedReport.category}` : ''}
        subtitle={selectedReport ? `Masuk ${selectedReport.submittedAt}` : ''}
        status={selectedReport?.status}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filteredReports.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filteredReports[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filteredReports.length - 1 &&
          setSelectedId(filteredReports[selectedIndex + 1].id)
        }
        footer={
          selectedReport && (
            <div className="flex flex-wrap items-center gap-2">
              {selectedReport.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() =>
                    updateReportStatus(
                      selectedReport.id,
                      'In Review',
                      'Laporan sedang diperiksa oleh Admin.',
                    )
                  }
                  className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13px] font-medium text-[#B54103]"
                >
                  Tandai In Review
                </button>
              )}
              <button
                type="button"
                onClick={() => setActionTarget('Resolved')}
                className="min-h-[38px] rounded-[10px] bg-[#06865D] px-4 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
              >
                Selesaikan
              </button>
              <button
                type="button"
                onClick={() => setActionTarget('Rejected')}
                className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13.5px] font-medium text-[#B42318]"
              >
                Tolak
              </button>
            </div>
          )
        }
      >
        {selectedReport && (
          <div className="space-y-5">
            <dl className="grid gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Pelapor</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedReport.reporterName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Terlapor</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedReport.reportedParty}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[12px] text-[#5A6861]">Objek Terkait</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#056B4A]">
                  {selectedReport.relatedObjectType} · {selectedReport.relatedObjectLabel}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="text-[13px] font-semibold text-[#111815]">Kronologi Masalah</h3>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#5A6861]">
                {selectedReport.description}
              </p>
            </div>

            <div className="rounded-xl border border-dashed border-[#06865D]/30 bg-[#EDF9F6] p-4">
              <p className="text-[13px] font-medium text-[#056B4A]">
                [BUKTI PELAPOR: {selectedReport.evidenceLabel}]
              </p>
            </div>

            {selectedReport.resolutionNote && (
              <div className="rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4">
                <p className="text-[12px] font-medium text-[#5A6861]">Catatan Penyelesaian</p>
                <p className="mt-1 text-[13.5px] text-[#111815]">
                  {selectedReport.resolutionNote}
                </p>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(actionTarget && selectedReport)}
        onClose={() => setActionTarget(null)}
        title={actionTarget === 'Resolved' ? 'Selesaikan Laporan' : 'Tolak Laporan'}
        description="Simpan catatan penanganan agar tercatat pada audit log."
        confirmLabel={actionTarget === 'Resolved' ? 'Selesaikan' : 'Tolak'}
        tone={actionTarget === 'Resolved' ? 'primary' : 'danger'}
        reasonLabel="Catatan Penyelesaian"
        onConfirm={(note) => {
          if (!selectedReport || !actionTarget) return
          updateReportStatus(selectedReport.id, actionTarget, note)
        }}
      />
    </AdminShell>
  )
}
