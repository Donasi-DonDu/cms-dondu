import { useState } from 'react'

export interface SeriesPoint {
  label: string
  value: number
  tooltipLabel: string
  showTick?: boolean
}

function formatAxisRupiah(amount: number): string {
  if (amount === 0) return 'Rp 0'
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace('.', ',')} Jt`
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000).toLocaleString('id-ID')} Rb`
  }
  return `Rp ${Math.round(amount)}`
}

function computeNiceScale(maxValue: number, ticks = 4): { max: number; step: number } {
  if (maxValue <= 0) return { max: ticks, step: 1 }
  const roughStep = maxValue / ticks
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)))
  const residual = roughStep / magnitude
  let niceFactor = 1
  if (residual <= 1) niceFactor = 1
  else if (residual <= 2) niceFactor = 2
  else if (residual <= 2.5) niceFactor = 2.5
  else if (residual <= 5) niceFactor = 5
  else niceFactor = 10
  const step = niceFactor * magnitude
  return { max: step * ticks, step }
}

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`
  let path = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1]
    const curr = coords[i]
    const midX = (prev.x + curr.x) / 2
    path += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`
  }
  return path
}

export function MoneyDonationAreaChart({ points }: { points: SeriesPoint[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const width = 760
  const height = 248
  const padLeft = 66
  const padRight = 22
  const padTop = 36
  const padBottom = 34
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const rawMax = Math.max(...points.map((p) => p.value), 1)
  const { max, step } = computeNiceScale(rawMax, 4)

  const coords = points.map((pt, i) => ({
    ...pt,
    x: points.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (points.length - 1)) * plotW,
    y: padTop + plotH - (pt.value / max) * plotH,
  }))

  const linePath = buildSmoothPath(coords)
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`
      : ''

  const peakIndex = points.reduce(
    (best, pt, idx) => (pt.value > (points[best]?.value ?? -Infinity) ? idx : best),
    0,
  )
  const activeIndex = hoveredIndex !== null ? hoveredIndex : peakIndex
  const activePoint = coords[activeIndex]

  const tooltipW = activePoint ? Math.max(96, activePoint.tooltipLabel.length * 6.8 + 20) : 100
  const tooltipX = activePoint
    ? Math.min(Math.max(activePoint.x - tooltipW / 2, padLeft), width - padRight - tooltipW)
    : padLeft
  const tooltipY = activePoint ? Math.max(activePoint.y - 38, 2) : 2

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[235px] w-full overflow-visible sm:h-[248px]"
        role="img"
        aria-label="Grafik statistik donasi uang"
      >
        <defs>
          <linearGradient id="dondu-admin-money-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B875B" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0B875B" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4].map((idx) => {
          const val = idx * step
          const gy = padTop + plotH - (val / max) * plotH
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={gy}
                x2={width - padRight}
                y2={gy}
                stroke={idx === 0 ? '#E5ECE9' : '#F1F4F3'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={gy + 4}
                textAnchor="end"
                fill="#7B8794"
                fontSize="11"
              >
                {formatAxisRupiah(val)}
              </text>
            </g>
          )
        })}

        {areaPath && <path d={areaPath} fill="url(#dondu-admin-money-fill)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#087E57"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((pt, idx) => {
          const isTickVisible = pt.showTick !== false
          const hitW = points.length > 1 ? plotW / (points.length - 1) : plotW
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              <rect
                x={pt.x - hitW / 2}
                y={padTop}
                width={hitW}
                height={plotH + 26}
                fill="transparent"
              />
              {isTickVisible && (
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fill={activeIndex === idx ? '#111827' : '#7B8794'}
                  fontSize="11"
                  fontWeight={activeIndex === idx ? '600' : '400'}
                >
                  {pt.label}
                </text>
              )}
            </g>
          )
        })}

        {activePoint && (
          <g className="pointer-events-none">
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="4.5"
              fill="#FFFFFF"
              stroke="#087E57"
              strokeWidth="2.4"
            />
            <rect
              x={tooltipX}
              y={tooltipY}
              width={tooltipW}
              height="26"
              rx="6"
              fill="#111827"
            />
            <polygon
              points={`${activePoint.x - 5},${tooltipY + 26} ${activePoint.x + 5},${tooltipY + 26} ${activePoint.x},${tooltipY + 32}`}
              fill="#111827"
            />
            <text
              x={tooltipX + tooltipW / 2}
              y={tooltipY + 16.5}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="600"
            >
              {activePoint.tooltipLabel}
            </text>
          </g>
        )}
      </svg>

      <div className="mt-1 flex items-center justify-center gap-2 text-[12px] text-[#6B7280]">
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[#087E57]" aria-hidden="true" />
        <span>Donasi uang</span>
      </div>
    </div>
  )
}

function roundedTopBarPath(x: number, y: number, w: number, h: number, r: number): string {
  if (h <= 0) return ''
  const radius = Math.min(r, w / 2, h)
  return `M ${x} ${y + h} L ${x} ${y + radius} Q ${x} ${y} ${x + radius} ${y} L ${x + w - radius} ${y} Q ${x + w} ${y} ${x + w} ${y + radius} L ${x + w} ${y + h} Z`
}

export function GoodsDonationBarChart({ points }: { points: SeriesPoint[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const width = 760
  const height = 248
  const padLeft = 42
  const padRight = 18
  const padTop = 36
  const padBottom = 34
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const rawMax = Math.max(...points.map((p) => p.value), 1)
  const { max, step } = computeNiceScale(rawMax, 4)

  const slotW = plotW / Math.max(points.length, 1)
  const barW = Math.min(28, Math.max(6, slotW * 0.44))

  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null
  const activeBarCenterX =
    hoveredIndex !== null ? padLeft + slotW * hoveredIndex + slotW / 2 : 0
  const activeBarTopY =
    hoveredIndex !== null && activePoint
      ? padTop + plotH - (activePoint.value / max) * plotH
      : 0

  const tooltipW = activePoint ? Math.max(88, activePoint.tooltipLabel.length * 6.8 + 20) : 96
  const tooltipX = Math.min(
    Math.max(activeBarCenterX - tooltipW / 2, padLeft),
    width - padRight - tooltipW,
  )
  const tooltipY = Math.max(activeBarTopY - 36, 2)

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[235px] w-full overflow-visible sm:h-[248px]"
        role="img"
        aria-label="Grafik statistik donasi barang"
      >
        {[0, 1, 2, 3, 4].map((idx) => {
          const val = Math.round(idx * step)
          const gy = padTop + plotH - (val / max) * plotH
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={gy}
                x2={width - padRight}
                y2={gy}
                stroke={idx === 0 ? '#E5ECE9' : '#F1F4F3'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={gy + 4}
                textAnchor="end"
                fill="#7B8794"
                fontSize="11"
              >
                {val}
              </text>
            </g>
          )
        })}

        {points.map((pt, idx) => {
          const barH = Math.max(0, (pt.value / max) * plotH)
          const cx = padLeft + slotW * idx + slotW / 2
          const bx = cx - barW / 2
          const by = padTop + plotH - barH
          const isHovered = hoveredIndex === idx
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              <rect
                x={padLeft + slotW * idx}
                y={padTop}
                width={slotW}
                height={plotH + 26}
                fill="transparent"
              />
              <path
                d={roundedTopBarPath(bx, by, barW, barH, Math.min(6, barW / 2))}
                fill={isHovered ? '#0B875B' : '#35A27D'}
                style={{ transition: 'fill 150ms ease' }}
              />
              {pt.showTick !== false && (
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fill={isHovered ? '#111827' : '#7B8794'}
                  fontSize="11"
                  fontWeight={isHovered ? '600' : '400'}
                >
                  {pt.label}
                </text>
              )}
            </g>
          )
        })}

        {activePoint && (
          <g className="pointer-events-none">
            <rect
              x={tooltipX}
              y={tooltipY}
              width={tooltipW}
              height="26"
              rx="6"
              fill="#111827"
            />
            <polygon
              points={`${activeBarCenterX - 5},${tooltipY + 26} ${activeBarCenterX + 5},${tooltipY + 26} ${activeBarCenterX},${tooltipY + 32}`}
              fill="#111827"
            />
            <text
              x={tooltipX + tooltipW / 2}
              y={tooltipY + 16.5}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="600"
            >
              {activePoint.tooltipLabel}
            </text>
          </g>
        )}
      </svg>

      <div className="mt-1 flex items-center justify-center gap-2 text-[12px] text-[#6B7280]">
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[#35A27D]" aria-hidden="true" />
        <span>Donasi barang</span>
      </div>
    </div>
  )
}

export function UserGrowthLineChart({
  points,
}: {
  points: Array<{ label: string; value: number }>
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const width = 380
  const height = 212
  const padLeft = 36
  const padRight = 22
  const padTop = 38
  const padBottom = 30
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const rawMax = Math.max(...points.map((p) => p.value), 4)
  const { max, step } = computeNiceScale(rawMax, 4)

  const coords = points.map((pt, idx) => ({
    ...pt,
    x: points.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (points.length - 1)) * plotW,
    y: padTop + plotH - (pt.value / max) * plotH,
  }))

  const polylinePoints = coords.map((pt) => `${pt.x},${pt.y}`).join(' ')
  const activeIndex = hoveredIndex !== null ? hoveredIndex : coords.length - 1
  const activePoint = coords[activeIndex]

  const tooltipW = 54
  const tooltipX = activePoint
    ? Math.min(Math.max(activePoint.x - tooltipW / 2, padLeft - 4), width - padRight - tooltipW + 10)
    : padLeft
  const tooltipY = activePoint ? Math.max(activePoint.y - 38, 2) : 2

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[205px] w-full overflow-visible"
      role="img"
      aria-label="Grafik pertumbuhan pengguna kumulatif"
    >
      {[0, 1, 2, 3, 4].map((idx) => {
        const val = Math.round(idx * step)
        const gy = padTop + plotH - (val / max) * plotH
        return (
          <g key={idx}>
            <line
              x1={padLeft}
              y1={gy}
              x2={width - padRight}
              y2={gy}
              stroke={idx === 0 ? '#E5ECE9' : '#F1F4F3'}
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={gy + 4}
              textAnchor="end"
              fill="#9CA3AF"
              fontSize="10.5"
            >
              {val}
            </text>
          </g>
        )
      })}

      {coords.length > 1 && (
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="#087E57"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}

      {coords.map((pt, idx) => {
        const active = activeIndex === idx
        return (
          <g
            key={pt.label}
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="cursor-pointer"
          >
            <rect
              x={pt.x - 24}
              y={padTop}
              width={48}
              height={plotH + 22}
              fill="transparent"
            />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={active ? 4.5 : 3.6}
              fill="#FFFFFF"
              stroke="#087E57"
              strokeWidth={active ? 2.4 : 2}
            />
            <text
              x={pt.x}
              y={height - 8}
              textAnchor="middle"
              fill={active ? '#111827' : '#7B8794'}
              fontSize="11"
              fontWeight={active ? '600' : '400'}
            >
              {pt.label}
            </text>
          </g>
        )
      })}

      {activePoint && (
        <g className="pointer-events-none">
          <rect
            x={tooltipX}
            y={tooltipY}
            width={tooltipW}
            height="24"
            rx="6"
            fill="#111827"
          />
          <polygon
            points={`${activePoint.x - 4.5},${tooltipY + 24} ${activePoint.x + 4.5},${tooltipY + 24} ${activePoint.x},${tooltipY + 29}`}
            fill="#111827"
          />
          <text
            x={tooltipX + tooltipW / 2}
            y={tooltipY + 15.5}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="600"
          >
            {activePoint.value.toLocaleString('id-ID')}
          </text>
        </g>
      )}
    </svg>
  )
}
