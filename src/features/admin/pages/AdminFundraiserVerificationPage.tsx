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
import type { FundraiserAppStatus } from '@/features/admin/types/admin'

type AppTab = 'Semua' | FundraiserAppStatus
type Decision = 'Approved' | 'Rejected' | 'Revision'

/**
 * Verifikasi Penggalang Dana (PRD 4.3A): pemeriksaan identitas KTP, verifikasi wajah,
 * data rekening, dan persetujuan aturan sebelum akun diizinkan membuat campaign.
 */
export default function AdminFundraiserVerificationPage() {
  const { fundraiserApps, users, decideFundraiserApp, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<AppTab>('Pending')
  const [orgFilter, setOrgFilter] = useState('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<'identitas' | 'rekening' | 'riwayat'>('identitas')
  const [decision, setDecision] = useState<Decision | null>(null)

  const counts = useMemo(
    () => ({
      Semua: fundraiserApps.length,
      Pending: fundraiserApps.filter((a) => a.status === 'Pending').length,
      Approved: fundraiserApps.filter((a) => a.status === 'Approved').length,
      Rejected: fundraiserApps.filter((a) => a.status === 'Rejected').length,
    }),
    [fundraiserApps],
  )

  const orgOptions = useMemo(() => {
    const unique = Array.from(new Set(fundraiserApps.map((a) => a.organizationType)))
    return [{ value: 'Semua', label: 'Semua Tipe Pengajuan' }, ...unique.map((o) => ({ value: o, label: o }))]
  }, [fundraiserApps])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return fundraiserApps.filter((app) => {
      if (tab !== 'Semua' && app.status !== tab) return false
      if (orgFilter !== 'Semua' && app.organizationType !== orgFilter) return false
      if (
        q &&
        !app.applicantName.toLowerCase().includes(q) &&
        !app.email.toLowerCase().includes(q) &&
        !app.id.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [fundraiserApps, search, tab, orgFilter])

  const selected = fundraiserApps.find((a) => a.id === selectedId) ?? null
  const selectedUser = selected ? users.find((u) => u.id === selected.userId) ?? null : null

  const resetFilters = () => {
    setSearch('')
    setOrgFilter('Semua')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal' ? viewStateOverride : filtered.length === 0 ? 'empty' : 'normal'

  return (
    <AdminShell title="Verifikasi Penggalang Dana">
      <PageHeader
        title="Verifikasi Penggalang Dana"
        description="Periksa identitas KTP, hasil verifikasi wajah, nomor rekening, dan persetujuan aturan DonDu sebelum pengajuan penggalang disetujui, direvisi, atau ditolak."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Pengajuan"
          value={String(fundraiserApps.length)}
          hint="Seluruh penggalang terdaftar"
        />
        <StatCard
          label="Menunggu Verifikasi"
          value={String(counts.Pending)}
          hint="Perlu pemeriksaan Admin"
          accent={counts.Pending > 0}
        />
        <StatCard label="Disetujui" value={String(counts.Approved)} hint="Berhak membuat campaign" />
        <StatCard label="Ditolak" value={String(counts.Rejected)} hint="Dapat mengajukan ulang" />
      </div>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat daftar pengajuan penggalang..."
        emptyTitle="Tidak ada pengajuan yang cocok"
        emptyDescription="Ubah kata kunci, pilih tab status lain, atau atur ulang filter tipe pengajuan."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-4">
          <UnderlineTabs
            ariaLabel="Filter status pengajuan penggalang"
            value={tab}
            onChange={setTab}
            items={[
              { id: 'Pending', label: 'Menunggu', count: counts.Pending },
              { id: 'Approved', label: 'Disetujui', count: counts.Approved },
              { id: 'Rejected', label: 'Ditolak', count: counts.Rejected },
              { id: 'Semua', label: 'Semua', count: counts.Semua },
            ]}
          />

          <FilterBar
            onReset={resetFilters}
            meta={
              <span className="text-[12.5px] text-[#616161]">{filtered.length} pengajuan</span>
            }
          >
            <FilterSearch
              label="Cari pengajuan penggalang"
              value={search}
              onChange={setSearch}
              placeholder="Cari nama, email, atau ID..."
            />
            <FilterSelect
              label="Filter tipe pengajuan"
              value={orgFilter}
              onChange={setOrgFilter}
              options={orgOptions}
            />
          </FilterBar>

          <AdminTableCard footerText={`Menampilkan ${filtered.length} pengajuan penggalang`}>
            <table className="admin-table admin-table--clickable min-w-[940px]">
              <thead>
                <tr>
                  <th scope="col">Pemohon</th>
                  <th scope="col">Identitas KTP</th>
                  <th scope="col">Rekening</th>
                  <th scope="col">Tipe Pengajuan</th>
                  <th scope="col">Diajukan</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr
                    key={app.id}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(app.id)
                      setDetailTab('identitas')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedId(app.id)
                        setDetailTab('identitas')
                      }
                    }}
                  >
                    <td>
                      <p className="font-medium">{app.applicantName}</p>
                      <p className="admin-table__sub truncate">
                        {app.id} · {app.email}
                      </p>
                    </td>
                    <td className="admin-table__sub">{app.ktpLabel}</td>
                    <td className="admin-table__sub">
                      {app.bankName} · {app.bankAccountMasked}
                    </td>
                    <td className="text-[#616161]">{app.organizationType}</td>
                    <td className="admin-tabular text-[13px] text-[#616161]">
                      {app.submittedAt}
                    </td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--quiet"
                          onClick={() => {
                            setSelectedId(app.id)
                            setDetailTab('identitas')
                          }}
                        >
                          Detail
                        </button>
                        {app.status === 'Pending' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--primary"
                            onClick={() => setDecision('Approved')}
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
        isOpen={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.applicantName ?? ''}
        subtitle={selected ? `${selected.id} · Diajukan ${selected.submittedAt}` : ''}
        status={selected?.status}
        footer={
          selected && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {selected.status === 'Pending' ? (
                <>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                    onClick={() => setDecision('Rejected')}
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--secondary"
                    onClick={() => setDecision('Revision')}
                  >
                    Minta Revisi
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--primary"
                    onClick={() => setDecision('Approved')}
                  >
                    Setujui
                  </button>
                </>
              ) : (
                <p className="text-[12.5px] text-[#616161]">
                  Keputusan terakhir: {selected.status}. Ajukan ulang lewat penggalang untuk
                  membuka kembali pemeriksaan.
                </p>
              )}
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <UnderlineTabs
              ariaLabel="Bagian pemeriksaan penggalang"
              value={detailTab}
              onChange={setDetailTab}
              items={[
                { id: 'identitas', label: 'Identitas' },
                { id: 'rekening', label: 'Rekening' },
                { id: 'riwayat', label: 'Riwayat', count: selected.statusHistory.length },
              ]}
            />

            {detailTab === 'identitas' && (
              <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                <div>
                  <dt className="admin-eyebrow">Nama Lengkap</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">
                    {selected.applicantName}
                  </dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">Email</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">{selected.email}</dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">NIK</dt>
                  <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                    {selected.nikMasked}
                  </dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">Tipe Pengajuan</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">
                    {selected.organizationType}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="admin-eyebrow">Berkas KTP</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">
                    {selected.ktpLabel}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="admin-eyebrow">Verifikasi Wajah</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">
                    {selected.faceCheckLabel}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="admin-eyebrow">Persetujuan Aturan</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">
                    {selected.agreedTerms
                      ? 'Menyetujui aturan penggalangan dana DonDu'
                      : 'Belum menyetujui aturan DonDu'}
                  </dd>
                </div>
              </dl>
            )}

            {detailTab === 'rekening' && (
              <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                <div>
                  <dt className="admin-eyebrow">Nama Bank</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">{selected.bankName}</dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">Nomor Rekening</dt>
                  <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                    {selected.bankAccountMasked}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="admin-eyebrow">Atas Nama</dt>
                  <dd className="mt-1 text-[14px] font-medium text-black">
                    {selected.accountHolder}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="admin-eyebrow">Catatan Admin</dt>
                  <dd className="mt-1 text-[13.5px] text-[#616161]">
                    {selected.adminNote || 'Belum ada catatan keputusan.'}
                  </dd>
                </div>
              </dl>
            )}

            {detailTab === 'riwayat' && (
              <>
                {selectedUser && (
                  <div className="admin-panel px-4 py-3">
                    <p className="admin-eyebrow">Akun Terkait</p>
                    <p className="mt-1 text-[13.5px] text-black">
                      {selectedUser.name} · {selectedUser.city} · terdaftar{' '}
                      {selectedUser.registeredAt}
                    </p>
                  </div>
                )}
                <ol className="space-y-3">
                  {selected.statusHistory.map((entry, index) => (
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
              </>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(selected && decision)}
        onClose={() => setDecision(null)}
        title={
          decision === 'Approved'
            ? 'Setujui Pengajuan Penggalang'
            : decision === 'Revision'
              ? 'Minta Revisi Pengajuan'
              : 'Tolak Pengajuan Penggalang'
        }
        description={selected ? `${selected.applicantName} (${selected.id})` : ''}
        confirmLabel={
          decision === 'Approved' ? 'Setujui' : decision === 'Revision' ? 'Kirim Revisi' : 'Tolak'
        }
        tone={decision === 'Approved' ? 'primary' : decision === 'Revision' ? 'warning' : 'danger'}
        reasonLabel="Catatan keputusan"
        reasonPlaceholder="Tuliskan hasil pemeriksaan KTP, wajah, atau rekening..."
        warningMessage={
          decision === 'Approved'
            ? 'Akun akan langsung berstatus penggalang dan dapat membuat campaign.'
            : undefined
        }
        onConfirm={(note) => {
          if (!selected || !decision) return
          decideFundraiserApp(selected.id, decision, note)
          setDecision(null)
        }}
      />
    </AdminShell>
  )
}
