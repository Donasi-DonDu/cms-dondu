import { useEffect, useMemo, useState, type FormEvent } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { GoodsCategory } from '@/features/admin/types/admin'

export default function AdminCategoriesPage() {
  const {
    categories,
    saveCategory,
    deleteCategory,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<GoodsCategory | null>(null)
  const [formOpen, setFormOpen] = useState(false)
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
    if (!q) return categories
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.id.toLowerCase().includes(q),
    )
  }, [categories, search])

  const activeCount = useMemo(
    () => categories.filter((cat) => cat.active).length,
    [categories],
  )

  const openCreate = () => {
    setEditing(null)
    setName('')
    setDescription('')
    setActive(true)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (cat: GoodsCategory) => {
    setEditing(cat)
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
      name: name.trim(),
      description: description.trim() || 'Kategori donasi barang DonDu',
      active,
    })
    setFormOpen(false)
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell
      title="Kategori Barang"
      subtitle="Kelola klasifikasi barang marketplace Donasi Barang."
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="h-9 rounded-[10px] bg-[#06865D] px-3.5 text-[13px] font-semibold text-white hover:bg-[#056B4A]"
        >
          + Kategori
        </button>
      }
    >
      <AdminTableCard
        toolbar={
          <>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="search"
                aria-label="Cari kategori barang"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kategori atau deskripsi..."
                className="h-[36px] w-full rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:bg-white focus:outline-none sm:w-[280px]"
              />
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setViewStateOverride('normal')
                  }}
                  className="text-[13px] font-medium text-[#056B4A] hover:underline"
                >
                  Atur ulang
                </button>
              )}
            </div>

            <span className="admin-tabular text-[12.5px] text-[#5A6861]">
              {activeCount} aktif dari {categories.length} kategori
            </span>
          </>
        }
        footerText={`Menampilkan ${filtered.length} dari ${categories.length} kategori`}
      >
        <div className={effectiveState === 'normal' ? undefined : 'p-4'}>
          <DataStateBoundary
            state={effectiveState}
            loadingLabel="Memuat kategori barang..."
            emptyTitle={
              categories.length === 0
                ? 'Belum ada kategori barang'
                : 'Kategori tidak ditemukan'
            }
            emptyActionLabel={
              categories.length === 0 ? 'Tambah Kategori' : 'Atur Ulang Pencarian'
            }
            onEmptyAction={
              categories.length === 0
                ? openCreate
                : () => {
                    setSearch('')
                    setViewStateOverride('normal')
                  }
            }
            onRetry={() => setViewStateOverride('normal')}
          >
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                  <th className="px-5 py-3">Kategori</th>
                  <th className="px-4 py-3">Deskripsi</th>
                  <th className="px-4 py-3 text-right">Barang</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                {filtered.map((cat) => (
                  <tr
                    key={cat.id}
                    onClick={() => openEdit(cat)}
                    className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                  >
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          openEdit(cat)
                        }}
                        className="text-left focus-visible:underline"
                      >
                        <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                          {cat.name}
                        </p>
                        <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
                          {cat.id}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-4 text-[#5A6861]">{cat.description}</td>
                    <td className="admin-tabular px-4 py-4 text-right font-medium text-[#111815]">
                      {cat.itemCount}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={cat.active ? 'Aktif' : 'Nonaktif'} />
                    </td>
                    <td
                      className="px-5 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-3 text-[12.5px] font-medium opacity-75 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() =>
                            saveCategory({
                              id: cat.id,
                              name: cat.name,
                              description: cat.description,
                              active: !cat.active,
                            })
                          }
                          className="text-[#5A6861] hover:text-[#111815]"
                        >
                          {cat.active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="text-[#B42318] hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataStateBoundary>
        </div>
      </AdminTableCard>

      {formOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111815]/40"
            onClick={() => setFormOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editing ? 'Edit Kategori Barang' : 'Tambah Kategori Barang'}
            className="admin-elevated-shadow relative z-10 w-full max-w-[460px] rounded-2xl border border-[#E6EBE8] bg-white p-6"
          >
            <h2 className="text-[18px] font-semibold text-[#111815]">
              {editing ? 'Edit Kategori Barang' : 'Tambah Kategori Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="cat-name" className="mb-1.5 block text-[13px] font-medium text-[#111815]">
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
                  className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] px-3.5 text-[14px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                />
                {formError && (
                  <p className="mt-1 text-[12px] font-medium text-[#D92D20]">{formError}</p>
                )}
              </div>

              <div>
                <label htmlFor="cat-desc" className="mb-1.5 block text-[13px] font-medium text-[#111815]">
                  Deskripsi
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan jenis barang dalam kategori ini..."
                  className="w-full rounded-[10px] border border-[#E6EBE8] px-3.5 py-2.5 text-[13.5px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#111815]">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="h-4 w-4 accent-[#06865D]"
                />
                <span>Aktif di marketplace</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[40px] rounded-[10px] px-4 text-[13.5px] font-medium text-[#5A6861] hover:bg-[#F2F5F3]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-[10px] bg-[#06865D] px-5 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
                >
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
        title="Hapus Kategori Barang"
        description={
          deleteTarget ? `Kategori "${deleteTarget.name}" akan dihapus dari daftar.` : ''
        }
        confirmLabel="Hapus"
        tone="danger"
        onConfirm={(reason) => {
          if (!deleteTarget) return
          deleteCategory(deleteTarget.id, reason)
        }}
      />
    </AdminShell>
  )
}
