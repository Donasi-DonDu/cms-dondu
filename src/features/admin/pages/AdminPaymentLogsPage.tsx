import { useState } from 'react'
import { Eye } from 'lucide-react'

import {
  listAdminPaymentLogs,
  type AdminPaymentLogRow,
} from '@/features/admin/api/adminPaymentLogsApi'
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
import { AdminModal } from '@/features/admin/components/console/AdminModal'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import { formatDateTime } from '@/features/admin/utils/formatters'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 15

type WebhookStatus = '' | 'processed' | 'received' | 'pending' | 'failed'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'processed', label: 'Diproses' },
  { value: 'received', label: 'Diterima' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'failed', label: 'Gagal' },
]

const WEBHOOK_META: Record<string, { label: string; tone: StatusTone }> = {
  processed: { label: 'Diproses', tone: 'success' },
  success: { label: 'Berhasil', tone: 'success' },
  received: { label: 'Diterima', tone: 'info' },
  pending: { label: 'Menunggu', tone: 'warning' },
  failed: { label: 'Gagal', tone: 'danger' },
  error: { label: 'Gagal', tone: 'danger' },
}

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  bank_transfer: 'Transfer bank',
  virtual_account: 'Virtual account',
  va: 'Virtual account',
  qris: 'QRIS',
  gopay: 'GoPay',
  shopeepay: 'ShopeePay',
  credit_card: 'Kartu kredit',
  echannel: 'Mandiri bill',
}

const TRANSACTION_STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  paid: { label: 'Berhasil', tone: 'success' },
  settlement: { label: 'Berhasil', tone: 'success' },
  capture: { label: 'Berhasil', tone: 'success' },
  pending: { label: 'Menunggu', tone: 'warning' },
  failed: { label: 'Gagal', tone: 'danger' },
  deny: { label: 'Ditolak', tone: 'danger' },
  cancel: { label: 'Dibatalkan', tone: 'danger' },
  expire: { label: 'Kedaluwarsa', tone: 'neutral' },
  expired: { label: 'Kedaluwarsa', tone: 'neutral' },
}

const SENSITIVE_KEY_PATTERN = /(secret|server_key|api_key|signature|token|password|private)/i

function webhookMeta(status: string) {
  return WEBHOOK_META[status] ?? { label: status || 'Tidak diketahui', tone: 'neutral' as StatusTone }
}

function transactionMeta(status: string | null) {
  if (!status) return null
  return (
    TRANSACTION_STATUS_META[status] ?? {
      label: status.replace(/_/g, ' '),
      tone: 'neutral' as StatusTone,
    }
  )
}

function paymentMethodLabel(method: string | null): string {
  if (!method) return '-'
  const normalized = method.toLowerCase()
  return (
    PAYMENT_METHOD_LABEL[normalized] ??
    normalized.replace(/[_-]+/g, ' ').replace(/^./, (char) => char.toUpperCase())
  )
}

function sanitizePayload(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => sanitizePayload(entry))
  if (typeof value === 'object' && value !== null) {
    const result: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      result[key] = SENSITIVE_KEY_PATTERN.test(key) ? '[disembunyikan]' : sanitizePayload(entry)
    }
    return result
  }
  return value
}

function PaymentLogDetailModal({
  row,
  onClose,
}: {
  row: AdminPaymentLogRow
  onClose: () => void
}) {
  const webhook = webhookMeta(row.webhookStatus)
  const transaction = transactionMeta(row.transactionStatus)
  const safePayload = JSON.stringify(sanitizePayload(row.raw), null, 2)

  return (
    <AdminModal
      title="Detail log pembayaran"
      description={
        <>
          Log callback untuk transaksi <strong>{row.transactionCode}</strong>.
        </>
      }
      size="wide"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="admu-btn admu-btn--primary"
          onClick={onClose}
          data-autofocus
        >
          Tutup
        </button>
      }
    >
      <AdminDetailSection title="Informasi log">
        <AdminDetailGrid>
          <AdminDetailItem label="Kode transaksi">{row.transactionCode}</AdminDetailItem>
          <AdminDetailItem label="Referensi gateway">
            {row.gatewayReference ?? '-'}
          </AdminDetailItem>
          <AdminDetailItem label="Metode pembayaran">
            {paymentMethodLabel(row.paymentMethod)}
          </AdminDetailItem>
          <AdminDetailItem label="Diterima pada">
            {formatDateTime(row.receivedAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Status webhook">
            <AdminStatusPill tone={webhook.tone}>{webhook.label}</AdminStatusPill>
          </AdminDetailItem>
          <AdminDetailItem label="Status transaksi">
            {transaction ? (
              <AdminStatusPill tone={transaction.tone}>{transaction.label}</AdminStatusPill>
            ) : (
              '-'
            )}
          </AdminDetailItem>
        </AdminDetailGrid>
      </AdminDetailSection>

      <AdminDetailSection title="Payload log">
        <AdminInfoNotice>
          Kredensial sensitif seperti signature, token, dan secret disembunyikan sebelum
          ditampilkan.
        </AdminInfoNotice>
        <pre className="admu-pre" tabIndex={0} aria-label="Payload log pembayaran">
          {safePayload}
        </pre>
      </AdminDetailSection>
    </AdminModal>
  )
}

export default function AdminPaymentLogsPage() {
  const [statusFilter, setStatusFilter] = useState<WebhookStatus>('')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedRow, setSelectedRow] = useState<AdminPaymentLogRow | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-payment-logs:${statusFilter}:${page}:${debouncedSearch}`,
    () =>
      listAdminPaymentLogs({
        webhookStatus: statusFilter || undefined,
        transactionCode: debouncedSearch || undefined,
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

  return (
    <AdminShell title="Riwayat Pembayaran" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Riwayat Pembayaran"
          description="Pantau log callback payment gateway untuk memastikan status pembayaran donasi tercatat dengan benar."
        />

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari kode transaksi"
              label="Cari kode transaksi"
            />
            <AdminFilterMenu
              panelLabel="Filter status webhook pembayaran"
              fields={[
                {
                  id: 'status',
                  label: 'Status webhook',
                  value: statusFilter,
                  options: STATUS_OPTIONS,
                  onChange: (value) => {
                    setStatusFilter(value as WebhookStatus)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid admu-table--wide">
              <caption className="sr-only">Daftar log pembayaran DonDu</caption>
              <thead>
                <tr>
                  <th scope="col">Transaksi</th>
                  <th scope="col">Metode pembayaran</th>
                  <th scope="col">Status webhook</th>
                  <th scope="col">Status transaksi</th>
                  <th scope="col">Diterima</th>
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
                    title="Riwayat pembayaran belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && rows.length === 0 && (
                  <AdminTableMessage
                    colSpan={6}
                    title={
                      hasSearch
                        ? 'Tidak ada log yang cocok'
                        : 'Belum ada log pembayaran'
                    }
                    text={
                      hasSearch
                        ? 'Periksa kembali kode transaksi atau ubah filter status webhook.'
                        : 'Callback dari payment gateway akan tercatat di sini setelah transaksi berjalan.'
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
                    const webhook = webhookMeta(row.webhookStatus)
                    const transaction = transactionMeta(row.transactionStatus)
                    return (
                      <tr key={row.id}>
                        <td className="admu-cell">
                          <div className="admu-cell-stack">
                            <p className="admu-cell-title admu-nowrap">
                              {row.transactionCode}
                            </p>
                            <p className="admu-cell-sub admu-nowrap">
                              {row.gatewayReference ?? 'Tanpa referensi gateway'}
                            </p>
                          </div>
                        </td>
                        <td className="admu-cell admu-nowrap">
                          {paymentMethodLabel(row.paymentMethod)}
                        </td>
                        <td className="admu-cell">
                          <AdminStatusPill tone={webhook.tone}>{webhook.label}</AdminStatusPill>
                        </td>
                        <td className="admu-cell">
                          {transaction ? (
                            <AdminStatusPill tone={transaction.tone}>
                              {transaction.label}
                            </AdminStatusPill>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="admu-cell admu-nowrap">
                          {formatDateTime(row.receivedAt)}
                        </td>
                        <td className="admu-cell admu-col-actions">
                          <button
                            type="button"
                            className="admu-btn admu-btn--quiet admu-btn--sm"
                            onClick={() => setSelectedRow(row)}
                          >
                            <Eye size={14} strokeWidth={1.9} aria-hidden="true" />
                            Detail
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
            itemLabel="log pembayaran"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi riwayat pembayaran"
          />
        </AdminPanel>
      </div>

      {selectedRow && (
        <PaymentLogDetailModal row={selectedRow} onClose={() => setSelectedRow(null)} />
      )}
    </AdminShell>
  )
}
