import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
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

const TAB_LABELS: Record<'Semua' | WithdrawalStatus, string> = {
  Semua: 'Semua',
  Pending: 'Menunggu',
  Approved: 'Disetujui',
  Processing: 'Diproses',
  Completed: 'Selesai',
  Rejected: 'Ditolak',
}

export default function AdminWithdrawalsPage() {
  const {
    withdrawals,
    settings,
    updateWithdrawalStatus,
    pushToast,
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
    withdrawals.find((w) => w.id === selectedId) ?? null

  const priorWithdrawals = selected
    ? withdrawals.filter((w) => w.fundraiserName === selected.fundraiserName)
    : []

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell title="Pencairan Dana">
      <PageHeader
        title="Pencairan Dana"
        description="Verifikasi pengajuan pencairan dana penggalang: cocokkan rekening tujuan, setujui, proses transfer, lalu catat bukti transfer sebelum pengajuan ditandai selesai."
      />

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Menunggu Verifikasi"
            value={formatRupiah(summary.pendingAmount)}
            hint={`${summary.pendingCount} pengajuan menunggu`}
            accent={summary.pendingCount > 0}
          />
          <StatCard
            label="Sudah Dicairkan"
            value={formatRupiah(summary.completedAmount)}
            hint={`${summary.completedCount} pencairan selesai`}
          />
          <StatCard
            label="Total Pengajuan"
            value={formatRupiah(summary.totalAmount)}
            hint={`${withdrawals.length} pengajuan tercatat`}
          />
          <StatCard
            label="Batas Minimum"
            value={formatRupiah(settings.minWithdrawalAmount)}
            hint="Batas pencairan platform"
          />
        </div>

        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat pengajuan pencairan dana..."
          emptyTitle="Tidak ada pengajuan pada status ini"
          onEmptyAction={() => {
            setStatusFilter('Semua')
            setViewStateOverride('normal')
          }}
          onRetry={() => setViewStateOverride('normal')}
        >
          <AdminTableCard
            tabs={
              <UnderlineTabs
                ariaLabel="Filter status pencairan dana"
                value={statusFilter}
                onChange={setStatusFilter}
                items={WITHDRAWAL_TABS.map((tab) => ({
                  id: tab,
                  label: TAB_LABELS[tab],
                  count:
                    tab === 'Semua'
                      ? withdrawals.length
                      : withdrawals.filter((w) => w.status === tab).length,
                }))}
              />
            }
            footerText={`Menampilkan ${filtered.length} pengajuan`}
            footerRight={
              <span className="admin-tabular font-semibold text-black">
                Total terfilter: {formatRupiah(filteredTotal)}
              </span>
            }
          >
            <table className="admin-table admin-table--clickable min-w-[820px]">
              <thead>
                <tr>
                  <th scope="col">Campaign &amp; Penggalang</th>
                  <th scope="col">Rekening</th>
                  <th scope="col" className="text-right">
                    Nominal
                  </th>
                  <th scope="col">Diajukan</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((w) => (
                  <tr
                    key={w.id}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(w.id)
                      setProofRef(w.transferProofRef ?? '')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedId(w.id)
                        setProofRef(w.transferProofRef ?? '')
                      }
                    }}
                  >
                    <td>
                      <p className="font-medium">{w.campaignTitle}</p>
                      <p className="admin-table__sub admin-tabular">
                        {w.id} · {w.fundraiserName}
                      </p>
                    </td>
                    <td>
                      <p>{w.bankName}</p>
                      <p className="admin-table__sub admin-tabular">
                        {w.accountNumberMasked} · {w.accountHolder}
                      </p>
                    </td>
                    <td className="admin-tabular text-right font-semibold text-[#056B4A]">
                      {formatRupiah(w.amount)}
                    </td>
                    <td className="admin-tabular text-[13px] text-[#616161]">{w.requestedAt}</td>
                    <td>
                      <StatusBadge status={w.status} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--quiet"
                          onClick={() => {
                            setSelectedId(w.id)
                            setProofRef(w.transferProofRef ?? '')
                          }}
                        >
                          Detail
                        </button>
                        {w.status === 'Pending' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--primary"
                            onClick={() => {
                              setSelectedId(w.id)
                              setProofRef(w.transferProofRef ?? '')
                              setNextModalStatus('Approved')
                            }}
                          >
                            Setujui
                          </button>
                        )}
                      </div>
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
            <div className="flex flex-wrap items-center justify-end gap-2">
              {selected.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => setNextModalStatus('Rejected')}
                    className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() => setNextModalStatus('Approved')}
                    className="admin-btn admin-btn--sm admin-btn--primary"
                  >
                    Setujui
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
                  className="admin-btn admin-btn--sm admin-btn--secondary"
                >
                  Proses Transfer
                </button>
              )}
              {(selected.status === 'Approved' || selected.status === 'Processing') && (
                <button
                  type="button"
                  onClick={() => {
                    if (!proofRef.trim()) {
                      pushToast('error', 'Isi referensi bukti transfer sebelum menandai selesai.')
                      return
                    }
                    setNextModalStatus('Completed')
                  }}
                  className="admin-btn admin-btn--sm admin-btn--primary"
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
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Penggalang</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.fundraiserName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Campaign</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.campaignTitle}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Rekening Tujuan</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                  {selected.bankName} · {selected.accountNumberMasked}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Pemilik Rekening</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.accountHolder}
                </dd>
              </div>
            </dl>

            <div>
              <label htmlFor="proof-ref" className="admin-field-label">
                Referensi Bukti Transfer
              </label>
              <input
                id="proof-ref"
                type="text"
                value={proofRef}
                onChange={(e) => setProofRef(e.target.value)}
                placeholder="Contoh: TRF-MND-20261214-001"
                className="admin-input"
              />
              <p className="admin-field-hint">
                Wajib diisi saat menandai pengajuan sebagai selesai.
              </p>
            </div>

            {selected.adminNote && (
              <div className="admin-panel px-4 py-3">
                <p className="admin-eyebrow">Catatan Admin</p>
                <p className="mt-1.5 text-[13.5px] text-black">{selected.adminNote}</p>
              </div>
            )}

            <div>
              <p className="admin-eyebrow mb-2">Riwayat Pencairan Penggalang Ini</p>
              <ul className="divide-y divide-[#F0F0F0] rounded-xl border border-[#E6E6E6]">
                {priorWithdrawals.map((w) => (
                  <li
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium text-black">
                        {formatRupiah(w.amount)}
                      </p>
                      <p className="admin-table__sub admin-tabular">
                        {w.id} · {w.requestedAt}
                      </p>
                    </div>
                    <StatusBadge status={w.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(nextModalStatus && selected)}
        onClose={() => setNextModalStatus(null)}
        title={
          nextModalStatus === 'Approved'
            ? 'Setujui Pencairan Dana'
            : nextModalStatus === 'Rejected'
              ? 'Tolak Pencairan Dana'
              : nextModalStatus === 'Completed'
                ? 'Tandai Pencairan Selesai'
                : 'Proses Transfer Pencairan'
        }
        description={
          selected
            ? `${selected.id} sebesar ${formatRupiah(selected.amount)} ke ${selected.bankName}`
            : ''
        }
        confirmLabel={
          nextModalStatus === 'Approved'
            ? 'Setujui'
            : nextModalStatus === 'Rejected'
              ? 'Tolak'
              : nextModalStatus === 'Completed'
                ? 'Tandai Selesai'
                : 'Proses Transfer'
        }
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
