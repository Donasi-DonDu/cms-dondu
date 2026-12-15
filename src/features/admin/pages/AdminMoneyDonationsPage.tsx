import { useMemo, useState } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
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
    <AdminShell
      title="Donasi Uang"
      subtitle="Pantau transaksi donasi uang via Midtrans beserta status pembayaran dan log webhook."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card grid grid-cols-1 divide-y divide-[#E6EBE8] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Total Terkumpul Success</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#056B4A]">
              {formatRupiah(summary.successTotal)}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {summary.successCount} transaksi terkonfirmasi
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Transaksi Success</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#111815]">
              {summary.successCount}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {formatRupiah(summary.successTotal)}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Transaksi Pending</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#111815]">
              {summary.pendingCount}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {formatRupiah(summary.pendingTotal)}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Transaksi Failed</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#111815]">
              {summary.failedCount}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {formatRupiah(summary.failedTotal)}
            </p>
          </div>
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
                value={statusFilter}
                onChange={setStatusFilter}
                items={(['Semua', 'Success', 'Pending', 'Failed'] as const).map((st) => ({
                  id: st,
                  label: st,
                  count:
                    st === 'Semua'
                      ? moneyTransactions.length
                      : moneyTransactions.filter((t) => t.status === st).length,
                }))}
              />
            }
            toolbar={
              <>
                <input
                  type="search"
                  aria-label="Cari kode transaksi, pendonasi, atau campaign"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kode Midtrans, pendonasi, atau campaign..."
                  className="h-[38px] w-full rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13.5px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:bg-white focus:outline-none sm:w-[320px]"
                />
                {(statusFilter !== 'Semua' || search) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('Semua')
                      setSearch('')
                    }}
                    className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                  >
                    Atur ulang filter
                  </button>
                )}
              </>
            }
            footerText={`Menampilkan ${filtered.length} transaksi`}
            footerRight={
              <span className="admin-tabular font-medium text-[#111815]">
                Total terfilter: {formatRupiah(filteredTotal)}
              </span>
            }
          >
            <table className="w-full min-w-[840px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                  <th className="px-5 py-3">Kode Transaksi</th>
                  <th className="px-4 py-3">Pendonasi</th>
                  <th className="px-4 py-3">Campaign</th>
                  <th className="px-4 py-3 text-right">Nominal</th>
                  <th className="px-4 py-3">Metode</th>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                {filtered.map((trx) => (
                  <tr
                    key={trx.id}
                    onClick={() => {
                      setSelectedTrx(trx)
                      setShowWebhookLog(false)
                    }}
                    className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                  >
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedTrx(trx)
                          setShowWebhookLog(false)
                        }}
                        className="text-left focus-visible:underline"
                      >
                        <p className="admin-tabular font-medium text-[#111815] group-hover:text-[#06865D]">
                          {trx.transactionCode}
                        </p>
                        <p className="admin-tabular text-[12px] text-[#5A6861]">{trx.id}</p>
                      </button>
                    </td>
                    <td className="px-4 py-4 text-[#111815]">{trx.donorName}</td>
                    <td className="px-4 py-4 text-[#5A6861]">{trx.campaignTitle}</td>
                    <td className="admin-tabular px-4 py-4 text-right font-semibold text-[#056B4A]">
                      {formatRupiah(trx.amount)}
                    </td>
                    <td className="px-4 py-4 text-[#5A6861]">{trx.paymentMethod}</td>
                    <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                      {trx.transactedAt}
                    </td>
                    <td className="px-4 py-4">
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
            <dl className="grid gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Pendonasi</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedTrx.donorName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Nominal Donasi</dt>
                <dd className="admin-tabular mt-0.5 text-[15px] font-semibold text-[#056B4A]">
                  {formatRupiah(selectedTrx.amount)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Metode Pembayaran</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedTrx.paymentMethod}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Campaign</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedTrx.campaignTitle}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-[#E6EBE8] bg-white">
              <button
                type="button"
                aria-expanded={showWebhookLog}
                onClick={() => setShowWebhookLog((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between px-4 text-[13.5px] font-medium text-[#111815] hover:bg-[#F8FAF9]"
              >
                <span>Detail Payment Webhook ({selectedTrx.webhookLogs.length})</span>
                <span className="text-[12px] text-[#056B4A]">
                  {showWebhookLog ? 'Tutup' : 'Lihat'}
                </span>
              </button>
              {showWebhookLog && (
                <div className="space-y-2 border-t border-[#E6EBE8] p-4">
                  {selectedTrx.webhookLogs.map((wh) => (
                    <div key={wh.id} className="rounded-lg bg-[#F8FAF9] p-3 text-[12px]">
                      <div className="flex items-center justify-between font-medium text-[#111815]">
                        <span>Event: {wh.event} (HTTP {wh.httpStatus})</span>
                        <span className="admin-tabular text-[#5A6861]">{wh.receivedAt}</span>
                      </div>
                      <p className="mt-1 break-all font-mono text-[11px] text-[#5A6861]">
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
