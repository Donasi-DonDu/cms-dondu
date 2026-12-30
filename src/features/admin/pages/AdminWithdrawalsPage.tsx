import { useId, useState } from 'react'
import { Eye } from 'lucide-react'

import {
  listAdminWithdrawals,
  verifyAdminWithdrawal,
  type AdminWithdrawalRow,
} from '@/features/admin/api/adminWithdrawalsApi'
import { AdminShell } from '@/features/admin/components/AdminShell'
import {
  AdminDetailGrid,
  AdminDetailItem,
  AdminDetailSection,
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
import { AdminDrawer, AdminModal, AdminReasonModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import {
  formatDateShort,
  formatDateTime,
  formatRupiah,
  getInitials,
} from '@/features/admin/utils/formatters'
import { formatError } from '@/shared/lib/api-client'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 10
const MAX_PROOF_SIZE = 5 * 1024 * 1024

type WithdrawalStatus = '' | 'pending' | 'disbursed' | 'rejected'
type WithdrawalAction = 'disburse' | 'reject'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'disbursed', label: 'Dicairkan' },
  { value: 'rejected', label: 'Ditolak' },
]

const STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: 'Menunggu', tone: 'warning' },
  disbursed: { label: 'Dicairkan', tone: 'success' },
  rejected: { label: 'Ditolak', tone: 'danger' },
}

function statusMeta(status: string) {
  return STATUS_META[status] ?? { label: status || 'Tidak diketahui', tone: 'neutral' as StatusTone }
}

function maskAccountNumber(value: string | null): string {
  if (!value) return '-'
  const compact = value.replace(/\s+/g, '')
  if (compact.length <= 4) return compact
  return `•••• ${compact.slice(-4)}`
}

function isPdfUrl(url: string): boolean {
  return /\.pdf(\?|#|$)/i.test(url)
}

function DisburseModal({
  row,
  onClose,
  onSaved,
}: {
  row: AdminWithdrawalRow
  onClose: () => void
  onSaved: () => void
}) {
  const [reference, setReference] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const referenceId = useId()
  const fileId = useId()

  const handleSubmit = async () => {
    const trimmedReference = reference.trim()
    if (!trimmedReference) {
      setError('Nomor referensi transfer wajib diisi.')
      return
    }
    if (!file) {
      setError('Bukti transfer wajib diunggah.')
      return
    }
    if (file.size > MAX_PROOF_SIZE) {
      setError('Ukuran bukti transfer maksimal 5 MB.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await verifyAdminWithdrawal(row.id, {
        status: 'disbursed',
        transferReference: trimmedReference,
        transferProof: file,
      })
      onSaved()
    } catch (submitError) {
      setError(formatError(submitError))
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title="Cairkan dana penggalang"
      description={
        <>
          Konfirmasi transfer dana untuk campaign{' '}
          <strong>{row.campaignTitle ?? '-'}</strong> setelah bukti transfer diunggah.
        </>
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
            {submitting ? 'Memproses...' : 'Konfirmasi pencairan'}
          </button>
        </>
      }
    >
      <AdminInfoNotice>
        Transfer <strong>{formatRupiah(row.amount)}</strong> ke {row.bankName ?? 'bank tujuan'}{' '}
        {row.bankAccountNumber ?? '-'} a.n. {row.bankAccountHolder ?? row.fundraiserName}.
      </AdminInfoNotice>

      <div className="admu-field">
        <label htmlFor={referenceId} className="admu-field__label">
          Nomor referensi transfer
        </label>
        <input
          id={referenceId}
          type="text"
          className="admu-input"
          value={reference}
          onChange={(event) => {
            setReference(event.target.value)
            if (error) setError('')
          }}
          placeholder="Contoh: TRF-20261229-001"
          disabled={submitting}
        />
        <p className="admu-field__hint">
          Isi sesuai nomor referensi atau ID transaksi dari bank/e-wallet yang digunakan.
        </p>
      </div>

      <div className="admu-field">
        <label htmlFor={fileId} className="admu-field__label">
          Bukti transfer
        </label>
        <input
          id={fileId}
          type="file"
          className="admu-file__input"
          accept="image/*,application/pdf"
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null
            setFile(selected)
            if (error) setError('')
          }}
          disabled={submitting}
        />
        {file && (
          <p className="admu-cell-sub">
            File terpilih: {file.name} (
            {file.size >= 1024 * 1024
              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
              : `${Math.max(1, Math.round(file.size / 1024))} KB`}
            )
          </p>
        )}
        <p className="admu-field__hint">
          Format gambar atau PDF, maksimal 5 MB. Bukti transfer hanya dapat dilihat oleh admin.
        </p>
      </div>

      {error && (
        <p className="admu-form-error" role="alert">
          {error}
        </p>
      )}
    </AdminModal>
  )
}

function WithdrawalDetailDrawer({
  row,
  onClose,
  onAction,
  suspended,
}: {
  row: AdminWithdrawalRow
  onClose: () => void
  onAction: (action: WithdrawalAction, row: AdminWithdrawalRow) => void
  suspended: boolean
}) {
  const meta = statusMeta(row.status)
  const actionable = row.status === 'pending'
  const imageProofs = row.transferProofUrls.filter((url) => !isPdfUrl(url))
  const pdfProofs = row.transferProofUrls.filter(isPdfUrl)
  const insufficientBalance =
    row.campaignAvailableBalance !== null && row.campaignAvailableBalance < row.amount

  return (
    <AdminDrawer
      title={row.fundraiserName}
      eyebrow="Pencairan dana"
      meta={`ID pengajuan ${row.id}`}
      badges={<AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>}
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
              className="admu-btn admu-btn--primary"
              onClick={() => onAction('disburse', row)}
            >
              Cairkan dana
            </button>
          </div>
        ) : (
          <p className="admu-drawer__note">
            {row.status === 'disbursed'
              ? 'Pencairan sudah diproses dan bukti transfer tercatat.'
              : 'Permintaan pencairan ini sudah ditolak.'}
          </p>
        )
      }
    >
      <AdminDetailSection title="Ringkasan pencairan">
        <AdminDetailGrid>
          <AdminDetailItem label="Nominal pencairan">
            <span className="admu-strong">{formatRupiah(row.amount)}</span>
          </AdminDetailItem>
          <AdminDetailItem label="Status">
            <AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>
          </AdminDetailItem>
          <AdminDetailItem label="Diajukan pada">
            {formatDateTime(row.createdAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Ditinjau pada">
            {formatDateTime(row.reviewedAt)}
          </AdminDetailItem>
          {row.campaignAvailableBalance !== null && (
            <AdminDetailItem label="Saldo campaign saat ini">
              {formatRupiah(row.campaignAvailableBalance)}
            </AdminDetailItem>
          )}
          {row.transferReference && (
            <AdminDetailItem label="Nomor referensi transfer">
              {row.transferReference}
            </AdminDetailItem>
          )}
        </AdminDetailGrid>

        {actionable && insufficientBalance && row.campaignAvailableBalance !== null && (
          <AdminInfoNotice tone="warning">
            Saldo campaign saat ini ({formatRupiah(row.campaignAvailableBalance)}) lebih kecil
            dari nominal yang diminta ({formatRupiah(row.amount)}). Periksa kembali sebelum
            mencairkan dana.
          </AdminInfoNotice>
        )}

        {row.purposeNote && (
          <>
            <p className="admu-cell-sub">Catatan tujuan penggunaan dana</p>
            <p className="admu-text-block">{row.purposeNote}</p>
          </>
        )}
      </AdminDetailSection>

      <AdminDetailSection title="Penggalang dan campaign">
        <AdminDetailGrid>
          <AdminDetailItem label="Nama penggalang">{row.fundraiserName}</AdminDetailItem>
          <AdminDetailItem label="Email">{row.fundraiserEmail ?? '-'}</AdminDetailItem>
          <AdminDetailItem label="Campaign">{row.campaignTitle ?? '-'}</AdminDetailItem>
          <AdminDetailItem label="ID campaign">{row.campaignId ?? '-'}</AdminDetailItem>
        </AdminDetailGrid>
      </AdminDetailSection>

      <AdminDetailSection title="Rekening tujuan">
        <AdminDetailGrid>
          <AdminDetailItem label="Nama bank">{row.bankName ?? '-'}</AdminDetailItem>
          <AdminDetailItem label="Nomor rekening">
            <span className="admu-tabular">{row.bankAccountNumber ?? '-'}</span>
          </AdminDetailItem>
          <AdminDetailItem label="Nama pemilik rekening">
            {row.bankAccountHolder ?? '-'}
          </AdminDetailItem>
        </AdminDetailGrid>
        <AdminInfoNotice>
          Pastikan nama pemilik rekening sesuai dengan identitas penggalang yang sudah
          terverifikasi sebelum melakukan transfer.
        </AdminInfoNotice>
      </AdminDetailSection>

      {row.transferProofUrls.length > 0 && (
        <AdminDetailSection title="Bukti transfer">
          {imageProofs.length > 0 && (
            <div className="admu-gallery">
              {imageProofs.map((url, index) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Buka bukti transfer ${index + 1} di tab baru`}
                >
                  <img
                    src={url}
                    alt={`Bukti transfer ${index + 1} untuk ${row.fundraiserName}`}
                    className="admu-gallery__item"
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
          )}
          {pdfProofs.length > 0 && (
            <div className="admu-role-list">
              {pdfProofs.map((url, index) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="admu-btn admu-btn--quiet admu-btn--sm"
                >
                  Buka dokumen bukti transfer {index + 1} (PDF)
                </a>
              ))}
            </div>
          )}
        </AdminDetailSection>
      )}

      {(row.adminNotes || row.rejectionReason) && (
        <AdminDetailSection title="Catatan admin">
          {row.adminNotes && <p className="admu-text-block">{row.adminNotes}</p>}
          {row.rejectionReason && (
            <AdminInfoNotice tone="warning">
              Alasan penolakan: {row.rejectionReason}
            </AdminInfoNotice>
          )}
        </AdminDetailSection>
      )}
    </AdminDrawer>
  )
}

export default function AdminWithdrawalsPage() {
  const { pushToast } = useAdminSimulation()
  const [statusFilter, setStatusFilter] = useState<WithdrawalStatus>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedRow, setSelectedRow] = useState<AdminWithdrawalRow | null>(null)
  const [actionTarget, setActionTarget] = useState<{
    action: WithdrawalAction
    row: AdminWithdrawalRow
  } | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-withdrawals:${statusFilter}:${page}:${debouncedSearch}`,
    () =>
      listAdminWithdrawals({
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

  const handleAfterAction = (message: string) => {
    pushToast('success', message)
    setActionTarget(null)
    setSelectedRow(null)
    setPage(1)
    reload()
  }

  const handleReject = async (reason: string) => {
    if (!actionTarget) return
    await verifyAdminWithdrawal(actionTarget.row.id, {
      status: 'rejected',
      adminNotes: reason,
    })
    handleAfterAction('Permintaan pencairan dana berhasil ditolak.')
  }

  return (
    <AdminShell title="Pencairan Dana" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Pencairan Dana"
          description="Tinjau permintaan pencairan dana penggalang dan unggah bukti transfer setelah dana dikirim."
        />

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nama penggalang atau campaign"
              label="Cari permintaan pencairan dana"
            />
            <AdminFilterMenu
              panelLabel="Filter status pencairan dana"
              fields={[
                {
                  id: 'status',
                  label: 'Status pencairan',
                  value: statusFilter,
                  options: STATUS_OPTIONS,
                  onChange: (value) => {
                    setStatusFilter(value as WithdrawalStatus)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid admu-table--xwide">
              <caption className="sr-only">Daftar permintaan pencairan dana</caption>
              <thead>
                <tr>
                  <th scope="col">Penggalang</th>
                  <th scope="col">Campaign</th>
                  <th scope="col">Nominal</th>
                  <th scope="col">Rekening tujuan</th>
                  <th scope="col">Status</th>
                  <th scope="col">Diajukan</th>
                  <th scope="col" className="admu-col-actions">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {isInitialLoading && <AdminSkeletonRows columns={7} />}

                {status === 'error' && (
                  <AdminTableMessage
                    colSpan={7}
                    tone="error"
                    title="Permintaan pencairan belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && rows.length === 0 && (
                  <AdminTableMessage
                    colSpan={7}
                    title={
                      hasSearch
                        ? 'Tidak ada permintaan pencairan yang cocok'
                        : statusFilter === 'pending'
                          ? 'Tidak ada permintaan pencairan yang menunggu'
                          : 'Tidak ada permintaan pencairan pada filter ini'
                    }
                    text={
                      hasSearch
                        ? 'Coba kata kunci lain atau ubah filter status pencairan.'
                        : 'Permintaan pencairan dari penggalang akan tampil di sini sesuai statusnya.'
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
                              {getInitials(row.fundraiserName)}
                            </span>
                            <div className="admu-user__text">
                              <p className="admu-cell-title">{row.fundraiserName}</p>
                              <p className="admu-cell-sub">{row.fundraiserEmail ?? '-'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title admu-clamp">
                            {row.campaignTitle ?? '-'}
                          </p>
                        </td>
                        <td className="admu-cell admu-nowrap admu-tabular">
                          <p className="admu-cell-title">{formatRupiah(row.amount)}</p>
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title admu-nowrap">
                            {row.bankName ?? '-'}
                          </p>
                          <p className="admu-cell-sub admu-nowrap admu-tabular">
                            {maskAccountNumber(row.bankAccountNumber)}
                          </p>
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
            itemLabel="permintaan pencairan"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi pencairan dana"
          />
        </AdminPanel>
      </div>

      {selectedRow && (
        <WithdrawalDetailDrawer
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
          onAction={(action, row) => setActionTarget({ action, row })}
          suspended={Boolean(actionTarget)}
        />
      )}

      {actionTarget?.action === 'disburse' && (
        <DisburseModal
          row={actionTarget.row}
          onClose={() => setActionTarget(null)}
          onSaved={() => handleAfterAction('Pencairan dana berhasil dikonfirmasi.')}
        />
      )}

      {actionTarget?.action === 'reject' && (
        <AdminReasonModal
          title="Tolak permintaan pencairan?"
          description={
            <>
              Permintaan pencairan <strong>{formatRupiah(actionTarget.row.amount)}</strong> dari{' '}
              <strong>{actionTarget.row.fundraiserName}</strong> akan ditolak.
            </>
          }
          confirmLabel="Tolak pencairan"
          tone="danger"
          reasonLabel="Alasan penolakan"
          placeholder="Jelaskan alasan penolakan agar penggalang dapat memperbaiki pengajuannya."
          onClose={() => setActionTarget(null)}
          onConfirm={handleReject}
        />
      )}
    </AdminShell>
  )
}
