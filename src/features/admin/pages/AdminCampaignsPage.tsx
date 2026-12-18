import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSearch, FilterSelect } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminCampaign, CampaignStatus } from '@/features/admin/types/admin'
import { formatRupiah } from '@/features/admin/utils/formatters'

type CampaignTab = 'Semua' | CampaignStatus

const TAB_LABELS: Record<CampaignTab, string> = {
  Semua: 'Semua',
  Pending: 'Menunggu',
  Approved: 'Disetujui',
  Revision: 'Perlu Revisi',
  Rejected: 'Ditolak',
  Inactive: 'Nonaktif',
}

/**
 * Verifikasi Campaign (PRD 4.3B): pemeriksaan poster, rencana penggunaan dana,
 * dokumen pendukung, dan riwayat keputusan sebelum penggalangan dipublikasikan.
 */
export default function AdminCampaignsPage() {
  const { campaigns, moderateCampaign, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [statusFilter, setStatusFilter] = useState<CampaignTab>('Pending')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<'detail' | 'dokumen' | 'riwayat'>('detail')
  const [modalStatus, setModalStatus] = useState<CampaignStatus | null>(null)

  const counts = useMemo(() => {
    const count = (s: CampaignStatus) => campaigns.filter((c) => c.status === s).length
    return {
      Pending: count('Pending'),
      Approved: count('Approved'),
      Revision: count('Revision'),
      Rejected: count('Rejected'),
      Inactive: count('Inactive'),
      Semua: campaigns.length,
    }
  }, [campaigns])

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(campaigns.map((c) => c.category)))
    return [
      { value: 'Semua', label: 'Semua Kategori' },
      ...unique.map((c) => ({ value: c, label: c })),
    ]
  }, [campaigns])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return campaigns.filter((c) => {
      if (statusFilter !== 'Semua' && c.status !== statusFilter) return false
      if (categoryFilter !== 'Semua' && c.category !== categoryFilter) return false
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.fundraiserName.toLowerCase().includes(q) &&
        !c.id.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [campaigns, statusFilter, categoryFilter, search])

  const selectedIndex = filtered.findIndex((c) => c.id === selectedId)
  const selectedCampaign: AdminCampaign | null = selectedIndex >= 0 ? filtered[selectedIndex] : null

  const resetFilters = () => {
    setStatusFilter('Semua')
    setCategoryFilter('Semua')
    setSearch('')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal' ? viewStateOverride : filtered.length === 0 ? 'empty' : 'normal'

  return (
    <AdminShell title="Verifikasi Campaign">
      <PageHeader
        title="Verifikasi Campaign"
        description="Periksa penggalangan dana yang diajukan penggalang: poster, rencana penggunaan dana, dokumen pendukung, dan capaian donasi sebelum disetujui, direvisi, atau ditolak."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Campaign" value={String(campaigns.length)} hint="Seluruh pengajuan" />
        <StatCard
          label="Menunggu Verifikasi"
          value={String(counts.Pending)}
          hint="Perlu keputusan Admin"
          accent={counts.Pending > 0}
        />
        <StatCard label="Campaign Aktif" value={String(counts.Approved)} hint="Sedang menerima donasi" />
        <StatCard
          label="Dana Terkumpul"
          value={formatRupiah(campaigns.reduce((sum, c) => sum + c.collectedAmount, 0))}
          hint="Akumulasi seluruh campaign"
        />
      </div>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat daftar campaign..."
        emptyTitle="Tidak ada campaign pada filter ini"
        emptyDescription="Ubah kata kunci, pilih tab status lain, atau atur ulang filter kategori."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-4">
          <UnderlineTabs
            ariaLabel="Filter status campaign"
            value={statusFilter}
            onChange={setStatusFilter}
            items={(
              ['Pending', 'Approved', 'Revision', 'Rejected', 'Inactive', 'Semua'] as CampaignTab[]
            ).map((tab) => ({
              id: tab,
              label: TAB_LABELS[tab],
              count: counts[tab],
            }))}
          />

          <FilterBar
            onReset={resetFilters}
            meta={<span className="text-[12.5px] text-[#616161]">{filtered.length} campaign</span>}
          >
            <FilterSearch
              label="Cari campaign"
              value={search}
              onChange={setSearch}
              placeholder="Cari campaign, penggalang, atau ID..."
            />
            <FilterSelect
              label="Filter kategori campaign"
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={categoryOptions}
            />
          </FilterBar>

          <AdminTableCard footerText={`Menampilkan ${filtered.length} dari ${campaigns.length} campaign`}>
            <table className="admin-table admin-table--clickable min-w-[900px]">
              <thead>
                <tr>
                  <th scope="col">Campaign</th>
                  <th scope="col">Penggalang</th>
                  <th scope="col">Kategori</th>
                  <th scope="col" className="text-right">
                    Target
                  </th>
                  <th scope="col" className="text-right">
                    Terkumpul
                  </th>
                  <th scope="col">Diajukan</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(c.id)
                      setDetailTab('detail')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedId(c.id)
                        setDetailTab('detail')
                      }
                    }}
                  >
                    <td className="max-w-[280px]">
                      <p className="truncate font-medium">{c.title}</p>
                      <p className="admin-table__sub admin-tabular">{c.id}</p>
                    </td>
                    <td className="text-[#616161]">{c.fundraiserName}</td>
                    <td className="text-[#616161]">
                      {c.category} · {c.donationType}
                    </td>
                    <td className="admin-tabular text-right">{formatRupiah(c.targetAmount)}</td>
                    <td className="admin-tabular text-right font-medium text-[#056B4A]">
                      {formatRupiah(c.collectedAmount)}
                    </td>
                    <td className="admin-tabular text-[13px] text-[#616161]">{c.submittedAt}</td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--quiet"
                          onClick={() => {
                            setSelectedId(c.id)
                            setDetailTab('detail')
                          }}
                        >
                          Detail
                        </button>
                        {c.status === 'Pending' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--primary"
                            onClick={() => setModalStatus('Approved')}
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
        </div>
      </DataStateBoundary>

      <SlideOverDrawer
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedId(null)}
        title={selectedCampaign?.title ?? ''}
        subtitle={
          selectedCampaign ? `${selectedCampaign.id} · Diajukan ${selectedCampaign.submittedAt}` : ''
        }
        status={selectedCampaign?.status}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filtered[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filtered.length - 1 && setSelectedId(filtered[selectedIndex + 1].id)
        }
        footer={
          selectedCampaign && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {selectedCampaign.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                    onClick={() => setModalStatus('Rejected')}
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--secondary"
                    onClick={() => setModalStatus('Revision')}
                  >
                    Minta Revisi
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--primary"
                    onClick={() => setModalStatus('Approved')}
                  >
                    Setujui
                  </button>
                </>
              )}
              {selectedCampaign.status === 'Approved' && (
                <button
                  type="button"
                  className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                  onClick={() => setModalStatus('Inactive')}
                >
                  Nonaktifkan
                </button>
              )}
              {selectedCampaign.status !== 'Pending' && selectedCampaign.status !== 'Approved' && (
                <p className="text-[12.5px] text-[#616161]">
                  Status terakhir: {TAB_LABELS[selectedCampaign.status as CampaignTab]}. Penggalang
                  dapat mengajukan ulang setelah melakukan perbaikan.
                </p>
              )}
            </div>
          )
        }
      >
        {selectedCampaign && (
          <div className="space-y-5">
            <UnderlineTabs
              ariaLabel="Bagian detail campaign"
              value={detailTab}
              onChange={setDetailTab}
              items={[
                { id: 'detail', label: 'Detail' },
                { id: 'dokumen', label: 'Dokumen' },
                { id: 'riwayat', label: 'Riwayat', count: selectedCampaign.statusHistory.length },
              ]}
            />

            {detailTab === 'detail' && (
              <>
                <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="admin-eyebrow">Penggalang Dana</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selectedCampaign.fundraiserName}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Kategori</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selectedCampaign.category} · {selectedCampaign.donationType}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Target Dana</dt>
                    <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                      {formatRupiah(selectedCampaign.targetAmount)}
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Terkumpul</dt>
                    <dd className="admin-tabular mt-1 text-[14px] font-semibold text-[#056B4A]">
                      {formatRupiah(selectedCampaign.collectedAmount)}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="admin-eyebrow">Penerima Manfaat</dt>
                    <dd className="mt-1 text-[14px] font-medium text-black">
                      {selectedCampaign.beneficiaries}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="admin-eyebrow">Ringkasan</dt>
                    <dd className="mt-1 text-[13.5px] leading-relaxed text-black">
                      {selectedCampaign.summary}
                    </dd>
                  </div>
                </dl>
              </>
            )}

            {detailTab === 'dokumen' && (
              <div className="space-y-3">
                <div className="admin-panel px-4 py-3">
                  <p className="admin-eyebrow">Poster Campaign</p>
                  <p className="mt-1.5 text-[14px] font-medium text-black">
                    {selectedCampaign.posterLabel}
                  </p>
                </div>
                <div className="admin-panel px-4 py-3">
                  <p className="admin-eyebrow">Rencana Penggunaan Dana</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-black">
                    {selectedCampaign.fundUsagePlan}
                  </p>
                </div>
                <div className="admin-panel px-4 py-3">
                  <p className="admin-eyebrow">Dokumen Pendukung</p>
                  <p className="mt-1.5 text-[14px] font-medium text-black">
                    {selectedCampaign.documentLabel}
                  </p>
                </div>
                {selectedCampaign.moderationNote && (
                  <div className="rounded-xl border border-[#F7D9A0] bg-[#FFF7E0] px-4 py-3">
                    <p className="admin-eyebrow text-[#945B00]">Catatan Moderasi</p>
                    <p className="mt-1.5 text-[13.5px] text-[#945B00]">
                      {selectedCampaign.moderationNote}
                    </p>
                  </div>
                )}
              </div>
            )}

            {detailTab === 'riwayat' && (
              <ol className="space-y-3">
                {selectedCampaign.statusHistory.map((entry, index) => (
                  <li key={`${entry.status}-${index}`} className="admin-panel px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="admin-tabular text-[12px] text-[#616161]">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] text-black">{entry.note}</p>
                    {entry.by && (
                      <p className="mt-0.5 text-[12px] text-[#616161]">Oleh: {entry.by}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(modalStatus && selectedCampaign)}
        onClose={() => setModalStatus(null)}
        title={
          modalStatus === 'Approved'
            ? 'Setujui Campaign'
            : modalStatus === 'Revision'
              ? 'Minta Revisi Campaign'
              : modalStatus === 'Inactive'
                ? 'Nonaktifkan Campaign'
                : 'Tolak Campaign'
        }
        description={selectedCampaign ? selectedCampaign.title : ''}
        confirmLabel={
          modalStatus === 'Approved'
            ? 'Setujui'
            : modalStatus === 'Revision'
              ? 'Kirim Revisi'
              : modalStatus === 'Inactive'
                ? 'Nonaktifkan'
                : 'Tolak'
        }
        tone={
          modalStatus === 'Approved'
            ? 'primary'
            : modalStatus === 'Revision'
              ? 'warning'
              : 'danger'
        }
        reasonLabel="Catatan verifikasi"
        reasonPlaceholder="Tuliskan hasil pemeriksaan poster, anggaran, atau dokumen..."
        requireReason={modalStatus !== 'Approved'}
        onConfirm={(note) => {
          if (!selectedCampaign || !modalStatus) return
          moderateCampaign(selectedCampaign.id, modalStatus, note)
          setModalStatus(null)
        }}
      />
    </AdminShell>
  )
}
