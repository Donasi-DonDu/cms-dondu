import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import { StatusBadge } from '@/features/admin/components/StatusBadge'
import { UnderlineTabs } from '@/features/admin/components/UnderlineTabs'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { formatRupiah } from '@/features/admin/utils/formatters'

type ChartMetric = 'money' | 'users' | 'goods' | 'requests'
type ChartPeriod = '7h' | '30h'

/**
 * Dashboard Command Center DonDu.
 * Desain editorial tenang dengan grid garis tipis (hairline), satu panel grafik spline interaktif,
 * dan antrean tindakan prioritas tanpa keramaian tombol.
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
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [metric, setMetric] = useState<ChartMetric>('money')
  const [period, setPeriod] = useState<ChartPeriod>('7h')
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null)

  const pendingGoods = goods.filter((g) => g.status === 'Pending')
  const pendingCampaigns = campaigns.filter((c) => c.status === 'Pending')
  const openReports = reports.filter(
    (r) => r.status === 'Pending' || r.status === 'In Review',
  )
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending')
  const pendingFundraisers = fundraiserApps.filter((a) => a.status === 'Pending')

  const activeCampaignsCount = campaigns.filter((c) => c.status === 'Approved').length
  const totalMoneySuccess = moneyTransactions
    .filter((t) => t.status === 'Success')
    .reduce((sum, item) => sum + item.amount, 0)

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
      period === '7h'
        ? [0.35, 0.52, 0.44, 0.68, 0.74, 0.88, 1]
        : [0.42, 0.61, 0.8, 1]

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
      goods: 'Berapa jumlah barang yang diunggah ke marketplace?',
      requests: 'Bagaimana aktivitas permintaan barang berlangsung?',
    }

    return { points, question: questionTitle[metric] }
  }, [
    metric,
    period,
    totalMoneySuccess,
    users.length,
    goods.length,
    goodsRequests.length,
  ])

  const priorityQueue = [
    {
      label: 'Moderasi barang baru',
      detail: `${pendingGoods.length} unggahan menunggu pemeriksaan`,
      count: pendingGoods.length,
      to: '/admin/barang',
      urgent: pendingGoods.length > 0,
    },
    {
      label: 'Pengajuan campaign',
      detail: `${pendingCampaigns.length} penggalangan menunggu verifikasi`,
      count: pendingCampaigns.length,
      to: '/admin/campaign',
      urgent: pendingCampaigns.length > 0,
    },
    {
      label: 'Penarikan dana penggalang',
      detail: `${pendingWithdrawals.length} pencairan menunggu persetujuan`,
      count: pendingWithdrawals.length,
      to: '/admin/penarikan-dana',
      urgent: pendingWithdrawals.length > 0,
    },
    {
      label: 'Laporan & pengaduan',
      detail: `${openReports.length} kasus belum diselesaikan`,
      count: openReports.length,
      to: '/admin/laporan',
      urgent: openReports.length > 0,
    },
    {
      label: 'Verifikasi penggalang dana',
      detail: `${pendingFundraisers.length} pengajuan identitas KTP`,
      count: pendingFundraisers.length,
      to: '/admin/pengguna',
      urgent: pendingFundraisers.length > 0,
    },
  ]

  const recentFeed = [
    ...pendingGoods.slice(0, 2).map((g) => ({
      id: `feed-${g.id}`,
      title: `Unggahan barang baru: ${g.name}`,
      meta: `${g.donorName} · ${g.uploadedAt}`,
      status: g.status,
      to: '/admin/barang',
    })),
    ...pendingWithdrawals.slice(0, 1).map((w) => ({
      id: `feed-${w.id}`,
      title: `Penarikan dana ${formatRupiah(w.amount)}`,
      meta: `${w.fundraiserName} · ${w.requestedAt}`,
      status: w.status,
      to: '/admin/penarikan-dana',
    })),
    ...openReports.slice(0, 1).map((r) => ({
      id: `feed-${r.id}`,
      title: `Laporan: ${r.category}`,
      meta: `${r.relatedObjectLabel} · ${r.submittedAt}`,
      status: r.status,
      to: '/admin/laporan',
    })),
    ...activityLogs.slice(0, 2).map((l) => ({
      id: `feed-${l.id}`,
      title: `${l.activityType}: ${l.targetObject}`,
      meta: `${l.adminName} · ${l.timestamp}`,
      status: l.nextStatus ?? 'Completed',
      to: '/admin/log-aktivitas',
    })),
  ]

  return (
    <AdminShell title="Ringkasan Platform">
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
          {/* 1. Architectural Metric Strip: 1 kontainer dibagi garis hairline */}
          <section
            aria-label="Metrik inti platform DonDu"
            className="admin-hairline-card overflow-hidden"
          >
            <div className="grid grid-cols-2 divide-y divide-[#E6EBE8] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              <MetricCell
                label="Total Pengguna"
                value={String(users.length)}
                hint={`${pendingFundraisers.length} pengajuan penggalang`}
              />
              <MetricCell
                label="Campaign Aktif"
                value={`${activeCampaignsCount} / ${campaigns.length}`}
                hint={`${pendingCampaigns.length} menunggu review`}
              />
              <MetricCell
                label="Donasi Uang Sukses"
                value={formatRupiah(totalMoneySuccess)}
                hint={`${moneyTransactions.length} total transaksi`}
                accent
              />
              <MetricCell
                label="Donasi Barang"
                value={`${goods.length} diunggah`}
                hint={`${pendingGoods.length} moderasi · ${goodsRequests.length} permintaan`}
              />
            </div>
          </section>

          {/* 2. Split Utama: Grafik Spline (kiri) + Antrean Prioritas (kanan) */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section
              aria-label="Grafik statistik operasional"
              className="admin-hairline-card p-5 sm:p-6 lg:col-span-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#111815]">
                    {chartConfig.question}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#5A6861]">
                    Dihitung dari data simulasi aktif periode berjalan
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5F3] p-0.5">
                  {(
                    [
                      { id: '7h', label: '7H' },
                      { id: '30h', label: '30H' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPeriod(p.id)}
                      aria-pressed={period === p.id}
                      className={`rounded-[7px] px-3 py-1 text-[12px] font-medium transition-colors ${
                        period === p.id
                          ? 'bg-white text-[#111815] shadow-xs'
                          : 'text-[#5A6861] hover:text-[#111815]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <UnderlineTabs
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

            {/* Antrean Prioritas: baris klik tenang tanpa tombol besar */}
            <section
              aria-label="Antrean tindakan Admin"
              className="admin-hairline-card flex flex-col p-5 sm:p-6 lg:col-span-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E6EBE8]">
                <h2 className="text-[15px] font-semibold text-[#111815]">
                  Perlu Tindakan
                </h2>
                <span className="admin-tabular text-[12px] font-medium text-[#5A6861]">
                  {priorityQueue.reduce((acc, q) => acc + q.count, 0)} antrean
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[#F0F3F1]">
                {priorityQueue.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="group flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-[#F8FAF9] -mx-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-[#111815] group-hover:text-[#06865D]">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#5A6861]">
                          {item.detail}
                        </p>
                      </div>
                      <span
                        className={`admin-tabular shrink-0 text-[13px] font-semibold ${
                          item.urgent ? 'text-[#056B4A]' : 'text-[#8C9992]'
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

          {/* 3. Ledger Aktivitas Terbaru */}
          <section
            aria-label="Aktivitas terbaru platform"
            className="admin-hairline-card overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E6EBE8] px-5 py-4 sm:px-6">
              <h2 className="text-[15px] font-semibold text-[#111815]">
                Aktivitas Terbaru
              </h2>
              <Link
                to="/admin/log-aktivitas"
                className="text-[12.5px] font-medium text-[#056B4A] hover:underline"
              >
                Semua log
              </Link>
            </div>

            <ul className="divide-y divide-[#F0F3F1]">
              {recentFeed.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F8FAF9] sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium text-[#111815]">
                        {item.title}
                      </p>
                      <p className="admin-tabular mt-0.5 text-[12px] text-[#5A6861]">
                        {item.meta}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </DataStateBoundary>
    </AdminShell>
  )
}

function MetricCell({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string
  value: string
  hint: string
  accent?: boolean
}) {
  return (
    <div className="p-5">
      <p className="text-[12px] font-medium text-[#5A6861]">{label}</p>
      <p
        className={`admin-tabular mt-1.5 text-[22px] font-semibold tracking-tight sm:text-[24px] ${
          accent ? 'text-[#056B4A]' : 'text-[#111815]'
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-[12px] text-[#5A6861]">{hint}</p>
    </div>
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
      points.length === 1
        ? padX + plotW / 2
        : padX + (i / (points.length - 1)) * plotW
    const y = padTop + plotH - (pt.value / maxVal) * plotH
    return { x, y, ...pt }
  })

  // Kurva halus antar titik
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
    hoveredIndex !== null && coords[hoveredIndex]
      ? coords[hoveredIndex]
      : coords[coords.length - 1]

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between text-[12.5px]">
        <span className="text-[#5A6861]">
          Titik fokus: <strong className="text-[#111815]">{activePoint?.label}</strong>
        </span>
        <span className="admin-tabular font-semibold text-[#056B4A]">
          {activePoint?.display}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[210px] w-full overflow-visible"
        role="img"
        aria-label="Grafik tren data platform DonDu"
      >
        <defs>
          <linearGradient id="dondu-area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06865D" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#06865D" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((step) => {
          const gy = padTop + plotH * step
          return (
            <line
              key={step}
              x1={padX}
              y1={gy}
              x2={width - padX}
              y2={gy}
              stroke="#EEF2EF"
              strokeWidth="1"
            />
          )
        })}

        {areaPath && <path d={areaPath} fill="url(#dondu-area-fill)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#06865D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}

        {coords.map((pt, idx) => {
          const isActive = hoveredIndex === idx || (hoveredIndex === null && idx === coords.length - 1)
          return (
            <g
              key={pt.label}
              onMouseEnter={() => onHover(idx)}
              onMouseLeave={() => onHover(null)}
              className="cursor-pointer"
            >
              <rect
                x={pt.x - 24}
                y={padTop}
                width={48}
                height={plotH + 22}
                fill="transparent"
              />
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
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    fill="#FFFFFF"
                    stroke="#06865D"
                    strokeWidth="2.5"
                  />
                </>
              )}
              <text
                x={pt.x}
                y={height - 6}
                textAnchor="middle"
                fill={isActive ? '#111815' : '#5A6861'}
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
