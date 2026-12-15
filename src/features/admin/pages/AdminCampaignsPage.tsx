import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminCampaign, CampaignStatus } from '@/features/admin/types/admin'
import { formatRupiah } from '@/features/admin/utils/formatters'

const CAMPAIGN_TABS: Array<'Semua' | CampaignStatus> = [
  'Semua',
  'Pending',
  'Approved',
  'Revision',
  'Rejected',
  'Inactive',
]

export default function AdminCampaignsPage() {
  const {
    campaigns,
    moderateCampaign,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<'Semua' | CampaignStatus>('Semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [modalStatus, setModalStatus] = useState<CampaignStatus | null>(null)

  const summary = useMemo(() => {
    const pendingCount = campaigns.filter((c) => c.status === 'Pending').length
    const approvedCount = campaigns.filter((c) => c.status === 'Approved').length
    const totalCollected = campaigns.reduce((sum, c) => sum + c.collectedAmount, 0)
    return {
      total: campaigns.length,
      pendingCount,
      approvedCount,
      totalCollected,
    }
  }, [campaigns])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return campaigns.filter((c) => {
      if (statusFilter !== 'Semua' && c.status !== statusFilter) return false
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.fundraiserName.toLowerCase().includes(q) &&
        !c.id.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [campaigns, statusFilter, search])

  const selectedIndex = filtered.findIndex((c) => c.id === selectedId)
  const selectedCampaign: AdminCampaign | null =
    selectedIndex >= 0 ? filtered[selectedIndex] : null

  const hasActiveFilter = statusFilter !== 'Semua' || Boolean(search.trim())

  const resetFilters = () => {
    setStatusFilter('Semua')
    setSearch('')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell
      title="Manajemen Campaign"
      subtitle="Klik baris campaign untuk memeriksa kelayakan dan melakukan persetujuan publikasi."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card overflow-hidden">
          <div className="grid grid-cols-2 divide-y divide-[#E6EBE8] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Total Campaign</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
                {summary.total}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Seluruh pengajuan program</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Menunggu Review</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#945B00]">
                {summary.pendingCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Perlu persetujuan publikasi</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Aktif (Approved)</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#056B4A]">
                {summary.approvedCount}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Sedang menerima donasi</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Dana Terkumpul</p>
              <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#056B4A]">
                {formatRupiah(summary.totalCollected)}
              </p>
              <p className="mt-0.5 text-[12px] text-[#8C9992]">Akumulasi seluruh campaign</p>
            </div>
          </div>
        </div>

        <AdminTableCard
          tabs={
            <UnderlineTabs
              value={statusFilter}
              onChange={setStatusFilter}
              items={CAMPAIGN_TABS.map((tab) => ({
                id: tab,
                label: tab,
                count:
                  tab === 'Semua'
                    ? campaigns.length
                    : campaigns.filter((c) => c.status === tab).length,
              }))}
            />
          }
          toolbar={
            <>
              <input
                type="search"
                aria-label="Cari nama campaign atau penggalang"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari campaign atau penggalang..."
                className="h-[36px] w-full rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:bg-white focus:outline-none sm:w-[280px]"
              />
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[13px] font-medium text-[#056B4A] hover:underline"
                >
                  Atur ulang
                </button>
              )}
            </>
          }
          footerText={`Menampilkan ${filtered.length} dari ${campaigns.length} campaign`}
        >
          <div className={effectiveState === 'normal' ? undefined : 'p-4'}>
            <DataStateBoundary
              state={effectiveState}
              loadingLabel="Memuat daftar campaign..."
              emptyTitle="Tidak ada campaign pada status ini"
              onEmptyAction={resetFilters}
              onRetry={() => setViewStateOverride('normal')}
            >
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                    <th className="px-5 py-3">Campaign</th>
                    <th className="px-4 py-3">Penggalang</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3 text-right">Target</th>
                    <th className="px-4 py-3 text-right">Terkumpul</th>
                    <th className="px-4 py-3">Diajukan</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedId(c.id)
                          }}
                          className="text-left focus-visible:underline"
                        >
                          <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                            {c.title}
                          </p>
                          <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
                            {c.id}
                          </p>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-[#111815]">{c.fundraiserName}</td>
                      <td className="px-4 py-4 text-[#5A6861]">
                        {c.category} · {c.donationType}
                      </td>
                      <td className="admin-tabular px-4 py-4 text-right text-[#111815]">
                        {formatRupiah(c.targetAmount)}
                      </td>
                      <td className="admin-tabular px-4 py-4 text-right font-medium text-[#056B4A]">
                        {formatRupiah(c.collectedAmount)}
                      </td>
                      <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                        {c.submittedAt}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={c.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataStateBoundary>
          </div>
        </AdminTableCard>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedId(null)}
        title={selectedCampaign?.title ?? ''}
        subtitle={selectedCampaign ? `${selectedCampaign.id} · Diajukan ${selectedCampaign.submittedAt}` : ''}
        status={selectedCampaign?.status}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filtered[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filtered.length - 1 && setSelectedId(filtered[selectedIndex + 1].id)
        }
        footer={
          selectedCampaign && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {selectedCampaign.status !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => setModalStatus('Approved')}
                    className="min-h-[38px] rounded-[10px] bg-[#06865D] px-4 text-[13.5px] font-semibold text-white hover:bg-[#056B4A]"
                  >
                    Setujui
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModalStatus('Revision')}
                  className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13px] font-medium text-[#B54103]"
                >
                  Revisi
                </button>
                <button
                  type="button"
                  onClick={() => setModalStatus('Rejected')}
                  className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13px] font-medium text-[#B42318]"
                >
                  Tolak
                </button>
              </div>
              {selectedCampaign.status === 'Approved' && (
                <button
                  type="button"
                  onClick={() => setModalStatus('Inactive')}
                  className="text-[13px] font-medium text-[#5A6861] hover:text-[#111815]"
                >
                  Nonaktifkan
                </button>
              )}
            </div>
          )
        }
      >
        {selectedCampaign && (
          <div className="space-y-5">
            <dl className="grid gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Penggalang Dana</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedCampaign.fundraiserName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Penerima Manfaat</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedCampaign.beneficiaries}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Target Dana</dt>
                <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {formatRupiah(selectedCampaign.targetAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Terkumpul</dt>
                <dd className="admin-tabular mt-0.5 text-[13.5px] font-semibold text-[#056B4A]">
                  {formatRupiah(selectedCampaign.collectedAmount)}
                </dd>
              </div>
            </dl>
            <div>
              <h3 className="text-[13px] font-semibold text-[#111815]">Ringkasan Campaign</h3>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#5A6861]">
                {selectedCampaign.summary}
              </p>
            </div>
            {selectedCampaign.moderationNote && (
              <div className="rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4">
                <p className="text-[12px] font-medium text-[#5A6861]">Catatan Moderasi</p>
                <p className="mt-1 text-[13.5px] text-[#111815]">{selectedCampaign.moderationNote}</p>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(modalStatus && selectedCampaign)}
        onClose={() => setModalStatus(null)}
        title={`Ubah Status Campaign ke ${modalStatus ?? ''}`}
        description={selectedCampaign ? selectedCampaign.title : ''}
        confirmLabel="Simpan"
        tone={
          modalStatus === 'Approved'
            ? 'primary'
            : modalStatus === 'Revision'
              ? 'warning'
              : 'danger'
        }
        requireReason={modalStatus !== 'Approved'}
        onConfirm={(note) => {
          if (!selectedCampaign || !modalStatus) return
          moderateCampaign(selectedCampaign.id, modalStatus, note)
        }}
      />
    </AdminShell>
  )
}
