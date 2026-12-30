import { useState } from 'react'
import {
  CheckCircle2,
  Clock3,
  Eye,
  ReceiptText,
  RefreshCw,
  Wallet,
} from 'lucide-react'

import {
  getAdminMoneyDonationDetail,
  listAdminMoneyDonations,
  type AdminMoneyDonation,
  type AdminMoneyDonationSummary,
} from '@/features/admin/api/adminMoneyDonationsApi'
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
  AdminStatGrid,
  AdminStatusPill,
  AdminTableMessage,
  type AdminStatItem,
  type StatusTone,
} from '@/features/admin/components/console/AdminConsole'
import { AdminFilterMenu } from '@/features/admin/components/console/AdminFilterMenu'
import { AdminDrawer } from '@/features/admin/components/console/AdminModal'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import {
  formatDateShort,
  formatDateTime,
  formatNumber,
  formatRupiah,
} from '@/features/admin/utils/formatters'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 10

type PaymentStatus = '' | 'pending' | 'paid' | 'failed' | 'expired'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'paid', label: 'Berhasil' },
  { value: 'failed', label: 'Gagal' },
  { value: 'expired', label: 'Kedaluwarsa' },
]

const PAYMENT_STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: 'Menunggu pembayaran', tone: 'warning' },
  paid: { label: 'Berhasil', tone: 'success' },
  failed: { label: 'Gagal', tone: 'danger' },
  expired: { label: 'Kedaluwarsa', tone: 'neutral' },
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
  permata_va: 'Permata VA',
  bca_va: 'BCA VA',
  bni_va: 'BNI VA',
  bri_va: 'BRI VA',
}

function paymentStatusMeta(status: string) {
  return (
    PAYMENT_STATUS_META[status] ?? {
      label: status || 'Tidak diketahui',
      tone: 'neutral' as StatusTone,
    }
  )
}

function paymentMethodLabel(method: string): string {
  if (!method || method === '-') return '-'
  const normalized = method.toLowerCase()
  return (
    PAYMENT_METHOD_LABEL[normalized] ??
    normalized
      .replace(/[_-]+/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  )
}

function buildSummaryItems(summary: AdminMoneyDonationSummary): AdminStatItem[] {
  const attentionCount = summary.pendingCount + summary.failedCount + summary.expiredCount
  return [
    {
      label: 'Total transaksi',
      value: formatNumber(summary.transactionCount),
      hint: `${formatNumber(summary.paidCount)} berhasil · ${formatNumber(summary.pendingCount)} menunggu`,
      icon: ReceiptText,
    },
    {
      label: 'Total nominal donasi',
      value: formatRupiah(summary.totalAmount),
      hint: summary.fromApi
        ? 'Sesuai filter yang sedang aktif'
        : 'Dihitung dari transaksi pada halaman ini',
      icon: Wallet,
    },
    {
      label: 'Donasi berhasil',
      value: formatRupiah(summary.paidAmount),
      hint: `${formatNumber(summary.paidCount)} transaksi lunas`,
      icon: CheckCircle2,
    },
    {
      label: 'Perlu perhatian',
      value: formatNumber(attentionCount),
      hint: `${formatNumber(summary.pendingCount)} menunggu · ${formatNumber(summary.failedCount)} gagal · ${formatNumber(summary.expiredCount)} kedaluwarsa`,
      icon: Clock3,
    },
  ]
}

function MoneyDonationDetailDrawer({
  row,
  onClose,
}: {
  row: AdminMoneyDonation
  onClose: () => void
}) {
  const { data: detail, status, error, reload } = useAdminQuery(
    `money-donation-detail:${row.id}`,
    () => getAdminMoneyDonationDetail(row.id),
  )
  const meta = paymentStatusMeta(detail?.paymentStatus ?? row.paymentStatus)

  return (
    <AdminDrawer
      title={detail?.transactionCode ?? row.transactionCode}
      eyebrow="Detail donasi uang"
      meta={`ID transaksi ${row.id}`}
      badges={<AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>}
      onClose={onClose}
      wide
    >
      {status === 'loading' && <AdminDetailSkeleton />}

      {status === 'error' && (
        <div className="admu-state" role="alert">
          <h3 className="admu-state__title">Detail donasi uang belum bisa dimuat</h3>
          <p className="admu-state__text">{error}</p>
          <button type="button" className="admu-btn admu-btn--quiet" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      )}

      {status === 'success' && detail && (
        <>
          <AdminDetailSection title="Informasi transaksi">
            <AdminDetailGrid>
              <AdminDetailItem label="Kode transaksi">
                {detail.transactionCode}
              </AdminDetailItem>
              <AdminDetailItem label="Status pembayaran">
                <AdminStatusPill tone={meta.tone}>{meta.label}</AdminStatusPill>
              </AdminDetailItem>
              <AdminDetailItem label="Dibuat pada">
                {formatDateTime(detail.createdAt)}
              </AdminDetailItem>
              <AdminDetailItem label="Dibayar pada">
                {formatDateTime(detail.paidAt)}
              </AdminDetailItem>
              <AdminDetailItem label="Kedaluwarsa pada">
                {formatDateTime(detail.expiredAt)}
              </AdminDetailItem>
              <AdminDetailItem label="Terakhir diperbarui">
                {formatDateTime(detail.updatedAt)}
              </AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          <AdminDetailSection title="Donatur dan campaign">
            <AdminDetailGrid>
              <AdminDetailItem label="Nama donatur">
                {detail.donorName}
                {detail.isAnonymous && (
                  <span className="admu-cell-sub"> (disamarkan)</span>
                )}
              </AdminDetailItem>
              <AdminDetailItem label="Email">
                {detail.donorEmail ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Nomor telepon">
                {detail.donorPhone ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Campaign">
                {detail.campaignTitle ?? '-'}
              </AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          <AdminDetailSection title="Rincian pembayaran">
            <AdminDetailGrid>
              <AdminDetailItem label="Nominal donasi">
                {formatRupiah(detail.amount)}
              </AdminDetailItem>
              <AdminDetailItem label="Biaya layanan">
                {formatRupiah(detail.serviceFee)}
              </AdminDetailItem>
              <AdminDetailItem label="Total pembayaran">
                {formatRupiah(detail.totalAmount)}
              </AdminDetailItem>
              <AdminDetailItem label="Metode pembayaran">
                {paymentMethodLabel(detail.paymentMethod)}
              </AdminDetailItem>
              <AdminDetailItem label="Kode pembayaran">
                {detail.paymentCode ?? '-'}
              </AdminDetailItem>
              <AdminDetailItem label="Tautan pembayaran">
                {detail.paymentUrl ? (
                  <a href={detail.paymentUrl} target="_blank" rel="noreferrer">
                    Buka halaman pembayaran
                  </a>
                ) : (
                  '-'
                )}
              </AdminDetailItem>
            </AdminDetailGrid>
          </AdminDetailSection>

          {detail.message && (
            <AdminDetailSection title="Pesan donatur">
              <p className="admu-text-block">{detail.message}</p>
            </AdminDetailSection>
          )}

          <AdminInfoNotice>
            Data donasi uang ditampilkan sebagai riwayat baca saja. Perubahan status pembayaran
            hanya terjadi melalui callback payment gateway yang terverifikasi.
          </AdminInfoNotice>
        </>
      )}
    </AdminDrawer>
  )
}

export default function AdminMoneyDonationsPage() {
  const [statusFilter, setStatusFilter] = useState<PaymentStatus>('')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedRow, setSelectedRow] = useState<AdminMoneyDonation | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-money-donations:${statusFilter}:${page}:${debouncedSearch}`,
    () =>
      listAdminMoneyDonations({
        paymentStatus: statusFilter || undefined,
        search: debouncedSearch || undefined,
        page,
        perPage: PER_PAGE,
      }),
  )

  const rows = data?.items ?? []
  const pagination = data?.pagination ?? null
  const summary = data?.summary ?? null
  const isInitialLoading = status === 'loading' && !data
  const hasSearch = Boolean(search.trim())
  const hasAnyFilter = Boolean(statusFilter || hasSearch)

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('')
    setPage(1)
  }

  return (
    <AdminShell title="Donasi Uang" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Donasi Uang"
          description="Pantau transaksi donasi uang yang masuk melalui payment gateway DonDu."
        />

        {summary && status === 'success' && <AdminStatGrid items={buildSummaryItems(summary)} />}

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari kode transaksi atau nama donatur"
              label="Cari donasi uang"
            />
            <AdminFilterMenu
              panelLabel="Filter status pembayaran donasi uang"
              fields={[
                {
                  id: 'status',
                  label: 'Status pembayaran',
                  value: statusFilter,
                  options: STATUS_OPTIONS,
                  onChange: (value) => {
                    setStatusFilter(value as PaymentStatus)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid admu-table--xwide">
              <caption className="sr-only">Daftar transaksi donasi uang DonDu</caption>
              <thead>
                <tr>
                  <th scope="col">Transaksi</th>
                  <th scope="col">Donatur</th>
                  <th scope="col">Campaign</th>
                  <th scope="col">Nominal</th>
                  <th scope="col" className="admu-col-method" style={{ width: 150 }}>
                    Metode
                  </th>
                  <th scope="col">Status</th>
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
                    title="Donasi uang belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && rows.length === 0 && (
                  <AdminTableMessage
                    colSpan={7}
                    title={
                      hasSearch
                        ? 'Tidak ada transaksi yang cocok'
                        : 'Belum ada transaksi donasi uang'
                    }
                    text={
                      hasSearch
                        ? 'Coba kata kunci lain atau ubah filter status pembayaran.'
                        : 'Transaksi donasi uang akan muncul setelah donatur membuat pembayaran.'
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
                    const meta = paymentStatusMeta(row.paymentStatus)
                    return (
                      <tr key={row.id}>
                        <td className="admu-cell">
                          <div className="admu-cell-stack">
                            <p className="admu-cell-title admu-nowrap">
                              {row.transactionCode}
                            </p>
                            <p className="admu-cell-sub admu-nowrap">
                              {formatDateShort(row.createdAt)}
                            </p>
                          </div>
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title">{row.donorName}</p>
                          <p className="admu-cell-sub">{row.donorEmail ?? '-'}</p>
                        </td>
                        <td className="admu-cell">
                          <p className="admu-cell-title admu-clamp">
                            {row.campaignTitle ?? '-'}
                          </p>
                        </td>
                        <td className="admu-cell admu-nowrap admu-tabular">
                          <p className="admu-cell-title">{formatRupiah(row.amount)}</p>
                          {row.serviceFee > 0 && (
                            <p className="admu-cell-sub">
                              Total {formatRupiah(row.totalAmount)}
                            </p>
                          )}
                        </td>
                        <td className="admu-cell admu-col-method">
                          <p
                            className="admu-cell-title"
                            title={paymentMethodLabel(row.paymentMethod)}
                          >
                            {paymentMethodLabel(row.paymentMethod)}
                          </p>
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
            itemLabel="transaksi"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi donasi uang"
          />
        </AdminPanel>
      </div>

      {selectedRow && (
        <MoneyDonationDetailDrawer
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
        />
      )}
    </AdminShell>
  )
}
