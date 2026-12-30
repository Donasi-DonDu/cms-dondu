import { useId, useMemo, useState } from 'react'
import { Pencil, Plus, Tag, Trash2 } from 'lucide-react'

import {
  createAdminCampaignCategory,
  createAdminItemCategory,
  deleteAdminCampaignCategory,
  deleteAdminItemCategory,
  listAdminCampaignCategories,
  listAdminItemCategories,
  toSlug,
  updateAdminCampaignCategory,
  updateAdminItemCategory,
  type AdminCampaignCategory,
  type AdminItemCategory,
  type CampaignCategoryInput,
  type ItemCategoryInput,
} from '@/features/admin/api/adminMasterDataApi'
import { AdminShell } from '@/features/admin/components/AdminShell'
import {
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminSkeletonRows,
  AdminStatusPill,
  AdminTableMessage,
} from '@/features/admin/components/console/AdminConsole'
import { AdminFilterMenu } from '@/features/admin/components/console/AdminFilterMenu'
import { AdminModal, AdminReasonModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { formatError } from '@/shared/lib/api-client'
import '@/features/admin/styles/admin-pages.css'

type CategoryTab = 'campaign' | 'item'

type CategoryFormState =
  | { kind: 'campaign'; editing: AdminCampaignCategory | null }
  | { kind: 'item'; editing: AdminItemCategory | null }

type DeleteTarget =
  | { kind: 'campaign'; item: AdminCampaignCategory }
  | { kind: 'item'; item: AdminItemCategory }

function CategoryIconCell({ icon }: { icon: string | null }) {
  return (
    <span className="admu-inline-icon" aria-label={icon ? `Ikon ${icon}` : 'Tanpa ikon'}>
      {icon || <Tag size={15} strokeWidth={1.8} aria-hidden="true" />}
    </span>
  )
}

function CategoryFormModal({
  state,
  onClose,
  onSaved,
}: {
  state: CategoryFormState
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const isCampaign = state.kind === 'campaign'
  const editingCampaign = isCampaign ? state.editing : null
  const editingItem = !isCampaign ? state.editing : null

  const [name, setName] = useState(editingCampaign?.name ?? editingItem?.name ?? '')
  const [slug, setSlug] = useState(editingCampaign?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(editingCampaign))
  const [icon, setIcon] = useState(editingCampaign?.icon ?? editingItem?.icon ?? '')
  const [type, setType] = useState<'food' | 'goods'>(
    editingItem?.type === 'food' ? 'food' : 'goods',
  )
  const [unit, setUnit] = useState(editingItem?.defaultUnit ?? '')
  const [minQuantity, setMinQuantity] = useState(String(editingItem?.minQuantity ?? 1))
  const [requiresExpiry, setRequiresExpiry] = useState(editingItem?.requiresExpiry ?? false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const nameId = useId()
  const slugId = useId()
  const iconId = useId()
  const typeId = useId()
  const unitId = useId()
  const minQtyId = useId()
  const expiryId = useId()

  const computedSlug = slugTouched ? slug : toSlug(name)

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.')
      return
    }

    if (isCampaign) {
      const finalSlug = computedSlug.trim() || toSlug(name)
      if (!finalSlug) {
        setError('Slug kategori wajib diisi.')
        return
      }
    } else {
      if (!unit.trim()) {
        setError('Satuan default wajib diisi.')
        return
      }
      const parsedMin = Number(minQuantity)
      if (!Number.isFinite(parsedMin) || parsedMin < 1 || !Number.isInteger(parsedMin)) {
        setError('Minimal kuantitas harus berupa bilangan bulat minimal 1.')
        return
      }
    }

    setSubmitting(true)
    setError('')
    try {
      if (isCampaign) {
        const payload: CampaignCategoryInput = {
          name,
          slug: computedSlug.trim() || toSlug(name),
          icon,
        }
        if (editingCampaign) {
          await updateAdminCampaignCategory(editingCampaign.id, payload)
          onSaved(`Kategori campaign ${payload.name.trim()} berhasil diperbarui.`)
        } else {
          await createAdminCampaignCategory(payload)
          onSaved(`Kategori campaign ${payload.name.trim()} berhasil ditambahkan.`)
        }
      } else {
        const payload: ItemCategoryInput = {
          name,
          type,
          unit,
          icon,
          minQuantity: Number(minQuantity),
          requiresExpiry,
        }
        if (editingItem) {
          await updateAdminItemCategory(editingItem.id, payload)
          onSaved(`Kategori barang ${payload.name.trim()} berhasil diperbarui.`)
        } else {
          await createAdminItemCategory(payload)
          onSaved(`Kategori barang ${payload.name.trim()} berhasil ditambahkan.`)
        }
      }
    } catch (submitError) {
      setError(formatError(submitError))
      setSubmitting(false)
    }
  }

  const title = editingItem
    ? 'Ubah kategori barang'
    : editingCampaign
      ? 'Ubah kategori campaign'
      : isCampaign
        ? 'Tambah kategori campaign'
        : 'Tambah kategori barang'

  return (
    <AdminModal
      title={title}
      description={
        isCampaign
          ? 'Kategori campaign mengelompokkan kampanye di halaman publik DonDu.'
          : 'Kategori barang digunakan pada katalog donasi barang dan kebutuhan campaign.'
      }
      size="wide"
      onClose={() => {
        if (!submitting) onClose()
      }}
      onSubmit={handleSubmit}
      busy={submitting}
      footer={
        <>
          <button
            type="button"
            className="admu-btn admu-btn--quiet"
            onClick={onClose}
            disabled={submitting}
            data-autofocus
          >
            Batal
          </button>
          <button
            type="submit"
            className="admu-btn admu-btn--primary"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? 'Menyimpan...' : 'Simpan kategori'}
          </button>
        </>
      }
    >
      <div className="admu-form-grid">
        <div className="admu-field">
          <label htmlFor={nameId} className="admu-field__label">
            Nama kategori
          </label>
          <input
            id={nameId}
            type="text"
            className="admu-input"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError('')
            }}
            placeholder={isCampaign ? 'Contoh: Pendidikan' : 'Contoh: Sembako'}
            disabled={submitting}
          />
        </div>

        <div className="admu-field">
          <label htmlFor={iconId} className="admu-field__label">
            Ikon kategori
          </label>
          <input
            id={iconId}
            type="text"
            className="admu-input"
            value={icon}
            onChange={(event) => setIcon(event.target.value)}
            placeholder="Nilai ikon dari backend"
            disabled={submitting}
          />
          <p className="admu-field__hint">
            Opsional. Biasanya berupa emoji atau nama ikon yang dikenali aplikasi.
          </p>
        </div>
      </div>

      {isCampaign ? (
        <div className="admu-field">
          <label htmlFor={slugId} className="admu-field__label">
            Slug
          </label>
          <input
            id={slugId}
            type="text"
            className="admu-input"
            value={computedSlug}
            onChange={(event) => {
              setSlug(event.target.value)
              setSlugTouched(true)
            }}
            placeholder="contoh-pendidikan"
            disabled={submitting}
          />
          <p className="admu-field__hint">
            Slug digunakan pada URL kategori. Dibuat otomatis dari nama jika dibiarkan kosong.
          </p>
        </div>
      ) : (
        <>
          <div className="admu-form-grid">
            <div className="admu-field">
              <label htmlFor={typeId} className="admu-field__label">
                Tipe kategori
              </label>
              <select
                id={typeId}
                className="admu-select"
                value={type}
                onChange={(event) => setType(event.target.value === 'food' ? 'food' : 'goods')}
                disabled={submitting}
              >
                <option value="goods">Barang (goods)</option>
                <option value="food">Makanan (food)</option>
              </select>
            </div>

            <div className="admu-field">
              <label htmlFor={unitId} className="admu-field__label">
                Satuan default
              </label>
              <input
                id={unitId}
                type="text"
                className="admu-input"
                value={unit}
                onChange={(event) => {
                  setUnit(event.target.value)
                  if (error) setError('')
                }}
                placeholder="Contoh: kg, pcs, paket"
                disabled={submitting}
              />
            </div>

            <div className="admu-field">
              <label htmlFor={minQtyId} className="admu-field__label">
                Minimal kuantitas
              </label>
              <input
                id={minQtyId}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                className="admu-input"
                value={minQuantity}
                onChange={(event) => {
                  setMinQuantity(event.target.value)
                  if (error) setError('')
                }}
                disabled={submitting}
              />
            </div>
          </div>

          <label className="admu-checkbox-row" htmlFor={expiryId}>
            <input
              id={expiryId}
              type="checkbox"
              checked={requiresExpiry}
              onChange={(event) => setRequiresExpiry(event.target.checked)}
              disabled={submitting}
            />
            <span className="admu-checkbox-row__text">
              <span className="admu-checkbox-row__label">Memerlukan tanggal kedaluwarsa</span>
              <span className="admu-checkbox-row__desc">
                Aktifkan untuk barang konsumsi seperti makanan yang memiliki batas kedaluwarsa.
              </span>
            </span>
          </label>
        </>
      )}

      {error && (
        <p className="admu-form-error" role="alert">
          {error}
        </p>
      )}
    </AdminModal>
  )
}

export default function AdminCategoriesPage() {
  const { pushToast } = useAdminSimulation()
  const [tab, setTab] = useState<CategoryTab>('campaign')
  const [search, setSearch] = useState('')
  const [formState, setFormState] = useState<CategoryFormState | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

  const campaignQuery = useAdminQuery('campaign-categories', listAdminCampaignCategories)
  const itemQuery = useAdminQuery('item-categories', listAdminItemCategories)

  const campaignCategories = campaignQuery.data ?? []
  const itemCategories = itemQuery.data ?? []
  const activeQuery = tab === 'campaign' ? campaignQuery : itemQuery

  const searchTerm = search.trim().toLowerCase()

  const filteredCampaigns = useMemo(() => {
    if (!searchTerm) return campaignCategories
    return campaignCategories.filter(
      (category) =>
        category.name.toLowerCase().includes(searchTerm) ||
        category.slug.toLowerCase().includes(searchTerm) ||
        (category.icon ?? '').toLowerCase().includes(searchTerm),
    )
  }, [campaignCategories, searchTerm])

  const filteredItems = useMemo(() => {
    if (!searchTerm) return itemCategories
    return itemCategories.filter(
      (category) =>
        category.name.toLowerCase().includes(searchTerm) ||
        category.slug.toLowerCase().includes(searchTerm) ||
        category.type.toLowerCase().includes(searchTerm) ||
        (category.defaultUnit ?? '').toLowerCase().includes(searchTerm) ||
        (category.icon ?? '').toLowerCase().includes(searchTerm),
    )
  }, [itemCategories, searchTerm])

  const isInitialLoading = activeQuery.status === 'loading' && !activeQuery.data
  const rows = tab === 'campaign' ? filteredCampaigns : filteredItems
  const totalCount = tab === 'campaign' ? campaignCategories.length : itemCategories.length
  const hasSearch = Boolean(searchTerm)

  const handleSaved = (message: string) => {
    pushToast('success', message)
    setFormState(null)
    if (formState?.kind === 'campaign') campaignQuery.reload()
    if (formState?.kind === 'item') itemQuery.reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (deleteTarget.kind === 'campaign') {
      await deleteAdminCampaignCategory(deleteTarget.item.id)
      campaignQuery.reload()
      pushToast('success', `Kategori campaign ${deleteTarget.item.name} berhasil dihapus.`)
    } else {
      await deleteAdminItemCategory(deleteTarget.item.id)
      itemQuery.reload()
      pushToast('success', `Kategori barang ${deleteTarget.item.name} berhasil dihapus.`)
    }
  }

  return (
    <AdminShell title="Master Data & Kategori" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Master Data & Kategori"
          description="Kelola kategori campaign dan kategori barang yang digunakan di seluruh platform DonDu."
          actions={
            <button
              type="button"
              className="admu-btn admu-btn--primary"
              onClick={() =>
                setFormState(
                  tab === 'campaign'
                    ? { kind: 'campaign', editing: null }
                    : { kind: 'item', editing: null },
                )
              }
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              {tab === 'campaign' ? 'Tambah kategori campaign' : 'Tambah kategori barang'}
            </button>
          }
        />

        <AdminPanel
          busy={activeQuery.isLoading}
          progress={activeQuery.status === 'loading' && Boolean(activeQuery.data)}
        >
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama, slug, atau tipe"
              label="Cari kategori"
            />
            <AdminFilterMenu
              panelLabel="Filter jenis kategori"
              fields={[
                {
                  id: 'kind',
                  label: 'Jenis kategori',
                  value: tab,
                  defaultValue: 'campaign',
                  options: [
                    { value: 'campaign', label: 'Kategori campaign' },
                    { value: 'item', label: 'Kategori barang' },
                  ],
                  onChange: (value) => {
                    setTab(value as CategoryTab)
                    setSearch('')
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            {tab === 'campaign' ? (
              <table className="admu-table admu-table--fluid">
                <caption className="sr-only">Daftar kategori campaign DonDu</caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: 72 }}>
                      Ikon
                    </th>
                    <th scope="col">Nama kategori</th>
                    <th scope="col">Slug</th>
                    <th scope="col" className="admu-col-actions">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isInitialLoading && <AdminSkeletonRows columns={4} />}

                  {activeQuery.status === 'error' && (
                    <AdminTableMessage
                      colSpan={4}
                      tone="error"
                      title="Kategori campaign belum bisa dimuat"
                      text={activeQuery.error}
                      onRetry={campaignQuery.reload}
                    />
                  )}

                  {activeQuery.status === 'success' && filteredCampaigns.length === 0 && (
                    <AdminTableMessage
                      colSpan={4}
                      title={hasSearch ? 'Tidak ada kategori yang cocok' : 'Belum ada kategori campaign'}
                      text={
                        hasSearch
                          ? 'Coba kata kunci lain untuk menemukan kategori campaign.'
                          : 'Tambahkan kategori agar penggalang dapat memilih bidang kampanye.'
                      }
                      action={
                        hasSearch ? (
                          <button
                            type="button"
                            className="admu-btn admu-btn--quiet"
                            onClick={() => setSearch('')}
                          >
                            Hapus pencarian
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admu-btn admu-btn--quiet"
                            onClick={() => setFormState({ kind: 'campaign', editing: null })}
                          >
                            Tambah kategori campaign
                          </button>
                        )
                      }
                    />
                  )}

                  {activeQuery.status === 'success' &&
                    filteredCampaigns.map((category) => (
                      <tr key={category.id}>
                        <td className="admu-cell">
                          <CategoryIconCell icon={category.icon} />
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title">{category.name}</p>
                        </td>
                        <td className="admu-cell">
                          <span className="admu-cell-sub admu-nowrap">/{category.slug}</span>
                        </td>
                        <td className="admu-cell admu-col-actions">
                          <div className="admu-actions">
                            <button
                              type="button"
                              className="admu-icon-btn"
                              onClick={() =>
                                setFormState({ kind: 'campaign', editing: category })
                              }
                              aria-label={`Ubah kategori ${category.name}`}
                              title="Ubah kategori"
                            >
                              <Pencil size={15} strokeWidth={1.9} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="admu-icon-btn"
                              onClick={() => setDeleteTarget({ kind: 'campaign', item: category })}
                              aria-label={`Hapus kategori ${category.name}`}
                              title="Hapus kategori"
                            >
                              <Trash2 size={15} strokeWidth={1.9} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <table className="admu-table admu-table--fluid">
                <caption className="sr-only">Daftar kategori barang DonDu</caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: 72 }}>
                      Ikon
                    </th>
                    <th scope="col">Nama kategori</th>
                    <th scope="col">Tipe</th>
                    <th scope="col">Satuan default</th>
                    <th scope="col">Min. kuantitas</th>
                    <th scope="col">Kedaluwarsa</th>
                    <th scope="col" className="admu-col-actions">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isInitialLoading && <AdminSkeletonRows columns={7} />}

                  {activeQuery.status === 'error' && (
                    <AdminTableMessage
                      colSpan={7}
                      tone="error"
                      title="Kategori barang belum bisa dimuat"
                      text={activeQuery.error}
                      onRetry={itemQuery.reload}
                    />
                  )}

                  {activeQuery.status === 'success' && filteredItems.length === 0 && (
                    <AdminTableMessage
                      colSpan={7}
                      title={hasSearch ? 'Tidak ada kategori yang cocok' : 'Belum ada kategori barang'}
                      text={
                        hasSearch
                          ? 'Coba kata kunci lain untuk menemukan kategori barang.'
                          : 'Tambahkan kategori agar donatur dapat mengelompokkan barang dengan tepat.'
                      }
                      action={
                        hasSearch ? (
                          <button
                            type="button"
                            className="admu-btn admu-btn--quiet"
                            onClick={() => setSearch('')}
                          >
                            Hapus pencarian
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admu-btn admu-btn--quiet"
                            onClick={() => setFormState({ kind: 'item', editing: null })}
                          >
                            Tambah kategori barang
                          </button>
                        )
                      }
                    />
                  )}

                  {activeQuery.status === 'success' &&
                    filteredItems.map((category) => (
                      <tr key={category.id}>
                        <td className="admu-cell">
                          <CategoryIconCell icon={category.icon} />
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title">{category.name}</p>
                          <p className="admu-cell-sub">/{category.slug}</p>
                        </td>
                        <td className="admu-cell">
                          <AdminStatusPill tone={category.type === 'food' ? 'info' : 'neutral'}>
                            {category.type === 'food' ? 'Makanan' : 'Barang'}
                          </AdminStatusPill>
                        </td>
                        <td className="admu-cell">{category.defaultUnit || '-'}</td>
                        <td className="admu-cell admu-tabular">{category.minQuantity}</td>
                        <td className="admu-cell">
                          {category.requiresExpiry ? 'Wajib' : 'Tidak'}
                        </td>
                        <td className="admu-cell admu-col-actions">
                          <div className="admu-actions">
                            <button
                              type="button"
                              className="admu-icon-btn"
                              onClick={() => setFormState({ kind: 'item', editing: category })}
                              aria-label={`Ubah kategori ${category.name}`}
                              title="Ubah kategori"
                            >
                              <Pencil size={15} strokeWidth={1.9} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="admu-icon-btn"
                              onClick={() => setDeleteTarget({ kind: 'item', item: category })}
                              aria-label={`Hapus kategori ${category.name}`}
                              title="Hapus kategori"
                            >
                              <Trash2 size={15} strokeWidth={1.9} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>

          <footer className="admu-panel__foot">
            <p className="admu-panel__count" aria-live="polite">
              {isInitialLoading
                ? 'Memuat data kategori...'
                : activeQuery.status === 'error'
                  ? 'Data kategori belum dapat ditampilkan'
                  : hasSearch
                    ? `Menampilkan ${rows.length} dari ${totalCount} kategori`
                    : `Total ${totalCount} kategori`}
            </p>
          </footer>
        </AdminPanel>
      </div>

      {formState && (
        <CategoryFormModal
          key={`${formState.kind}-${'editing' in formState ? formState.editing?.id ?? 'new' : 'new'}`}
          state={formState}
          onClose={() => setFormState(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <AdminReasonModal
          title={
            deleteTarget.kind === 'campaign'
              ? 'Hapus kategori campaign?'
              : 'Hapus kategori barang?'
          }
          description={
            <>
              Kategori <strong>{deleteTarget.item.name}</strong> akan dihapus permanen. Kategori
              yang masih digunakan oleh data lain tidak dapat dihapus.
            </>
          }
          confirmLabel="Hapus kategori"
          tone="danger"
          requireReason={false}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </AdminShell>
  )
}
