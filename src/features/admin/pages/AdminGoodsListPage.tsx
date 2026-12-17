import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSearch, FilterSelect } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'

/**
 * Daftar Donasi Barang (PRD 4.5): barang yang tampil di katalog beserta
 * permintaan masuk yang belum selesai. Moderasi pengajuan ada di halaman terpisah.
 */
export default function AdminGoodsListPage() {
  const { goods, goodsRequests, viewStateOverride, setViewStateOverride } = useAdminSimulation()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [selectedGoodsId, setSelectedGoodsId] = useState<string | null>(null)
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null)

  const published = useMemo(() => {
    const q = search.trim().toLowerCase()
    return goods.filter((g) => {
      if (statusFilter !== 'Semua' && g.status !== statusFilter) return false
      if (q && !g.name.toLowerCase().includes(q) && !g.donorName.toLowerCase().includes(q) && !g.id.toLowerCase().includes(q))
        return false
      return true
    })
  }, [goods, search, statusFilter])

  const openRequests = useMemo(
    () =>
      goodsRequests
        .filter((r) => r.status !== 'Completed' && r.status !== 'Cancelled')
        .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
    [goodsRequests],
  )

  const selectedGoods = goods.find((g) => g.id === selectedGoodsId) ?? null
  const selectedRequest = goodsRequests.find((r) => r.id === selectedRequestId) ?? null

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('Semua')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal' ? viewStateOverride : published.length === 0 ? 'empty' : 'normal'

  return (
    <AdminShell title="Daftar Donasi Barang">
      <PageHeader
        title="Daftar Donasi Barang"
        description="Seluruh barang pada marketplace donasi DonDu beserta permintaan masuk yang sedang berjalan. Gunakan halaman Moderasi untuk memeriksa unggahan baru."
        actions={
          <Link to="/admin/barang/moderasi" className="admin-btn admin-btn--secondary">
            Buka Moderasi
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Barang" value={String(goods.length)} hint="Seluruh item terdaftar" />
        <StatCard
          label="Tampil di Katalog"
          value={String(goods.filter((g) => g.status === 'Available').length)}
          hint="Dapat dilihat pengunjung"
        />
        <StatCard
          label="Permintaan Aktif"
          value={String(openRequests.length)}
          hint="Menunggu penyerahan"
          accent={openRequests.length > 0}
        />
        <StatCard
          label="Permintaan Selesai"
          value={String(goodsRequests.filter((r) => r.status === 'Completed').length)}
          hint="Barang sudah diserahkan"
        />
      </div>

      <div className="space-y-6">
        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat daftar barang DonDu..."
          emptyTitle="Tidak ada barang pada filter ini"
          emptyDescription="Ubah kata kunci pencarian atau atur ulang filter status barang."
          onEmptyAction={resetFilters}
          onRetry={() => setViewStateOverride('normal')}
        >
          <div className="space-y-4">
            <FilterBar
              onReset={resetFilters}
              meta={
                <span className="text-[12.5px] text-[#616161]">{published.length} barang</span>
              }
            >
              <FilterSearch
                label="Cari barang"
                value={search}
                onChange={setSearch}
                placeholder="Cari nama barang, donatur, atau ID..."
              />
              <FilterSelect
                label="Filter status barang"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: 'Semua', label: 'Semua Status' },
                  { value: 'Available', label: 'Tampil' },
                  { value: 'Pending', label: 'Menunggu Moderasi' },
                  { value: 'Revision', label: 'Perlu Revisi' },
                  { value: 'Rejected', label: 'Ditolak' },
                  { value: 'Inactive', label: 'Nonaktif' },
                  { value: 'Archived', label: 'Arsip' },
                ]}
              />
            </FilterBar>

            <AdminTableCard
              toolbar={
                <div>
                  <p className="admin-section-title">Barang Marketplace Donasi</p>
                  <p className="text-[12.5px] text-[#616161]">
                    Klik baris untuk melihat deskripsi, foto, dan lokasi penyerahan
                  </p>
                </div>
              }
              footerText={`Menampilkan ${published.length} dari ${goods.length} barang`}
            >
              <table className="admin-table admin-table--clickable min-w-[940px]">
                <thead>
                  <tr>
                    <th scope="col">Barang</th>
                    <th scope="col">Donatur</th>
                    <th scope="col">Kategori</th>
                    <th scope="col" className="text-right">
                      Jumlah
                    </th>
                    <th scope="col">Lokasi</th>
                    <th scope="col" className="text-right">
                      Permintaan
                    </th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {published.map((item) => (
                    <tr
                      key={item.id}
                      tabIndex={0}
                      onClick={() => setSelectedGoodsId(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setSelectedGoodsId(item.id)
                      }}
                    >
                      <td>
                        <p className="font-medium">{item.name}</p>
                        <p className="admin-table__sub admin-tabular">
                          {item.id} · {item.uploadedAt}
                        </p>
                      </td>
                      <td className="text-[#616161]">{item.donorName}</td>
                      <td className="text-[#616161]">{item.category}</td>
                      <td className="admin-tabular text-right font-medium">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="text-[#616161]">{item.location}</td>
                      <td className="admin-tabular text-right">{item.activeRequestCount}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </AdminTableCard>
          </div>
        </DataStateBoundary>

        <AdminTableCard
          toolbar={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="admin-section-title">Permintaan Masuk</p>
                <p className="text-[12.5px] text-[#616161]">
                  Permintaan barang yang belum selesai atau sedang diserahkan
                </p>
              </div>
              <Link to="/admin/permintaan-barang" className="admin-btn admin-btn--sm admin-btn--quiet">
                Kelola Semua Permintaan
              </Link>
            </div>
          }
          footerText={`${openRequests.length} permintaan aktif`}
        >
          {openRequests.length === 0 ? (
            <div className="p-6 text-[13.5px] text-[#616161]">
              Tidak ada permintaan aktif. Semua barang telah diserahkan kepada penerima.
            </div>
          ) : (
            <table className="admin-table admin-table--clickable min-w-[860px]">
              <thead>
                <tr>
                  <th scope="col">Permintaan</th>
                  <th scope="col">Barang</th>
                  <th scope="col">Pemohon</th>
                  <th scope="col">Metode Serah</th>
                  <th scope="col">Diajukan</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {openRequests.map((req) => (
                  <tr
                    key={req.id}
                    tabIndex={0}
                    onClick={() => setSelectedRequestId(req.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setSelectedRequestId(req.id)
                    }}
                  >
                    <td className="admin-tabular font-medium">{req.id}</td>
                    <td>
                      <p className="font-medium">{req.itemName}</p>
                      <p className="admin-table__sub">Donatur: {req.donorName}</p>
                    </td>
                    <td className="text-[#616161]">{req.recipientName}</td>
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
          )}
        </AdminTableCard>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedGoods)}
        onClose={() => setSelectedGoodsId(null)}
        title={selectedGoods?.name ?? ''}
        subtitle={selectedGoods ? `${selectedGoods.id} · ${selectedGoods.category}` : ''}
        status={selectedGoods?.status}
        footer={
          <Link to="/admin/barang/moderasi" className="admin-btn admin-btn--sm admin-btn--secondary">
            Buka di Halaman Moderasi
          </Link>
        }
      >
        {selectedGoods && (
          <div className="space-y-4">
            <div className="admin-panel p-4">
              <p className="admin-eyebrow">Foto Unggahan</p>
              <p className="mt-1.5 text-[14px] font-medium text-black">
                {selectedGoods.photoLabel}
              </p>
            </div>
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Donatur</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedGoods.donorName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Kondisi</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedGoods.condition}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Jumlah</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                  {selectedGoods.quantity} {selectedGoods.unit}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Lokasi</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedGoods.location}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="admin-eyebrow">Deskripsi</dt>
                <dd className="mt-1 text-[13.5px] leading-relaxed text-black">
                  {selectedGoods.description}
                </dd>
              </div>
            </dl>
            {selectedGoods.moderationNote && (
              <div className="admin-panel px-4 py-3">
                <p className="admin-eyebrow">Catatan Moderasi</p>
                <p className="mt-1.5 text-[13.5px] text-black">
                  {selectedGoods.moderationNote}
                </p>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <SlideOverDrawer
        isOpen={Boolean(selectedRequest)}
        onClose={() => setSelectedRequestId(null)}
        title={selectedRequest?.itemName ?? ''}
        subtitle={selectedRequest ? `${selectedRequest.id} · ${selectedRequest.requestedAt}` : ''}
        status={selectedRequest?.status}
        footer={
          <Link
            to="/admin/permintaan-barang"
            className="admin-btn admin-btn--sm admin-btn--secondary"
          >
            Tangani di Halaman Permintaan
          </Link>
        }
      >
        {selectedRequest && (
          <div className="space-y-4">
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Pemohon</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedRequest.recipientName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Donatur</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedRequest.donorName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Jumlah Diminta</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                  {selectedRequest.quantity}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Metode Penyerahan</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedRequest.handoverMethod}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="admin-eyebrow">Alasan Permintaan</dt>
                <dd className="mt-1 text-[13.5px] leading-relaxed text-black">
                  {selectedRequest.reason}
                </dd>
              </div>
            </dl>

            <div>
              <p className="admin-eyebrow mb-2">Linimasa Permintaan</p>
              <ol className="space-y-3">
                {selectedRequest.timeline.map((step, index) => (
                  <li key={`${step.status}-${index}`} className="admin-panel px-4 py-3">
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
    </AdminShell>
  )
}
