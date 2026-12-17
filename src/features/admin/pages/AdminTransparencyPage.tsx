import { useMemo, useState } from 'react'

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
import { formatRupiah } from '@/features/admin/utils/formatters'

type UsageTab = 'Semua' | 'Penggunaan Dana' | 'Penyaluran Barang'
type Section = 'laporan' | 'campaign'

/**
 * Laporan dan Transparansi (PRD 4.9B): verifikasi laporan penggunaan dana dan
 * penyaluran barang, ditambah ringkasan alokasi dana per campaign untuk publikasi.
 */
export default function AdminTransparencyPage() {
  const { usageReports, campaigns, verifyUsageReport, viewStateOverride, setViewStateOverride } =
    useAdminSimulation()

  const [section, setSection] = useState<Section>('laporan')
  const [tab, setTab] = useState<UsageTab>('Semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const counts = useMemo(() => {
    const pending = usageReports.filter((u) => !u.verifiedByAdmin).length
    return {
      total: usageReports.length,
      pending,
      verified: usageReports.length - pending,
      campaign: campaigns.length,
    }
  }, [usageReports, campaigns])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return usageReports.filter((u) => {
      if (tab !== 'Semua' && u.reportType !== tab) return false
      if (
        q &&
        !u.campaignTitle.toLowerCase().includes(q) &&
        !u.fundraiserName.toLowerCase().includes(q) &&
        !u.id.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [usageReports, tab, search])

  const selected = usageReports.find((u) => u.id === selectedId) ?? null

  const resetFilters = () => {
    setTab('Semua')
    setSearch('')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal' ? viewStateOverride : filtered.length === 0 ? 'empty' : 'normal'

  return (
    <AdminShell title="Laporan dan Transparansi">
      <PageHeader
        title="Laporan dan Transparansi"
        description="Verifikasi laporan penggunaan dana dan penyaluran barang dari penggalang, lalu pastikan alokasi dana yang ditampilkan pada halaman publik selalu berbasis bukti yang terdokumentasi."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Menunggu Verifikasi"
          value={String(counts.pending)}
          hint="Laporan belum diverifikasi"
          accent={counts.pending > 0}
        />
        <StatCard label="Terverifikasi" value={String(counts.verified)} hint="Siap ditampilkan publik" />
        <StatCard
          label="Total Laporan"
          value={String(counts.total)}
          hint="Penggunaan dana & penyaluran barang"
        />
        <StatCard
          label="Dana Dialokasikan"
          value={formatRupiah(campaigns.reduce((sum, c) => sum + c.collectedAmount, 0))}
          hint={`${counts.campaign} campaign aktif`}
        />
      </div>

      <div className="space-y-6">
        <UnderlineTabs
          ariaLabel="Pilih bagian halaman transparansi"
          value={section}
          onChange={setSection}
          items={[
            { id: 'laporan', label: 'Laporan Penggunaan', count: counts.total },
            { id: 'campaign', label: 'Alokasi Dana Campaign', count: counts.campaign },
          ]}
        />

        {section === 'laporan' ? (
          <DataStateBoundary
            state={effectiveState}
            loadingLabel="Memuat laporan penggunaan dana..."
            emptyTitle="Tidak ada laporan pada filter ini"
            emptyDescription="Ubah kata kunci pencarian atau pilih jenis laporan lain."
            onEmptyAction={resetFilters}
            onRetry={() => setViewStateOverride('normal')}
          >
            <div className="space-y-4">
              <FilterBar
                onReset={resetFilters}
                meta={
                  <span className="text-[12.5px] text-[#616161]">{filtered.length} laporan</span>
                }
              >
                <FilterSearch
                  label="Cari laporan penggunaan"
                  value={search}
                  onChange={setSearch}
                  placeholder="Cari campaign, penggalang, atau ID..."
                />
                <FilterSelect
                  label="Filter jenis laporan"
                  value={tab}
                  onChange={(v) => setTab(v as UsageTab)}
                  options={[
                    { value: 'Semua', label: 'Semua Jenis Laporan' },
                    { value: 'Penggunaan Dana', label: 'Penggunaan Dana' },
                    { value: 'Penyaluran Barang', label: 'Penyaluran Barang' },
                  ]}
                />
              </FilterBar>

              <AdminTableCard footerText={`Menampilkan ${filtered.length} laporan`}>
                <table className="admin-table admin-table--clickable min-w-[940px]">
                  <thead>
                    <tr>
                      <th scope="col">Campaign</th>
                      <th scope="col">Penggalang</th>
                      <th scope="col">Jenis Laporan</th>
                      <th scope="col" className="text-right">
                        Dana / Jumlah
                      </th>
                      <th scope="col">Diajukan</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u) => (
                      <tr
                        key={u.id}
                        tabIndex={0}
                        onClick={() => setSelectedId(u.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') setSelectedId(u.id)
                        }}
                      >
                        <td className="max-w-[300px]">
                          <p className="truncate font-medium">{u.campaignTitle}</p>
                          <p className="admin-table__sub admin-tabular">{u.id}</p>
                        </td>
                        <td className="text-[#616161]">{u.fundraiserName}</td>
                        <td className="text-[#616161]">{u.reportType}</td>
                        <td className="admin-tabular text-right font-medium">
                          {u.amountUsedOrQty}
                        </td>
                        <td className="admin-tabular text-[13px] text-[#616161]">
                          {u.submittedAt}
                        </td>
                        <td>
                          <StatusBadge status={u.verifiedByAdmin ? 'Approved' : 'Pending'} />
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              className="admin-btn admin-btn--sm admin-btn--quiet"
                              onClick={() => setSelectedId(u.id)}
                            >
                              Detail
                            </button>
                            {!u.verifiedByAdmin && (
                              <button
                                type="button"
                                className="admin-btn admin-btn--sm admin-btn--primary"
                                onClick={() => verifyUsageReport(u.id)}
                              >
                                Verifikasi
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
        ) : (
          <AdminTableCard
            toolbar={
              <div>
                <p className="admin-section-title">Alokasi Dana per Campaign</p>
                <p className="text-[12.5px] text-[#616161]">
                  Dasar angka yang ditampilkan pada halaman transparansi publik
                </p>
              </div>
            }
            footerText={`${campaigns.length} campaign tercatat`}
          >
            <table className="admin-table min-w-[860px]">
              <thead>
                <tr>
                  <th scope="col">Campaign</th>
                  <th scope="col">Penggalang</th>
                  <th scope="col" className="text-right">
                    Target
                  </th>
                  <th scope="col" className="text-right">
                    Terkumpul
                  </th>
                  <th scope="col" className="text-right">
                    Capaian
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => {
                  const progress =
                    c.targetAmount > 0
                      ? Math.min(100, Math.round((c.collectedAmount / c.targetAmount) * 100))
                      : 0
                  return (
                    <tr key={c.id}>
                      <td className="max-w-[300px]">
                        <p className="truncate font-medium">{c.title}</p>
                        <p className="admin-table__sub admin-tabular">{c.id}</p>
                      </td>
                      <td className="text-[#616161]">{c.fundraiserName}</td>
                      <td className="admin-tabular text-right">
                        {formatRupiah(c.targetAmount)}
                      </td>
                      <td className="admin-tabular text-right font-medium text-[#056B4A]">
                        {formatRupiah(c.collectedAmount)}
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-2">
                          <span className="admin-tabular text-[13px] font-medium">
                            {progress}%
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-16 overflow-hidden rounded-full bg-[#EFEFEF]"
                          >
                            <span
                              className="block h-full rounded-full bg-[#06865D]"
                              style={{ width: `${progress}%` }}
                            />
                          </span>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={c.status} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </AdminTableCard>
        )}
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.campaignTitle ?? ''}
        subtitle={selected ? `${selected.id} · Diajukan ${selected.submittedAt}` : ''}
        status={selected ? (selected.verifiedByAdmin ? 'Approved' : 'Pending') : undefined}
        footer={
          selected && !selected.verifiedByAdmin ? (
            <button
              type="button"
              className="admin-btn admin-btn--sm admin-btn--primary"
              onClick={() => {
                verifyUsageReport(selected.id)
                setSelectedId(null)
              }}
            >
              Verifikasi Laporan
            </button>
          ) : (
            <p className="text-[12.5px] text-[#616161]">
              Laporan ini sudah diverifikasi dan siap ditampilkan pada halaman transparansi.
            </p>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Penggalang</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selected.fundraiserName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Jenis Laporan</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">{selected.reportType}</dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Dana / Jumlah</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-semibold text-[#056B4A]">
                  {selected.amountUsedOrQty}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">ID Laporan</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                  {selected.id}
                </dd>
              </div>
            </dl>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Uraian Kegiatan</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-black">{selected.summary}</p>
            </div>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Dokumentasi</p>
              <p className="mt-1.5 text-[13.5px] text-black">{selected.documentationLabel}</p>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </AdminShell>
  )
}
