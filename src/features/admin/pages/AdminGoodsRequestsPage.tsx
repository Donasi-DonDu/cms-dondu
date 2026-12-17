import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSearch } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { GoodsRequest, GoodsRequestStatus } from '@/features/admin/types/admin'

const REQUEST_STATUSES: Array<'Semua' | GoodsRequestStatus> = [
  'Semua',
  'Pending',
  'Approved',
  'In Handover',
  'Completed',
  'Disputed',
  'Rejected',
  'Cancelled',
]

const TAB_LABELS: Record<'Semua' | GoodsRequestStatus, string> = {
  Semua: 'Semua',
  Pending: 'Menunggu',
  Approved: 'Disetujui',
  'In Handover': 'Penyerahan',
  Completed: 'Selesai',
  Disputed: 'Sengketa',
  Rejected: 'Ditolak',
  Cancelled: 'Dibatalkan',
}

/** Permintaan Barang (PRD 4.6): pantau permintaan penerima dan mediasi sengketa. */
export default function AdminGoodsRequestsPage() {
  const { goodsRequests, resolveGoodsRequestDispute, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<'Semua' | GoodsRequestStatus>('Semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [disputeModalOpen, setDisputeModalOpen] = useState(false)

  const summary = useMemo(() => {
    const inProgressCount = goodsRequests.filter(
      (r) => r.status === 'Pending' || r.status === 'Approved' || r.status === 'In Handover',
    ).length
    const completedCount = goodsRequests.filter((r) => r.status === 'Completed').length
    const disputedCount = goodsRequests.filter((r) => r.status === 'Disputed').length
    return {
      total: goodsRequests.length,
      inProgressCount,
      completedCount,
      disputedCount,
    }
  }, [goodsRequests])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return goodsRequests.filter((req) => {
      if (statusFilter !== 'Semua' && req.status !== statusFilter) return false
      if (
        q &&
        !req.id.toLowerCase().includes(q) &&
        !req.itemName.toLowerCase().includes(q) &&
        !req.donorName.toLowerCase().includes(q) &&
        !req.recipientName.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [goodsRequests, statusFilter, search])

  const selectedIndex = filtered.findIndex((r) => r.id === selectedId)
  const selectedReq: GoodsRequest | null = selectedIndex >= 0 ? filtered[selectedIndex] : null

  const resetFilters = () => {
    setStatusFilter('Semua')
    setSearch('')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell title="Permintaan Barang">
      <PageHeader
        title="Permintaan Barang"
        description="Pantau seluruh permintaan barang dari penerima manfaat. Persetujuan awal dilakukan pendonasi; Admin memantau proses penyerahan dan menangani permintaan yang masuk status sengketa."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Permintaan"
          value={String(summary.total)}
          hint="Seluruh pengajuan barang"
        />
        <StatCard
          label="Dalam Proses"
          value={String(summary.inProgressCount)}
          hint="Menunggu, disetujui, & penyerahan"
          accent={summary.inProgressCount > 0}
        />
        <StatCard
          label="Selesai"
          value={String(summary.completedCount)}
          hint="Diterima oleh penerima"
        />
        <StatCard
          label="Sengketa"
          value={String(summary.disputedCount)}
          hint="Memerlukan mediasi Admin"
          accent={summary.disputedCount > 0}
        />
      </div>

      <div className="mb-4 rounded-xl border border-[#E6E6E6] border-l-2 border-l-[#06865D] bg-white px-4 py-3 text-[13px] text-[#616161]">
        Kebijakan alur serah terima: keputusan persetujuan berada di pihak pendonasi. Admin hanya
        melakukan intervensi apabila permintaan masuk ke status{' '}
        <span className="font-medium text-[#000000]">Sengketa</span> untuk mediasi bukti.
      </div>

      <div className="space-y-4">
        <UnderlineTabs
          ariaLabel="Filter status permintaan barang"
          value={statusFilter}
          onChange={setStatusFilter}
          items={REQUEST_STATUSES.map((st) => ({
            id: st,
            label: TAB_LABELS[st],
            count:
              st === 'Semua'
                ? goodsRequests.length
                : goodsRequests.filter((r) => r.status === st).length,
          }))}
        />

        <FilterBar
          onReset={resetFilters}
          meta={
            <span className="text-[12.5px] text-[#616161]">
              {filtered.length} dari {goodsRequests.length} permintaan
            </span>
          }
        >
          <FilterSearch
            label="Cari ID permintaan, barang, pendonasi, atau penerima"
            value={search}
            onChange={setSearch}
            placeholder="Cari ID permintaan, barang, atau penerima..."
          />
        </FilterBar>

        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat daftar permintaan barang..."
          emptyTitle="Tidak ada permintaan pada status ini"
          emptyDescription="Ubah kata kunci pencarian atau pilih tab status permintaan lain."
          onEmptyAction={resetFilters}
          onRetry={() => setViewStateOverride('normal')}
        >
          <AdminTableCard
            footerText={`Menampilkan ${filtered.length} dari ${goodsRequests.length} permintaan`}
          >
            <table className="admin-table admin-table--clickable min-w-[900px]">
              <thead>
                <tr>
                  <th scope="col">Barang</th>
                  <th scope="col">Pendonasi</th>
                  <th scope="col">Penerima</th>
                  <th scope="col" className="text-right">
                    Jumlah
                  </th>
                  <th scope="col">Metode</th>
                  <th scope="col">Tanggal</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((req) => (
                  <tr
                    key={req.id}
                    tabIndex={0}
                    onClick={() => setSelectedId(req.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setSelectedId(req.id)
                    }}
                  >
                    <td>
                      <p className="font-medium">{req.itemName}</p>
                      <p className="admin-table__sub admin-tabular">{req.id}</p>
                    </td>
                    <td className="text-[#616161]">{req.donorName}</td>
                    <td>{req.recipientName}</td>
                    <td className="admin-tabular text-right font-medium">{req.quantity}</td>
                    <td className="text-[#616161]">{req.handoverMethod}</td>
                    <td className="admin-tabular text-[13px] text-[#616161]">
                      {req.requestedAt}
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableCard>
        </DataStateBoundary>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedReq)}
        onClose={() => setSelectedId(null)}
        title={selectedReq ? selectedReq.itemName : ''}
        subtitle={selectedReq ? `${selectedReq.id} · Diajukan ${selectedReq.requestedAt}` : ''}
        status={selectedReq?.status}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filtered[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filtered.length - 1 && setSelectedId(filtered[selectedIndex + 1].id)
        }
        footer={
          selectedReq?.status === 'Disputed' ? (
            <button
              type="button"
              onClick={() => setDisputeModalOpen(true)}
              className="admin-btn admin-btn--sm admin-btn--primary"
            >
              Catat Penyelesaian
            </button>
          ) : undefined
        }
      >
        {selectedReq && (
          <div className="space-y-5">
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Pendonasi</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedReq.donorName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Penerima</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedReq.recipientName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Jumlah</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                  {selectedReq.quantity} unit/paket
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Metode Penyerahan</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedReq.handoverMethod}
                </dd>
              </div>
            </dl>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Alasan Permintaan</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-black">
                {selectedReq.reason}
              </p>
            </div>

            {selectedReq.disputeNote && (
              <div className="rounded-xl border border-[#F5C2C2] bg-[#FFF1F1] px-4 py-3">
                <p className="admin-eyebrow text-[#B42318]">Catatan Sengketa</p>
                <p className="mt-1.5 text-[13.5px] text-[#B42318]">
                  {selectedReq.disputeNote}
                </p>
              </div>
            )}

            {selectedReq.adminResolution && (
              <div className="rounded-xl border border-[#B8EBD9] border-l-2 border-l-[#06865D] bg-white px-4 py-3">
                <p className="admin-eyebrow text-[#056B4A]">Hasil Penanganan Admin</p>
                <p className="mt-1.5 text-[13.5px] text-black">{selectedReq.adminResolution}</p>
              </div>
            )}

            <div>
              <p className="admin-eyebrow mb-2">Riwayat Status</p>
              <ol className="space-y-3">
                {selectedReq.timeline.map((step, idx) => (
                  <li key={`${step.status}-${idx}`} className="admin-panel px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge status={step.status} />
                      <span className="admin-tabular text-[12px] text-[#616161]">
                        {step.timestamp}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] text-black">{step.note}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={disputeModalOpen}
        onClose={() => setDisputeModalOpen(false)}
        title="Catat Penyelesaian Sengketa"
        description="Simpan hasil pemeriksaan bukti dan keputusan penyelesaian pada permintaan ini."
        confirmLabel="Simpan Hasil"
        reasonLabel="Catatan Penyelesaian"
        onConfirm={(resolution) => {
          if (!selectedReq) return
          resolveGoodsRequestDispute(selectedReq.id, resolution)
        }}
      />
    </AdminShell>
  )
}
