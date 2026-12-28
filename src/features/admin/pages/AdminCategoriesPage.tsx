import { useEffect, useMemo, useState, type FormEvent } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSearch, FilterSelect } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { GoodsCategory } from '@/features/admin/types/admin'

type CategoryType = 'Campaign' | 'Barang'
type TypeFilter = 'Semua' | CategoryType

export default function AdminCategoriesPage() {
  const { categories, saveCategory, deleteCategory, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('Semua')
  const [editing, setEditing] = useState<GoodsCategory | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formType, setFormType] = useState<CategoryType>('Barang')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [active, setActive] = useState(true)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<GoodsCategory | null>(null)

  useEffect(() => {
    if (!formOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFormOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [formOpen])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return categories.filter((cat) => {
      if (typeFilter !== 'Semua' && cat.type !== typeFilter) return false
      if (q && !cat.name.toLowerCase().includes(q) && !cat.description.toLowerCase().includes(q))
        return false
      return true
    })
  }, [categories, search, typeFilter])

  const campaignCategories = filtered.filter((c) => c.type === 'Campaign')
  const goodsCategories = filtered.filter((c) => c.type === 'Barang')

  const openCreate = (type: CategoryType = 'Barang') => {
    setEditing(null)
    setFormType(type)
    setName('')
    setDescription('')
    setActive(true)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (cat: GoodsCategory) => {
    setEditing(cat)
    setFormType(cat.type)
    setName(cat.name)
    setDescription(cat.description)
    setActive(cat.active)
    setFormError('')
    setFormOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setFormError('Nama kategori wajib diisi minimal 2 karakter.')
      return
    }
    saveCategory({
      id: editing?.id,
      type: formType,
      name: name.trim(),
      description: description.trim() || `Kategori ${formType.toLowerCase()} DonDu`,
      active,
    })
    setFormOpen(false)
  }

  const resetFilters = () => {
    setSearch('')
    setTypeFilter('Semua')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  const renderRows = (rows: GoodsCategory[]) =>
    rows.map((cat) => (
      <tr key={cat.id} className="group cursor-pointer" onClick={() => openEdit(cat)}>
        <td>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              openEdit(cat)
            }}
            className="text-left"
          >
            <p className="font-medium group-hover:text-[#06865D]">{cat.name}</p>
            <p className="admin-table__sub admin-tabular">{cat.id}</p>
          </button>
        </td>
        <td className="max-w-[320px] text-[#616161]">
          <span className="line-clamp-2">{cat.description}</span>
        </td>
        <td className="admin-tabular text-right font-medium">{cat.itemCount}</td>
        <td>
          <StatusBadge status={cat.active ? 'Aktif' : 'Nonaktif'} />
        </td>
        <td onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              className="admin-btn admin-btn--sm admin-btn--quiet"
              onClick={() =>
                saveCategory({
                  id: cat.id,
                  type: cat.type,
                  name: cat.name,
                  description: cat.description,
                  active: !cat.active,
                })
              }
            >
              {cat.active ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--sm admin-btn--danger-quiet"
              onClick={() => setDeleteTarget(cat)}
            >
              Hapus
            </button>
          </div>
        </td>
      </tr>
    ))

  const tableHead = (
    <thead>
      <tr>
        <th scope="col">Kategori</th>
        <th scope="col">Deskripsi</th>
        <th scope="col" className="text-right">
          Item
        </th>
        <th scope="col">Status</th>
        <th scope="col" className="text-right">
          Aksi
        </th>
      </tr>
    </thead>
  )

  return (
    <AdminShell title="Kelola Kategori">
      <PageHeader
        title="Kelola Kategori"
        description="Dua kelompok kategori dipakai DonDu: kategori Campaign untuk penggalangan dana, dan kategori Barang untuk marketplace donasi. Ubah, tambah, atau nonaktifkan kategori sesuai kebutuhan platform."
        actions={
          <>
            <button
              type="button"
              className="admin-btn admin-btn--quiet"
              onClick={() => openCreate('Campaign')}
            >
              + Kategori Campaign
            </button>
            <button type="button" className="admin-btn admin-btn--primary" onClick={() => openCreate('Barang')}>
              + Kategori Barang
            </button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Kategori"
          value={String(categories.length)}
          hint={`${campaignCategories.length + goodsCategories.length} tampil pada filter ini`}
        />
        <StatCard
          label="Kategori Campaign"
          value={String(categories.filter((c) => c.type === 'Campaign').length)}
          hint="Untuk penggalangan dana"
        />
        <StatCard
          label="Kategori Barang"
          value={String(categories.filter((c) => c.type === 'Barang').length)}
          hint="Untuk marketplace donasi"
        />
        <StatCard
          label="Kategori Aktif"
          value={String(categories.filter((c) => c.active).length)}
          hint="Dapat dipilih saat unggah"
        />
      </div>

      <FilterBar
        onReset={resetFilters}
        meta={
          <span className="text-[12.5px] text-[#616161]">{filtered.length} kategori</span>
        }
      >
        <FilterSearch
          label="Cari kategori"
          value={search}
          onChange={setSearch}
          placeholder="Cari nama atau deskripsi..."
        />
        <FilterSelect
          label="Filter jenis kategori"
          value={typeFilter}
          onChange={(v) => setTypeFilter(v as TypeFilter)}
          options={[
            { value: 'Semua', label: 'Semua Jenis' },
            { value: 'Campaign', label: 'Kategori Campaign' },
            { value: 'Barang', label: 'Kategori Barang' },
          ]}
        />
      </FilterBar>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat daftar kategori..."
        emptyTitle="Tidak ada kategori yang cocok"
        emptyDescription="Ubah kata kunci pencarian atau atur ulang filter jenis kategori."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-6">
          {(typeFilter === 'Semua' || typeFilter === 'Campaign') && (
            <AdminTableCard
              toolbar={
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="admin-section-title">Kategori Campaign</p>
                    <p className="text-[12.5px] text-[#616161]">
                      Dipilih penggalang saat membuat penggalangan dana
                    </p>
                  </div>
                  <span className="admin-tabular text-[12.5px] text-[#616161]">
                    {campaignCategories.length} kategori
                  </span>
                </div>
              }
              footerText="Klik baris untuk mengubah detail kategori"
            >
              {campaignCategories.length === 0 ? (
                <div className="p-6 text-[13.5px] text-[#616161]">
                  Belum ada kategori Campaign pada filter ini.
                </div>
              ) : (
                <table className="admin-table admin-table--clickable min-w-[720px]">
                  {tableHead}
                  <tbody>{renderRows(campaignCategories)}</tbody>
                </table>
              )}
            </AdminTableCard>
          )}

          {(typeFilter === 'Semua' || typeFilter === 'Barang') && (
            <AdminTableCard
              toolbar={
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="admin-section-title">Kategori Barang</p>
                    <p className="text-[12.5px] text-[#616161]">
                      Dipilih donatur saat mengunggah barang ke marketplace
                    </p>
                  </div>
                  <span className="admin-tabular text-[12.5px] text-[#616161]">
                    {goodsCategories.length} kategori
                  </span>
                </div>
              }
              footerText="Klik baris untuk mengubah detail kategori"
            >
              {goodsCategories.length === 0 ? (
                <div className="p-6 text-[13.5px] text-[#616161]">
                  Belum ada kategori Barang pada filter ini.
                </div>
              ) : (
                <table className="admin-table admin-table--clickable min-w-[720px]">
                  {tableHead}
                  <tbody>{renderRows(goodsCategories)}</tbody>
                </table>
              )}
            </AdminTableCard>
          )}
        </div>
      </DataStateBoundary>

      {formOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setFormOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editing ? 'Ubah Kategori' : 'Tambah Kategori'}
            className="admin-elevated-shadow relative z-10 w-full max-w-[460px] rounded-2xl bg-white p-6"
          >
            <h2 className="text-[18px] font-semibold text-black">
              {editing ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
            </h2>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="cat-type" className="admin-field-label">
                  Jenis Kategori
                </label>
                <select
                  id="cat-type"
                  className="admin-select"
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as CategoryType)}
                  disabled={Boolean(editing)}
                >
                  <option value="Barang">Kategori Barang</option>
                  <option value="Campaign">Kategori Campaign</option>
                </select>
                {editing && (
                  <p className="admin-field-hint">
                    Jenis kategori tidak dapat diubah setelah dibuat.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cat-name" className="admin-field-label">
                  Nama Kategori
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setFormError('')
                  }}
                  placeholder="Contoh: Perlengkapan Sekolah"
                  className="admin-input"
                  aria-invalid={Boolean(formError)}
                />
                {formError && (
                  <p role="alert" className="admin-field-hint text-[#B42318]">
                    {formError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cat-desc" className="admin-field-label">
                  Deskripsi
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    formType === 'Campaign'
                      ? 'Contoh: penggalangan biaya pengobatan pasien'
                      : 'Contoh: pakaian layak pakai anak hingga dewasa'
                  }
                  className="admin-textarea"
                />
              </div>

              <label className="flex items-center gap-2 text-[13.5px] font-medium text-black">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="h-4 w-4 accent-[#06865D]"
                />
                <span>Aktif dan dapat dipilih pengguna</span>
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="admin-btn admin-btn--quiet"
                >
                  Batal
                </button>
                <button type="submit" className="admin-btn admin-btn--primary">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ActionReasonModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Kategori"
        description={deleteTarget ? `Kategori "${deleteTarget.name}" akan dihapus permanen.` : ''}
        confirmLabel="Hapus"
        tone="danger"
        onConfirm={(reason) => {
          if (!deleteTarget) return
          // Promise ditangani oleh dialog: berhasil → dialog menutup sendiri
          // (melalui onClose → setDeleteTarget(null)); ditolak 422 → pesan
          // penolakan tampil di dalam dialog.
          return deleteCategory(deleteTarget.id, reason)
        }}
      />
    </AdminShell>
  )
}
