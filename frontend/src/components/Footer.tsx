import { ExternalLink } from 'lucide-react'
import brandMark from '../assets/bk-mark-reversed.svg'
import type { MetaResponse } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatDate, interpolate } from '../lib/i18n'

const SERIES_LABEL: Record<string, StringKey> = {
  registered: 'regionRegistered',
  operating: 'regionOperating',
  inactive: 'regionInactive',
  new: 'regionNew',
  liquidated: 'regionLiquidated',
  operating_monthly: 'heroExcl',
  operating_monthly_with_farms: 'heroIncl',
}

interface FooterProps {
  meta: MetaResponse
  lastAsOf: string | null
  t: Record<StringKey, string>
  lang: Lang
}

export function Footer({ meta, lastAsOf, t, lang }: FooterProps) {
  return (
    <footer className="site-footer" id="sources">
      <div className="wrap">
        <div className="footer-head">
          <span className="chapter-index" aria-hidden="true">
            04
          </span>
          <span className="footer-head-title">{t.navSources}</span>
        </div>
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img src={brandMark} alt="" width={32} height={32} />
              <span>{t.brand}</span>
            </div>
            <p className="footer-copy">{t.footerSource}</p>
            <p className="footer-copy">{t.footerLicense}</p>
            <p className="footer-copy">
              {interpolate(t.footerSnapshot, {
                date: formatDate(meta.snapshot_date, lang),
                last: lastAsOf ? formatDate(lastAsOf, lang) : '—',
              })}
            </p>
            <p className="footer-copy">{t.footerNoLookup}</p>
          </div>
          <div>
            <p className="footer-series-title">{t.footerSeries}</p>
            <div className="series-list">
              {meta.series.map((series) => (
                <a
                  key={series.siat_id}
                  href={series.url}
                  target="_blank"
                  rel="noreferrer"
                  className="series-item"
                >
                  <span>{series.siat_id}</span>
                  {SERIES_LABEL[series.key] ? t[SERIES_LABEL[series.key]] : series.key.replace(/_/g, ' ')}
                </a>
              ))}
            </div>
            <p className="footer-copy footer-girih-note">
              <a
                href="https://siat.stat.uz/?lang=en"
                target="_blank"
                rel="noreferrer"
                className="footer-link"
              >
                {t.footerNavSource}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{t.footerBuilt}</span>
          <span>
            {t.metaSnapshot}: {meta.snapshot_date}
          </span>
        </div>
      </div>
    </footer>
  )
}
