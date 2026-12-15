import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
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

export default function AdminGoodsRequestsPage() {
  const {
    goodsRequests,
    resolveGoodsRequestDispute,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<'Semua' | GoodsRequestStatus>('Semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [disputeModalOpen, setDisputeModalOpen] = useState(false)

  const summary = useMemo(() => {
    const inProgressCount = goodsRequests.filter(
      (r) =>
        r.status === 'Pending' ||
        r.status === 'Approved' ||
        r.status === 'In Handover',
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
  const selectedReq: GoodsRequest | null =
    selectedIndex >= 0 ? filtered[selectedIndex] : null

  const hasActiveFilter = statusFilter !== 'Semua' || Boolean(search.trim())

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
    <AdminShell
      title="Permintaan Barang"
      subtitle="Persetujuan permintaan dilakukan langsung oleh pendonasi. Admin memantau penyerahan dan menangani status Disputed."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card overflow-hidden">
          <div className="grid grid-cols-2 divide-y divide-[#E6EBE8] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Total Permintaan</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
                {summary.total}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Seluruh pengajuan barang</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Dalam Proses</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#1652C7]">
                {summary.inProgressCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Pending, disetujui, & serah terima</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Selesai (Completed)</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#056B4A]">
                {summary.completedCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Diterima oleh penerima</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Sengketa (Disputed)</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#B42318]">
                {summary.disputedCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Memerlukan mediasi admin</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E6EBE8] border-l-2 border-l-[#06865D] bg-white px-4 py-3 text-[13px] text-[#5A6861]">
          Kebijakan alur serah terima: keputusan persetujuan berada di pihak pendonasi. Admin hanya melakukan intervensi apabila permintaan masuk ke status{' '}
          <span className="font-medium text-[#111815]">Disputed</span> untuk mediasi bukti.
        </div>

        <AdminTableCard
          tabs={
            <UnderlineTabs
              value={statusFilter}
              onChange={setStatusFilter}
              items={REQUEST_STATUSES.map((st) => ({
                id: st,
                label: st,
                count:
                  st === 'Semua'
                    ? goodsRequests.length
                    : goodsRequests.filter((r) => r.status === st).length,
              }))}
            />
          }
          toolbar={
            <>
              <input
                type="search"
                aria-label="Cari ID permintaan, barang, pendonasi, atau penerima"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ID permintaan, barang, atau penerima..."
                className="h-[36px] w-full rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:bg-white focus:outline-none sm:w-[300px]"
              />
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[13px] font-medium text-[#056B4A] hover:underline"
                >
                  Atur ulang
                </button>
              )}
            </>
          }
          footerText={`Menampilkan ${filtered.length} dari ${goodsRequests.length} permintaan`}
        >
          <div className={effectiveState === 'normal' ? undefined : 'p-4'}>
            <DataStateBoundary
              state={effectiveState}
              loadingLabel="Memuat daftar permintaan barang..."
              emptyTitle="Tidak ada permintaan pada status ini"
              onEmptyAction={resetFilters}
              onRetry={() => setViewStateOverride('normal')}
            >
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                    <th className="px-5 py-3">ID & Barang</th>
                    <th className="px-4 py-3">Pendonasi</th>
                    <th className="px-4 py-3">Penerima</th>
                    <th className="px-4 py-3 text-right">Jumlah</th>
                    <th className="px-4 py-3">Metode</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                  {filtered.map((req) => (
                    <tr
                      key={req.id}
                      onClick={() => setSelectedId(req.id)}
                      className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedId(req.id)
                          }}
                          className="text-left focus-visible:underline"
                        >
                          <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                            {req.itemName}
                          </p>
                          <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
                            {req.id}
                          </p>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-[#5A6861]">{req.donorName}</td>
                      <td className="px-4 py-4 text-[#111815]">{req.recipientName}</td>
                      <td className="admin-tabular px-4 py-4 text-right font-medium text-[#111815]">
                        {req.quantity}
                      </td>
                      <td className="px-4 py-4 text-[#5A6861]">{req.handoverMethod}</td>
                      <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                        {req.requestedAt}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataStateBoundary>
          </div>
        </AdminTableCard>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedReq)}
        onClose={() => setSelectedId(null)}
        title={selectedReq ? `${selectedReq.id} · ${selectedReq.itemName}` : ''}
        subtitle={selectedReq ? `Diajukan ${selectedReq.requestedAt}` : ''}
        status={selectedReq?.status}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filtered[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filtered.length - 1 && setSelectedId(filtered[selectedIndex + 1].id)
        }
        footer={
          selectedReq?.status === 'Disputed' ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12.5px] font-medium text-[#B42318]">
                Transaksi dalam sengketa.
              </p>
              <button
                type="button"
                onClick={() => setDisputeModalOpen(true)}
                className="min-h-[38px] shrink-0 rounded-[10px] bg-[#06865D] px-4 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
              >
                Catat Penyelesaian
              </button>
            </div>
          ) : undefined
        }
      >
        {selectedReq && (
          <div className="space-y-5">
            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Pendonasi</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedReq.donorName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Penerima</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedReq.recipientName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Jumlah</dt>
                <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedReq.quantity} unit/paket
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Metode Penyerahan</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedReq.handoverMethod}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="text-[13px] font-semibold text-[#111815]">Alasan Permintaan</h3>
              <p className="mt-1 text-[13.5px] text-[#5A6861]">{selectedReq.reason}</p>
            </div>

            {selectedReq.disputeNote && (
              <div className="rounded-[10px] border border-[#D92D20]/25 bg-[#FFF1F1] p-3.5">
                <p className="text-[12px] font-semibold text-[#B42318]">Catatan Sengketa</p>
                <p className="mt-1 text-[13.5px] text-[#111815]">{selectedReq.disputeNote}</p>
              </div>
            )}

            {selectedReq.adminResolution && (
              <div className="rounded-xl border border-[#E6EBE8] border-l-2 border-l-[#06865D] bg-white px-4 py-3">
                <p className="text-[12px] font-semibold text-[#056B4A]">Hasil Penanganan Admin</p>
                <p className="mt-1 text-[13.5px] text-[#111815]">{selectedReq.adminResolution}</p>
              </div>
            )}

            <div>
              <h3 className="mb-3 text-[13px] font-semibold text-[#111815]">
                Riwayat Status
              </h3>
              <ol className="space-y-3 border-l border-[#E6EBE8] pl-4">
                {selectedReq.timeline.map((step, idx) => (
                  <li key={`${step.status}-${idx}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={step.status} />
                      <span className="admin-tabular text-[12px] text-[#5A6861]">
                        {step.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#111815]">{step.note}</p>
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
