import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Eye, RefreshCw, XCircle } from 'lucide-react'

import {
  fetchVerificationKtpBlob,
  getAdminVerificationDetail,
  listAdminVerifications,
  verifyFundraiserApplication,
  type AdminVerificationRow,
} from '@/features/admin/api/adminVerificationApi'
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
  type StatusTone,
} from '@/features/admin/components/console/AdminConsole'
import { AdminFilterMenu } from '@/features/admin/components/console/AdminFilterMenu'
import { AdminDrawer, AdminReasonModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import { formatDateTime, formatPercent, getInitials } from '@/features/admin/utils/formatters'
import { formatError } from '@/shared/lib/api-client'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 10

type ReviewStatus = '' | 'pending' | 'revision_needed' | 'approved' | 'rejected'
type ReviewAction = 'approve' | 'reject' | 'revision'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'revision_needed', label: 'Perlu revisi' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
]

function statusMeta(status: string): { label: string; tone: StatusTone } {
  switch (status) {
    case 'approved':
      return { label: 'Disetujui', tone: 'success' }
    case 'rejected':
      return { label: 'Ditolak', tone: 'danger' }
    case 'revision_needed':
      return { label: 'Perlu revisi', tone: 'info' }
    case 'pending':
    case 'pending_verification':
      return { label: 'Menunggu', tone: 'warning' }
    default:
      return { label: status || 'Tidak diketahui', tone: 'neutral' }
  }
}

function isActionable(status: string): boolean {
  return status === 'pending' || status === 'pending_verification' || status === 'revision_needed'
}

function faceMatchMeta(row: AdminVerificationRow): { label: string; tone: StatusTone; matched: boolean | null } {
  if (row.faceMatched === null) {
    return { label: 'Belum diperiksa', tone: 'neutral', matched: null }
  }
  const scoreText =
    row.similarityScore !== null
      ? ` (${formatPercent(row.similarityScore <= 1 ? row.similarityScore * 100 : row.similarityScore, 1)})`
      : ''
  if (row.faceMatched) {
    return { label: `Cocok${scoreText}`, tone: 'success', matched: true }
  }
  return { label: `Tidak cocok${scoreText}`, tone: 'danger', matched: false }
}

function FaceMatchCell({ row }: { row: AdminVerificationRow }) {
  const meta = faceMatchMeta(row)
  return (
    <span className={`admu-verification admu-verification--${meta.matched === true ? 'verified' : meta.matched === false ? 'rejected' : 'not_applicable'}`}>
      {meta.matched === true && <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />}
      {meta.matched === false && <XCircle size={14} strokeWidth={2} aria-hidden="true" />}
      {meta.matched === null && <Circle size={14} strokeWidth={2} aria-hidden="true" />}
      {meta.label}
    </span>
  )
}

function boolLabel(value: boolean | null): string {
  if (value === null) return 'Belum diperiksa'
  return value ? 'Terdeteksi' : 'Tidak terdeteksi'
}

function VerificationDetailDrawer({
  row,
  onClose,
  onAction,
  suspended,
}: {
  row: AdminVerificationRow
  onClose: () => void
  onAction: (action: ReviewAction, row: AdminVerificationRow) => void
  suspended: boolean
}) {
  const { data: detail, status, error, reload } = useAdminQuery(
    `verification-detail:${row.id}`,
    () => getAdminVerificationDetail(row.id),
  )
  const [ktpState, setKtpState] = useState<{
    status: 'loading' | 'ready' | 'error'
    url: string | null
    error: string
  }>({ status: 'loading', url: null, error: '' })
  const [ktpRetry, setKtpRetry] = useState(0)

  useEffect(() => {
    let active = true
    let objectUrl: string | null = null
    setKtpState({ status: 'loading', url: null, error: '' })

    fetchVerificationKtpBlob(row.id).then(
      (blob) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setKtpState({ status: 'ready', url: objectUrl, error: '' })
      },
      (ktpError: unknown) => {
        if (!active) return
        setKtpState({ status: 'error', url: null, error: formatError(ktpError) })
      },
    )

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [row.id, ktpRetry])

  const statusInfo = statusMeta(detail?.status ?? row.status)
  const actionable = isActionable(detail?.status ?? row.status)

  return (
    <AdminDrawer
      title={detail?.fullName ?? row.applicantName}
      eyebrow="Verifikasi penggalang"
      meta={`${detail?.applicationNumber ?? row.applicationNumber} · ${detail?.email ?? row.email}`}
      badges={<AdminStatusPill tone={statusInfo.tone}>{statusInfo.label}</AdminStatusPill>}
      onClose={onClose}
      suspended={suspended}
      wide
      footer={
        actionable ? (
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
          </div>
        ) : (
          <p className="admu-drawer__note">Pengajuan ini sudah selesai ditinjau.</p>
        )
      }
    >
      {status === 'loading' && <AdminDetailSkeleton />}

      {status === 'error' && (
        <div className="admu-state" role="alert">
          <h3 className="admu-state__title">Detail pengajuan belum bisa dimuat</h3>
          <p className="admu-state__text">{error}</p>
          <button type="button" className="admu-btn admu-btn--quiet" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      )}

      {status === 'success' && detail && (
        <>
          <AdminDetailSection title="Dokumen KTP">
            <div className="admu-ktp-frame">
              {ktpState.status === 'loading' && (
                <span className="admu-cell-sub" role="status">
                  Memuat dokumen KTP...
                </span>
              )}
              {ktpState.status === 'error' && (
                <div className="admu-state admu-state--compact">
                  <p className="admu-state__text">{ktpState.error}</p>
                  <button
                    type="button"
                    className="admu-btn admu-btn--quiet admu-btn--sm"
                    onClick={() => setKtpRetry((value) => value + 1)}
                  >
                    Muat ulang KTP
                  </button>
                </div>
              )}
              {ktpState.status === 'ready' && ktpState.url && (
                <img src={ktpState.url} alt={`Dokumen KTP ${detail.fullName}`} />
              )}
            </div>
            {ktpState.status === 'ready' && ktpState.url && (
              <a
                href={ktpState.url}
                target="_blank"
                rel="noreferrer"
                className="admu-text-btn"
              >
                Buka dokumen di tab baru
              </a>
            )}
          </AdminDetailSection>

          <AdminDetailSection title="Data pemohon">
            <AdminDetailGrid>
              <AdminDetailItem label="Nama lengkap">{detail.fullName}</AdminDetailItem>
              <AdminDetailItem label="NIK">{detail.nik}</AdminDetailItem>
              <AdminDetailItem label="Email">{detail.email}</AdminDetailItem>
              <AdminDetailItem label="Nomor telepon">{detail.phone ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Tempat lahir">{detail.birthPlace ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Tanggal lahir">{detail.birthDate ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Jenis kelamin">{detail.gender ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Alamat KTP">{detail.address ?? '-'}</AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          <AdminDetailSection title="Rekening pencairan">
            <AdminDetailGrid>
              <AdminDetailItem label="Nama bank">{detail.bankName ?? '-'}</AdminDetailItem>
              <AdminDetailItem label="Nomor rekening">
                {detail.bankAccountNumber ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Nama pemilik rekening">
                {detail.bankAccountHolder ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Diajukan pada">
                {formatDateTime(detail.submittedAt)}
              </AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          <AdminDetailSection title="Hasil pemeriksaan KYC">
            <AdminDetailGrid columns={3}>
              <AdminDetailItem label="Kecocokan wajah">
                {detail.faceMatched === null
                  ? 'Belum diperiksa'
                  : detail.faceMatched
                    ? 'Cocok'
                    : 'Tidak cocok'}
              </AdminDetailItem>
              <AdminDetailItem label="Skor kemiripan">
                {detail.similarityScore === null
                  ? '-'
                  : formatPercent(
                      detail.similarityScore <= 1
                        ? detail.similarityScore * 100
                        : detail.similarityScore,
                      1,
                    )}
              </AdminDetailItem>
              <AdminDetailItem label="Wajah di KTP">
                {boolLabel(detail.faceDetectedKtp)}
              </AdminDetailItem>
              <AdminDetailItem label="Wajah di selfie">
                {boolLabel(detail.faceDetectedSelfie)}
              </AdminDetailItem>
            </AdminDetailGrid>
            {detail.checklist.length > 0 && (
              <ul className="admu-checklist">
                {detail.checklist.map((item) => (
                  <li
                    key={item.key}
                    className={`admu-checklist__item ${item.done ? 'admu-checklist__item--done' : 'admu-checklist__item--todo'}`}
                  >
                    {item.done ? (
                      <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Circle size={15} strokeWidth={2} aria-hidden="true" />
                    )}
                    {item.label}
                  </li>
                ))}
              </ul>
            )}
            {detail.kycNotes && (
              <p className="admu-text-block">Catatan KYC: {detail.kycNotes}</p>
            )}
          </AdminDetailSection>

          {(detail.adminNotes || detail.rejectionReason) && (
            <AdminDetailSection title="Catatan admin">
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

export default function AdminFundraiserVerificationPage() {
  const { pushToast } = useAdminSimulation()
  const [statusFilter, setStatusFilter] = useState<ReviewStatus>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedRow, setSelectedRow] = useState<AdminVerificationRow | null>(null)
  const [actionTarget, setActionTarget] = useState<{
    action: ReviewAction
    row: AdminVerificationRow
  } | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-verification:${statusFilter}:${page}:${debouncedSearch}`,
    () =>
      listAdminVerifications({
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
    ReviewAction,
    {
      title: string
      confirmLabel: string
      reasonLabel: string
      placeholder: string
      tone: 'primary' | 'danger'
      description: string
    }
  > = {
    approve: {
      title: 'Setujui pengajuan penggalang?',
      confirmLabel: 'Setujui pengajuan',
      reasonLabel: 'Catatan admin',
      placeholder: 'Opsional. Tambahkan catatan internal bila diperlukan.',
      tone: 'primary',
      description:
        'Penggalang akan mendapatkan akses untuk membuat dan mengelola kampanye di DonDu setelah disetujui.',
    },
    reject: {
      title: 'Tolak pengajuan penggalang?',
      confirmLabel: 'Tolak pengajuan',
      reasonLabel: 'Alasan penolakan',
      placeholder: 'Jelaskan alasan penolakan agar penggalang dapat memahaminya.',
      tone: 'danger',
      description:
        'Pengajuan akan ditolak dan penggalang tidak dapat mengajukan ulang tanpa menghubungi admin.',
    },
    revision: {
      title: 'Minta revisi pengajuan?',
      confirmLabel: 'Kirim permintaan revisi',
      reasonLabel: 'Catatan revisi',
      placeholder: 'Sebutkan data atau dokumen yang perlu diperbaiki penggalang.',
      tone: 'primary',
      description:
        'Penggalang akan menerima status perlu revisi beserta catatan yang Anda tuliskan.',
    },
  }

  const handleConfirmAction = async (reason: string) => {
    if (!actionTarget) return
    await verifyFundraiserApplication(actionTarget.row.id, actionTarget.action, reason)
    const successMessage =
      actionTarget.action === 'approve'
        ? 'Pengajuan penggalang berhasil disetujui.'
        : actionTarget.action === 'reject'
          ? 'Pengajuan penggalang berhasil ditolak.'
          : 'Permintaan revisi berhasil dikirim.'
    pushToast('success', successMessage)
    setSelectedRow(null)
    reload()
  }

  return (
    <AdminShell title="Verifikasi Penggalang" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Verifikasi Penggalang"
          description="Tinjau pengajuan penggalang dana, periksa KTP dan rekening, lalu putuskan hasil verifikasinya."
        />

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nama, email, atau nomor pengajuan"
              label="Cari pengajuan verifikasi penggalang"
            />
            <AdminFilterMenu
              panelLabel="Filter status verifikasi penggalang"
              fields={[
                {
                  id: 'status',
                  label: 'Status verifikasi',
                  value: statusFilter,
                  options: STATUS_OPTIONS,
                  onChange: (value) => {
                    setStatusFilter(value as ReviewStatus)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid">
              <caption className="sr-only">Daftar pengajuan verifikasi penggalang</caption>
              <thead>
                <tr>
                  <th scope="col">Pemohon</th>
                  <th scope="col">NIK</th>
                  <th scope="col">Kecocokan wajah</th>
                  <th scope="col">Tanggal pengajuan</th>
                  <th scope="col">Status</th>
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
                    title="Pengajuan verifikasi belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && rows.length === 0 && (
                  <AdminTableMessage
                    colSpan={6}
                    title={
                      hasSearch
                        ? 'Tidak ada pengajuan yang cocok'
                        : statusFilter === 'pending'
                          ? 'Tidak ada pengajuan yang menunggu'
                          : 'Tidak ada pengajuan pada filter ini'
                    }
                    text={
                      hasSearch
                        ? 'Coba kata kunci lain atau ubah filter status verifikasi.'
                        : 'Pengajuan penggalang baru akan tampil di sini setelah dikirim oleh pengguna.'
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
                            <span className="admu-avatar" aria-hidden="true">
                              {getInitials(row.applicantName)}
                            </span>
                            <div className="admu-user__text">
                              <p className="admu-cell-title">{row.applicantName}</p>
                              <p className="admu-cell-sub">{row.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="admu-cell admu-nowrap admu-tabular">{row.nikMasked}</td>
                        <td className="admu-cell">
                          <FaceMatchCell row={row} />
                        </td>
                        <td className="admu-cell admu-nowrap">
                          {formatDateTime(row.submittedAt)}
                        </td>
                        <td className="admu-cell">
                          <AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>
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
            itemLabel="pengajuan"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi verifikasi penggalang"
          />
        </AdminPanel>
      </div>

      {selectedRow && (
        <VerificationDetailDrawer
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
              {actionCopy[actionTarget.action].description} Pengajuan atas nama{' '}
              <strong>{actionTarget.row.applicantName}</strong>.
            </>
          }
          confirmLabel={actionCopy[actionTarget.action].confirmLabel}
          tone={actionCopy[actionTarget.action].tone}
          requireReason={actionTarget.action !== 'approve'}
          reasonLabel={actionCopy[actionTarget.action].reasonLabel}
          placeholder={actionCopy[actionTarget.action].placeholder}
          onClose={() => setActionTarget(null)}
          onConfirm={handleConfirmAction}
        />
      )}
    </AdminShell>
  )
}
