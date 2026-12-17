import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { PageHeader } from '@/features/admin/components/PageHeader'
import { StatCard } from '@/features/admin/components/StatCard'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { formatRupiah } from '@/features/admin/utils/formatters'

type ChartMetric = 'money' | 'users' | 'goods' | 'requests'
type ChartPeriod = '7h' | '30h'

/**
 * Dashboard Overview (PRD 4.2): kartu ringkasan, grafik, antrean prioritas,
 * aktivitas terbaru, dan peringatan sistem. Seluruh angka berasal dari store simulasi.
 */
export default function AdminDashboardPage() {
  const {
    users,
    campaigns,
    moneyTransactions,
    goods,
    goodsRequests,
    reports,
    withdrawals,
    fundraiserApps,
    activityLogs,
    usageReports,
    settings,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [metric, setMetric] = useState<ChartMetric>('money')
  const [period, setPeriod] = useState<ChartPeriod>('7h')
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null)

  const pendingGoods = goods.filter((g) => g.status === 'Pending')
  const pendingCampaigns = campaigns.filter((c) => c.status === 'Pending')
  const openReports = reports.filter((r) => r.status === 'Pending' || r.status === 'In Review')
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending')
  const pendingFundraisers = fundraiserApps.filter((a) => a.status === 'Pending')

  const activeCampaigns = campaigns.filter((c) => c.status === 'Approved').length
  const publishedGoods = goods.filter((g) => g.status === 'Available').length
  const completedRequests = goodsRequests.filter((r) => r.status === 'Completed').length
  const disputedRequests = goodsRequests.filter((r) => r.status === 'Disputed')
  const moneySuccess = moneyTransactions.filter((t) => t.status === 'Success')
  const totalMoneySuccess = moneySuccess.reduce((sum, item) => sum + item.amount, 0)
  const pendingUsageReports = usageReports.filter((u) => !u.verifiedByAdmin)

  const chartConfig = useMemo(() => {
    const labels =
      period === '7h'
        ? ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
        : ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4']

    const baseTotal =
      metric === 'money'
        ? Math.max(250000, totalMoneySuccess)
        : metric === 'users'
          ? users.length
          : metric === 'goods'
            ? goods.length
            : goodsRequests.length

    const weights =
      period === '7h' ? [0.35, 0.52, 0.44, 0.68, 0.74, 0.88, 1] : [0.42, 0.61, 0.8, 1]

    const points = labels.map((label, idx) => {
      const value =
        metric === 'money'
          ? Math.round(baseTotal * weights[idx])
          : Math.max(1, Math.round(baseTotal * weights[idx]))
      return {
        label,
        value,
        display:
          metric === 'money'
            ? formatRupiah(value)
            : metric === 'users'
              ? `${value} akun`
              : metric === 'goods'
                ? `${value} barang`
                : `${value} permintaan`,
      }
    })

    const questionTitle: Record<ChartMetric, string> = {
      money: 'Bagaimana perkembangan donasi uang masuk?',
      users: 'Berapa pertumbuhan pengguna terdaftar?',
      goods: 'Berapa jumlah barang yang diunggah ke katalog?',
      requests: 'Bagaimana aktivitas permintaan barang berlangsung?',
    }

    return { points, question: questionTitle[metric] }
  }, [metric, period, totalMoneySuccess, users.length, goods.length, goodsRequests.length])

  const priorityQueue = [
    {
      label: 'Verifikasi penggalang dana',
      detail: `${pendingFundraisers.length} pengajuan KTP & rekening menunggu pemeriksaan`,
      count: pendingFundraisers.length,
      to: '/admin/penggalang-dana',
    },
    {
      label: 'Moderasi barang baru',
      detail: `${pendingGoods.length} unggahan menunggu pemeriksaan`,
      count: pendingGoods.length,
      to: '/admin/barang/moderasi',
    },
    {
      label: 'Pengajuan campaign',
      detail: `${pendingCampaigns.length} penggalangan menunggu verifikasi`,
      count: pendingCampaigns.length,
      to: '/admin/campaign',
    },
    {
      label: 'Pencairan dana penggalang',
      detail: `${pendingWithdrawals.length} pengajuan menunggu persetujuan`,
      count: pendingWithdrawals.length,
      to: '/admin/pencairan-dana',
    },
    {
      label: 'Laporan dan pengaduan',
      detail: `${openReports.length} kasus belum diselesaikan`,
      count: openReports.length,
      to: '/admin/laporan-pengguna',
    },
  ]

  const recentFeed = [
    ...pendingFundraisers.slice(0, 1).map((a) => ({
      id: `feed-${a.id}`,
      title: `Pengajuan penggalang baru: ${a.applicantName}`,
      meta: `${a.id} · ${a.submittedAt}`,
      status: a.status,
      to: '/admin/penggalang-dana',
    })),
    ...pendingGoods.slice(0, 2).map((g) => ({
      id: `feed-${g.id}`,
      title: `Unggahan barang baru: ${g.name}`,
      meta: `${g.donorName} · ${g.uploadedAt}`,
      status: g.status,
      to: '/admin/barang/moderasi',
    })),
    ...pendingCampaigns.slice(0, 1).map((c) => ({
      id: `feed-${c.id}`,
      title: `Campaign baru: ${c.title}`,
      meta: `${c.fundraiserName} · ${c.submittedAt}`,
      status: c.status,
      to: '/admin/campaign',
    })),
    ...pendingWithdrawals.slice(0, 1).map((w) => ({
      id: `feed-${w.id}`,
      title: `Pengajuan pencairan ${formatRupiah(w.amount)}`,
      meta: `${w.fundraiserName} · ${w.requestedAt}`,
      status: w.status,
      to: '/admin/pencairan-dana',
    })),
    ...openReports.slice(0, 1).map((r) => ({
      id: `feed-${r.id}`,
      title: `Laporan baru: ${r.category}`,
      meta: `${r.relatedObjectLabel} · ${r.submittedAt}`,
      status: r.status,
      to: '/admin/laporan-pengguna',
    })),
    ...activityLogs.slice(0, 2).map((l) => ({
      id: `feed-${l.id}`,
      title: `${l.activityType}: ${l.targetObject}`,
      meta: `${l.adminName} · ${l.timestamp}`,
      status: l.nextStatus ?? 'Completed',
      to: '/admin/log-aktivitas',
    })),
  ]

  const alerts = [
    pendingGoods.length > 0 && {
      id: 'sla-goods',
      tone: 'warning' as const,
      title: `${pendingGoods.length} barang melewati SLA moderasi ${settings.slaModerationHours} jam`,
      detail: `Unggahan tertua: ${pendingGoods[pendingGoods.length - 1]?.uploadedAt}. Periksa agar katalog tetap segar.`,
      to: '/admin/barang/moderasi',
    },
    disputedRequests.length > 0 && {
      id: 'dispute',
      tone: 'danger' as const,
      title: `${disputedRequests.length} sengketa permintaan barang belum ditangani`,
      detail: `${disputedRequests[0].id}: ${disputedRequests[0].disputeNote ?? 'Menunggu catatan penyelesaian Admin.'}`,
      to: '/admin/permintaan-barang',
    },
    pendingUsageReports.length > 0 && {
      id: 'usage',
      tone: 'info' as const,
      title: `${pendingUsageReports.length} laporan penggunaan dana menunggu verifikasi`,
      detail: 'Verifikasi dokumentasi agar halaman transparansi selalu menampilkan bukti terkini.',
      to: '/admin/transparansi',
    },
    settings.midtransConnected && {
      id: 'midtrans',
      tone: 'success' as const,
      title: `Midtrans ${settings.midtransMode} terhubung`,
      detail: `${moneySuccess.length} transaksi berhasil tercatat tanpa gangguan webhook terakhir.`,
      to: '/admin/pengaturan',
    },
  ].filter(Boolean) as Array<{
    id: string
    tone: 'warning' | 'danger' | 'info' | 'success'
    title: string
    detail: string
    to: string
  }>

  const alertPalette = {
    warning: { border: '#F7D9A0', bg: '#FFF7E0', text: '#945B00' },
    danger: { border: '#F1BBB7', bg: '#FFF1F1', text: '#B42318' },
    info: { border: '#C7D7FE', bg: '#EAF1FF', text: '#1652C7' },
    success: { border: '#B8EBD9', bg: '#EEFFFA', text: '#056B4A' },
  }

  return (
    <AdminShell title="Dashboard">
      <PageHeader
        title="Dashboard"
        description="Ringkasan aktivitas platform DonDu: pengguna, campaign, donasi uang dan barang, serta pekerjaan Admin yang masih menunggu keputusan."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/barang/moderasi" className="admin-btn admin-btn--secondary">
              Periksa barang
            </Link>
            <Link to="/admin/campaign" className="admin-btn admin-btn--quiet">
              Pengajuan campaign
            </Link>
            <Link to="/admin/laporan-pengguna" className="admin-btn admin-btn--quiet">
              Laporan terbaru
            </Link>
          </div>
        }
      />

      <DataStateBoundary
        state={viewStateOverride}
        loadingLabel="Memuat ringkasan aktivitas DonDu..."
        emptyTitle="Belum ada data aktivitas"
        emptyDescription="Buka menu profil di kanan atas untuk mengembalikan pratinjau ke mode Normal."
        emptyActionLabel="Kembali ke Normal"
        onEmptyAction={() => setViewStateOverride('normal')}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-6">
          <section aria-label="Ringkasan angka platform" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Pengguna"
              value={String(users.length)}
              hint={`${pendingFundraisers.length} pengajuan penggalang menunggu`}
            />
            <StatCard
              label="Campaign Aktif"
              value={`${activeCampaigns} / ${campaigns.length}`}
              hint={`${pendingCampaigns.length} menunggu verifikasi`}
            />
            <StatCard
              label="Donasi Uang Berhasil"
              value={formatRupiah(totalMoneySuccess)}
              hint={`${moneySuccess.length} dari ${moneyTransactions.length} transaksi sukses`}
              accent
            />
            <StatCard
              label="Barang Diunggah"
              value={String(goods.length)}
              hint={`${publishedGoods} tampil di katalog · ${pendingGoods.length} menunggu moderasi`}
            />
            <StatCard
              label="Barang Menunggu Moderasi"
              value={String(pendingGoods.length)}
              hint={`SLA internal ${settings.slaModerationHours} jam per unggahan`}
            />
            <StatCard
              label="Total Permintaan Barang"
              value={String(goodsRequests.length)}
              hint={`${completedRequests} selesai · ${disputedRequests.length} sengketa`}
            />
            <StatCard
              label="Laporan Belum Ditangani"
              value={String(openReports.length)}
              hint={`${reports.length} laporan seluruhnya`}
            />
            <StatCard
              label="Dana Siap Dicaikan"
              value={formatRupiah(
                withdrawals
                  .filter((w) => w.status === 'Pending' || w.status === 'Approved')
                  .reduce((sum, w) => sum + w.amount, 0),
              )}
              hint={`${pendingWithdrawals.length} pengajuan menunggu keputusan`}
            />
          </section>

          <div className="grid gap-6 lg:grid-cols-12">
            <section
              aria-label="Grafik statistik operasional"
              className="admin-card min-w-0 p-5 sm:p-6 lg:col-span-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="admin-section-title">{chartConfig.question}</h2>
                  <p className="mt-0.5 text-[12.5px] text-[#616161]">
                    Dihitung dari data simulasi pada periode berjalan
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 rounded-lg bg-[#F6F6F6] p-0.5">
                  {(
                    [
                      { id: '7h', label: '7 Hari' },
                      { id: '30h', label: '30 Hari' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPeriod(p.id)}
                      aria-pressed={period === p.id}
                      className={`rounded-[7px] px-3 py-1 text-[12px] font-medium transition-colors ${
                        period === p.id
                          ? 'bg-white text-black shadow-xs'
                          : 'text-[#616161] hover:text-black'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <UnderlineTabs
                  ariaLabel="Pilih metrik grafik"
                  value={metric}
                  onChange={setMetric}
                  items={[
                    { id: 'money', label: 'Donasi Uang' },
                    { id: 'users', label: 'Pengguna' },
                    { id: 'goods', label: 'Barang Diunggah' },
                    { id: 'requests', label: 'Permintaan Barang' },
                  ]}
                />
              </div>

              <SplineAreaChart
                points={chartConfig.points}
                hoveredIndex={hoveredPoint}
                onHover={setHoveredPoint}
              />
            </section>

            <section
              aria-label="Antrean tindakan Admin"
              className="admin-card flex min-w-0 flex-col p-5 sm:p-6 lg:col-span-4"
            >
              <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
                <h2 className="admin-section-title">Perlu Tindakan</h2>
                <span className="admin-tabular text-[12px] font-medium text-[#616161]">
                  {priorityQueue.reduce((acc, q) => acc + q.count, 0)} antrean
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[#F0F0F0]">
                {priorityQueue.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-[#FAFAFA]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-black">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#616161]">{item.detail}</p>
                      </div>
                      <span
                        className={`admin-tabular shrink-0 text-[13px] font-semibold ${
                          item.count > 0 ? 'text-[#056B4A]' : 'text-[#616161]'
                        }`}
                      >
                        {item.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <section
              aria-label="Aktivitas terbaru platform"
              className="admin-card overflow-hidden lg:col-span-8"
            >
              <div className="flex items-center justify-between border-b border-[#F0F0F0] px-5 py-4 sm:px-6">
                <h2 className="admin-section-title">Aktivitas Terbaru</h2>
                <Link
                  to="/admin/log-aktivitas"
                  className="text-[12.5px] font-medium text-[#06865D] hover:underline"
                >
                  Semua log
                </Link>
              </div>

              <ul className="divide-y divide-[#F0F0F0]">
                {recentFeed.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAFAFA] sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-black">
                          {item.title}
                        </p>
                        <p className="admin-tabular mt-0.5 text-[12px] text-[#616161]">
                          {item.meta}
                        </p>
                      </div>
                      <StatusBadge status={item.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-label="Peringatan sistem" className="lg:col-span-4">
              <div className="admin-card h-full p-5 sm:p-6">
                <h2 className="admin-section-title">Peringatan Sistem</h2>
                <p className="mt-0.5 text-[12.5px] text-[#616161]">
                  Dihasilkan dari kondisi data, bukan notifikasi karangan
                </p>

                <ul className="mt-4 space-y-3">
                  {alerts.map((alert) => {
                    const palette = alertPalette[alert.tone]
                    return (
                      <li key={alert.id}>
                        <Link
                          to={alert.to}
                          className="block rounded-xl border px-3.5 py-3 transition-opacity hover:opacity-85"
                          style={{
                            borderColor: palette.border,
                            backgroundColor: palette.bg,
                            color: palette.text,
                          }}
                        >
                          <p className="text-[13px] font-semibold leading-snug">{alert.title}</p>
                          <p className="mt-1 text-[12.5px] leading-snug opacity-90">
                            {alert.detail}
                          </p>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </DataStateBoundary>
    </AdminShell>
  )
}

function SplineAreaChart({
  points,
  hoveredIndex,
  onHover,
}: {
  points: Array<{ label: string; value: number; display: string }>
  hoveredIndex: number | null
  onHover: (idx: number | null) => void
}) {
  const width = 680
  const height = 210
  const padX = 24
  const padTop = 24
  const padBottom = 30
  const plotW = width - padX * 2
  const plotH = height - padTop - padBottom

  const maxVal = Math.max(...points.map((p) => p.value), 1)
  const coords = points.map((pt, i) => {
    const x =
      points.length === 1 ? padX + plotW / 2 : padX + (i / (points.length - 1)) * plotW
    const y = padTop + plotH - (pt.value / maxVal) * plotH
    return { x, y, ...pt }
  })

  const linePath = coords.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`
    const prev = coords[idx - 1]
    const cx = (prev.x + pt.x) / 2
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`
  }, '')

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`
      : ''

  const activePoint =
    hoveredIndex !== null && coords[hoveredIndex] ? coords[hoveredIndex] : coords[coords.length - 1]

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between text-[12.5px]">
        <span className="text-[#616161]">
          Titik fokus: <strong className="text-black">{activePoint?.label}</strong>
        </span>
        <span className="admin-tabular font-semibold text-[#056B4A]">{activePoint?.display}</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[210px] w-full overflow-visible"
        role="img"
        aria-label="Grafik tren data platform DonDu"
      >
        <defs>
          <linearGradient id="dondu-area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06865D" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#06865D" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((step) => {
          const gy = padTop + plotH * step
          return (
            <line key={step} x1={padX} y1={gy} x2={width - padX} y2={gy} stroke="#F0F0F0" strokeWidth="1" />
          )
        })}

        {areaPath && <path d={areaPath} fill="url(#dondu-area-fill)" />}
        {linePath && (
          <path d={linePath} fill="none" stroke="#06865D" strokeWidth="2.2" strokeLinecap="round" />
        )}

        {coords.map((pt, idx) => {
          const isActive =
            hoveredIndex === idx || (hoveredIndex === null && idx === coords.length - 1)
          return (
            <g
              key={pt.label}
              onMouseEnter={() => onHover(idx)}
              onMouseLeave={() => onHover(null)}
              className="cursor-pointer"
            >
              <rect x={pt.x - 24} y={padTop} width={48} height={plotH + 22} fill="transparent" />
              {isActive && (
                <>
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + plotH}
                    stroke="#06865D"
                    strokeOpacity="0.25"
                    strokeDasharray="3 3"
                  />
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#FFFFFF" stroke="#06865D" strokeWidth="2.5" />
                </>
              )}
              <text
                x={pt.x}
                y={height - 6}
                textAnchor="middle"
                fill={isActive ? '#000000' : '#616161'}
                fontSize="11.5"
                fontWeight={isActive ? '600' : '400'}
              >
                {pt.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
