import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Box,
  ChevronRight,
  Download,
  Heart,
  Megaphone,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { DataStateBoundary } from '@/features/admin/components/DataStateBoundary'
import {
  GoodsDonationBarChart,
  MoneyDonationAreaChart,
  UserGrowthLineChart,
  type SeriesPoint,
} from '@/features/admin/components/dashboard/DashboardCharts'
import {
  PeriodFilterControls,
  type DashboardPeriodMode,
} from '@/features/admin/components/dashboard/PeriodFilterControls'
import {
  MONTH_SHORT_ID,
  formatCompactRupiah,
  formatCompactRupiahDecimal,
} from '@/features/admin/components/dashboard/dashboardUtils'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { formatRupiah } from '@/features/admin/utils/formatters'

type StatTab = 'money' | 'goods'

const MONTHLY_MONEY_WEIGHTS = [
  0.29, 0.32, 0.38, 0.45, 0.51, 0.58, 0.62, 0.72, 0.8, 1, 0.88, 0.83,
]
const MONTHLY_GOODS_WEIGHTS = [
  0.34, 0.47, 0.52, 0.58, 0.63, 0.66, 0.7, 0.78, 0.82, 0.9, 1, 0.91,
]
const GROWTH_WEIGHTS = [0.48, 0.59, 0.7, 0.8, 0.92, 1]
const GROWTH_MONTHS = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function yearScaleFactor(year: number): number {
  const delta = year - 2026
  return Math.max(0.45, Math.min(1.45, 1 + delta * 0.08))
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

function DashboardKpiCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
}) {
  return (
    <div className="admin-dash-card flex items-start justify-between gap-3 p-4 sm:p-5">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium text-[#6B7280]">{label}</p>
        <p className="admin-tabular mt-2.5 text-[28px] font-bold leading-none tracking-[-0.02em] text-[#111827]">
          {value}
        </p>
        {hint && (
          <p className="mt-2 truncate text-[12px] text-[#6B7280]">{hint}</p>
        )}
      </div>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF6F1] text-[#087E57]"
        aria-hidden="true"
      >
        <Icon size={17} strokeWidth={1.9} />
      </span>
    </div>
  )
}

export default function AdminDashboardPage() {
  const {
    users,
    campaigns,
    moneyTransactions,
    goods,
    withdrawals,
    fundraiserApps,
    viewStateOverride,
    setViewStateOverride,
  } = useAdminSimulation()

  const [statTab, setStatTab] = useState<StatTab>('money')
  const [periodMode, setPeriodMode] = useState<DashboardPeriodMode>('Tahunan')
  const [selectedYear, setSelectedYear] = useState(2026)
  const [selectedMonth, setSelectedMonth] = useState(11) // Desember

  const pendingFundraisers = fundraiserApps.filter((a) => a.status === 'Pending')
  const pendingCampaigns = campaigns.filter((c) => c.status === 'Pending')
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending')
  const pendingGoods = goods.filter((g) => g.status === 'Pending')

  const fundraiserCount = users.filter((u) => u.isFundraiser).length
  const totalCampaignCollected = campaigns.reduce((sum, c) => sum + c.collectedAmount, 0)
  const totalMoneySuccess = moneyTransactions
    .filter((t) => t.status === 'Success')
    .reduce((sum, t) => sum + t.amount, 0)
  const totalDonationDisplay = totalCampaignCollected || totalMoneySuccess
  const totalGoodsQty = goods.reduce((sum, g) => sum + g.quantity, 0)

  const moneyPoints: SeriesPoint[] = useMemo(() => {
    const scale = yearScaleFactor(selectedYear)
    const peakBase = Math.max(totalDonationDisplay * 0.38, 1_500_000) * scale

    if (periodMode === 'Tahunan') {
      return MONTH_SHORT_ID.map((label, idx) => {
        const wave = 1 + Math.sin((idx + selectedYear) * 0.7) * 0.04
        const value = Math.round((peakBase * MONTHLY_MONEY_WEIGHTS[idx] * wave) / 10_000) * 10_000
        return {
          label,
          value,
          tooltipLabel: `${label} · ${formatCompactRupiahDecimal(value)}`,
          showTick: true,
        }
      })
    }

    const totalDays = daysInMonth(selectedYear, selectedMonth)
    const monthLabel = MONTH_SHORT_ID[selectedMonth]
    const dailyBase = (peakBase / 12) * (0.85 + (selectedMonth % 4) * 0.08)

    return Array.from({ length: totalDays }, (_, idx) => {
      const day = idx + 1
      const factor = 0.55 + Math.abs(Math.sin((day + selectedMonth * 2 + selectedYear) * 0.42)) * 0.65
      const value = Math.round((dailyBase * factor) / 1_000) * 1_000
      const showTick = day === 1 || day % 5 === 0 || day === totalDays
      return {
        label: String(day),
        value,
        tooltipLabel: `${day} ${monthLabel} · ${formatCompactRupiahDecimal(value)}`,
        showTick,
      }
    })
  }, [periodMode, selectedYear, selectedMonth, totalDonationDisplay])

  const goodsPoints: SeriesPoint[] = useMemo(() => {
    const scale = yearScaleFactor(selectedYear)
    const peakBase = Math.max(totalGoodsQty * 1.4, 24) * scale

    if (periodMode === 'Tahunan') {
      return MONTH_SHORT_ID.map((label, idx) => {
        const wave = 1 + Math.cos((idx + selectedYear) * 0.6) * 0.05
        const value = Math.max(1, Math.round(peakBase * MONTHLY_GOODS_WEIGHTS[idx] * wave))
        return {
          label,
          value,
          tooltipLabel: `${label} · ${value} barang`,
          showTick: true,
        }
      })
    }

    const totalDays = daysInMonth(selectedYear, selectedMonth)
    const monthLabel = MONTH_SHORT_ID[selectedMonth]
    const dailyBase = Math.max(4, (peakBase / 10) * (0.85 + (selectedMonth % 3) * 0.1))

    return Array.from({ length: totalDays }, (_, idx) => {
      const day = idx + 1
      const factor = 0.45 + Math.abs(Math.cos((day + selectedMonth * 3 + selectedYear) * 0.5)) * 0.85
      const value = Math.max(1, Math.round(dailyBase * factor))
      const showTick = day === 1 || day % 5 === 0 || day === totalDays
      return {
        label: String(day),
        value,
        tooltipLabel: `${day} ${monthLabel} · ${value} barang`,
        showTick,
      }
    })
  }, [periodMode, selectedYear, selectedMonth, totalGoodsQty])

  const userGrowthPoints = useMemo(() => {
    const latestCount = users.length
    return GROWTH_MONTHS.map((label, idx) => ({
      label,
      value: Math.max(1, Math.round(latestCount * GROWTH_WEIGHTS[idx])),
    }))
  }, [users.length])

  const categoryDistribution = useMemo(() => {
    const totals = new Map<string, number>()
    for (const c of campaigns) {
      totals.set(c.category, (totals.get(c.category) ?? 0) + c.collectedAmount)
    }
    const entries = [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
    const grandTotal = entries.reduce((sum, [, amount]) => sum + amount, 0)

    return entries.map(([name, amount]) => ({
      name,
      amount,
      percent: grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0,
    }))
  }, [campaigns])

  const followUpItems = [
    {
      icon: UserPlus,
      title: `${pendingFundraisers.length} verifikasi fundraiser`,
      subtitle: pendingFundraisers[0]
        ? `${pendingFundraisers[0].applicantName} mengajukan ${pendingFundraisers[0].submittedAt}`
        : 'Semua pengajuan fundraiser sudah ditinjau',
      to: '/admin/penggalang-dana',
    },
    {
      icon: Megaphone,
      title: `${pendingCampaigns.length} campaign menunggu review`,
      subtitle: pendingCampaigns[0]
        ? `Terbaru: ${pendingCampaigns[0].title}`
        : 'Tidak ada campaign yang menunggu review',
      to: '/admin/campaign',
    },
    {
      icon: Download,
      title: `${pendingWithdrawals.length} pengajuan pencairan dana`,
      subtitle: pendingWithdrawals[0]
        ? `Terbaru: ${formatRupiah(pendingWithdrawals[0].amount)} · ${pendingWithdrawals[0].requestedAt}`
        : 'Tidak ada pengajuan pencairan dana menunggu',
      to: '/admin/pencairan-dana',
    },
    {
      icon: Box,
      title: `${pendingGoods.length} donasi barang perlu moderasi`,
      subtitle: pendingGoods[0]
        ? `Terbaru: ${pendingGoods[0].name} · ${pendingGoods[0].uploadedAt}`
        : 'Semua donasi barang sudah dimoderasi',
      to: '/admin/barang/moderasi',
    },
  ]

  return (
    <AdminShell title="Beranda">
      <header className="mb-5">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#111827]">
          Dashboard
        </h1>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">
          Gambaran kondisi platform dan pekerjaan yang perlu ditindaklanjuti.
        </p>
      </header>

      <DataStateBoundary
        state={viewStateOverride}
        loadingLabel="Memuat ringkasan aktivitas DonDu..."
        emptyTitle="Belum ada data aktivitas"
        emptyDescription="Buka menu profil di kanan atas untuk mengembalikan pratinjau ke mode Normal."
        emptyActionLabel="Kembali ke Normal"
        onEmptyAction={() => setViewStateOverride('normal')}
        onRetry={() => setViewStateOverride('normal')}
      >
        <div className="space-y-5">
          {/* KPI Row (5 cards) */}
          <section
            aria-label="Ringkasan angka platform"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            <DashboardKpiCard
              label="Total Pengguna"
              value={users.length.toLocaleString('id-ID')}
              icon={Users}
            />
            <DashboardKpiCard
              label="Penggalang Dana"
              value={fundraiserCount.toLocaleString('id-ID')}
              icon={UserPlus}
            />
            <DashboardKpiCard
              label="Total Campaign"
              value={campaigns.length.toLocaleString('id-ID')}
              icon={Megaphone}
            />
            <DashboardKpiCard
              label="Total Donasi"
              value={formatCompactRupiah(totalDonationDisplay)}
              hint={`+ ${totalGoodsQty.toLocaleString('id-ID')} barang tersalurkan`}
              icon={Heart}
            />
            <DashboardKpiCard
              label="Pencairan Dana"
              value={withdrawals.length.toLocaleString('id-ID')}
              icon={Download}
            />
          </section>

          {/* Middle Row: Stats Chart + Follow-up Queue */}
          <div className="grid gap-5 lg:grid-cols-12">
            <section
              aria-label="Statistik Donasi Uang dan Donasi Barang"
              className="admin-dash-card min-w-0 p-5 sm:p-6 lg:col-span-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111827]">
                    Statistik Donasi Uang dan Donasi Barang
                  </h2>
                  <p className="mt-1 text-[12.5px] text-[#6B7280]">
                    Perkembangan donasi uang dan jumlah barang yang didonasikan berdasarkan periode.
                  </p>
                </div>

                <PeriodFilterControls
                  mode={periodMode}
                  year={selectedYear}
                  month={selectedMonth}
                  onModeChange={setPeriodMode}
                  onYearChange={setSelectedYear}
                  onMonthYearChange={(nextMonth, nextYear) => {
                    setSelectedMonth(nextMonth)
                    setSelectedYear(nextYear)
                  }}
                />
              </div>

              <div
                role="tablist"
                aria-label="Jenis statistik donasi"
                className="mt-4 flex items-center gap-6 border-b border-[#EDF1EF]"
              >
                {(
                  [
                    { id: 'money', label: 'Donasi Uang' },
                    { id: 'goods', label: 'Donasi Barang' },
                  ] as const
                ).map((tab) => {
                  const active = statTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatTab(tab.id)}
                      className={`relative pb-2.5 text-[13.5px] transition-colors ${
                        active
                          ? 'font-semibold text-[#087E57]'
                          : 'font-medium text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      {tab.label}
                      {active && (
                        <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] rounded-full bg-[#087E57]" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-3">
                {statTab === 'money' ? (
                  <MoneyDonationAreaChart points={moneyPoints} />
                ) : (
                  <GoodsDonationBarChart points={goodsPoints} />
                )}
              </div>
            </section>

            <section
              aria-label="Perlu ditindaklanjuti"
              className="admin-dash-card flex min-w-0 flex-col p-5 sm:p-6 lg:col-span-4"
            >
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111827]">
                  Perlu ditindaklanjuti
                </h2>
                <p className="mt-1 text-[12.5px] text-[#6B7280]">
                  Antrean yang menunggu keputusan Admin.
                </p>
              </div>

              <ul className="mt-4 flex flex-1 flex-col justify-between gap-2.5">
                {followUpItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group flex items-center gap-3 rounded-xl border border-[#EEF2F0] bg-[#FAFBFB] px-3.5 py-3 transition-colors hover:border-[#CFE5DC] hover:bg-[#F3FAF7]"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF6F1] text-[#087E57]"
                        aria-hidden="true"
                      >
                        <item.icon size={16} strokeWidth={1.9} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-[#111827]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] text-[#6B7280]">
                          {item.subtitle}
                        </p>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[12.5px] font-semibold text-[#087E57] transition-transform group-hover:translate-x-0.5">
                        Tinjau
                        <ChevronRight size={14} strokeWidth={2.2} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Bottom Row: User Growth + Donation Distribution */}
          <div className="grid gap-5 lg:grid-cols-12">
            <section
              aria-label="Pertumbuhan pengguna"
              className="admin-dash-card min-w-0 p-5 sm:p-6 lg:col-span-4"
            >
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111827]">
                Pertumbuhan pengguna
              </h2>
              <p className="mt-1 text-[12.5px] text-[#6B7280]">
                Jumlah pengguna terdaftar secara kumulatif.
              </p>

              <div className="mt-3">
                <UserGrowthLineChart points={userGrowthPoints} />
              </div>
            </section>

            <section
              aria-label="Distribusi donasi per kategori"
              className="admin-dash-card min-w-0 p-5 sm:p-6 lg:col-span-8"
            >
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111827]">
                Distribusi donasi per kategori
              </h2>
              <p className="mt-1 text-[12.5px] text-[#6B7280]">
                Porsi nominal donasi uang berdasarkan kategori campaign.
              </p>

              {categoryDistribution.length === 0 ? (
                <p className="mt-8 text-center text-[13px] text-[#6B7280]">
                  Belum ada data donasi per kategori.
                </p>
              ) : (
                <ul className="mt-6 space-y-5">
                  {categoryDistribution.map((cat) => (
                    <li
                      key={cat.name}
                      className="grid grid-cols-[minmax(120px,170px)_minmax(0,1fr)_40px_76px] items-center gap-3 sm:gap-4"
                    >
                      <span className="truncate text-[13px] font-medium text-[#1F2937]">
                        {cat.name}
                      </span>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F3]">
                        <div
                          className="h-full rounded-full bg-[#087E57] transition-all duration-300"
                          style={{
                            width: `${cat.percent > 0 ? Math.max(cat.percent, 3) : 0}%`,
                          }}
                        />
                      </div>
                      <span className="admin-tabular text-right text-[13px] font-semibold text-[#111827]">
                        {cat.percent}%
                      </span>
                      <span className="admin-tabular text-right text-[12.5px] text-[#6B7280]">
                        {formatCompactRupiahDecimal(cat.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </DataStateBoundary>
    </AdminShell>
  )
}
