import { useState } from 'react'
import { Eye, ImageOff, RefreshCw } from 'lucide-react'

import {
  getAdminCampaignDetail,
  listAdminCampaigns,
  reviewAdminCampaign,
  type AdminCampaignRow,
  type CampaignReviewAction,
} from '@/features/admin/api/adminCampaignsApi'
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
  formatPercent,
  formatRupiah,
} from '@/features/admin/utils/formatters'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 10

type CampaignStatus =
  | ''
  | 'pending_verification'
  | 'revision_needed'
  | 'draft'
  | 'active'
  | 'completed'
  | 'rejected'
  | 'deactivated'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'pending_verification', label: 'Menunggu' },
  { value: 'revision_needed', label: 'Perlu revisi' },
  { value: 'draft', label: 'Draf' },
  { value: 'active', label: 'Aktif' },
  { value: 'completed', label: 'Selesai' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'deactivated', label: 'Nonaktif' },
]

const STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  draft: { label: 'Draf', tone: 'neutral' },
  pending_verification: { label: 'Menunggu verifikasi', tone: 'warning' },
  revision_needed: { label: 'Perlu revisi', tone: 'info' },
  active: { label: 'Aktif', tone: 'success' },
  completed: { label: 'Selesai', tone: 'neutral' },
  rejected: { label: 'Ditolak', tone: 'danger' },
  deactivated: { label: 'Dinonaktifkan', tone: 'neutral' },
}

function statusMeta(status: string) {
  return STATUS_META[status] ?? { label: status || 'Tidak diketahui', tone: 'neutral' as StatusTone }
}

function donationTypeLabel(type: string): string {
  return type === 'item' ? 'Barang' : type === 'money' ? 'Uang' : type
}

function canReview(status: string): boolean {
  return status === 'pending_verification' || status === 'revision_needed'
}

function CampaignPoster({ src, title }: { src: string | null; title: string }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="admu-poster-empty">
        <ImageOff size={22} strokeWidth={1.7} aria-hidden="true" />
        Poster campaign belum tersedia.
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`Poster campaign ${title}`}
      className="admu-poster"
      onError={() => setFailed(true)}
    />
  )
}

function CampaignDetailDrawer({
  row,
  onClose,
  onAction,
  suspended,
}: {
  row: AdminCampaignRow
  onClose: () => void
  onAction: (action: CampaignReviewAction, row: AdminCampaignRow) => void
  suspended: boolean
}) {
  const { data: detail, status, error, reload } = useAdminQuery(
    `campaign-detail:${row.id}`,
    () => getAdminCampaignDetail(row.id),
  )

  const currentStatus = detail?.status ?? row.status
  const meta = statusMeta(currentStatus)
  const progress = Math.min(100, Math.max(0, detail?.progressPercentage ?? row.progressPercentage))

  return (
    <AdminDrawer
      title={detail?.title ?? row.title}
      eyebrow="Tinjau campaign"
      meta={`ID campaign ${row.id}`}
      badges={<AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>}
      onClose={onClose}
      suspended={suspended}
      wide
      footer={
        <div className="admu-drawer__actions">
          {currentStatus === 'active' && (
            <button
              type="button"
              className="admu-btn admu-btn--danger"
              onClick={() => onAction('deactivate', row)}
            >
              Nonaktifkan campaign
            </button>
          )}
          {canReview(currentStatus) && (
            <>
              <button
                type="button"
                className="admu-btn admu-btn--danger"
                onClick={() => onAction('reject', row)}
              >
                Tolak
              </button>
              <button
                type="button"
                className="admu-btn admu-btn--quiet"
                onClick={() => onAction('revision', row)}
              >
                Minta revisi
              </button>
              <button
                type="button"
                className="admu-btn admu-btn--primary"
                onClick={() => onAction('approve', row)}
              >
                Setujui
              </button>
            </>
          )}
          {!canReview(currentStatus) && currentStatus !== 'active' && (
            <p className="admu-drawer__note">
              {currentStatus === 'completed'
                ? 'Campaign sudah selesai dan tidak memerlukan tindakan.'
                : currentStatus === 'rejected'
                  ? 'Campaign ini sudah ditolak.'
                  : currentStatus === 'deactivated'
                    ? 'Campaign ini sedang dinonaktifkan.'
                    : currentStatus === 'draft'
                      ? 'Campaign masih berupa draf dan belum diajukan oleh penggalang.'
                      : 'Tidak ada tindakan yang tersedia untuk status campaign ini.'}
            </p>
          )}
        </div>
      }
    >
      {status === 'loading' && <AdminDetailSkeleton />}

      {status === 'error' && (
        <div className="admu-state" role="alert">
          <h3 className="admu-state__title">Detail campaign belum bisa dimuat</h3>
          <p className="admu-state__text">{error}</p>
          <button type="button" className="admu-btn admu-btn--quiet" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      )}

      {status === 'success' && detail && (
        <>
          <AdminDetailSection title="Poster campaign">
            <CampaignPoster src={detail.posterUrl} title={detail.title} />
          </AdminDetailSection>

          <AdminDetailSection title="Ringkasan campaign">
            <AdminDetailGrid>
              <AdminDetailItem label="Kategori">{detail.categoryName ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Jenis donasi">
                {donationTypeLabel(detail.donationType)}
              </AdminDetailItem>
              <AdminDetailItem label="Penggalang">{detail.fundraiserName}</AdminDetailItem>
              <AdminDetailItem label="Email penggalang">
                {detail.fundraiserEmail ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Telepon penggalang">
                {detail.fundraiserPhone ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Diajukan pada">
                {formatDateTime(detail.createdAt)}
              </AdminDetailItem>
              <AdminDetailItem label="Tanggal mulai">
                {formatDateShort(detail.startDate)}
              </AdminDetailItem>
              <AdminDetailItem label="Tanggal selesai">
                {formatDateShort(detail.endDate)}
              </AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          <AdminDetailSection title="Target dan dana terkumpul">
            <AdminDetailGrid>
              <AdminDetailItem label="Target dana">
                {formatRupiah(detail.targetAmount)}
              </AdminDetailItem>
              <AdminDetailItem label="Dana terkumpul">
                {formatRupiah(detail.collectedAmount)}
              </AdminDetailItem>
              <AdminDetailItem label="Jumlah donatur">
                {formatNumber(detail.donorCount)} donatur
              </AdminDetailItem>
              <AdminDetailItem label="Progres">
                {formatPercent(detail.progressPercentage, 1)}
              </AdminDetailItem>
            </AdminDetailGrid>
            <div
              className="admu-meter"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-label="Progres dana terkumpul"
            >
              <div className="admu-meter__fill" style={{ width: `${progress}%` }} />
            </div>
          </AdminDetailSection>

          <AdminDetailSection title="Deskripsi campaign">
            <p className="admu-text-block">{detail.description ?? 'Deskripsi belum diisi.'}</p>
          </AdminDetailSection>

          {(detail.purpose || detail.beneficiaries) && (
            <AdminDetailSection title="Tujuan dan penerima manfaat">
              <AdminDetailGrid>
                <AdminDetailItem label="Tujuan">
                  {detail.purpose ?? '-'}
                </AdminDetailItem>
                <AdminDetailItem label="Penerima manfaat">
                  {detail.beneficiaries ?? '-'}
                </AdminDetailItem>
              </AdminDetailGrid>
            </AdminDetailSection>
          )}

          {detail.fundUsagePlan && (
            <AdminDetailSection title="Rencana penggunaan dana">
              <p className="admu-text-block">{detail.fundUsagePlan}</p>
            </AdminDetailSection>
          )}

          {(detail.adminNotes || detail.rejectionReason) && (
            <AdminDetailSection title="Catatan peninjauan">
              {detail.adminNotes && <p className="admu-text-block">{detail.adminNotes}</p>}
              {detail.rejectionReason && (
                <AdminInfoNotice tone="warning">
                  Alasan penolakan: {detail.rejectionReason}
                </AdminInfoNotice>
              )}
            </AdminDetailSection>
          )}
        </>
      )}
    </AdminDrawer>
  )
}

export default function AdminCampaignsPage() {
  const { pushToast } = useAdminSimulation()
  const [statusFilter, setStatusFilter] = useState<CampaignStatus>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedRow, setSelectedRow] = useState<AdminCampaignRow | null>(null)
  const [actionTarget, setActionTarget] = useState<{
    action: CampaignReviewAction
    row: AdminCampaignRow
  } | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-campaigns:${statusFilter}:${page}:${debouncedSearch}`,
    () =>
      listAdminCampaigns({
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

  const actionCopy: Record<
    CampaignReviewAction,
    {
      title: string
      confirmLabel: string
      reasonLabel: string
      placeholder: string
      tone: 'primary' | 'danger'
      description: string
      requireReason: boolean
    }
  > = {
    approve: {
      title: 'Setujui campaign?',
      confirmLabel: 'Setujui campaign',
      reasonLabel: 'Catatan admin',
      placeholder: '',
      tone: 'primary',
      description:
        'Campaign akan tampil di halaman publik dan dapat menerima donasi setelah disetujui.',
      requireReason: false,
    },
    reject: {
      title: 'Tolak campaign?',
      confirmLabel: 'Tolak campaign',
      reasonLabel: 'Alasan penolakan',
      placeholder: 'Jelaskan alasan penolakan agar penggalang dapat memperbaiki campaign.',
      tone: 'danger',
      description: 'Campaign akan ditolak dan tidak ditampilkan di halaman publik.',
      requireReason: true,
    },
    revision: {
      title: 'Minta revisi campaign?',
      confirmLabel: 'Kirim permintaan revisi',
      reasonLabel: 'Catatan revisi',
      placeholder: 'Sebutkan bagian campaign yang perlu diperbaiki penggalang.',
      tone: 'primary',
      description: 'Penggalang akan menerima catatan revisi dan dapat mengubah campaign.',
      requireReason: true,
    },
    deactivate: {
      title: 'Nonaktifkan campaign?',
      confirmLabel: 'Nonaktifkan campaign',
      reasonLabel: 'Alasan penonaktifan',
      placeholder: 'Jelaskan alasan campaign dinonaktifkan.',
      tone: 'danger',
      description:
        'Campaign yang dinonaktifkan tidak dapat menerima donasi baru. Tindakan ini dapat dibuka kembali berdasarkan kebijakan admin.',
      requireReason: true,
    },
  }

  const handleConfirmAction = async (reason: string) => {
    if (!actionTarget) return
    await reviewAdminCampaign(actionTarget.row.id, actionTarget.action, reason)
    const message: Record<CampaignReviewAction, string> = {
      approve: 'Campaign berhasil disetujui.',
      reject: 'Campaign berhasil ditolak.',
      revision: 'Permintaan revisi campaign berhasil dikirim.',
      deactivate: 'Campaign berhasil dinonaktifkan.',
    }
    pushToast('success', message[actionTarget.action])
    setSelectedRow(null)
    setPage(1)
    reload()
  }

  return (
    <AdminShell title="Tinjau Kampanye" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Tinjau Kampanye"
          description="Periksa campaign yang diajukan penggalang sebelum ditampilkan kepada publik."
        />

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari judul campaign atau penggalang"
              label="Cari campaign"
            />
            <AdminFilterMenu
              panelLabel="Filter status campaign"
              fields={[
                {
                  id: 'status',
                  label: 'Status campaign',
                  value: statusFilter,
                  options: STATUS_OPTIONS,
                  onChange: (value) => {
                    setStatusFilter(value as CampaignStatus)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid admu-table--wide">
              <caption className="sr-only">Daftar campaign DonDu</caption>
              <thead>
                <tr>
                  <th scope="col">Campaign</th>
                  <th scope="col">Penggalang</th>
                  <th scope="col">Target dan terkumpul</th>
                  <th scope="col">Status</th>
                  <th scope="col">Diajukan</th>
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
                    title="Campaign belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && rows.length === 0 && (
                  <AdminTableMessage
                    colSpan={6}
                    title={
                      hasSearch
                        ? 'Tidak ada campaign yang cocok'
                        : statusFilter === 'pending_verification'
                          ? 'Tidak ada campaign yang menunggu'
                          : 'Tidak ada campaign pada filter ini'
                    }
                    text={
                      hasSearch
                        ? 'Coba kata kunci lain atau ubah filter status campaign.'
                        : 'Campaign yang diajukan penggalang akan tampil di sini sesuai statusnya.'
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
                    const progress = Math.min(
                      100,
                      Math.max(0, row.progressPercentage),
                    )
                    return (
                      <tr key={row.id}>
                        <td className="admu-cell">
                          <div className="admu-user">
                            <AdminThumb
                              src={row.posterUrl}
                              alt={`Poster ${row.title}`}
                              wide
                            />
                            <div className="admu-user__text">
                              <p className="admu-cell-title admu-clamp">{row.title}</p>
                              <p className="admu-cell-sub">
                                {row.categoryName ?? 'Tanpa kategori'} ·{' '}
                                {donationTypeLabel(row.donationType)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title">{row.fundraiserName}</p>
                          <p className="admu-cell-sub">{row.fundraiserEmail ?? '-'}</p>
                        </td>
                        <td className="admu-cell">
                          <div className="admu-cell-stack">
                            <p className="admu-cell-title admu-tabular">
                              {formatRupiah(row.collectedAmount)}
                            </p>
                            <p className="admu-cell-sub admu-tabular">
                              dari {formatRupiah(row.targetAmount)} ·{' '}
                              {formatPercent(row.progressPercentage, 1)}
                            </p>
                            <div
                              className="admu-meter"
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.round(progress)}
                              aria-label={`Progres campaign ${row.title}`}
                            >
                              <div
                                className="admu-meter__fill"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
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
            itemLabel="campaign"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi daftar campaign"
          />
        </AdminPanel>
      </div>

      {selectedRow && (
        <CampaignDetailDrawer
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
          onAction={(action, row) => setActionTarget({ action, row })}
          suspended={Boolean(actionTarget)}
        />
      )}

      {actionTarget && (
        <AdminReasonModal
          title={actionCopy[actionTarget.action].title}
          description={
            <>
              {actionCopy[actionTarget.action].description} Campaign{' '}
              <strong>{actionTarget.row.title}</strong>.
            </>
          }
          confirmLabel={actionCopy[actionTarget.action].confirmLabel}
          tone={actionCopy[actionTarget.action].tone}
          requireReason={actionCopy[actionTarget.action].requireReason}
          reasonLabel={actionCopy[actionTarget.action].reasonLabel}
          placeholder={actionCopy[actionTarget.action].placeholder}
          onClose={() => setActionTarget(null)}
          onConfirm={handleConfirmAction}
        />
      )}
    </AdminShell>
  )
}
