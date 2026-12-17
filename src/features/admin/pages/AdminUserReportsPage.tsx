import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSearch, FilterSelect } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { ReportStatus } from '@/features/admin/types/admin'

type ReportTab = 'Pending' | 'In Review' | 'Resolved' | 'Rejected' | 'Semua'

const TAB_LABELS: Record<ReportTab, string> = {
  Pending: 'Menunggu',
  'In Review': 'Sedang Ditangani',
  Resolved: 'Selesai',
  Rejected: 'Ditolak',
  Semua: 'Semua',
}

/**
 * Laporan Pengguna (PRD 4.9): penanganan laporan dan pengaduan pengguna
 * terkait barang, permintaan, akun, atau campaign.
 */
export default function AdminUserReportsPage() {
  const { reports, updateReportStatus, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [tab, setTab] = useState<ReportTab>('Pending')
  const [typeFilter, setTypeFilter] = useState('Semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [nextStatus, setNextStatus] = useState<ReportStatus | null>(null)

  const counts = useMemo(() => {
    const count = (s: ReportStatus) => reports.filter((r) => r.status === s).length
    return {
      Pending: count('Pending'),
      'In Review': count('In Review'),
      Resolved: count('Resolved'),
      Rejected: count('Rejected'),
      Semua: reports.length,
    }
  }, [reports])

  const typeOptions = useMemo(() => {
    const unique = Array.from(new Set(reports.map((r) => r.relatedObjectType)))
    return [
      { value: 'Semua', label: 'Semua Objek Laporan' },
      ...unique.map((t) => ({ value: t, label: t })),
    ]
  }, [reports])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reports.filter((r) => {
      if (tab !== 'Semua' && r.status !== tab) return false
      if (typeFilter !== 'Semua' && r.relatedObjectType !== typeFilter) return false
      if (
        q &&
        !r.category.toLowerCase().includes(q) &&
        !r.reporterName.toLowerCase().includes(q) &&
        !r.reportedParty.toLowerCase().includes(q) &&
        !r.id.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [reports, tab, typeFilter, search])

  const selected = reports.find((r) => r.id === selectedId) ?? null

  const resetFilters = () => {
    setTab('Semua')
    setTypeFilter('Semua')
    setSearch('')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal' ? viewStateOverride : filtered.length === 0 ? 'empty' : 'normal'

  return (
    <AdminShell title="Laporan Pengguna">
      <PageHeader
        title="Laporan Pengguna"
        description="Tangani laporan dan pengaduan pengguna tentang barang, permintaan, akun, atau campaign. Setiap penyelesaian wajib mencantumkan catatan yang tercatat pada Log Aktivitas."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Menunggu Ditangani"
          value={String(counts.Pending)}
          hint="Belum diperiksa Admin"
          accent={counts.Pending > 0}
        />
        <StatCard label="Sedang Ditangani" value={String(counts['In Review'])} hint="Dalam pemeriksaan" />
        <StatCard label="Selesai" value={String(counts.Resolved)} hint="Sudah ada keputusan" />
        <StatCard label="Total Laporan" value={String(reports.length)} hint="Seluruh laporan masuk" />
      </div>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat daftar laporan pengguna..."
        emptyTitle="Tidak ada laporan pada filter ini"
        emptyDescription="Ubah kata kunci, pilih tab status lain, atau atur ulang filter objek laporan."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-4">
          <UnderlineTabs
            ariaLabel="Filter status laporan"
            value={tab}
            onChange={setTab}
            items={(
              ['Pending', 'In Review', 'Resolved', 'Rejected', 'Semua'] as ReportTab[]
            ).map((t) => ({ id: t, label: TAB_LABELS[t], count: counts[t] }))}
          />

          <FilterBar
            onReset={resetFilters}
            meta={<span className="text-[12.5px] text-[#616161]">{filtered.length} laporan</span>}
          >
            <FilterSearch
              label="Cari laporan"
              value={search}
              onChange={setSearch}
              placeholder="Cari kategori, pelapor, atau ID..."
            />
            <FilterSelect
              label="Filter objek laporan"
              value={typeFilter}
              onChange={setTypeFilter}
              options={typeOptions}
            />
          </FilterBar>

          <AdminTableCard footerText={`Menampilkan ${filtered.length} laporan`}>
            <table className="admin-table admin-table--clickable min-w-[940px]">
              <thead>
                <tr>
                  <th scope="col">Laporan</th>
                  <th scope="col">Pelapor</th>
                  <th scope="col">Terlapor</th>
                  <th scope="col">Objek Terkait</th>
                  <th scope="col">Masuk</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    tabIndex={0}
                    onClick={() => setSelectedId(r.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setSelectedId(r.id)
                    }}
                  >
                    <td>
                      <p className="font-medium">{r.category}</p>
                      <p className="admin-table__sub admin-tabular">{r.id}</p>
                    </td>
                    <td className="text-[#616161]">{r.reporterName}</td>
                    <td className="text-[#616161]">{r.reportedParty}</td>
                    <td className="text-[#616161]">{r.relatedObjectLabel}</td>
                    <td className="admin-tabular text-[13px] text-[#616161]">{r.submittedAt}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--quiet"
                          onClick={() => setSelectedId(r.id)}
                        >
                          Detail
                        </button>
                        {(r.status === 'Pending' || r.status === 'In Review') && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--primary"
                            onClick={() => setNextStatus('Resolved')}
                          >
                            Selesaikan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableCard>
        </div>
      </DataStateBoundary>

      <SlideOverDrawer
        isOpen={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.category ?? ''}
        subtitle={selected ? `${selected.id} · Masuk ${selected.submittedAt}` : ''}
        status={selected?.status}
        footer={
          selected && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {selected.status !== 'Resolved' && selected.status !== 'Rejected' && (
                <>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                    onClick={() => setNextStatus('Rejected')}
                  >
                    Tolak Laporan
                  </button>
                  {selected.status === 'Pending' && (
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm admin-btn--secondary"
                      onClick={() => setNextStatus('In Review')}
                    >
                      Ambil Alur Penanganan
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--primary"
                    onClick={() => setNextStatus('Resolved')}
                  >
                    Selesaikan
                  </button>
                </>
              )}
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Pelapor</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.reporterName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Pihak Dilaporkan</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.reportedParty}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Jenis Objek</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.relatedObjectType}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Objek Terkait</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.relatedObjectLabel}
                </dd>
              </div>
            </dl>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Uraian Laporan</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-black">
                {selected.description}
              </p>
            </div>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Bukti yang Dilampirkan</p>
              <p className="mt-1.5 text-[13.5px] text-black">{selected.evidenceLabel}</p>
            </div>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Catatan Penyelesaian</p>
              <p className="mt-1.5 text-[13.5px] text-black">
                {selected.resolutionNote || 'Belum ada catatan penyelesaian.'}
              </p>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(selected && nextStatus)}
        onClose={() => setNextStatus(null)}
        title={
          nextStatus === 'Resolved'
            ? 'Selesaikan Laporan'
            : nextStatus === 'In Review'
              ? 'Ambil Alur Penanganan Laporan'
              : 'Tolak Laporan'
        }
        description={selected ? `${selected.id} · ${selected.category}` : ''}
        confirmLabel={
          nextStatus === 'Resolved' ? 'Selesaikan' : nextStatus === 'In Review' ? 'Tangani' : 'Tolak'
        }
        tone={nextStatus === 'Rejected' ? 'danger' : nextStatus === 'Resolved' ? 'primary' : 'warning'}
        reasonLabel="Catatan penanganan"
        reasonPlaceholder="Tuliskan hasil pemeriksaan bukti dan tindakan yang diambil..."
        requireReason={nextStatus !== 'In Review'}
        warningMessage={
          nextStatus === 'Resolved'
            ? 'Pelapor akan menerima pemberitahuan bahwa laporannya sudah ditangani.'
            : undefined
        }
        onConfirm={(note) => {
          if (!selected || !nextStatus) return
          updateReportStatus(selected.id, nextStatus, note)
          setNextStatus(null)
        }}
      />
    </AdminShell>
  )
}
