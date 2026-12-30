import { useState } from 'react'
import { Eye, ImageOff, RefreshCw } from 'lucide-react'

import {
  getAdminItemDonationDetail,
  listAdminItemDonations,
  moderateItemDonation,
  type AdminItemDonationRow,
} from '@/features/admin/api/adminItemDonationsApi'
import { AdminShell } from '@/features/admin/components/AdminShell'
import {
  AdminDetailGrid,
  AdminDetailItem,
  AdminDetailSection,
  AdminDetailSkeleton,
  AdminInfoNotice,
  AdminListFooter,
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminSkeletonRows,
  AdminStatusPill,
  AdminTableMessage,
  AdminThumb,
  type StatusTone,
} from '@/features/admin/components/console/AdminConsole'
import { AdminFilterMenu } from '@/features/admin/components/console/AdminFilterMenu'
import { AdminDrawer, AdminReasonModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import {
  formatDateShort,
  formatDateTime,
  formatNumber,
  getInitials,
} from '@/features/admin/utils/formatters'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 10

type GoodsStatus =
  | ''
  | 'pending_moderation'
  | 'available'
  | 'rejected'
  | 'unavailable'
  | 'draft'

type ModerationAction = 'approve' | 'reject'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'pending_moderation', label: 'Menunggu moderasi' },
  { value: 'available', label: 'Tersedia' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'unavailable', label: 'Tidak tersedia' },
  { value: 'draft', label: 'Draf' },
]

const STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  draft: { label: 'Draf', tone: 'neutral' },
  pending_moderation: { label: 'Menunggu moderasi', tone: 'warning' },
  available: { label: 'Tersedia', tone: 'success' },
  unavailable: { label: 'Tidak tersedia', tone: 'neutral' },
  rejected: { label: 'Ditolak', tone: 'danger' },
}

const CONDITION_LABEL: Record<string, string> = {
  new: 'Baru',
  like_new: 'Seperti baru',
  used: 'Bekas',
  good: 'Baik',
  fair: 'Cukup',
  damaged: 'Rusak',
  needs_repair: 'Perlu perbaikan',
}

function statusMeta(status: string) {
  return STATUS_META[status] ?? { label: status || 'Tidak diketahui', tone: 'neutral' as StatusTone }
}

function conditionLabel(value: string | null): string {
  if (!value) return '-'
  return CONDITION_LABEL[value.toLowerCase()] ?? value.replace(/_/g, ' ')
}

function preferenceLabel(value: string): string {
  return value.replace(/_/g, ' ').replace(/^./, (char) => char.toUpperCase())
}

function GalleryImage({
  src,
  alt,
  onError,
}: {
  src: string
  alt: string
  onError: () => void
}) {
  return (
    <img
      src={src}
      alt={alt}
      className="admu-gallery__item"
      loading="lazy"
      onError={onError}
    />
  )
}

function GoodsDetailDrawer({
  row,
  onClose,
  onAction,
  suspended,
}: {
  row: AdminItemDonationRow
  onClose: () => void
  onAction: (action: ModerationAction, row: AdminItemDonationRow) => void
  suspended: boolean
}) {
  const { data: detail, status, error, reload } = useAdminQuery(
    `goods-detail:${row.id}`,
    () => getAdminItemDonationDetail(row.id),
  )
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({})

  const currentStatus = detail?.status ?? row.status
  const meta = statusMeta(currentStatus)
  const photos = (detail?.photoUrls ?? row.photoUrls).filter((url) => !failedPhotos[url])
  const canModerate = currentStatus === 'pending_moderation'

  return (
    <AdminDrawer
      title={detail?.title ?? row.title}
      eyebrow="Moderasi donasi barang"
      meta={`ID donasi barang ${row.id}`}
      badges={<AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>}
      onClose={onClose}
      suspended={suspended}
      wide
      footer={
        canModerate ? (
          <div className="admu-drawer__actions">
            <button
              type="button"
              className="admu-btn admu-btn--danger"
              onClick={() => onAction('reject', row)}
            >
              Tolak
            </button>
            <button
              type="button"
              className="admu-btn admu-btn--primary"
              onClick={() => onAction('approve', row)}
            >
              Setujui
            </button>
          </div>
        ) : (
          <p className="admu-drawer__note">
            {currentStatus === 'available'
              ? 'Barang ini sudah tayang dan dapat diklaim.'
              : currentStatus === 'rejected'
                ? 'Donasi barang ini sudah ditolak.'
                : 'Tidak ada tindakan moderasi yang tersedia untuk status barang ini.'}
          </p>
        )
      }
    >
      {status === 'loading' && <AdminDetailSkeleton />}

      {status === 'error' && (
        <div className="admu-state" role="alert">
          <h3 className="admu-state__title">Detail donasi barang belum bisa dimuat</h3>
          <p className="admu-state__text">{error}</p>
          <button type="button" className="admu-btn admu-btn--quiet" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      )}

      {status === 'success' && detail && (
        <>
          <AdminDetailSection title="Galeri barang">
            {photos.length > 0 ? (
              <div className="admu-gallery">
                {photos.map((url, index) => (
                  <GalleryImage
                    key={url}
                    src={url}
                    alt={`Foto barang ${detail.title} ${index + 1}`}
                    onError={() =>
                      setFailedPhotos((previous) => ({ ...previous, [url]: true }))
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="admu-poster-empty">
                <ImageOff size={22} strokeWidth={1.7} aria-hidden="true" />
                Foto barang belum tersedia.
              </div>
            )}
          </AdminDetailSection>

          <AdminDetailSection title="Detail barang">
            <AdminDetailGrid>
              <AdminDetailItem label="Kategori">{detail.categoryName ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Kondisi">{conditionLabel(detail.condition)}</AdminDetailItem>
              <AdminDetailItem label="Jumlah">
                {formatNumber(detail.quantity)} {detail.unit ?? ''}
              </AdminDetailItem>
              <AdminDetailItem label="Kota / kecamatan">
                {[detail.city, detail.district].filter(Boolean).join(', ') || '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Tanggal unggah">
                {formatDateShort(detail.createdAt)}
              </AdminDetailItem>
              <AdminDetailItem label="Preferensi serah terima">
                {detail.meetupPreferences.length > 0
                  ? detail.meetupPreferences.map(preferenceLabel).join(', ')
                  : '-'}
              </AdminDetailItem>
            </AdminDetailGrid>
            <p className="admu-text-block">
              {detail.description ?? 'Deskripsi barang belum diisi.'}
            </p>
          </AdminDetailSection>

          <AdminDetailSection title="Informasi donatur">
            <AdminDetailGrid>
              <AdminDetailItem label="Nama donatur">{detail.donorName}</AdminDetailItem>
              <AdminDetailItem label="Email">{detail.donorEmail ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Nomor telepon">{detail.donorPhone ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Waktu unggah">
                {formatDateTime(detail.createdAt)}
              </AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          {detail.status === 'available' && (
            <AdminInfoNotice tone="warning">
              Data kontak donatur hanya digunakan untuk koordinasi serah terima barang. Jangan
              membagikan informasi ini di luar keperluan operasional DonDu.
            </AdminInfoNotice>
          )}

          {detail.rejectionReason && (
            <AdminDetailSection title="Alasan penolakan">
              <AdminInfoNotice tone="warning">{detail.rejectionReason}</AdminInfoNotice>
            </AdminDetailSection>
          )}
        </>
      )}
    </AdminDrawer>
  )
}

export default function AdminGoodsModerationPage() {
  const { pushToast } = useAdminSimulation()
  const [statusFilter, setStatusFilter] = useState<GoodsStatus>('')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedRow, setSelectedRow] = useState<AdminItemDonationRow | null>(null)
  const [actionTarget, setActionTarget] = useState<{
    action: ModerationAction
    row: AdminItemDonationRow
  } | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-goods:${statusFilter}:${page}:${debouncedSearch}`,
    () =>
      listAdminItemDonations({
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
        page,
        perPage: PER_PAGE,
      }),
  )

  const rows = data?.items ?? []
  const pagination = data?.pagination ?? null
  const isInitialLoading = status === 'loading' && !data
  const hasSearch = Boolean(search.trim())
  const hasAnyFilter = Boolean(statusFilter || hasSearch)

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('')
    setPage(1)
  }

  const handleConfirmAction = async (reason: string) => {
    if (!actionTarget) return
    await moderateItemDonation(actionTarget.row.id, actionTarget.action, reason)
    pushToast(
      'success',
      actionTarget.action === 'approve'
        ? 'Donasi barang berhasil disetujui dan ditayangkan.'
        : 'Donasi barang berhasil ditolak.',
    )
    setSelectedRow(null)
    setPage(1)
    reload()
  }

  return (
    <AdminShell title="Moderasi Donasi Barang" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Moderasi Donasi Barang"
          description="Periksa donasi barang yang diunggah donatur sebelum ditayangkan kepada penggalang."
        />

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nama atau deskripsi barang"
              label="Cari donasi barang"
            />
            <AdminFilterMenu
              panelLabel="Filter status donasi barang"
              fields={[
                {
                  id: 'status',
                  label: 'Status donasi barang',
                  value: statusFilter,
                  options: STATUS_OPTIONS,
                  onChange: (value) => {
                    setStatusFilter(value as GoodsStatus)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid admu-table--wide">
              <caption className="sr-only">Daftar donasi barang DonDu</caption>
              <thead>
                <tr>
                  <th scope="col">Barang</th>
                  <th scope="col">Donatur</th>
                  <th scope="col">Kondisi</th>
                  <th scope="col">Status</th>
                  <th scope="col">Diunggah</th>
                  <th scope="col" className="admu-col-actions">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {isInitialLoading && <AdminSkeletonRows columns={6} />}

                {status === 'error' && (
                  <AdminTableMessage
                    colSpan={6}
                    tone="error"
                    title="Donasi barang belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && rows.length === 0 && (
                  <AdminTableMessage
                    colSpan={6}
                    title={
                      hasSearch
                        ? 'Tidak ada barang yang cocok'
                        : statusFilter === 'pending_moderation'
                          ? 'Tidak ada barang yang menunggu moderasi'
                          : 'Tidak ada donasi barang pada filter ini'
                    }
                    text={
                      hasSearch
                        ? 'Coba kata kunci lain atau ubah filter status donasi barang.'
                        : 'Donasi barang yang diunggah donatur akan tampil di sini sesuai statusnya.'
                    }
                    action={
                      hasAnyFilter ? (
                        <button
                          type="button"
                          className="admu-btn admu-btn--quiet"
                          onClick={resetFilters}
                        >
                          Atur ulang filter
                        </button>
                      ) : undefined
                    }
                  />
                )}

                {status === 'success' &&
                  rows.map((row) => {
                    const meta = statusMeta(row.status)
                    return (
                      <tr key={row.id}>
                        <td className="admu-cell">
                          <div className="admu-user">
                            <AdminThumb
                              src={row.photoUrls[0]}
                              alt={`Foto ${row.title}`}
                              wide
                            />
                            <div className="admu-user__text">
                              <p className="admu-cell-title admu-clamp">{row.title}</p>
                              <p className="admu-cell-sub">
                                {row.categoryName ?? 'Tanpa kategori'} ·{' '}
                                {formatNumber(row.quantity)} {row.unit ?? ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="admu-cell">
                          <div className="admu-user">
                            <span className="admu-avatar" aria-hidden="true">
                              {getInitials(row.donorName)}
                            </span>
                            <div className="admu-user__text">
                              <p className="admu-cell-title">{row.donorName}</p>
                              <p className="admu-cell-sub">
                                {row.city ?? row.donorEmail ?? '-'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="admu-cell admu-nowrap">
                          {conditionLabel(row.condition)}
                        </td>
                        <td className="admu-cell">
                          <AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>
                        </td>
                        <td className="admu-cell admu-nowrap">
                          {formatDateShort(row.createdAt)}
                        </td>
                        <td className="admu-cell admu-col-actions">
                          <button
                            type="button"
                            className="admu-btn admu-btn--quiet admu-btn--sm"
                            onClick={() => setSelectedRow(row)}
                          >
                            <Eye size={14} strokeWidth={1.9} aria-hidden="true" />
                            Tinjau
                          </button>
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>

          <AdminListFooter
            pagination={pagination}
            itemCount={rows.length}
            itemLabel="donasi barang"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi moderasi donasi barang"
          />
        </AdminPanel>
      </div>

      {selectedRow && (
        <GoodsDetailDrawer
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
          onAction={(action, row) => setActionTarget({ action, row })}
          suspended={Boolean(actionTarget)}
        />
      )}

      {actionTarget && (
        <AdminReasonModal
          title={
            actionTarget.action === 'approve'
              ? 'Setujui donasi barang?'
              : 'Tolak donasi barang?'
          }
          description={
            actionTarget.action === 'approve' ? (
              <>
                Barang <strong>{actionTarget.row.title}</strong> akan ditayangkan dan dapat
                diklaim oleh penggalang.
              </>
            ) : (
              <>
                Barang <strong>{actionTarget.row.title}</strong> akan ditolak dan tidak ditampilkan
                kepada penggalang.
              </>
            )
          }
          confirmLabel={
            actionTarget.action === 'approve' ? 'Setujui barang' : 'Tolak barang'
          }
          tone={actionTarget.action === 'approve' ? 'primary' : 'danger'}
          requireReason={actionTarget.action === 'reject'}
          reasonLabel="Alasan penolakan"
          placeholder="Jelaskan alasan penolakan agar donatur mengetahui perbaikannya."
          onClose={() => setActionTarget(null)}
          onConfirm={handleConfirmAction}
        />
      )}
    </AdminShell>
  )
}
