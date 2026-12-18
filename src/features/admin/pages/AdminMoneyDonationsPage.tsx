import { useMemo, useState } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterSearch } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { MoneyPaymentStatus, MoneyTransaction } from '@/features/admin/types/admin'
import { formatRupiah } from '@/features/admin/utils/formatters'

export default function AdminMoneyDonationsPage() {
  const {
    moneyTransactions,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<'Semua' | MoneyPaymentStatus>('Semua')
  const [search, setSearch] = useState('')
  const [selectedTrx, setSelectedTrx] = useState<MoneyTransaction | null>(null)
  const [showWebhookLog, setShowWebhookLog] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return moneyTransactions.filter((t) => {
      if (statusFilter !== 'Semua' && t.status !== statusFilter) return false
      if (
        q &&
        !t.transactionCode.toLowerCase().includes(q) &&
        !t.donorName.toLowerCase().includes(q) &&
        !t.campaignTitle.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [moneyTransactions, statusFilter, search])

  const summary = useMemo(() => {
    let successTotal = 0
    let successCount = 0
    let pendingTotal = 0
    let pendingCount = 0
    let failedTotal = 0
    let failedCount = 0

    for (const trx of moneyTransactions) {
      if (trx.status === 'Success') {
        successTotal += trx.amount
        successCount += 1
      } else if (trx.status === 'Pending') {
        pendingTotal += trx.amount
        pendingCount += 1
      } else if (trx.status === 'Failed') {
        failedTotal += trx.amount
        failedCount += 1
      }
    }

    return {
      successTotal,
      successCount,
      pendingTotal,
      pendingCount,
      failedTotal,
      failedCount,
    }
  }, [moneyTransactions])

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, trx) => sum + trx.amount, 0),
    [filtered],
  )

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell title="Transaksi Donasi Uang">
      <PageHeader
        title="Transaksi Donasi Uang"
        description="Pantau seluruh pembayaran donasi uang yang masuk melalui Midtrans: status pembayaran, metode, nominal, dan riwayat webhook untuk setiap transaksi."
      />

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Donasi Berhasil"
            value={formatRupiah(summary.successTotal)}
            hint={`${summary.successCount} transaksi terkonfirmasi`}
            accent
          />
          <StatCard
            label="Transaksi Berhasil"
            value={String(summary.successCount)}
            hint={formatRupiah(summary.successTotal)}
          />
          <StatCard
            label="Menunggu Pembayaran"
            value={String(summary.pendingCount)}
            hint={formatRupiah(summary.pendingTotal)}
          />
          <StatCard
            label="Pembayaran Gagal"
            value={String(summary.failedCount)}
            hint={formatRupiah(summary.failedTotal)}
          />
        </div>

        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat transaksi donasi uang..."
          emptyTitle="Belum ada transaksi sesuai filter"
          onEmptyAction={() => {
            setStatusFilter('Semua')
            setSearch('')
            setViewStateOverride('normal')
          }}
          onRetry={() => setViewStateOverride('normal')}
        >
          <AdminTableCard
            tabs={
              <UnderlineTabs
                ariaLabel="Filter status pembayaran"
                value={statusFilter}
                onChange={setStatusFilter}
                items={(
                  [
                    { id: 'Semua', label: 'Semua' },
                    { id: 'Success', label: 'Berhasil' },
                    { id: 'Pending', label: 'Menunggu' },
                    { id: 'Failed', label: 'Gagal' },
                  ] as const
                ).map((st) => ({
                  id: st.id,
                  label: st.label,
                  count:
                    st.id === 'Semua'
                      ? moneyTransactions.length
                      : moneyTransactions.filter((t) => t.status === st.id).length,
                }))}
              />
            }
            toolbar={
              <>
                <FilterSearch
                  label="Cari transaksi donasi uang"
                  value={search}
                  onChange={setSearch}
                  placeholder="Cari kode Midtrans, pendonasi, atau campaign..."
                />
                {(statusFilter !== 'Semua' || search) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('Semua')
                      setSearch('')
                    }}
                    className="admin-btn admin-btn--sm admin-btn--quiet"
                  >
                    Atur ulang filter
                  </button>
                )}
              </>
            }
            footerText={`Menampilkan ${filtered.length} transaksi`}
            footerRight={
              <span className="admin-tabular font-semibold text-black">
                Total terfilter: {formatRupiah(filteredTotal)}
              </span>
            }
          >
            <table className="admin-table admin-table--clickable min-w-[840px]">
              <thead>
                <tr>
                  <th scope="col">Kode Transaksi</th>
                  <th scope="col">Pendonasi</th>
                  <th scope="col">Campaign</th>
                  <th scope="col" className="text-right">
                    Nominal
                  </th>
                  <th scope="col">Metode</th>
                  <th scope="col">Waktu</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((trx) => (
                  <tr
                    key={trx.id}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedTrx(trx)
                      setShowWebhookLog(false)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedTrx(trx)
                        setShowWebhookLog(false)
                      }
                    }}
                  >
                    <td>
                      <p className="admin-tabular font-medium">{trx.transactionCode}</p>
                      <p className="admin-table__sub admin-tabular">{trx.id}</p>
                    </td>
                    <td>{trx.donorName}</td>
                    <td className="text-[#616161]">{trx.campaignTitle}</td>
                    <td className="admin-tabular text-right font-semibold text-[#056B4A]">
                      {formatRupiah(trx.amount)}
                    </td>
                    <td className="text-[#616161]">{trx.paymentMethod}</td>
                    <td className="admin-tabular text-[13px] text-[#616161]">
                      {trx.transactedAt}
                    </td>
                    <td>
                      <StatusBadge status={trx.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableCard>
        </DataStateBoundary>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedTrx)}
        onClose={() => setSelectedTrx(null)}
        title={selectedTrx?.transactionCode ?? ''}
        subtitle={selectedTrx ? `${selectedTrx.id} · ${selectedTrx.transactedAt}` : ''}
        status={selectedTrx?.status}
      >
        {selectedTrx && (
          <div className="space-y-5">
            <dl className="grid gap-3 rounded-xl border border-[#E6E6E6] bg-[#FAFAFA] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#616161]">Pendonasi</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#000000]">
                  {selectedTrx.donorName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#616161]">Nominal Donasi</dt>
                <dd className="admin-tabular mt-0.5 text-[15px] font-semibold text-[#056B4A]">
                  {formatRupiah(selectedTrx.amount)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#616161]">Metode Pembayaran</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#000000]">
                  {selectedTrx.paymentMethod}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#616161]">Campaign</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#000000]">
                  {selectedTrx.campaignTitle}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-[#E6E6E6] bg-white">
              <button
                type="button"
                aria-expanded={showWebhookLog}
                onClick={() => setShowWebhookLog((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between px-4 text-[13.5px] font-medium text-[#000000] hover:bg-[#FAFAFA]"
              >
                <span>Detail Payment Webhook ({selectedTrx.webhookLogs.length})</span>
                <span className="text-[12px] text-[#056B4A]">
                  {showWebhookLog ? 'Tutup' : 'Lihat'}
                </span>
              </button>
              {showWebhookLog && (
                <div className="space-y-2 border-t border-[#E6E6E6] p-4">
                  {selectedTrx.webhookLogs.map((wh) => (
                    <div key={wh.id} className="rounded-lg bg-[#FAFAFA] p-3 text-[12px]">
                      <div className="flex items-center justify-between font-medium text-[#000000]">
                        <span>Event: {wh.event} (HTTP {wh.httpStatus})</span>
                        <span className="admin-tabular text-[#616161]">{wh.receivedAt}</span>
                      </div>
                      <p className="mt-1 break-all font-mono text-[11px] text-[#616161]">
                        {wh.payloadSummary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </AdminShell>
  )
}
