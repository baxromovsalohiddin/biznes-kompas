import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CheckCircle2, ExternalLink, HelpCircle } from 'lucide-react'
import { Reveal } from './Reveal'
import { useReduced } from '../lib/hooks'
import type { ReportedFigure } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { figureKindLabel, formatDate, formatNumber, statusLabel } from '../lib/i18n'

interface ReportedFiguresProps {
  figures: ReportedFigure[]
  t: Record<StringKey, string>
  lang: Lang
}

export function ReportedFigures({ figures, t, lang }: ReportedFiguresProps) {
  const [selected, setSelected] = useState(0)
  const reduced = useReduced()

  if (!figures.length) return null
  const index = Math.min(selected, figures.length - 1)
  const active = figures[index]
  const hasQuote = Boolean(active.definition_quote)

  return (
    <section className="band paper reported" id="numbers">
      <div className="wrap">
        <Reveal className="chapter-head">
          <span className="chapter-index" aria-hidden="true">
            01
          </span>
          <div className="chapter-copy">
            <p className="chapter-kicker">{t.reportedKicker}</p>
            <h2 className="section-title">{t.reportedTitle}</h2>
            <p className="section-dek">{t.reportedDek}</p>
          </div>
        </Reveal>

        <Reveal delay={0.04}>
          <div className="finding">
            <span className="finding-label">{t.reportedFindingLabel}</span>
            <p className="finding-text">{t.reportedFinding}</p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="decoder">
            <div className="decoder-list">
              <p className="decoder-list-label">
                <span>{t.reportedListLabel}</span>
                <span className="decoder-list-rule" aria-hidden="true" />
              </p>
              <div role="list">
                {figures.map((figure, i) => {
                  const isSelected = i === index
                  return (
                    <div role="listitem" key={`${figure.as_of}-${figure.outlet}-${i}`}>
                      <button
                        type="button"
                        className={`decoder-item ${isSelected ? 'active' : ''}`}
                        aria-pressed={isSelected}
                        aria-controls="decoder-panel"
                        onClick={() => setSelected(i)}
                      >
                        <span className="decoder-item-value">
                          {formatNumber(figure.value, lang)}
                        </span>
                        <span className="decoder-item-meta">
                          <span>{formatDate(figure.as_of, lang)}</span>
                          <span className="decoder-item-outlet" title={figure.outlet}>
                            {figure.outlet}
                          </span>
                        </span>
                        <span
                          className={`status-dot status-dot-${figure.status ?? 'observed'}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="decoder-panel" id="decoder-panel" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${active.as_of}-${active.outlet}-${index}`}
                  className="decoder-panel-inner"
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="decoder-panel-top">
                    <span className="decoder-panel-label">{t.reportedSelected}</span>
                    <span className="decoder-panel-kind">
                      {figureKindLabel(active.kind, t)}
                    </span>
                  </div>

                  <div className="decoder-figure">
                    <span className="decoder-figure-value">
                      {formatNumber(active.value, lang)}
                    </span>
                    <span className="decoder-figure-asof">
                      {formatDate(active.as_of, lang)}
                    </span>
                  </div>
                  <p className="decoder-outlet">{active.outlet}</p>

                  <div className="decoder-facts">
                    <div className="decoder-fact">
                      <span className="decoder-fact-label">{t.reportedMatched}</span>
                      {active.matched_series ? (
                        <>
                          <span className="decoder-series">{active.matched_series}</span>
                          <span className="decoder-fact-note">{active.match_note}</span>
                        </>
                      ) : (
                        <span className="decoder-fact-note">{t.reportedUnmatched}</span>
                      )}
                    </div>

                    <div className="decoder-fact">
                      <span className="decoder-fact-label">
                        {hasQuote ? t.reportedQuote : t.reportedDefLabel}
                      </span>
                      {hasQuote ? (
                        <blockquote className="decoder-quote">
                          {active.definition_quote}
                        </blockquote>
                      ) : (
                        <span className="decoder-def-state">
                          {active.definition_stated_in_article ? (
                            <CheckCircle2 size={15} aria-hidden="true" />
                          ) : (
                            <HelpCircle size={15} aria-hidden="true" />
                          )}
                          {active.definition_stated_in_article
                            ? t.reportedDefStated
                            : t.reportedDefMissing}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="decoder-footer">
                    <div className="decoder-source">
                      {active.status ? (
                        <span className={`status-tag status-${active.status}`}>
                          {statusLabel(active.status, t)}
                        </span>
                      ) : null}
                      <a
                        href={active.url}
                        target="_blank"
                        rel="noreferrer"
                        className="source-link"
                      >
                        {t.reportedSource}
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                      {active.checked ? (
                        <span className="decoder-checked">
                          {t.reportedChecked}: {formatDate(active.checked, lang)}
                        </span>
                      ) : null}
                    </div>
                    <a href="#changes" className="decoder-next">
                      <span>
                        <span className="decoder-next-label">{t.reportedNextTitle}</span>
                        {t.reportedNextCta}
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
