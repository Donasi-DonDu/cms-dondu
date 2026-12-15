import { useMemo, useState } from 'react'

import { ActionReasonModal } from '@/features/admin/components/ActionReasonModal'
import { AdminShell } from '@/features/admin/components/AdminShell'
import { AdminTableCard } from '@/features/admin/components/AdminTableCard'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { SlideOverDrawer } from '@/features/admin/components/SlideOverDrawer'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { AdminUser, FundraiserApplication } from '@/features/admin/types/admin'
import { formatRupiah, getInitials } from '@/features/admin/utils/formatters'

type UserTab = 'users' | 'fundraisers'
type DetailTab = 'profil' | 'barang' | 'donasi' | 'permintaan'

export default function AdminUsersPage() {
  const {
    users,
    fundraiserApps,
    goods,
    goodsRequests,
    moneyTransactions,
    toggleUserStatus,
    decideFundraiserApp,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [tab, setTab] = useState<UserTab>('users')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Aktif' | 'Nonaktif'>('Semua')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<DetailTab>('profil')
  const [toggleModalUser, setToggleModalUser] = useState<AdminUser | null>(null)

  const [selectedApp, setSelectedApp] = useState<FundraiserApplication | null>(null)
  const [appDecision, setAppDecision] = useState<'Approved' | 'Rejected' | null>(null)

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (statusFilter !== 'Semua' && u.status !== statusFilter) return false
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [users, search, statusFilter])

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null
  const userGoods = selectedUser
    ? goods.filter((g) => g.donorId === selectedUser.id)
    : []
  const userDonations = selectedUser
    ? moneyTransactions.filter((t) => t.donorName === selectedUser.name)
    : []
  const userRequests = selectedUser
    ? goodsRequests.filter(
        (r) =>
          r.donorName === selectedUser.name || r.recipientName === selectedUser.name,
      )
    : []

  const verifiedFundraiserCount = useMemo(
    () => users.filter((u) => u.isFundraiser).length,
    [users],
  )
  const pendingFundraiserCount = useMemo(
    () => fundraiserApps.filter((a) => a.status === 'Pending').length,
    [fundraiserApps],
  )

  const effectiveState =
    viewStateOverride !== 'normal'
      ? viewStateOverride
      : tab === 'users' && filteredUsers.length === 0
        ? 'empty'
        : tab === 'fundraisers' && fundraiserApps.length === 0
          ? 'empty'
          : 'normal'

  return (
    <AdminShell
      title="Pengguna & Penggalang"
      subtitle="Klik baris pengguna untuk meninjau riwayat donasi serta memverifikasi pengajuan penggalang dana."
    >
      <div className="space-y-4">
        <div className="admin-hairline-card grid grid-cols-1 divide-y divide-[#E6EBE8] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Total Pengguna</p>
            <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
              {users.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">Penggalang Terverifikasi</p>
            <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#056B4A]">
              {verifiedFundraiserCount}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[12px] font-medium text-[#5A6861]">
              Menunggu Verifikasi Penggalang
            </p>
            <p className="admin-tabular mt-1 text-[22px] font-semibold tracking-tight text-[#111815]">
              {pendingFundraiserCount}
            </p>
          </div>
        </div>

        <DataStateBoundary
          state={effectiveState}
          loadingLabel="Memuat data pengguna DonDu..."
          emptyTitle="Tidak ada pengguna yang cocok"
          onEmptyAction={() => {
            setTab('users')
            setSearch('')
            setStatusFilter('Semua')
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
                  { id: 'users', label: 'Daftar Pengguna', count: users.length },
                  {
                    id: 'fundraisers',
                    label: 'Verifikasi Penggalang',
                    count: pendingFundraiserCount,
                  },
                ]}
              />
            }
            toolbar={
              tab === 'users' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="search"
                      aria-label="Cari pengguna berdasarkan nama atau email"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama atau email..."
                      className="h-[38px] w-full rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13.5px] text-[#111815] placeholder:text-[#8C9992] focus:border-[#06865D] focus:bg-white focus:outline-none sm:w-[280px]"
                    />
                    <select
                      aria-label="Filter status akun pengguna"
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(e.target.value as 'Semua' | 'Aktif' | 'Nonaktif')
                      }
                      className="h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3 text-[13px] text-[#111815] focus:border-[#06865D] focus:outline-none"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>
                  {(search || statusFilter !== 'Semua') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setStatusFilter('Semua')
                      }}
                      className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
                    >
                      Atur ulang filter
                    </button>
                  )}
                </>
              ) : undefined
            }
            footerText={
              tab === 'users'
                ? `Menampilkan ${filteredUsers.length} pengguna`
                : `Menampilkan ${fundraiserApps.length} pengajuan`
            }
            footerRight={
              tab === 'fundraisers' && pendingFundraiserCount > 0
                ? `${pendingFundraiserCount} menunggu verifikasi`
                : undefined
            }
          >
            {tab === 'users' ? (
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6EBE8] bg-[#F8FAF9]/70 text-[11.5px] font-medium uppercase tracking-wider text-[#5A6861]">
                    <th className="px-5 py-3">Pengguna</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Terdaftar</th>
                    <th className="px-4 py-3 text-right">Barang</th>
                    <th className="px-4 py-3 text-right">Aktivitas</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F1] text-[13.5px]">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      onClick={() => {
                        setSelectedUserId(user.id)
                        setDetailTab('profil')
                      }}
                      className="group cursor-pointer transition-colors hover:bg-[#F4F8F6]"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedUserId(user.id)
                            setDetailTab('profil')
                          }}
                          className="flex items-center gap-3 text-left focus-visible:underline"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDF9F6] text-[11px] font-semibold text-[#056B4A]">
                            {getInitials(user.name)}
                          </span>
                          <div>
                            <p className="font-medium text-[#111815] group-hover:text-[#06865D]">
                              {user.name}
                            </p>
                            <p className="text-[12px] text-[#5A6861]">
                              {user.isFundraiser ? 'Pendonasi & Penggalang' : 'Pendonasi'} · {user.city}
                            </p>
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-[#5A6861]">{user.email}</td>
                      <td className="admin-tabular px-4 py-4 text-[12.5px] text-[#5A6861]">
                        {user.registeredAt}
                      </td>
                      <td className="admin-tabular px-4 py-4 text-right font-medium text-[#111815]">
                        {user.uploadedGoodsCount}
                      </td>
                      <td className="admin-tabular px-4 py-4 text-right text-[#111815]">
                        {user.donationActivityCount}x
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={user.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="divide-y divide-[#F0F3F1]">
                {fundraiserApps.map((app) => (
                  <article
                    key={app.id}
                    className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#F8FAF9]/60 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="admin-tabular text-[12px] text-[#5A6861]">
                          {app.id} · {app.submittedAt}
                        </span>
                        <StatusBadge status={app.status} />
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#111815]">
                          {app.applicantName}
                        </h3>
                        <p className="text-[13px] text-[#5A6861]">
                          {app.organizationType} · {app.email}
                        </p>
                      </div>
                      <div className="admin-tabular flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#111815]">
                        <span>
                          <span className="text-[#5A6861]">NIK:</span> {app.nikMasked}
                        </span>
                        <span>
                          <span className="text-[#5A6861]">Rekening:</span> {app.bankName} ({app.bankAccountMasked}) · a.n. {app.accountHolder}
                        </span>
                      </div>
                      {app.adminNote && (
                        <p className="text-[12.5px] text-[#5A6861]">
                          Catatan: {app.adminNote}
                        </p>
                      )}
                    </div>

                    {app.status === 'Pending' && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApp(app)
                            setAppDecision('Approved')
                          }}
                          className="min-h-[38px] rounded-[10px] bg-[#06865D] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#056B4A]"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApp(app)
                            setAppDecision('Rejected')
                          }}
                          className="min-h-[38px] rounded-[10px] border border-[#E6EBE8] bg-white px-3.5 text-[13px] font-medium text-[#B42318] transition-colors hover:bg-[#FFF1F1]"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </AdminTableCard>
        </DataStateBoundary>
      </div>

      <SlideOverDrawer
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUserId(null)}
        title={selectedUser?.name ?? ''}
        subtitle={selectedUser ? `${selectedUser.id} · Terdaftar ${selectedUser.registeredAt}` : ''}
        status={selectedUser?.status}
        footer={
          selectedUser && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] text-[#5A6861]">
                Perubahan status akun dicatat pada audit log.
              </p>
              <button
                type="button"
                onClick={() => setToggleModalUser(selectedUser)}
                className={`min-h-[38px] rounded-[10px] px-4 text-[13px] font-semibold ${
                  selectedUser.status === 'Aktif'
                    ? 'bg-[#D92D20] text-white hover:bg-[#B42318]'
                    : 'bg-[#06865D] text-white hover:bg-[#056B4A]'
                }`}
              >
                {selectedUser.status === 'Aktif' ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
              </button>
            </div>
          )
        }
      >
        {selectedUser && (
          <div className="space-y-5">
            <UnderlineTabs
              value={detailTab}
              onChange={setDetailTab}
              items={[
                { id: 'profil', label: 'Profil' },
                { id: 'barang', label: 'Unggahan', count: userGoods.length },
                { id: 'donasi', label: 'Donasi Uang', count: userDonations.length },
                { id: 'permintaan', label: 'Permintaan', count: userRequests.length },
              ]}
            />

            {detailTab === 'profil' && (
              <div className="space-y-4">
                <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6EBE8] bg-[#F8FAF9] p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-[12px] text-[#5A6861]">Email</dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                      {selectedUser.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#5A6861]">Telepon</dt>
                    <dd className="admin-tabular mt-0.5 text-[13.5px] font-medium text-[#111815]">
                      {selectedUser.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#5A6861]">Kota</dt>
                    <dd className="mt-0.5 text-[13.5px] font-medium text-[#111815]">
                      {selectedUser.city}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#5A6861]">Total Donasi Uang</dt>
                    <dd className="admin-tabular mt-0.5 text-[13.5px] font-semibold text-[#056B4A]">
                      {formatRupiah(selectedUser.moneyDonationsTotal)}
                    </dd>
                  </div>
                </dl>
                {selectedUser.statusReason && (
                  <div className="rounded-[10px] border border-[#D92D20]/25 bg-[#FFF1F1] p-3.5 text-[13px] text-[#B42318]">
                    <strong>Alasan status:</strong> {selectedUser.statusReason}
                  </div>
                )}
              </div>
            )}

            {detailTab === 'barang' && (
              <ul className="divide-y divide-[#F0F3F1]">
                {userGoods.length === 0 ? (
                  <li className="text-[13.5px] text-[#5A6861]">Belum pernah mengunggah barang.</li>
                ) : (
                  userGoods.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-[13.5px] font-medium text-[#111815]">{g.name}</p>
                        <p className="text-[12px] text-[#5A6861]">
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
              <ul className="divide-y divide-[#F0F3F1]">
                {userDonations.length === 0 ? (
                  <li className="text-[13.5px] text-[#5A6861]">Belum ada riwayat donasi uang.</li>
                ) : (
                  userDonations.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-[13.5px] font-medium text-[#111815]">{d.campaignTitle}</p>
                        <p className="admin-tabular text-[12px] text-[#5A6861]">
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
              <ul className="divide-y divide-[#F0F3F1]">
                {userRequests.length === 0 ? (
                  <li className="text-[13.5px] text-[#5A6861]">Belum ada riwayat permintaan barang.</li>
                ) : (
                  userRequests.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-[13.5px] font-medium text-[#111815]">{r.itemName}</p>
                        <p className="text-[12px] text-[#5A6861]">
                          {r.id} · {r.handoverMethod} · {r.requestedAt}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        )}
      </SlideOverDrawer>

      <ActionReasonModal
        isOpen={Boolean(toggleModalUser)}
        onClose={() => setToggleModalUser(null)}
        title={
          toggleModalUser?.status === 'Aktif'
            ? 'Nonaktifkan Akun Pengguna'
            : 'Aktifkan Kembali Akun'
        }
        description={
          toggleModalUser ? `${toggleModalUser.name} (${toggleModalUser.email})` : ''
        }
        confirmLabel={
          toggleModalUser?.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'
        }
        tone={toggleModalUser?.status === 'Aktif' ? 'danger' : 'primary'}
        onConfirm={(reason) => {
          if (!toggleModalUser) return
          toggleUserStatus(toggleModalUser.id, reason)
        }}
      />

      <ActionReasonModal
        isOpen={Boolean(selectedApp && appDecision)}
        onClose={() => {
          setSelectedApp(null)
          setAppDecision(null)
        }}
        title={
          appDecision === 'Approved'
            ? 'Setujui Pengajuan Penggalang'
            : 'Tolak Pengajuan Penggalang'
        }
        description={selectedApp ? selectedApp.applicantName : ''}
        confirmLabel={appDecision === 'Approved' ? 'Setujui' : 'Tolak'}
        tone={appDecision === 'Approved' ? 'primary' : 'danger'}
        requireReason={appDecision === 'Rejected'}
        onConfirm={(note) => {
          if (!selectedApp || !appDecision) return
          decideFundraiserApp(selectedApp.id, appDecision, note)
        }}
      />
    </AdminShell>
  )
}
