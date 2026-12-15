import { useMemo, useState } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { ActivityLogEntry } from '@/features/admin/types/admin'

export default function AdminActivityLogsPage() {
  const { activityLogs, viewStateOverride, setViewStateOverride } = useAdminSimulation()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const activityTypes = useMemo(
    () => ['Semua', ...Array.from(new Set(activityLogs.map((l) => l.activityType)))],
    [activityLogs],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activityLogs.filter((log) => {
      if (typeFilter !== 'Semua' && log.activityType !== typeFilter) return false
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
  }, [activityLogs, typeFilter, search])

  const selectedIndex = filtered.findIndex((l) => l.id === selectedId)
  const selectedLog: ActivityLogEntry | null =
    selectedIndex >= 0 ? filtered[selectedIndex] : null

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  const hasFilters = search.trim() !== '' || typeFilter !== 'Semua'

  return (
    <AdminShell
      title="Log Aktivitas"
      subtitle="Catatan audit permanen (read-only) untuk seluruh tindakan moderasi, verifikasi, dan perubahan akun."
    >
      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat audit log aktivitas..."
        emptyTitle="Belum ada entri log yang sesuai filter"
        onEmptyAction={() => {
          setSearch('')
          setTypeFilter('Semua')
          setViewStateOverride('normal')
        }}
        onRetry={() => setViewStateOverride('normal')}
      >
        <AdminTableCard
          toolbar={
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="search"
                  aria-label="Cari objek, alasan, atau Admin"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari objek, alasan, atau Admin..."
                  className="h-[36px] w-full rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:outline-none sm:w-[280px]"
                />

                <select
                  aria-label="Filter jenis aktivitas"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                >
                  {activityTypes.map((t) => (
                    <option key={t} value={t}>
                      {t === 'Semua' ? 'Semua Aktivitas' : t}
                    </option>
                  ))}
                </select>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('')
                      setTypeFilter('Semua')
                    }}
                    className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                  >
                    Atur ulang
                  </button>
                )}
              </div>

              <span className="admin-tabular text-[12px] text-[#5A6861]">
                {filtered.length} entri tercatat
              </span>
            </>
          }
          footerText={`Menampilkan ${filtered.length} dari ${activityLogs.length} entri log audit`}
        >
          <table className="w-full min-w-[840px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                <th className="px-5 py-3">Waktu</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Aktivitas</th>
                <th className="px-4 py-3">Objek</th>
                <th className="px-4 py-3">Perubahan</th>
                <th className="px-5 py-3">Alasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
              {filtered.map((log) => (
                <tr
                  key={log.id}
                  onClick={() => setSelectedId(log.id)}
                  className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                >
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedId(log.id)
                      }}
                      className="text-left focus-visible:underline"
                    >
                      <p className="admin-tabular text-[12.5px] font-medium text-[#111815] group-hover:text-[#06865D]">
                        {log.timestamp}
                      </p>
                      <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">{log.id}</p>
                    </button>
                  </td>
                  <td className="px-4 py-4 text-[#111815]">{log.adminName}</td>
                  <td className="px-4 py-4 font-medium text-[#056B4A]">{log.activityType}</td>
                  <td className="px-4 py-4 text-[#111815]">{log.targetObject}</td>
                  <td className="px-4 py-4">
                    {log.previousStatus && log.nextStatus ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={log.previousStatus} />
                        <span className="text-[12px] text-[#8C9992]">ke</span>
                        <StatusBadge status={log.nextStatus} />
                      </div>
                    ) : (
                      <span className="text-[12.5px] text-[#5A6861]">Tercatat</span>
                    )}
                  </td>
                  <td className="max-w-[260px] truncate px-5 py-4 text-[13px] text-[#5A6861]">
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
          selectedIndex < filtered.length - 1 &&
          setSelectedId(filtered[selectedIndex + 1].id)
        }
      >
        {selectedLog && (
          <div className="space-y-5">
            <dl className="grid gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-[#5A6861]">Waktu Tercatat</dt>
                <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedLog.timestamp}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Pelaku Admin</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedLog.adminName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Jenis Aktivitas</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#056B4A]">
                  {selectedLog.activityType}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#5A6861]">Objek Terkait</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                  {selectedLog.targetObject}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-[#E6EBE8] bg-white p-4">
              <p className="text-[12px] font-medium text-[#5A6861]">Perubahan Status</p>
              {selectedLog.previousStatus && selectedLog.nextStatus ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <div className="rounded-lg border border-[#E6EBE8] bg-[#F8FAF9] px-3 py-1.5">
                    <span className="mr-2 text-[11.5px] text-[#5A6861]">Sebelum:</span>
                    <StatusBadge status={selectedLog.previousStatus} />
                  </div>
                  <span className="text-[12px] text-[#8C9992]">menjadi</span>
                  <div className="rounded-lg border border-[#E6EBE8] bg-[#F8FAF9] px-3 py-1.5">
                    <span className="mr-2 text-[11.5px] text-[#5A6861]">Sesudah:</span>
                    <StatusBadge status={selectedLog.nextStatus} />
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[13.5px] text-[#5A6861]">
                  Tindakan administratif tercatat tanpa perubahan status objek.
                </p>
              )}
            </div>

            <div>
              <h3 className="text-[13px] font-semibold text-[#111815]">Alasan Tindakan</h3>
              <p className="mt-1.5 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 text-[13.5px] leading-relaxed text-[#111815]">
                {selectedLog.reason}
              </p>
            </div>

            <div className="rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4">
              <p className="text-[12.5px] font-semibold text-[#111815]">
                Catatan Audit Permanen (Read-Only)
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#5A6861]">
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
