import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FlowsChart, StackedAnnualChart } from './Charts'
import { Reveal } from './Reveal'
import type { Region, RegionAnnual } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { regionName } from '../lib/i18n'

interface RegionSectionProps {
  regions: Region[]
  selectedCode: string
  onSelect: (code: string) => void
  annual: RegionAnnual | null
  annualLoading: boolean
  t: Record<StringKey, string>
  lang: Lang
}

export function RegionSection({
  regions,
  selectedCode,
  onSelect,
  annual,
  annualLoading,
  t,
  lang,
}: RegionSectionProps) {
  const [tab, setTab] = useState<'stock' | 'flow'>('stock')

  return (
    <section className="band region-section" id="regions">
      <div className="wrap">
        <Reveal className="section-head">
          <h2 className="section-title">{t.regionTitle}</h2>
          <p className="section-dek">{t.regionDek}</p>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="region-controls">
            <div className="region-picker">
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
                    <h3 className="panel-title">
                      {tab === 'stock' ? t.regionStockTitle : t.regionFlowTitle}
                    </h3>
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
        </Reveal>
      </div>
    </section>
  )
}
