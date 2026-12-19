import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { GirihField, GirihRosette } from './Girih'
import { useCountUp } from '../lib/hooks'
import type { NationalMonthly } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatDate, formatNumber, interpolate } from '../lib/i18n'

interface HeroProps {
  monthly: NationalMonthly | null
  latest: NationalMonthly['points'][number] | null
  snapshotDate: string
  reportedCount: number
  regionCount: number
  changelogCount: number
  t: Record<StringKey, string>
  lang: Lang
}

export function Hero({
  monthly,
  latest,
  snapshotDate,
  reportedCount,
  regionCount,
  changelogCount,
  t,
  lang,
}: HeroProps) {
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
      ? interpolate(t.heroLede, { gap: formatNumber(latest.farms_gap, lang), date: asOf })
      : t.heroLedeShort

  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const, delay },
        }

  const contents = [
    {
      id: 'numbers',
      index: '01',
      title: t.contentsNumbersTitle,
      meta: interpolate(t.contentsNumbersMeta, { count: reportedCount }),
      available: reportedCount > 0,
    },
    {
      id: 'regions',
      index: '02',
      title: t.contentsRegionsTitle,
      meta: interpolate(t.contentsRegionsMeta, { count: regionCount }),
      available: true,
    },
    {
      id: 'business',
      index: '03',
      title: t.contentsBusinessTitle,
      meta: t.contentsBusinessMeta,
      available: true,
    },
    {
      id: 'changes',
      index: '04',
      title: t.contentsChangesTitle,
      meta: interpolate(t.contentsChangesMeta, { count: changelogCount }),
      available: true,
    },
  ].filter((item) => item.available)

  return (
    <section className="hero" id="top">
      <GirihField className="hero-field" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <motion.p className="hero-kicker" {...rise(0.04)}>
            <span className="kicker-rule" aria-hidden="true" />
            <span>{t.heroKicker}</span>
            <span className="kicker-dot" aria-hidden="true" />
            <span className="kicker-snapshot">
              {interpolate(t.heroSnapshot, { date: formatDate(snapshotDate, lang) })}
            </span>
          </motion.p>

          <motion.h1 className="hero-title" {...rise(0.1)}>
            {t.heroTitle}
          </motion.h1>
          <motion.p className="hero-lede" {...rise(0.18)}>
            {lede}
          </motion.p>

          <motion.div className="hero-counts" {...rise(0.26)}>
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

          <motion.div className="hero-actions" {...rise(0.34)}>
            <a className="btn btn-primary" href="#business">
              {t.heroCtaBusiness}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            {reportedCount > 0 ? (
              <a className="btn btn-ghost" href="#numbers">
                {t.heroCtaLookup}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            ) : null}
            <a className="btn btn-ghost" href="#regions">
              {t.heroCtaRegions}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </motion.div>

          <motion.p className="hero-asof" {...rise(0.4)}>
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
        </motion.div>
      </div>

      <motion.nav
        className="wrap hero-contents"
        aria-label={t.contentsLabel}
        {...rise(0.48)}
      >
        <span className="contents-label">{t.contentsLabel}</span>
        <div className="contents-grid">
          {contents.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="contents-item">
              <span className="contents-index">{item.index}</span>
              <span className="contents-copy">
                <span className="contents-title">{item.title}</span>
                <span className="contents-meta">{item.meta}</span>
              </span>
              <ArrowRight className="contents-arrow" size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      </motion.nav>
    </section>
  )
}
