import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { FilterBar, FilterSelect } from '@/features/admin/components/FilterBar'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { StatCard } from '@/features/admin/components/StatCard'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminNotificationCategory } from '@/features/admin/types/admin'

type CategoryFilter = 'Semua' | AdminNotificationCategory

const CATEGORIES: CategoryFilter[] = [
  'Semua',
  'Moderasi',
  'Campaign',
  'Penggalang',
  'Laporan',
  'Pencairan',
  'Transaksi',
  'Sistem',
]

const CATEGORY_TARGETS: Record<AdminNotificationCategory, string> = {
  Moderasi: 'Barang',
  Campaign: 'Campaign',
  Penggalang: 'Penggalang',
  Laporan: 'Laporan',
  Pencairan: 'Pencairan',
  Transaksi: 'Transaksi',
  Sistem: 'Sistem',
}

/** Notifikasi Admin (PRD 4.12): daftar peringatan aktivitas yang perlu tindak lanjut. */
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

  const categoryCounts = useMemo(() => {
    const counts = new Map<AdminNotificationCategory, number>()
    for (const item of notifications) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
    }
    return counts
  }, [notifications])

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      if (tab === 'unread' && item.read) return false
      if (categoryFilter !== 'Semua' && item.category !== categoryFilter) return false
      return true
    })
  }, [notifications, tab, categoryFilter])

  const resetFilters = () => {
    setTab('all')
    setCategoryFilter('Semua')
    setViewStateOverride('normal')
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filtered.length === 0
        ? 'empty'
        : 'normal'

  return (
    <AdminShell title="Notifikasi Admin">
      <PageHeader
        title="Notifikasi Admin"
        description="Peringatan aktivitas platform yang memerlukan pemeriksaan atau tindak lanjut: unggahan baru, pengajuan campaign, laporan pengguna, dan proses pencairan dana."
        actions={
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
          >
            Tandai semua dibaca
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Belum Dibaca"
          value={String(unreadCount)}
          hint="Perlu ditindaklanjuti"
          accent={unreadCount > 0}
        />
        <StatCard
          label="Total Notifikasi"
          value={String(notifications.length)}
          hint="Seluruh peringatan tercatat"
        />
        <StatCard
          label="Kategori Aktif"
          value={String(categoryCounts.size)}
          hint="Jenis notifikasi masuk"
        />
        <StatCard
          label="Notifikasi Terbaru"
          value={notifications[0]?.createdAt ?? 'Belum ada'}
          hint="Waktu peringatan terakhir"
        />
      </div>

      <FilterBar
        onReset={resetFilters}
        meta={
          <span className="text-[12.5px] text-[#616161]">
            {filtered.length} notifikasi
          </span>
        }
      >
        <FilterSelect
          label="Filter kategori notifikasi"
          value={categoryFilter}
          onChange={(v) => setCategoryFilter(v as CategoryFilter)}
          options={CATEGORIES.map((cat) => ({
            value: cat,
            label: cat === 'Semua' ? 'Semua Kategori' : cat,
          }))}
        />
      </FilterBar>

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
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <AdminTableCard
          tabs={
            <UnderlineTabs
              ariaLabel="Filter status pembacaan notifikasi"
              value={tab}
              onChange={setTab}
              items={[
                { id: 'all', label: 'Semua', count: notifications.length },
                { id: 'unread', label: 'Belum Dibaca', count: unreadCount },
              ]}
            />
          }
          footerText={`Menampilkan ${filtered.length} dari ${notifications.length} notifikasi (${unreadCount} belum dibaca)`}
        >
          <ul className="divide-y divide-[#F0F0F0]">
            {filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(item.id)
                    navigate(item.targetRoute)
                  }}
                  className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAFAFA]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.read && (
                        <span
                          aria-label="Belum dibaca"
                          className="h-2 w-2 shrink-0 rounded-full bg-[#06865D]"
                        />
                      )}
                      <span className="admin-badge admin-badge--neutral">
                        {item.category} · {CATEGORY_TARGETS[item.category]}
                      </span>
                      <span className="admin-tabular text-[12px] text-[#616161]">
                        {item.createdAt}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-[14px] text-[#000000] group-hover:text-[#06865D] ${
                        item.read ? 'font-medium' : 'font-semibold'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-[#616161]">{item.detail}</p>
                  </div>

                  <span className="shrink-0 text-[12.5px] font-medium text-[#056B4A]">
                    Buka
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </AdminTableCard>
      </DataStateBoundary>
    </AdminShell>
  )
}
