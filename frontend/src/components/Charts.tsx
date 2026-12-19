import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useElementWidth } from '../lib/hooks'
import type { RegionAnnual } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatNumber } from '../lib/i18n'

interface ChartProps {
  annual: RegionAnnual
  t: Record<StringKey, string>
  lang: Lang
}

function useChartWidth(minWidth = 760) {
  const [ref, measured] = useElementWidth<HTMLDivElement>()
  const width = Math.max(measured || 900, minWidth)
  return { ref, width }
}

function niceScale(dataMax: number, count = 4) {
  if (dataMax <= 0) return { max: count, ticks: Array.from({ length: count + 1 }, (_, i) => i) }
  const rough = dataMax / count
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
  const normalized = rough / magnitude
  const step =
    (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10) *
    magnitude
  const max = step * count
  return {
    max,
    ticks: Array.from({ length: count + 1 }, (_, i) => Math.round(step * i)),
  }
}

function seriesLabel(t: Record<StringKey, string>, id: number) {
  return `${t.chartOpenSeries} ${id}`
}

export function StackedAnnualChart({ annual, t, lang }: ChartProps) {
  const { ref, width } = useChartWidth(760)
  const reduced = useReducedMotion() ?? false
  const height = 410
  const margin = { top: 26, right: 18, bottom: 46, left: 82 }
  const plotW = width - margin.left - margin.right
  const plotH = height - margin.top - margin.bottom

  const rows = useMemo(() => {
    const registered = new Map(annual.series.registered.points.map((p) => [p.year, p.value]))
    const operating = new Map(annual.series.operating.points.map((p) => [p.year, p.value]))
    const inactive = new Map(annual.series.inactive.points.map((p) => [p.year, p.value]))
    const years = annual.series.registered.points.map((p) => p.year).sort((a, b) => a - b)
    return years.map((year) => ({
      year,
      registered: registered.get(year) ?? null,
      operating: operating.get(year) ?? null,
      inactive: inactive.get(year) ?? null,
    }))
  }, [annual])

  const [activeYear, setActiveYear] = useState<number | null>(null)
  const active = rows.find((r) => r.year === activeYear) ?? rows[rows.length - 1]
  const dataMax = Math.max(
    ...rows.map((r) => Math.max(r.registered ?? 0, (r.operating ?? 0) + (r.inactive ?? 0))),
    1,
  )
  const { max, ticks } = niceScale(dataMax)
  const step = plotW / Math.max(rows.length, 1)
  const barW = Math.min(34, Math.max(12, step * 0.56))
  const baseY = margin.top + plotH
  const yScale = (value: number) => margin.top + plotH - (value / max) * plotH

  const bar = (value: number) => (value / max) * plotH

  const hiddenRect = { height: 0, y: baseY, opacity: 0 }

  return (
    <div ref={ref} className="chart-wrap">
      <div className="chart-readout" aria-live="polite">
        <div className="readout-year">
          <span>{t.regionYear}</span>
          <strong>{active?.year ?? '—'}</strong>
        </div>
        <div className="readout-item">
          <span className="dot dot-muted" aria-hidden="true" />
          <div>
            <span className="readout-label">{t.regionOperating}</span>
            <strong>{formatNumber(active?.operating, lang)}</strong>
            <em>{seriesLabel(t, annual.series.operating.siat_id)}</em>
          </div>
        </div>
        <div className="readout-item">
          <span className="dot dot-gold" aria-hidden="true" />
          <div>
            <span className="readout-label">{t.regionInactive}</span>
            <strong>{formatNumber(active?.inactive, lang)}</strong>
            <em>{seriesLabel(t, annual.series.inactive.siat_id)}</em>
          </div>
        </div>
        <div className="readout-item">
          <span className="dot dot-outline" aria-hidden="true" />
          <div>
            <span className="readout-label">{t.regionRegistered}</span>
            <strong>{formatNumber(active?.registered, lang)}</strong>
            <em>{seriesLabel(t, annual.series.registered.siat_id)}</em>
          </div>
        </div>
      </div>

      <div className="chart-scroll">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t.regionChartAria}
          className="chart-svg"
        >
          {ticks.map((tick) => {
            const y = yScale(tick)
            return (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={y}
                  y2={y}
                  className="grid-line"
                />
                <text x={margin.left - 10} y={y + 4} textAnchor="end" className="axis-text">
                  {formatNumber(tick, lang)}
                </text>
              </g>
            )
          })}

          <motion.g
            initial={reduced ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            {rows.map((row, index) => {
              const x = margin.left + index * step + (step - barW) / 2
              const opValue = row.operating ?? 0
              const inValue = row.inactive ?? 0
              const opH = bar(opValue)
              const inH = bar(inValue)
              const opY = baseY - opH
              const inY = opY - inH
              const isActive = row.year === activeYear
              return (
                <g key={row.year}>
                  <motion.rect
                    x={x}
                    width={barW}
                    rx={1.5}
                    className="bar-operating"
                    variants={{
                      hidden: hiddenRect,
                      visible: {
                        height: opH,
                        y: opY,
                        opacity: 1,
                        transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: index * 0.02 },
                      },
                    }}
                  />
                  <motion.rect
                    x={x}
                    width={barW}
                    rx={1.5}
                    className="bar-inactive"
                    variants={{
                      hidden: hiddenRect,
                      visible: {
                        height: inH,
                        y: inY,
                        opacity: 1,
                        transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 + index * 0.02 },
                      },
                    }}
                  />
                  {isActive ? (
                    <rect
                      x={x - 3}
                      y={Math.min(opY, inY) - 6}
                      width={barW + 6}
                      height={Math.max(opH + inH, 2) + 10}
                      rx={3}
                      className="bar-focus"
                    />
                  ) : null}
                  <text
                    x={x + barW / 2}
                    y={height - 18}
                    textAnchor="middle"
                    className={`axis-text axis-year ${isActive ? 'active' : ''}`}
                  >
                    {row.year}
                  </text>
                  <rect
                    x={margin.left + index * step}
                    y={margin.top}
                    width={step}
                    height={plotH}
                    fill="transparent"
                    tabIndex={0}
                    role="button"
                    aria-label={`${row.year}: ${t.regionOperating} ${formatNumber(row.operating, lang)}, ${t.regionInactive} ${formatNumber(row.inactive, lang)}, ${t.regionRegistered} ${formatNumber(row.registered, lang)}`}
                    onPointerEnter={() => setActiveYear(row.year)}
                    onFocus={() => setActiveYear(row.year)}
                    onClick={() => setActiveYear(row.year)}
                    className="bar-hit"
                  />
                </g>
              )
            })}
          </motion.g>
        </svg>
      </div>
    </div>
  )
}

export function FlowsChart({ annual, t, lang }: ChartProps) {
  const { ref, width } = useChartWidth(760)
  const reduced = useReducedMotion() ?? false
  const height = 350
  const margin = { top: 26, right: 18, bottom: 46, left: 82 }
  const plotW = width - margin.left - margin.right
  const plotH = height - margin.top - margin.bottom

  const rows = useMemo(() => {
    const created = new Map(annual.series.new.points.map((p) => [p.year, p.value]))
    const liquidated = new Map(annual.series.liquidated.points.map((p) => [p.year, p.value]))
    const years = annual.series.new.points.map((p) => p.year).sort((a, b) => a - b)
    return years
      .map((year) => ({
        year,
        created: created.get(year) ?? null,
        liquidated: liquidated.get(year) ?? null,
      }))
      .filter((row) => row.created !== null || row.liquidated !== null)
  }, [annual])

  const [activeYear, setActiveYear] = useState<number | null>(null)
  const active = rows.find((r) => r.year === activeYear) ?? rows[rows.length - 1]
  const dataMax = Math.max(...rows.map((r) => Math.max(r.created ?? 0, r.liquidated ?? 0)), 1)
  const { max, ticks } = niceScale(dataMax)
  const step = plotW / Math.max(rows.length, 1)
  const gap = Math.max(2, step * 0.12)
  const barW = Math.min(20, Math.max(7, (step - gap * 3) / 2))
  const baseY = margin.top + plotH
  const yScale = (value: number) => margin.top + plotH - (value / max) * plotH
  const bar = (value: number) => (value / max) * plotH
  const hiddenRect = { height: 0, y: baseY, opacity: 0 }

  return (
    <div ref={ref} className="chart-wrap">
      <div className="chart-readout" aria-live="polite">
        <div className="readout-year">
          <span>{t.regionYear}</span>
          <strong>{active?.year ?? '—'}</strong>
        </div>
        <div className="readout-item">
          <span className="dot dot-muted" aria-hidden="true" />
          <div>
            <span className="readout-label">{t.regionNew}</span>
            <strong>{formatNumber(active?.created, lang)}</strong>
            <em>{seriesLabel(t, annual.series.new.siat_id)}</em>
          </div>
        </div>
        <div className="readout-item">
          <span className="dot dot-gold" aria-hidden="true" />
          <div>
            <span className="readout-label">{t.regionLiquidated}</span>
            <strong>{formatNumber(active?.liquidated, lang)}</strong>
            <em>{seriesLabel(t, annual.series.liquidated.siat_id)}</em>
          </div>
        </div>
      </div>

      <div className="chart-scroll">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${t.regionFlowTitle} — ${t.regionChartAria}`}
          className="chart-svg"
        >
          {ticks.map((tick) => {
            const y = yScale(tick)
            return (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={y}
                  y2={y}
                  className="grid-line"
                />
                <text x={margin.left - 10} y={y + 4} textAnchor="end" className="axis-text">
                  {formatNumber(tick, lang)}
                </text>
              </g>
            )
          })}

          <motion.g
            initial={reduced ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            {rows.map((row, index) => {
              const groupX = margin.left + index * step
              const center = groupX + step / 2
              const newX = center - gap / 2 - barW
              const liqX = center + gap / 2
              const newH = bar(row.created ?? 0)
              const liqH = bar(row.liquidated ?? 0)
              const isActive = row.year === activeYear
              return (
                <g key={row.year}>
                  <motion.rect
                    x={newX}
                    width={barW}
                    rx={1.5}
                    className="bar-operating"
                    variants={{
                      hidden: hiddenRect,
                      visible: {
                        height: newH,
                        y: baseY - newH,
                        opacity: 1,
                        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index * 0.025 },
                      },
                    }}
                  />
                  <motion.rect
                    x={liqX}
                    width={barW}
                    rx={1.5}
                    className="bar-inactive"
                    variants={{
                      hidden: hiddenRect,
                      visible: {
                        height: liqH,
                        y: baseY - liqH,
                        opacity: 1,
                        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.08 + index * 0.025 },
                      },
                    }}
                  />
                  {isActive ? (
                    <rect
                      x={groupX + 2}
                      y={Math.min(baseY - newH, baseY - liqH) - 6}
                      width={step - 4}
                      height={Math.max(newH, liqH) + 10}
                      rx={3}
                      className="bar-focus"
                    />
                  ) : null}
                  <text
                    x={center}
                    y={height - 18}
                    textAnchor="middle"
                    className={`axis-text axis-year ${isActive ? 'active' : ''}`}
                  >
                    {row.year}
                  </text>
                  <rect
                    x={groupX}
                    y={margin.top}
                    width={step}
                    height={plotH}
                    fill="transparent"
                    tabIndex={0}
                    role="button"
                    aria-label={`${row.year}: ${t.regionNew} ${formatNumber(row.created, lang)}, ${t.regionLiquidated} ${formatNumber(row.liquidated, lang)}`}
                    onPointerEnter={() => setActiveYear(row.year)}
                    onFocus={() => setActiveYear(row.year)}
                    onClick={() => setActiveYear(row.year)}
                    className="bar-hit"
                  />
                </g>
              )
            })}
          </motion.g>
        </svg>
      </div>
    </div>
  )
}
