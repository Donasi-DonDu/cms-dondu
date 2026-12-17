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
import type { GoodsModerationStatus } from '@/features/admin/types/admin'

type ModTab = 'Pending' | 'Revision' | 'Available' | 'Rejected' | 'Semua'
type ModerationAction = {
  status: GoodsModerationStatus
  label: string
  tone: 'primary' | 'danger' | 'warning' | 'quiet'
}

const ACTIONS: ModerationAction[] = [
  { status: 'Available', label: 'Setujui', tone: 'primary' },
  { status: 'Revision', label: 'Minta Revisi', tone: 'warning' },
  { status: 'Rejected', label: 'Tolak', tone: 'danger' },
]

/**
 * Moderasi Donasi Barang (PRD 4.4): antrean unggahan menunggu pemeriksaan,
 * keputusan setujui/revisi/tolak, serta tindak lanjut barang aktif.
 */
export default function AdminGoodsModerationPage() {
  const { goods, moderateGoods, deleteGoods, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<ModTab>('Pending')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<'detail' | 'riwayat'>('detail')
  const [action, setAction] = useState<ModerationAction | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const counts = useMemo(() => {
    const count = (s: GoodsModerationStatus) => goods.filter((g) => g.status === s).length
    return {
      Pending: count('Pending'),
      Revision: count('Revision'),
      Available: count('Available'),
      Rejected: count('Rejected'),
      Semua: goods.length,
    }
  }, [goods])

  const categoryOptions = useMemo(() => {
    // Dua jenis kategori boleh berbagi nama (mis. "Kesehatan" untuk Barang dan
    // Campaign), jadi opsi diambil dari nama unik pada barang yang benar-benar ada
    // agar tidak menghasilkan opsi kembar.
    const used = Array.from(new Set(goods.map((g) => g.category)))
    return [
      { value: 'Semua', label: 'Semua Kategori' },
      ...used.map((n) => ({ value: n, label: n })),
    ]
  }, [goods])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return goods.filter((item) => {
      if (tab !== 'Semua' && item.status !== tab) return false
      if (categoryFilter !== 'Semua' && item.category !== categoryFilter) return false
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.donorName.toLowerCase().includes(q) &&
        !item.id.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [goods, search, tab, categoryFilter])

  const selected = goods.find((g) => g.id === selectedId) ?? null

  const resetFilters = () => {
    setSearch('')
    setCategoryFilter('Semua')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal' ? viewStateOverride : filtered.length === 0 ? 'empty' : 'normal'

  return (
    <AdminShell title="Moderasi Donasi Barang">
      <PageHeader
        title="Moderasi Donasi Barang"
        description="Periksa unggahan barang yang menunggu pemeriksaan: kondisi, jumlah, kategori, foto, dan lokasi. Keputusan setujui, revisi, atau tolak wajib disertai alasan yang tercatat di log aktivitas."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Menunggu Moderasi"
          value={String(counts.Pending)}
          hint="Belum tampil di katalog"
          accent={counts.Pending > 0}
        />
        <StatCard label="Tampil di Katalog" value={String(counts.Available)} hint="Disetujui Admin" />
        <StatCard label="Perlu Revisi" value={String(counts.Revision)} hint="Dikembalikan ke pengunggah" />
        <StatCard label="Ditolak" value={String(counts.Rejected)} hint="Tidak lolos pemeriksaan" />
      </div>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat antrean moderasi barang..."
        emptyTitle="Tidak ada barang pada filter ini"
        emptyDescription="Ubah kata kunci, pilih tab status lain, atau atur ulang filter kategori."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-4">
          <UnderlineTabs
            ariaLabel="Filter status moderasi barang"
            value={tab}
            onChange={setTab}
            items={[
              { id: 'Pending', label: 'Menunggu', count: counts.Pending },
              { id: 'Revision', label: 'Perlu Revisi', count: counts.Revision },
              { id: 'Available', label: 'Tampil', count: counts.Available },
              { id: 'Rejected', label: 'Ditolak', count: counts.Rejected },
              { id: 'Semua', label: 'Semua', count: counts.Semua },
            ]}
          />

          <FilterBar
            onReset={resetFilters}
            meta={<span className="text-[12.5px] text-[#616161]">{filtered.length} barang</span>}
          >
            <FilterSearch
              label="Cari barang"
              value={search}
              onChange={setSearch}
              placeholder="Cari nama barang, donatur, atau ID..."
            />
            <FilterSelect
              label="Filter kategori"
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={categoryOptions}
            />
          </FilterBar>

          <AdminTableCard footerText={`Menampilkan ${filtered.length} unggahan barang`}>
            <table className="admin-table admin-table--clickable min-w-[980px]">
              <thead>
                <tr>
                  <th scope="col">Barang</th>
                  <th scope="col">Donatur</th>
                  <th scope="col">Kategori</th>
                  <th scope="col" className="text-right">
                    Jumlah
                  </th>
                  <th scope="col">Kondisi</th>
                  <th scope="col">Lokasi</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(item.id)
                      setDetailTab('detail')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedId(item.id)
                        setDetailTab('detail')
                      }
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
                    <td className="text-[#616161]">{item.condition}</td>
                    <td className="text-[#616161]">{item.location}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--quiet"
                          onClick={() => {
                            setSelectedId(item.id)
                            setDetailTab('detail')
                          }}
                        >
                          Detail
                        </button>
                        {item.status === 'Pending' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--primary"
                            onClick={() => setAction(ACTIONS[0])}
                          >
                            Setujui
                          </button>
                        )}
                        {item.status === 'Available' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--quiet"
                            onClick={() => setDeleteOpen(true)}
                          >
                            Arsipkan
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
        title={selected?.name ?? ''}
        subtitle={selected ? `${selected.id} · Diunggah ${selected.uploadedAt}` : ''}
        status={selected?.status}
        footer={
          selected && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {selected.status !== 'Available' && (
                <button
                  type="button"
                  className="admin-btn admin-btn--sm admin-btn--primary"
                  onClick={() => setAction(ACTIONS[0])}
                >
                  Setujui
                </button>
              )}
              {selected.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--secondary"
                    onClick={() => setAction(ACTIONS[1])}
                  >
                    Minta Revisi
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                    onClick={() => setAction(ACTIONS[2])}
                  >
                    Tolak
                  </button>
                </>
              )}
              <button
                type="button"
                className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                onClick={() => setDeleteOpen(true)}
              >
                Hapus
              </button>
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <UnderlineTabs
              ariaLabel="Bagian detail barang"
              value={detailTab}
              onChange={setDetailTab}
              items={[
                { id: 'detail', label: 'Detail Barang' },
                { id: 'riwayat', label: 'Catatan Moderasi' },
              ]}
            />

            {detailTab === 'detail' && (
              <>
                <div className="admin-panel p-4">
                  <p className="admin-eyebrow">Foto Unggahan</p>
                  <p className="mt-1.5 text-[14px] font-medium text-black">{selected.photoLabel}</p>
                </div>

                <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="admin-eyebrow">Donatur</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selected.donorName}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Kategori</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selected.category}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Jumlah</dt>
                    <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                      {selected.quantity} {selected.unit}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Kondisi</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selected.condition}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Lokasi Penyerahan</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selected.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Permintaan Aktif</dt>
                    <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                      {selected.activeRequestCount}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="admin-eyebrow">Deskripsi</dt>
                    <dd className="mt-1 text-[13.5px] leading-relaxed text-black">
                      {selected.description}
                    </dd>
                  </div>
                </dl>
              </>
            )}

            {detailTab === 'riwayat' && (
              <div className="space-y-3">
                {selected.moderationNote ? (
                  <div className="admin-panel px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="admin-eyebrow">Catatan Terakhir</span>
                      <StatusBadge status={selected.status} />
                    </div>
                    <p className="mt-1.5 text-[13.5px] text-black">{selected.moderationNote}</p>
                  </div>
                ) : (
                  <p className="text-[13.5px] text-[#616161]">
                    Belum ada catatan moderasi. Barang ini menunggu pemeriksaan pertama.
                  </p>
                )}
                <div className="admin-panel px-4 py-3">
                  <p className="admin-eyebrow">Dampak Keputusan</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#616161]">
                    Persetujuan menampilkan barang di katalog publik. Permintaan revisi
                    mengembalikan unggahan ke donatur beserta alasan. Penolakan menyembunyikan
                    barang dan mengirimkan pemberitahuan ke donatur.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(selected && action)}
        onClose={() => setAction(null)}
        title={`${action?.label ?? ''} Unggahan Barang`}
        description={selected ? `${selected.name} (${selected.id})` : ''}
        confirmLabel={action?.label ?? 'Simpan'}
        tone={action?.tone === 'primary' ? 'primary' : action?.tone === 'warning' ? 'warning' : 'danger'}
        reasonLabel="Alasan keputusan"
        reasonPlaceholder="Tuliskan kondisi foto, jumlah, atau kriteria yang tidak terpenuhi..."
        onConfirm={(reason) => {
          if (!selected || !action) return
          moderateGoods(selected.id, action.status, reason)
          setAction(null)
        }}
      />

      <ActionReasonModal
        isOpen={Boolean(selected && deleteOpen)}
        onClose={() => setDeleteOpen(false)}
        title="Hapus Unggahan Barang"
        description={selected ? `${selected.name} (${selected.id})` : ''}
        confirmLabel="Hapus"
        tone="danger"
        warningMessage="Barang akan dihapus permanen dari daftar dan permintaan aktifnya dibatalkan."
        onConfirm={(reason) => {
          if (!selected) return
          deleteGoods(selected.id, reason)
          setDeleteOpen(false)
          setSelectedId(null)
        }}
      />
    </AdminShell>
  )
}
