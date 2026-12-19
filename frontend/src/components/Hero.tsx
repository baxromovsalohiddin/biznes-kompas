import { motion, useReducedMotion } from 'motion/react'
import { GirihField, GirihRosette } from './Girih'
import { useCountUp } from '../lib/hooks'
import type { NationalMonthly } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatDate, formatNumber, interpolate } from '../lib/i18n'

interface HeroProps {
  monthly: NationalMonthly | null
  latest: NationalMonthly['points'][number] | null
  t: Record<StringKey, string>
  lang: Lang
}

export function Hero({ monthly, latest, t, lang }: HeroProps) {
  const reduced = useReducedMotion() ?? false
  const exclTarget = latest?.operating_excl_farms ?? null
  const inclTarget = latest?.operating_incl_farms ?? null
  const gapTarget = latest?.farms_gap ?? null
  const excl = useCountUp(exclTarget, 1200, 450)
  const incl = useCountUp(inclTarget, 1200, 560)
  const gap = useCountUp(gapTarget, 1200, 680)

  const seriesIds = monthly?.series
  const asOf = latest ? formatDate(latest.as_of, lang) : '—'
  const lede =
    latest?.farms_gap != null
      ? interpolate(t.heroLede, { gap: formatNumber(latest.farms_gap, lang) })
      : t.heroLedeShort

  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const, delay },
        }

  return (
    <section className="hero" id="top">
      <GirihField className="hero-field" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <motion.h1 className="hero-title" {...rise(0.08)}>
            {t.heroTitle}
          </motion.h1>
          <motion.p className="hero-lede" {...rise(0.18)}>
            {lede}
          </motion.p>

          <motion.div className="hero-counts" {...rise(0.28)}>
            <article className="count-block">
              <div className="count-value" aria-label={`${t.heroExcl}: ${formatNumber(exclTarget, lang)}`}>
                {formatNumber(excl, lang)}
              </div>
              <div className="count-label">{t.heroExcl}</div>
              <div className="count-series">
                {t.heroSeries} <span>{seriesIds?.operating_excl_farms ?? 2138}</span>
              </div>
            </article>
            <article className="count-block count-block-accent">
              <div className="count-value" aria-label={`${t.heroIncl}: ${formatNumber(inclTarget, lang)}`}>
                {formatNumber(incl, lang)}
              </div>
              <div className="count-label">{t.heroIncl}</div>
              <div className="count-series">
                {t.heroSeries} <span>{seriesIds?.operating_incl_farms ?? 2148}</span>
              </div>
            </article>
          </motion.div>

          <motion.p className="hero-asof" {...rise(0.38)}>
            {interpolate(t.heroAsOf, { date: asOf })}
          </motion.p>
        </div>

        <motion.div
          className="hero-visual"
          initial={reduced ? undefined : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        >
          <GirihRosette>
            <span className="gap-label">{t.heroGap}</span>
            <span className="gap-value">{formatNumber(gap, lang)}</span>
            <span className="gap-meta">2138 ↔ 2148</span>
          </GirihRosette>
          <div className="hero-scroll" aria-hidden="true">
            <span className="scroll-line" />
            {t.scrollHint}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
