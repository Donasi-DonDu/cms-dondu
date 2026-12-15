import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { GoodsItem, GoodsModerationStatus } from '@/features/admin/types/admin'

type StatusFilter = 'Semua' | GoodsModerationStatus

const STATUS_TABS: StatusFilter[] = [
  'Semua',
  'Pending',
  'Available',
  'Revision',
  'Rejected',
  'Inactive',
  'Archived',
]

type ModalAction = 'approve' | 'reject' | 'revision' | 'inactive' | 'delete' | null

export default function AdminGoodsListPage() {
  const {
    goods,
    categories,
    moderateGoods,
    deleteGoods,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [dateFilter, setDateFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [modalAction, setModalAction] = useState<ModalAction>(null)

  const summary = useMemo(() => {
    const pendingCount = goods.filter((g) => g.status === 'Pending').length
    const availableCount = goods.filter((g) => g.status === 'Available').length
    const reviewIssueCount = goods.filter(
      (g) => g.status === 'Revision' || g.status === 'Rejected',
    ).length
    return {
      total: goods.length,
      pendingCount,
      availableCount,
      reviewIssueCount,
    }
  }, [goods])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return goods.filter((item) => {
      if (statusFilter !== 'Semua' && item.status !== statusFilter) return false
      if (categoryFilter !== 'Semua' && item.category !== categoryFilter) return false
      if (dateFilter && !item.uploadedAt.startsWith(dateFilter)) return false
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.id.toLowerCase().includes(q) &&
        !item.donorName.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [goods, statusFilter, categoryFilter, dateFilter, search])

  const selectedIndex = filtered.findIndex((item) => item.id === selectedId)
  const selectedItem: GoodsItem | null =
    selectedIndex >= 0 ? filtered[selectedIndex] : null

  const hasActiveFilter =
    statusFilter !== 'Semua' ||
    categoryFilter !== 'Semua' ||
    Boolean(dateFilter) ||
    Boolean(search.trim())

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  const resetFilters = () => {
    setStatusFilter('Semua')
    setCategoryFilter('Semua')
    setDateFilter('')
    setSearch('')
    setViewStateOverride('normal')
  }

  return (
    <AdminShell
      title="Daftar & Moderasi Barang"
      subtitle="Klik baris barang untuk memeriksa kelayakan foto, spesifikasi, serta menyetujui atau menolak unggahan."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card overflow-hidden">
          <div className="grid grid-cols-2 divide-y divide-[#E6EBE8] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Total Barang</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
                {summary.total}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Seluruh item terdaftar</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Menunggu Moderasi</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#945B00]">
                {summary.pendingCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Perlu verifikasi kelayakan</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Tayang (Available)</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#056B4A]">
                {summary.availableCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Aktif di katalog donasi</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Revisi & Ditolak</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
                {summary.reviewIssueCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Butuh perbaikan atau ditolak</p>
            </div>
          </div>
        </div>

        <AdminTableCard
          tabs={
            <UnderlineTabs
              value={statusFilter}
              onChange={setStatusFilter}
              items={STATUS_TABS.map((tab) => ({
                id: tab,
                label: tab,
                count:
                  tab === 'Semua'
                    ? goods.length
                    : goods.filter((g) => g.status === tab).length,
              }))}
            />
          }
          toolbar={
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="search"
                  aria-label="Cari nama barang, pendonasi, atau ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari barang, pendonasi, atau ID..."
                  className="h-[36px] w-full rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:bg-white focus:outline-none sm:w-[250px]"
                />

                <select
                  aria-label="Filter kategori barang"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:bg-white focus:outline-none"
                >
                  <option value="Semua">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  aria-label="Filter tanggal unggah"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:bg-white focus:outline-none"
                />
              </div>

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
          footerText={`Menampilkan ${filtered.length} dari ${goods.length} barang`}
        >
          <div className={effectiveState === 'normal' ? undefined : 'p-4'}>
            <DataStateBoundary
              state={effectiveState}
              loadingLabel="Memuat daftar barang donasi..."
              emptyTitle="Tidak ada barang yang cocok dengan filter"
              onEmptyAction={resetFilters}
              onRetry={() => setViewStateOverride('normal')}
            >
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                    <th className="px-5 py-3">Barang</th>
                    <th className="px-4 py-3">Pendonasi</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3 text-right">Jumlah & Kondisi</th>
                    <th className="px-4 py-3">Lokasi</th>
                    <th className="px-4 py-3">Diunggah</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedId(item.id)
                          }}
                          className="text-left focus-visible:underline"
                        >
                          <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                            {item.name}
                          </p>
                          <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
                            {item.id} · {item.photoLabel}
                          </p>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-[#111815]">{item.donorName}</td>
                      <td className="px-4 py-4 text-[#5A6861]">{item.category}</td>
                      <td className="px-4 py-4 text-right">
                        <p className="admin-tabular font-medium text-[#111815]">
                          {item.quantity} {item.unit}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#5A6861]">{item.condition}</p>
                      </td>
                      <td className="px-4 py-4 text-[#5A6861]">{item.location}</td>
                      <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                        {item.uploadedAt}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={item.status} />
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
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedId(null)}
        title={selectedItem?.name ?? ''}
        subtitle={selectedItem ? `${selectedItem.id} · Diunggah ${selectedItem.uploadedAt}` : ''}
        status={selectedItem?.status}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filtered[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filtered.length - 1 && setSelectedId(filtered[selectedIndex + 1].id)
        }
        footer={
          selectedItem && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {selectedItem.status !== 'Available' && (
                  <button
                    type="button"
                    onClick={() => setModalAction('approve')}
                    className="min-h-[38px] rounded-[10px] bg-[#06865D] px-4 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
                  >
                    Approve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModalAction('revision')}
                  className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13.5px] font-medium text-[#B54103] hover:bg-[#FFF1E6]"
                >
                  Revisi
                </button>
                <button
                  type="button"
                  onClick={() => setModalAction('reject')}
                  className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13.5px] font-medium text-[#B42318] hover:bg-[#FFF1F1]"
                >
                  Tolak
                </button>
              </div>

              {selectedItem.status === 'Available' && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalAction('inactive')}
                    className="text-[13px] font-medium text-[#5A6861] hover:text-[#111815]"
                  >
                    Nonaktifkan
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalAction('delete')}
                    className="text-[13px] font-medium text-[#B42318] hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>
          )
        }
      >
        {selectedItem && (
          <div className="space-y-5">
            <div className="flex h-[170px] flex-col items-center justify-center rounded-xl border border-dashed border-[#06865D]/30 bg-[#EDF9F6] p-4 text-center">
              <p className="text-[13.5px] font-semibold text-[#056B4A]">
                [PRATINJAU FOTO BARANG: {selectedItem.photoLabel}]
              </p>
              <p className="mt-1 text-[12px] text-[#5A6861]">
                Foto dokumentasi asli pendonasi ditampilkan di area ini saat terhubung ke penyimpanan media.
              </p>
            </div>

            {selectedItem.activeRequestCount > 0 && (
              <div className="rounded-[10px] border border-[#E8590C]/30 bg-[#FFF1E6] px-3.5 py-2.5 text-[13px] text-[#B54103]">
                Memiliki {selectedItem.activeRequestCount} permintaan aktif. Riwayat transaksi tetap terlindungi jika barang dinonaktifkan.
              </div>
            )}

            <div>
              <h3 className="text-[13px] font-semibold text-[#111815]">Deskripsi Barang</h3>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#5A6861]">
                {selectedItem.description}
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Pendonasi</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedItem.donorName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Kategori</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedItem.category}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Jumlah & Kondisi</dt>
                <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedItem.quantity} {selectedItem.unit} · {selectedItem.condition}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Lokasi Penyerahan</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedItem.location}
                </dd>
              </div>
            </dl>

            {selectedItem.moderationNote && (
              <div className="rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4">
                <p className="text-[12px] font-medium text-[#5A6861]">
                  Catatan Moderasi Terakhir
                </p>
                <p className="mt-1 text-[13.5px] text-[#111815]">
                  {selectedItem.moderationNote}
                </p>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(modalAction && selectedItem)}
        onClose={() => setModalAction(null)}
        title={
          modalAction === 'approve'
            ? 'Setujui & Tampilkan Barang?'
            : modalAction === 'revision'
              ? 'Minta Revisi Unggahan'
              : modalAction === 'reject'
                ? 'Tolak Unggahan Barang'
                : modalAction === 'inactive'
                  ? 'Nonaktifkan Barang'
                  : 'Hapus Barang Permanen'
        }
        description={
          selectedItem ? `${selectedItem.name} (${selectedItem.id})` : ''
        }
        confirmLabel={
          modalAction === 'approve'
            ? 'Setujui'
            : modalAction === 'revision'
              ? 'Kirim Revisi'
              : modalAction === 'reject'
                ? 'Tolak'
                : modalAction === 'inactive'
                  ? 'Nonaktifkan'
                  : 'Hapus'
        }
        tone={
          modalAction === 'approve'
            ? 'primary'
            : modalAction === 'revision'
              ? 'warning'
              : 'danger'
        }
        requireReason={modalAction !== 'approve'}
        warningMessage={
          selectedItem &&
          selectedItem.activeRequestCount > 0 &&
          (modalAction === 'inactive' || modalAction === 'delete')
            ? `Terdapat ${selectedItem.activeRequestCount} permintaan aktif pada barang ini. Riwayat transaksi berjalan tetap dipertahankan.`
            : undefined
        }
        onConfirm={(reason) => {
          if (!selectedItem || !modalAction) return
          if (modalAction === 'approve') {
            moderateGoods(selectedItem.id, 'Available', reason)
          } else if (modalAction === 'revision') {
            moderateGoods(selectedItem.id, 'Revision', reason)
          } else if (modalAction === 'reject') {
            moderateGoods(selectedItem.id, 'Rejected', reason)
          } else if (modalAction === 'inactive') {
            moderateGoods(selectedItem.id, 'Inactive', reason)
          } else if (modalAction === 'delete') {
            deleteGoods(selectedItem.id, reason)
            setSelectedId(null)
          }
        }}
      />
    </AdminShell>
  )
}
