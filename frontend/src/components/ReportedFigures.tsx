import { ExternalLink } from 'lucide-react'
import { Reveal } from './Reveal'
import type { ReportedFigure } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatDate, formatNumber, statusLabel } from '../lib/i18n'

interface ReportedFiguresProps {
  figures: ReportedFigure[]
  t: Record<StringKey, string>
  lang: Lang
}

export function ReportedFigures({ figures, t, lang }: ReportedFiguresProps) {
  if (!figures.length) return null
  return (
    <section className="band reported" id="reported">
      <div className="wrap">
        <Reveal className="section-head">
          <h2 className="section-title">{t.reportedTitle}</h2>
          <p className="section-dek">{t.reportedDek}</p>
        </Reveal>
        <div className="reported-grid">
          {figures.map((figure, index) => (
            <Reveal key={`${figure.as_of}-${figure.outlet}-${index}`} delay={index * 0.04}>
              <article className="figure-card">
                <div className="figure-value">{formatNumber(figure.value, lang)}</div>
                <div className="figure-date">{formatDate(figure.as_of, lang)}</div>
                <div className="figure-outlet">{figure.outlet}</div>
                <div className="figure-meta">
                  {figure.matched_series ? (
                    <span className="series-pill">
                      {t.chartOpenSeries} {figure.matched_series}
                    </span>
                  ) : (
                    <span className="series-pill series-pill-unmatched">{t.reportedUnmatched}</span>
                  )}
                  {figure.status ? (
                    <span className={`status-tag status-${figure.status}`}>
                      {statusLabel(figure.status, t)}
                    </span>
                  ) : null}
                </div>
                <p className="figure-note">{figure.match_note}</p>
                {figure.definition_quote ? (
                  <blockquote className="figure-quote">
                    <span>{t.reportedQuote}</span>
                    {figure.definition_quote}
                  </blockquote>
                ) : null}
                <div className="figure-source-row">
                  <a href={figure.url} target="_blank" rel="noreferrer" className="source-link">
                    {t.reportedSource}
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                  {figure.checked ? (
                    <span className="figure-checked">
                      {t.reportedChecked}: {formatDate(figure.checked, lang)}
                    </span>
                  ) : null}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
