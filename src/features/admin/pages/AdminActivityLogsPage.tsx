import { useMemo, useState } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSearch, FilterSelect } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { ActivityLogEntry } from '@/features/admin/types/admin'

/** Log Aktivitas (PRD 4.13): catatan audit permanen dan read-only. */
export default function AdminActivityLogsPage() {
  const { activityLogs, viewStateOverride, setViewStateOverride } = useAdminSimulation()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('Semua')
  const [adminFilter, setAdminFilter] = useState('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const activityTypes = useMemo(
    () => ['Semua', ...Array.from(new Set(activityLogs.map((l) => l.activityType)))],
    [activityLogs],
  )

  const admins = useMemo(
    () => ['Semua', ...Array.from(new Set(activityLogs.map((l) => l.adminName)))],
    [activityLogs],
  )

  const stats = useMemo(
    () => ({
      total: activityLogs.length,
      admins: new Set(activityLogs.map((l) => l.adminName)).size,
      latest: activityLogs[0]?.timestamp ?? 'Belum ada',
      changes: activityLogs.filter((l) => l.previousStatus && l.nextStatus).length,
    }),
    [activityLogs],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activityLogs.filter((log) => {
      if (typeFilter !== 'Semua' && log.activityType !== typeFilter) return false
      if (adminFilter !== 'Semua' && log.adminName !== adminFilter) return false
      if (
        q &&
        !log.targetObject.toLowerCase().includes(q) &&
        !log.reason.toLowerCase().includes(q) &&
        !log.adminName.toLowerCase().includes(q) &&
        !log.activityType.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [activityLogs, typeFilter, adminFilter, search])

  const selectedIndex = filtered.findIndex((l) => l.id === selectedId)
  const selectedLog: ActivityLogEntry | null = selectedIndex >= 0 ? filtered[selectedIndex] : null

  const resetFilters = () => {
    setSearch('')
    setTypeFilter('Semua')
    setAdminFilter('Semua')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell title="Log Aktivitas">
      <PageHeader
        title="Log Aktivitas"
        description="Catatan audit permanen (read-only) untuk seluruh tindakan moderasi, verifikasi, perubahan status, dan penanganan laporan. Entri tidak dapat diubah atau dihapus."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Entri" value={String(stats.total)} hint="Seluruh tindakan tercatat" />
        <StatCard label="Admin Aktif" value={String(stats.admins)} hint="Pemilik tindakan" />
        <StatCard label="Perubahan Status" value={String(stats.changes)} hint="Transisi status objek" />
        <StatCard label="Entri Terbaru" value={stats.latest} hint="Waktu audit terakhir" />
      </div>

      <FilterBar
        onReset={resetFilters}
        meta={<span className="text-[12.5px] text-[#616161]">{filtered.length} entri</span>}
      >
        <FilterSearch
          label="Cari objek, alasan, atau Admin"
          value={search}
          onChange={setSearch}
          placeholder="Cari objek, alasan, atau Admin..."
        />
        <FilterSelect
          label="Filter jenis aktivitas"
          value={typeFilter}
          onChange={setTypeFilter}
          options={activityTypes.map((t) => ({
            value: t,
            label: t === 'Semua' ? 'Semua Aktivitas' : t,
          }))}
        />
        <FilterSelect
          label="Filter Admin"
          value={adminFilter}
          onChange={setAdminFilter}
          options={admins.map((a) => ({
            value: a,
            label: a === 'Semua' ? 'Semua Admin' : a,
          }))}
        />
      </FilterBar>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat audit log aktivitas..."
        emptyTitle="Belum ada entri log yang sesuai filter"
        emptyDescription="Ubah kata kunci pencarian atau atur ulang filter jenis aktivitas dan Admin."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <AdminTableCard footerText={`Menampilkan ${filtered.length} dari ${activityLogs.length} entri log audit`}>
          <table className="admin-table admin-table--clickable min-w-[900px]">
            <thead>
              <tr>
                <th scope="col">Waktu</th>
                <th scope="col">Admin</th>
                <th scope="col">Aktivitas</th>
                <th scope="col">Objek</th>
                <th scope="col">Perubahan</th>
                <th scope="col">Alasan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr
                  key={log.id}
                  tabIndex={0}
                  onClick={() => setSelectedId(log.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setSelectedId(log.id)
                  }}
                >
                  <td>
                    <p className="admin-tabular text-[12.5px] font-medium">{log.timestamp}</p>
                    <p className="admin-table__sub admin-tabular">{log.id}</p>
                  </td>
                  <td>{log.adminName}</td>
                  <td className="font-medium text-[#06865D]">{log.activityType}</td>
                  <td className="text-[#616161]">{log.targetObject}</td>
                  <td>
                    {log.previousStatus && log.nextStatus ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={log.previousStatus} />
                        <span className="text-[12px] text-[#616161]">ke</span>
                        <StatusBadge status={log.nextStatus} />
                      </div>
                    ) : (
                      <span className="text-[12.5px] text-[#616161]">Tercatat</span>
                    )}
                  </td>
                  <td className="max-w-[260px] truncate text-[13px] text-[#616161]">
                    {log.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminTableCard>
      </DataStateBoundary>

      <SlideOverDrawer
        isOpen={Boolean(selectedLog)}
        onClose={() => setSelectedId(null)}
        title={selectedLog ? selectedLog.activityType : ''}
        subtitle={selectedLog ? `${selectedLog.id} · ${selectedLog.timestamp}` : ''}
        status={selectedLog?.nextStatus}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => selectedIndex > 0 && setSelectedId(filtered[selectedIndex - 1].id)}
        onNext={() =>
          selectedIndex < filtered.length - 1 && setSelectedId(filtered[selectedIndex + 1].id)
        }
      >
        {selectedLog && (
          <div className="space-y-5">
            <dl className="admin-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="admin-eyebrow">Waktu Tercatat</dt>
                <dd className="admin-tabular mt-1 text-[14px] font-medium text-black">
                  {selectedLog.timestamp}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Pelaku Admin</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedLog.adminName}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Jenis Aktivitas</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedLog.activityType}
                </dd>
              </div>
              <div>
                <dt className="admin-eyebrow">Objek Terkait</dt>
                <dd className="mt-1 text-[14px] font-medium text-black">
                  {selectedLog.targetObject}
                </dd>
              </div>
            </dl>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Perubahan Status</p>
              {selectedLog.previousStatus && selectedLog.nextStatus ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11.5px] text-[#616161]">Sebelum:</span>
                    <StatusBadge status={selectedLog.previousStatus} />
                  </div>
                  <span className="text-[12px] text-[#616161]">menjadi</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11.5px] text-[#616161]">Sesudah:</span>
                    <StatusBadge status={selectedLog.nextStatus} />
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[13.5px] text-[#616161]">
                  Tindakan administratif tercatat tanpa perubahan status objek.
                </p>
              )}
            </div>

            <div>
              <h3 className="admin-section-title">Alasan Tindakan</h3>
              <p className="admin-panel mt-2 px-4 py-3 text-[13.5px] leading-relaxed text-black">
                {selectedLog.reason}
              </p>
            </div>

            <div className="admin-panel px-4 py-3">
              <p className="admin-eyebrow">Catatan Audit Permanen</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#616161]">
                Entri log aktivitas ini bersifat permanen dan tidak dapat diubah atau dihapus demi
                menjaga integritas audit operasional platform DonDu.
              </p>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </AdminShell>
  )
}
