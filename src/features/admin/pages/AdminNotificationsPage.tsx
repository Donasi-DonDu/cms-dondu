import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminNotification } from '@/features/admin/types/admin'

type CategoryFilter = 'Semua' | AdminNotification['category']

const CATEGORIES: CategoryFilter[] = [
  'Semua',
  'Moderasi',
  'Campaign',
  'Laporan',
  'Pencairan',
  'Transaksi',
]

export default function AdminNotificationsPage() {
  const navigate = useNavigate()
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('Semua')

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  )

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      if (tab === 'unread' && item.read) return false
      if (categoryFilter !== 'Semua' && item.category !== categoryFilter) return false
      return true
    })
  }, [notifications, tab, categoryFilter])

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell
      title="Notifikasi Admin"
      subtitle="Peringatan aktivitas yang memerlukan pemeriksaan atau tindak lanjut."
    >
      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat notifikasi Admin..."
        emptyTitle={
          tab === 'unread' && categoryFilter === 'Semua'
            ? 'Semua notifikasi sudah ditangani'
            : 'Tidak ada notifikasi sesuai filter'
        }
        emptyDescription={
          tab === 'unread' && categoryFilter === 'Semua'
            ? 'Tidak ada notifikasi belum dibaca saat ini.'
            : 'Ubah filter kategori atau tampilkan seluruh notifikasi.'
        }
        emptyActionLabel="Lihat Semua"
        onEmptyAction={() => {
          setTab('all')
          setCategoryFilter('Semua')
          setViewStateOverride('normal')
        }}
        onRetry={() => setViewStateOverride('normal')}
      >
        <AdminTableCard
          tabs={
            <UnderlineTabs
              value={tab}
              onChange={setTab}
              items={[
                { id: 'all', label: 'Semua', count: notifications.length },
                { id: 'unread', label: 'Belum Dibaca', count: unreadCount },
              ]}
            />
          }
          toolbar={
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter kategori notifikasi"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                  className="h-[36px] rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'Semua' ? 'Semua Kategori' : cat}
                    </option>
                  ))}
                </select>

                {categoryFilter !== 'Semua' && (
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('Semua')}
                    className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                  >
                    Atur ulang
                  </button>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[13px] font-medium text-[#056B4A] hover:underline"
                >
                  Tandai semua dibaca
                </button>
              )}
            </>
          }
          footerText={`Menampilkan ${filtered.length} dari ${notifications.length} notifikasi (${unreadCount} belum dibaca)`}
        >
          <ul className="divide-y divide-[#F0F3F1]">
            {filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(item.id)
                    navigate(item.targetRoute)
                  }}
                  className="group flex w-full items-center justify-between gap-4 bg-white px-5 py-4 text-left transition-colors hover:bg-[#F4F8F6]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.read && (
                        <span
                          aria-label="Belum dibaca"
                          className="h-2 w-2 shrink-0 rounded-full bg-[#06865D]"
                        />
                      )}
                      <span className="text-[12px] font-medium text-[#5A6861]">
                        {item.category}
                      </span>
                      <span className="admin-tabular text-[12px] text-[#8C9992]">
                        {item.createdAt}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-[14px] text-[#111815] group-hover:text-[#06865D] ${
                        item.read ? 'font-medium' : 'font-semibold'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-[#5A6861]">{item.detail}</p>
                  </div>

                  <span className="shrink-0 text-[12.5px] font-medium text-[#056B4A]">Buka</span>
                </button>
              </li>
            ))}
          </ul>
        </AdminTableCard>
      </DataStateBoundary>
    </AdminShell>
  )
}
