import type { FC } from "react"
import { formatShortDate } from "../utils/format"

export interface ChartPoint {
  id: string
  createdAt: string
  value: number
  tooltip: string
}

export interface ChartSeries {
  key: string
  strokeClass: string
  fillClass: string
  points: ChartPoint[]
}

export interface ChartReferenceLine {
  value: number
  label: string
  strokeClass: string
}

interface LineChartProps {
  ariaLabel: string
  series: ChartSeries[]
  xLabels: Array<{ id: string; createdAt: string }>
  yDomain: [number, number]
  yTicks: number[]
  formatTick: (value: number) => string
  referenceLines: ChartReferenceLine[]
}

const WIDTH = 960
const HEIGHT = 240
const PAD = { top: 12, right: 72, bottom: 24, left: 48 }
const PLOT_WIDTH = WIDTH - PAD.left - PAD.right
const PLOT_HEIGHT = HEIGHT - PAD.top - PAD.bottom
const MAX_X_LABELS = 10

const LineChart: FC<LineChartProps> = ({ ariaLabel, series, xLabels, yDomain, yTicks, formatTick, referenceLines }) => {
  const [yMin, yMax] = yDomain
  const lastIndex = xLabels.length - 1
  const labelStep = Math.ceil(xLabels.length / MAX_X_LABELS)
  const indexById = new Map(xLabels.map(({ id }, index) => [id, index]))

  const getX = (index: number) => PAD.left + (lastIndex === 0 ? PLOT_WIDTH / 2 : (index / lastIndex) * PLOT_WIDTH)
  const getY = (value: number) => PAD.top + (1 - (value - yMin) / (yMax - yMin || 1)) * PLOT_HEIGHT
  const getLabelAnchor = (index: number) => {
    if (lastIndex === 0) return "middle"
    if (index === 0) return "start"
    return index === lastIndex ? "end" : "middle"
  }

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label={ariaLabel}>
      {yTicks.map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={WIDTH - PAD.right} y1={getY(tick)} y2={getY(tick)} className="stroke-canvas" />
          <text x={PAD.left - 6} y={getY(tick) + 3} textAnchor="end" className="fill-ink-muted text-[10px]">
            {formatTick(tick)}
          </text>
        </g>
      ))}

      {referenceLines.map(({ value, label, strokeClass }) => (
        <g key={label}>
          <line x1={PAD.left} x2={WIDTH - PAD.right} y1={getY(value)} y2={getY(value)} className={strokeClass} strokeDasharray="4 3" strokeOpacity="0.6" />
          <text x={WIDTH - PAD.right + 6} y={getY(value) + 3} className="fill-ink-muted text-[10px]">{label}</text>
        </g>
      ))}

      {xLabels.map(({ id, createdAt }, index) =>
        index % labelStep === 0 || index === lastIndex ? (
          <text key={id} x={getX(index)} y={HEIGHT - 6} textAnchor={getLabelAnchor(index)} className="fill-ink-muted text-[10px]">
            {formatShortDate(createdAt)}
          </text>
        ) : null,
      )}

      {series.map(({ key, strokeClass, fillClass, points }) => {
        const positioned = points.map((point) => ({ ...point, x: getX(indexById.get(point.id) ?? 0), y: getY(point.value) }))
        return (
          <g key={key}>
            <polyline
              points={positioned.map(({ x, y }) => `${x},${y}`).join(" ")}
              pathLength="1"
              fill="none"
              strokeWidth="1"
              strokeLinejoin="round"
              className={`chart-line ${strokeClass}`}
            />
            {positioned.map(({ id, x, y, tooltip }) => (
              <circle key={id} cx={x} cy={y} r="2" className={`chart-point ${fillClass}`}>
                <title>{tooltip}</title>
              </circle>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

export default LineChart
