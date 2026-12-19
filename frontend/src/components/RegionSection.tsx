import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FlowsChart, StackedAnnualChart } from './Charts'
import { Reveal } from './Reveal'
import type { Region, RegionAnnual } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatNumber, interpolate, regionName } from '../lib/i18n'

interface RegionSectionProps {
  regions: Region[]
  selectedCode: string
  onSelect: (code: string) => void
  annuals: Record<string, RegionAnnual>
  annual: RegionAnnual | null
  annualLoading: boolean
  t: Record<StringKey, string>
  lang: Lang
}

function latestRegistered(annual: RegionAnnual | undefined): { year: number; value: number } | null {
  if (!annual) return null
  const points = annual.series.registered.points
  for (let i = points.length - 1; i >= 0; i -= 1) {
    const point = points[i]
    if (point.value !== null) return { year: point.year, value: point.value }
  }
  return null
}

export function RegionSection({
  regions,
  selectedCode,
  onSelect,
  annuals,
  annual,
  annualLoading,
  t,
  lang,
}: RegionSectionProps) {
  const [tab, setTab] = useState<'stock' | 'flow'>('stock')

  let listYear = 0
  for (const region of regions) {
    const latest = latestRegistered(annuals[region.code])
    if (latest && latest.year > listYear) listYear = latest.year
  }
  if (!listYear && annual) {
    const latest = latestRegistered(annual)
    if (latest) listYear = latest.year
  }

  const selectedName = regionName(
    selectedCode,
    annual?.name_en ?? regions.find((region) => region.code === selectedCode)?.name_en ?? '',
    lang,
  )

  return (
    <section className="band region-section" id="regions">
      <div className="wrap">
        <Reveal className="chapter-head chapter-head-dark">
          <span className="chapter-index" aria-hidden="true">
            02
          </span>
          <div className="chapter-copy">
            <p className="chapter-kicker">{t.regionKicker}</p>
            <h2 className="section-title">{t.regionTitle}</h2>
            <p className="section-dek">{t.regionDek}</p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="region-layout">
            <aside className="region-aside" aria-label={t.regionPickLabel}>
              <p className="region-aside-head">
                <span>{listYear ? interpolate(t.regionListMeta, { year: listYear }) : t.regionPickLabel}</span>
              </p>
              <div className="region-index" role="group" aria-label={t.regionPickLabel}>
                {regions.map((region) => {
                  const latest = latestRegistered(annuals[region.code])
                  const isActive = region.code === selectedCode
                  return (
                    <button
                      key={region.code}
                      type="button"
                      className={`region-index-item ${isActive ? 'active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => onSelect(region.code)}
                    >
                      <span className="region-index-name">
                        {regionName(region.code, region.name_en, lang)}
                      </span>
                      <span className="region-index-value">
                        {latest ? formatNumber(latest.value, lang) : '—'}
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="region-select-mobile">
                <label htmlFor="region-select">{t.regionPicker}</label>
                <div className="select-wrap">
                  <select
                    id="region-select"
                    value={selectedCode}
                    onChange={(event) => onSelect(event.target.value)}
                  >
                    {regions.map((region) => (
                      <option key={region.code} value={region.code}>
                        {regionName(region.code, region.name_en, lang)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </div>
              </div>
            </aside>

            <div className="region-main">
              <div className="region-main-head">
                <div className="region-title-block">
                  <p className="region-eyebrow">
                    {t.regionPicker} · {selectedCode}
                  </p>
                  <h3 className="region-name">{selectedName}</h3>
                </div>
                <div className="region-tabs" role="tablist" aria-label={t.regionTitle}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'stock'}
                    className={tab === 'stock' ? 'active' : ''}
                    onClick={() => setTab('stock')}
                  >
                    {t.regionTabStock}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'flow'}
                    className={tab === 'flow' ? 'active' : ''}
                    onClick={() => setTab('flow')}
                  >
                    {t.regionTabFlow}
                  </button>
                </div>
              </div>

              <div className="region-panel">
                {annualLoading || !annual ? (
                  <div className="panel-loading">{t.loading}</div>
                ) : (
                  <>
                    <div className="panel-head">
                      <div>
                        <h4 className="panel-title">
                          {tab === 'stock' ? t.regionStockTitle : t.regionFlowTitle}
                        </h4>
                        <p className="panel-note">
                          {tab === 'stock' ? t.regionStockNote : t.regionFlowNote}
                        </p>
                      </div>
                      <div className="legend" aria-hidden="true">
                        <span>
                          <i className="legend-swatch swatch-operating" />
                          {tab === 'stock' ? t.regionOperating : t.regionNew}
                        </span>
                        <span>
                          <i className="legend-swatch swatch-inactive" />
                          {tab === 'stock' ? t.regionInactive : t.regionLiquidated}
                        </span>
                      </div>
                    </div>
                    <div key={`${annual.code}-${tab}`} className="tab-panel">
                      {tab === 'stock' ? (
                        <StackedAnnualChart annual={annual} t={t} lang={lang} />
                      ) : (
                        <FlowsChart annual={annual} t={t} lang={lang} />
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
