import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { WithdrawalRequest, WithdrawalStatus } from '@/features/admin/types/admin'
import { formatRupiah } from '@/features/admin/utils/formatters'

const WITHDRAWAL_TABS: Array<'Semua' | WithdrawalStatus> = [
  'Semua',
  'Pending',
  'Approved',
  'Processing',
  'Completed',
  'Rejected',
]

export default function AdminWithdrawalsPage() {
  const {
    withdrawals,
    updateWithdrawalStatus,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<'Semua' | WithdrawalStatus>('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [nextModalStatus, setNextModalStatus] = useState<WithdrawalStatus | null>(null)
  const [proofRef, setProofRef] = useState('')

  const filtered = useMemo(
    () =>
      withdrawals.filter((w) =>
        statusFilter === 'Semua' ? true : w.status === statusFilter,
      ),
    [withdrawals, statusFilter],
  )

  const summary = useMemo(() => {
    let pendingAmount = 0
    let pendingCount = 0
    let completedAmount = 0
    let completedCount = 0
    let totalAmount = 0

    for (const w of withdrawals) {
      totalAmount += w.amount
      if (w.status === 'Pending') {
        pendingAmount += w.amount
        pendingCount += 1
      } else if (w.status === 'Completed') {
        completedAmount += w.amount
        completedCount += 1
      }
    }

    return {
      pendingAmount,
      pendingCount,
      completedAmount,
      completedCount,
      totalAmount,
    }
  }, [withdrawals])

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, w) => sum + w.amount, 0),
    [filtered],
  )

  const selected: WithdrawalRequest | null =
    filtered.find((w) => w.id === selectedId) ?? null

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell
      title="Penarikan Dana"
      subtitle="Klik pengajuan pencairan untuk memeriksa rekening penggalang dan mencatat bukti transfer."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card grid grid-cols-1 divide-y divide-[#E6EBE8] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Menunggu Verifikasi</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#111815]">
              {formatRupiah(summary.pendingAmount)}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {summary.pendingCount} pengajuan menunggu
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Sudah Dicairkan</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#056B4A]">
              {formatRupiah(summary.completedAmount)}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {summary.completedCount} pencairan selesai
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Total Pengajuan</p>
            <p className="admin-tabular mt-1 text-[20px] font-semibold tracking-tight text-[#111815]">
              {formatRupiah(summary.totalAmount)}
            </p>
            <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
              {withdrawals.length} pengajuan tercatat
            </p>
          </div>
        </div>

        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat pengajuan penarikan dana..."
          emptyTitle="Tidak ada pengajuan penarikan pada status ini"
          onEmptyAction={() => {
            setStatusFilter('Semua')
            setViewStateOverride('normal')
          }}
          onRetry={() => setViewStateOverride('normal')}
        >
          <AdminTableCard
            tabs={
              <UnderlineTabs
                value={statusFilter}
                onChange={setStatusFilter}
                items={WITHDRAWAL_TABS.map((tab) => ({
                  id: tab,
                  label: tab,
                  count:
                    tab === 'Semua'
                      ? withdrawals.length
                      : withdrawals.filter((w) => w.status === tab).length,
                }))}
              />
            }
            footerText={`Menampilkan ${filtered.length} pengajuan`}
            footerRight={
              <span className="admin-tabular font-medium text-[#111815]">
                Total terfilter: {formatRupiah(filteredTotal)}
              </span>
            }
          >
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                  <th className="px-5 py-3">Campaign & Penggalang</th>
                  <th className="px-4 py-3">Rekening</th>
                  <th className="px-4 py-3 text-right">Nominal</th>
                  <th className="px-4 py-3">Diajukan</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                {filtered.map((w) => (
                  <tr
                    key={w.id}
                    onClick={() => {
                      setSelectedId(w.id)
                      setProofRef(w.transferProofRef ?? '')
                    }}
                    className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                  >
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedId(w.id)
                          setProofRef(w.transferProofRef ?? '')
                        }}
                        className="text-left focus-visible:underline"
                      >
                        <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                          {w.campaignTitle}
                        </p>
                        <p className="admin-tabular text-[12px] text-[#5A6861]">
                          {w.id} · {w.fundraiserName}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-[#111815]">{w.bankName}</p>
                      <p className="admin-tabular text-[12px] text-[#5A6861]">
                        {w.accountNumberMasked} · {w.accountHolder}
                      </p>
                    </td>
                    <td className="admin-tabular px-4 py-4 text-right font-semibold text-[#056B4A]">
                      {formatRupiah(w.amount)}
                    </td>
                    <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                      {w.requestedAt}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={w.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableCard>
        </DataStateBoundary>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.id} · ${formatRupiah(selected.amount)}` : ''}
        subtitle={selected ? `Diajukan ${selected.requestedAt}` : ''}
        status={selected?.status}
        footer={
          selected && (
            <div className="flex flex-wrap gap-2">
              {selected.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => setNextModalStatus('Approved')}
                    className="min-h-[38px] rounded-[10px] bg-[#06865D] px-4 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
                  >
                    Setujui
                  </button>
                  <button
                    type="button"
                    onClick={() => setNextModalStatus('Rejected')}
                    className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13.5px] font-medium text-[#B42318]"
                  >
                    Tolak
                  </button>
                </>
              )}
              {selected.status === 'Approved' && (
                <button
                  type="button"
                  onClick={() =>
                    updateWithdrawalStatus(
                      selected.id,
                      'Processing',
                      'Pencairan dana masuk proses transfer.',
                    )
                  }
                  className="min-h-[38px] rounded-[10px] bg-[#1652C7] px-4 text-[13.5px] font-semibold text-white"
                >
                  Proses Transfer
                </button>
              )}
              {(selected.status === 'Approved' || selected.status === 'Processing') && (
                <button
                  type="button"
                  onClick={() => setNextModalStatus('Completed')}
                  className="min-h-[38px] rounded-[10px] bg-[#06865D] px-4 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
                >
                  Tandai Selesai
                </button>
              )}
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <dl className="grid gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Penggalang</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selected.fundraiserName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Campaign</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selected.campaignTitle}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Rekening Tujuan</dt>
                <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selected.bankName} · {selected.accountNumberMasked}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Pemilik Rekening</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selected.accountHolder}
                </dd>
              </div>
            </dl>

            <div>
              <label htmlFor="proof-ref" className="mb-1.5 block text-[13px] font-medium text-[#111815]">
                Referensi Bukti Transfer
              </label>
              <input
                id="proof-ref"
                type="text"
                value={proofRef}
                onChange={(e) => setProofRef(e.target.value)}
                placeholder="Contoh: TRF-MND-20261214-001"
                className="h-[42px] w-full rounded-[10px] border border-[#E6EBE8] px-3.5 text-[13.5px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:outline-none"
              />
            </div>

            {selected.adminNote && (
              <div className="rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4">
                <p className="text-[12px] font-medium text-[#5A6861]">Catatan Admin</p>
                <p className="mt-1 text-[13.5px] text-[#111815]">{selected.adminNote}</p>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(nextModalStatus && selected)}
        onClose={() => setNextModalStatus(null)}
        title={`Konfirmasi Status ${nextModalStatus ?? ''}`}
        description={
          selected
            ? `${selected.id} sebesar ${formatRupiah(selected.amount)} ke ${selected.bankName}`
            : ''
        }
        confirmLabel="Simpan"
        tone={nextModalStatus === 'Rejected' ? 'danger' : 'primary'}
        requireReason={nextModalStatus === 'Rejected'}
        onConfirm={(note) => {
          if (!selected || !nextModalStatus) return
          updateWithdrawalStatus(
            selected.id,
            nextModalStatus,
            note,
            proofRef.trim() || selected.transferProofRef,
          )
        }}
      />
    </AdminShell>
  )
}
