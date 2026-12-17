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
import type { AdminUser, UserAccountStatus } from '@/features/admin/types/admin'
import { formatRupiah, getInitials } from '@/features/admin/utils/formatters'

type DetailTab = 'profil' | 'campaign' | 'barang' | 'donasi' | 'permintaan' | 'laporan' | 'riwayat'
type StatusFilter = 'Semua' | UserAccountStatus
type FundraiserFilter = 'Semua' | 'Penggalang' | 'Bukan Penggalang'

/**
 * Kelola Pengguna (PRD 4.3): daftar akun, pencarian, filter status akun dan status
 * penggalang, detail berisi riwayat, serta aksi aktif/nonaktif/blokir beralasan.
 */
export default function AdminUsersPage() {
  const {
    users,
    campaigns,
    goods,
    goodsRequests,
    moneyTransactions,
    reports,
    setUserAccountStatus,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua')
  const [roleFilter, setRoleFilter] = useState<FundraiserFilter>('Semua')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<DetailTab>('profil')
  const [targetStatus, setTargetStatus] = useState<UserAccountStatus | null>(null)

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (statusFilter !== 'Semua' && u.status !== statusFilter) return false
      if (roleFilter === 'Penggalang' && !u.isFundraiser) return false
      if (roleFilter === 'Bukan Penggalang' && u.isFundraiser) return false
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false
      return true
    })
  }, [users, search, statusFilter, roleFilter])

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null
  const userCampaigns = selectedUser
    ? campaigns.filter((c) => c.fundraiserName === selectedUser.name)
    : []
  const userGoods = selectedUser ? goods.filter((g) => g.donorId === selectedUser.id) : []
  const userDonations = selectedUser
    ? moneyTransactions.filter((t) => t.donorName === selectedUser.name)
    : []
  const userRequests = selectedUser
    ? goodsRequests.filter(
        (r) => r.donorName === selectedUser.name || r.recipientName === selectedUser.name,
      )
    : []
  const userReports = selectedUser
    ? reports.filter(
        (r) => r.reporterName === selectedUser.name || r.reportedParty === selectedUser.name,
      )
    : []
  const statusHistory = selectedUser ? (selectedUser.statusHistory ?? []) : []

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('Semua')
    setRoleFilter('Semua')
  }

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : filteredUsers.length === 0
        ? 'empty'
        : 'normal'

  const nextActionFor = (user: AdminUser): { label: string; status: UserAccountStatus } => {
    if (user.status === 'Aktif') return { label: 'Nonaktifkan', status: 'Nonaktif' }
    return { label: 'Aktifkan', status: 'Aktif' }
  }

  return (
    <AdminShell title="Kelola Pengguna">
      <PageHeader
        title="Kelola Pengguna"
        description="Seluruh akun DonDu: cari berdasarkan nama atau email, saring menurut status akun dan status penggalang, lalu periksa riwayat aktivitasnya."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Pengguna" value={String(users.length)} hint="Akun terdaftar seluruhnya" />
        <StatCard
          label="Penggalang Terverifikasi"
          value={String(users.filter((u) => u.isFundraiser).length)}
          hint="Berhak membuat campaign"
        />
        <StatCard
          label="Akun Aktif"
          value={String(users.filter((u) => u.status === 'Aktif').length)}
          hint="Dapat bertransaksi normal"
        />
        <StatCard
          label="Nonaktif / Diblokir"
          value={String(users.filter((u) => u.status !== 'Aktif').length)}
          hint="Akibat pelanggaran kebijakan"
        />
      </div>

      <DataStateBoundary
        state={effectiveState}
        loadingLabel="Memuat data pengguna DonDu..."
        emptyTitle="Tidak ada pengguna yang cocok"
        emptyDescription="Ubah kata kunci atau atur ulang filter status akun untuk melihat pengguna lain."
        onEmptyAction={resetFilters}
        onRetry={() => setViewStateOverride('normal')}
      >
        <FilterBar onReset={resetFilters} meta={<span className="text-[12.5px] text-[#616161]">{filteredUsers.length} pengguna</span>}>
          <FilterSearch
            label="Cari pengguna"
            value={search}
            onChange={setSearch}
            placeholder="Cari nama atau email..."
          />
          <FilterSelect
            label="Filter status akun"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as StatusFilter)}
            options={[
              { value: 'Semua', label: 'Semua Status Akun' },
              { value: 'Aktif', label: 'Aktif' },
              { value: 'Nonaktif', label: 'Nonaktif' },
              { value: 'Diblokir', label: 'Diblokir' },
            ]}
          />
          <FilterSelect
            label="Filter status penggalang"
            value={roleFilter}
            onChange={(v) => setRoleFilter(v as FundraiserFilter)}
            options={[
              { value: 'Semua', label: 'Semua Penggalang' },
              { value: 'Penggalang', label: 'Penggalang Dana' },
              { value: 'Bukan Penggalang', label: 'Bukan Penggalang' },
            ]}
          />
        </FilterBar>

        <AdminTableCard
          footerText={`Menampilkan ${filteredUsers.length} dari ${users.length} pengguna`}
        >
          <table className="admin-table admin-table--clickable min-w-[900px]">
            <thead>
              <tr>
                <th scope="col">Pengguna</th>
                <th scope="col">Email</th>
                <th scope="col">Terdaftar</th>
                <th scope="col" className="text-right">
                  Barang
                </th>
                <th scope="col" className="text-right">
                  Aktivitas Donasi
                </th>
                <th scope="col">Status</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const action = nextActionFor(user)
                return (
                  <tr
                    key={user.id}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedUserId(user.id)
                      setDetailTab('profil')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedUserId(user.id)
                        setDetailTab('profil')
                      }
                    }}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDF9F6] text-[11.5px] font-semibold text-[#056B4A]">
                          {getInitials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{user.name}</p>
                          <p className="admin-table__sub truncate">
                            {user.isFundraiser ? 'Pendonasi & Penggalang' : 'Pendonasi'} ·{' '}
                            {user.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-[#616161]">{user.email}</td>
                    <td className="admin-tabular text-[13px] text-[#616161]">
                      {user.registeredAt}
                    </td>
                    <td className="admin-tabular text-right font-medium">
                      {user.uploadedGoodsCount}
                    </td>
                    <td className="admin-tabular text-right">{user.donationActivityCount}x</td>
                    <td>
                      <StatusBadge status={user.status} />
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--quiet"
                          onClick={() => {
                            setSelectedUserId(user.id)
                            setDetailTab('profil')
                          }}
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          className={`admin-btn admin-btn--sm ${
                            user.status === 'Aktif' ? 'admin-btn--danger-quiet' : 'admin-btn--secondary'
                          }`}
                          onClick={() => setTargetStatus(action.status)}
                        >
                          {action.label}
                        </button>
                        {user.status !== 'Diblokir' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                            onClick={() => setTargetStatus('Diblokir')}
                          >
                            Blokir
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </AdminTableCard>
      </DataStateBoundary>

      <SlideOverDrawer
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUserId(null)}
        title={selectedUser?.name ?? ''}
        subtitle={selectedUser ? `${selectedUser.id} · Terdaftar ${selectedUser.registeredAt}` : ''}
        status={selectedUser?.status}
        footer={
          selectedUser && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-[#616161]">
                Setiap perubahan status wajib beralasan dan tercatat di Log Aktivitas.
              </p>
              <div className="flex items-center gap-2">
                {selectedUser.status !== 'Diblokir' && (
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--danger-quiet"
                    onClick={() => setTargetStatus('Diblokir')}
                  >
                    Blokir Akun
                  </button>
                )}
                <button
                  type="button"
                  className={`admin-btn admin-btn--sm ${
                    selectedUser.status === 'Aktif' ? 'admin-btn--danger' : 'admin-btn--primary'
                  }`}
                  onClick={() =>
                    setTargetStatus(selectedUser.status === 'Aktif' ? 'Nonaktif' : 'Aktif')
                  }
                >
                  {selectedUser.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          )
        }
      >
        {selectedUser && (
          <div className="space-y-5">
            <UnderlineTabs
              ariaLabel="Bagian detail pengguna"
              value={detailTab}
              onChange={setDetailTab}
              items={[
                { id: 'profil', label: 'Profil' },
                { id: 'campaign', label: 'Campaign', count: userCampaigns.length },
                { id: 'barang', label: 'Unggahan Barang', count: userGoods.length },
                { id: 'donasi', label: 'Donasi Uang', count: userDonations.length },
                { id: 'permintaan', label: 'Permintaan', count: userRequests.length },
                { id: 'laporan', label: 'Laporan', count: userReports.length },
                { id: 'riwayat', label: 'Riwayat Status', count: statusHistory.length },
              ]}
            />

            {detailTab === 'profil' && (
              <div className="space-y-4">
                <dl className="admin-panel grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-[12px] text-[#616161]">Email</dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium">{selectedUser.email}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#616161]">Telepon</dt>
                    <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium">
                      {selectedUser.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#616161]">Kota</dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium">{selectedUser.city}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#616161]">Total Donasi Uang</dt>
                    <dd className="admin-tabular mt-0.5 text-[13.5px] font-semibold text-[#056B4A]">
                      {formatRupiah(selectedUser.moneyDonationsTotal)}
                    </dd>
                  </div>
                </dl>

                {selectedUser.statusReason && (
                  <div className="rounded-xl border border-[#F1BBB7] bg-[#FFF1F1] p-3.5 text-[13px] text-[#B42318]">
                    <strong>Alasan status saat ini:</strong> {selectedUser.statusReason}
                  </div>
                )}
              </div>
            )}

            {detailTab === 'campaign' && (
              <ul className="divide-y divide-[#F0F0F0]">
                {userCampaigns.length === 0 ? (
                  <li className="py-4 text-[13.5px] text-[#616161]">
                    Belum pernah mengajukan campaign.
                  </li>
                ) : (
                  userCampaigns.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium">{c.title}</p>
                        <p className="admin-table__sub">
                          {c.id} · {c.category} · {formatRupiah(c.collectedAmount)} terkumpul
                        </p>
                      </div>
                      <StatusBadge status={c.status} />
                    </li>
                  ))
                )}
              </ul>
            )}

            {detailTab === 'barang' && (
              <ul className="divide-y divide-[#F0F0F0]">
                {userGoods.length === 0 ? (
                  <li className="py-4 text-[13.5px] text-[#616161]">
                    Belum pernah mengunggah barang.
                  </li>
                ) : (
                  userGoods.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium">{g.name}</p>
                        <p className="admin-table__sub">
                          {g.id} · {g.quantity} {g.unit} · {g.uploadedAt}
                        </p>
                      </div>
                      <StatusBadge status={g.status} />
                    </li>
                  ))
                )}
              </ul>
            )}

            {detailTab === 'donasi' && (
              <ul className="divide-y divide-[#F0F0F0]">
                {userDonations.length === 0 ? (
                  <li className="py-4 text-[13.5px] text-[#616161]">
                    Belum ada riwayat donasi uang.
                  </li>
                ) : (
                  userDonations.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium">{d.campaignTitle}</p>
                        <p className="admin-table__sub admin-tabular">
                          {formatRupiah(d.amount)} · {d.paymentMethod} · {d.transactedAt}
                        </p>
                      </div>
                      <StatusBadge status={d.status} />
                    </li>
                  ))
                )}
              </ul>
            )}

            {detailTab === 'permintaan' && (
              <ul className="divide-y divide-[#F0F0F0]">
                {userRequests.length === 0 ? (
                  <li className="py-4 text-[13.5px] text-[#616161]">
                    Belum ada riwayat permintaan barang.
                  </li>
                ) : (
                  userRequests.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium">{r.itemName}</p>
                        <p className="admin-table__sub">
                          {r.id} · {r.handoverMethod} · {r.requestedAt}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </li>
                  ))
                )}
              </ul>
            )}

            {detailTab === 'laporan' && (
              <ul className="divide-y divide-[#F0F0F0]">
                {userReports.length === 0 ? (
                  <li className="py-4 text-[13.5px] text-[#616161]">
                    Tidak ada laporan yang melibatkan pengguna ini.
                  </li>
                ) : (
                  userReports.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium">{r.category}</p>
                        <p className="admin-table__sub">
                          {r.id} · {r.relatedObjectLabel} · {r.submittedAt}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </li>
                  ))
                )}
              </ul>
            )}

            {detailTab === 'riwayat' && (
              <ol className="space-y-3">
                {statusHistory.length === 0 ? (
                  <li className="text-[13.5px] text-[#616161]">
                    Belum ada perubahan status pada akun ini.
                  </li>
                ) : (
                  statusHistory.map((entry, index) => (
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
                  ))
                )}
              </ol>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(selectedUser && targetStatus)}
        onClose={() => setTargetStatus(null)}
        title={
          targetStatus === 'Diblokir'
            ? 'Blokir Akun Pengguna'
            : targetStatus === 'Nonaktif'
              ? 'Nonaktifkan Akun Pengguna'
              : 'Aktifkan Kembali Akun'
        }
        description={
          selectedUser ? `${selectedUser.name} (${selectedUser.email})` : ''
        }
        confirmLabel={
          targetStatus === 'Diblokir' ? 'Blokir' : targetStatus === 'Nonaktif' ? 'Nonaktifkan' : 'Aktifkan'
        }
        tone={targetStatus === 'Aktif' ? 'primary' : 'danger'}
        warningMessage={
          targetStatus === 'Diblokir'
            ? 'Akun yang diblokir tidak dapat masuk maupun bertransaksi sampai dibuka kembali oleh Admin.'
            : undefined
        }
        onConfirm={(reason) => {
          if (!selectedUser || !targetStatus) return
          setUserAccountStatus(selectedUser.id, targetStatus, reason)
          setTargetStatus(null)
        }}
      />
    </AdminShell>
  )
}
