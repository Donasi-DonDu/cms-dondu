import { useEffect, useRef, useState } from 'react'
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react'

import {
  MONTH_FULL_ID,
  MONTH_SHORT_ID,
  YEAR_OPTIONS,
} from './dashboardUtils'

export type DashboardPeriodMode = 'Tahunan' | 'Bulanan'

interface PeriodFilterControlsProps {
  mode: DashboardPeriodMode
  year: number
  month: number
  onModeChange: (next: DashboardPeriodMode) => void
  onYearChange: (year: number) => void
  onMonthYearChange: (month: number, year: number) => void
}

export function PeriodFilterControls({
  mode,
  year,
  month,
  onModeChange,
  onYearChange,
  onMonthYearChange,
}: PeriodFilterControlsProps) {
  const [openMenu, setOpenMenu] = useState<'mode' | 'date' | null>(null)
  const [draftYear, setDraftYear] = useState(year)
  const containerRef = useRef<HTMLDivElement>(null)
  const yearStripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openMenu) return

    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenu])

  useEffect(() => {
    if (openMenu !== 'date' || mode !== 'Bulanan') return
    const activeBtn = yearStripRef.current?.querySelector<HTMLButtonElement>(
      `[data-year="${draftYear}"]`,
    )
    activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [openMenu, mode, draftYear])

  const dateLabel = mode === 'Tahunan' ? String(year) : `${MONTH_FULL_ID[month]} ${year}`

  return (
    <div ref={containerRef} className="flex flex-wrap items-center gap-2.5">
      {/* Mode selector (Tahunan / Bulanan) */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((prev) => (prev === 'mode' ? null : 'mode'))}
          aria-expanded={openMenu === 'mode'}
          aria-haspopup="listbox"
          className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-[#E2E8E5] bg-white px-3.5 text-[13px] font-medium text-[#1F2937] transition-colors hover:border-[#C7D3CE]"
        >
          <span>{mode}</span>
          {openMenu === 'mode' ? (
            <ChevronUp size={15} strokeWidth={1.9} className="text-[#6B7280]" aria-hidden="true" />
          ) : (
            <ChevronDown size={15} strokeWidth={1.9} className="text-[#6B7280]" aria-hidden="true" />
          )}
        </button>

        {openMenu === 'mode' && (
          <div
            role="listbox"
            aria-label="Pilih tipe periode statistik"
            className="absolute right-0 z-30 mt-2 w-[144px] rounded-xl border border-[#E6ECE9] bg-white p-1.5 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.16)]"
          >
            {(['Tahunan', 'Bulanan'] as const).map((option) => {
              const selected = option === mode
              return (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onModeChange(option)
                    setOpenMenu(null)
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                    selected
                      ? 'bg-[#EAF6F1] font-semibold text-[#0B875B]'
                      : 'text-[#1F2937] hover:bg-[#F4F7F6]'
                  }`}
                >
                  {option}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Date picker trigger + popover */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (openMenu === 'date') {
              setOpenMenu(null)
            } else {
              setDraftYear(year)
              setOpenMenu('date')
            }
          }}
          aria-expanded={openMenu === 'date'}
          aria-haspopup="dialog"
          className={`inline-flex h-9 items-center gap-2 rounded-lg border bg-white px-3.5 text-[13px] font-semibold transition-colors ${
            openMenu === 'date'
              ? 'border-[#0B875B] text-[#0B875B] ring-2 ring-[#0B875B]/12'
              : 'border-[#0D8A60] text-[#0B875B] hover:bg-[#F2FBF7]'
          }`}
        >
          <Calendar size={15} strokeWidth={1.9} aria-hidden="true" />
          <span>{dateLabel}</span>
          {openMenu === 'date' ? (
            <ChevronUp size={15} strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>

        {openMenu === 'date' && mode === 'Tahunan' && (
          <div
            role="dialog"
            aria-label="Pilih tahun"
            className="absolute right-0 z-30 mt-2 w-[258px] rounded-2xl border border-[#E6ECE9] bg-white p-4 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.18)]"
          >
            <p className="mb-3 text-center text-[11px] font-semibold tracking-[0.06em] text-[#94A3A8] uppercase">
              Pilih Tahun
            </p>
            <div className="grid grid-cols-3 gap-x-2 gap-y-1.5">
              {YEAR_OPTIONS.map((y) => {
                const active = y === year
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      onYearChange(y)
                      setOpenMenu(null)
                    }}
                    className={`h-9 rounded-[10px] text-[13.5px] transition-colors ${
                      active
                        ? 'bg-[#0B875B] font-semibold text-white'
                        : 'font-medium text-[#1F2937] hover:bg-[#F1F5F3]'
                    }`}
                  >
                    {y}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {openMenu === 'date' && mode === 'Bulanan' && (
          <div
            role="dialog"
            aria-label="Pilih tahun dan bulan"
            className="absolute right-0 z-30 mt-2 w-[268px] rounded-2xl border border-[#E6ECE9] bg-white p-4 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.18)]"
          >
            <p className="mb-2 text-center text-[11px] font-semibold tracking-[0.06em] text-[#94A3A8] uppercase">
              Tahun
            </p>
            <div
              ref={yearStripRef}
              className="admin-year-strip flex gap-3.5 overflow-x-auto px-1 pb-2.5"
            >
              {YEAR_OPTIONS.map((y) => {
                const selectedYear = y === draftYear
                return (
                  <button
                    key={y}
                    type="button"
                    data-year={y}
                    onClick={() => setDraftYear(y)}
                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[13.5px] transition-colors ${
                      selectedYear
                        ? 'font-semibold text-[#0B875B]'
                        : 'font-medium text-[#374151] hover:text-[#111827]'
                    }`}
                  >
                    {y}
                  </button>
                )
              })}
            </div>

            <p className="mb-2.5 mt-3 text-center text-[11px] font-semibold tracking-[0.06em] text-[#94A3A8] uppercase">
              Bulan
            </p>
            <div className="grid grid-cols-3 gap-x-2 gap-y-1.5">
              {MONTH_SHORT_ID.map((label, idx) => {
                const active = idx === month && draftYear === year
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      onMonthYearChange(idx, draftYear)
                      setOpenMenu(null)
                    }}
                    className={`h-9 rounded-[10px] text-[13.5px] transition-colors ${
                      active
                        ? 'bg-[#0B875B] font-semibold text-white'
                        : 'font-medium text-[#1F2937] hover:bg-[#F1F5F3]'
                    }`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
