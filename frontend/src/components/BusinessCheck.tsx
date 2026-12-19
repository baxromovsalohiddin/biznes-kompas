import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { AlertCircle, Check, LockKeyhole, Sparkles } from 'lucide-react'
import { Reveal } from './Reveal'
import type { AnalyzeResult, FigureChange, Region } from '../lib/api'
import { ApiError, apiPost, endpoints } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import { formatNumber, interpolate, numberLocale, regionName } from '../lib/i18n'

interface BusinessCheckProps {
  regions: Region[]
  defaultRegionCode?: string
  t: Record<StringKey, string>
  lang: Lang
}

const EXAMPLES: StringKey[] = [
  'businessExample1',
  'businessExample2',
  'businessExample3',
  'businessExample4',
  'businessExample5',
  'businessExample6',
]

const REGION_FACTS: { key: 'registered' | 'operating' | 'inactive' | 'new' | 'liquidated'; label: StringKey }[] = [
  { key: 'registered', label: 'regionRegistered' },
  { key: 'operating', label: 'regionOperating' },
  { key: 'inactive', label: 'regionInactive' },
  { key: 'new', label: 'regionNew' },
  { key: 'liquidated', label: 'regionLiquidated' },
]

const SECTOR_FACTS: {
  key: 'sector_operating' | 'sector_inactive' | 'sector_liquidated'
  label: StringKey
}[] = [
  { key: 'sector_operating', label: 'businessSectorOperating' },
  { key: 'sector_inactive', label: 'businessSectorInactive' },
  { key: 'sector_liquidated', label: 'businessSectorLiquidated' },
]

const UNLOCK_ERROR_KEYS: Record<string, StringKey> = {
  invalid: 'businessUnlockInvalid',
  ai_unavailable: 'businessUnlockAiMissing',
  failed: 'businessUnlockFailed',
}

function fmtDecimal(value: number, lang: Lang): string {
  return new Intl.NumberFormat(numberLocale[lang], { maximumFractionDigits: 1 }).format(value)
}

function changeLine(item: FigureChange, t: Record<StringKey, string>, lang: Lang): string | null {
  if (item.change === null) return null
  const from = item.prev_year ?? item.year - 1
  const signedChange = `${item.change > 0 ? '+' : ''}${formatNumber(item.change, lang)}`
  if (item.change_pct === null) {
    return interpolate(t.businessChangeNoPct, {
      from,
      to: item.year,
      change: signedChange,
    })
  }
  const signedPct = `${item.change_pct > 0 ? '+' : ''}${fmtDecimal(item.change_pct, lang)}%`
  return interpolate(t.businessChangeLine, {
    from,
    to: item.year,
    change: signedChange,
    pct: signedPct,
  })
}

function FactRow({
  label,
  item,
  t,
  lang,
}: {
  label: string
  item: FigureChange
  t: Record<StringKey, string>
  lang: Lang
}) {
  const line = changeLine(item, t, lang)
  return (
    <div className="fact-row">
      <div className="fact-row-main">
        <span className="fact-row-label">{label}</span>
        <span className="fact-row-series">
          SIAT {item.siat_id} · {item.year}
        </span>
      </div>
      <span className="fact-row-value">{formatNumber(item.value, lang)}</span>
      {line ? <span className="fact-row-change">{line}</span> : null}
    </div>
  )
}

export function BusinessCheck({ regions, defaultRegionCode, t, lang }: BusinessCheckProps) {
  const options = regions.filter((region) => region.code !== '1700')
  const initialRegion = options.some((region) => region.code === defaultRegionCode)
    ? (defaultRegionCode as string)
    : options.some((region) => region.code === '1726')
      ? '1726'
      : (options[0]?.code ?? '')

  const [query, setQuery] = useState('')
  const [regionCode, setRegionCode] = useState(initialRegion)
  const [result, setResult] = useState<AnalyzeResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unlockCode, setUnlockCode] = useState('')
  const [unlockLoading, setUnlockLoading] = useState(false)
  const [unlockError, setUnlockError] = useState<string | null>(null)
  const [lastRequest, setLastRequest] = useState<{ query: string; regionCode: string } | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const unlockedCodeRef = useRef<string | null>(null)
  const prevLangRef = useRef(lang)
  const reduced = useReducedMotion() ?? false

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const runAnalysis = useCallback(
    async ({
      queryText,
      region,
      analysisLang,
      unlock,
      kind,
    }: {
      queryText: string
      region: string
      analysisLang: Lang
      unlock?: string
      kind: 'free' | 'unlock' | 'lang'
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      if (kind === 'unlock') setUnlockLoading(true)
      else setLoading(true)
      setError(null)
      if (kind !== 'lang') setUnlockError(null)
      try {
        const data = await apiPost<AnalyzeResult>(
          endpoints.analyze,
          {
            query: queryText,
            region_code: region,
            lang: analysisLang,
            ...(unlock ? { unlock_code: unlock } : {}),
          },
          controller.signal,
        )
        if (controller.signal.aborted) return
        setResult(data)
        setLastRequest({ query: data.query, regionCode: data.region.code })
        if (data.unlocked) {
          unlockedCodeRef.current = unlock ?? null
        } else if (kind !== 'lang') {
          unlockedCodeRef.current = null
        }
      } catch (caught) {
        if (controller.signal.aborted) return
        if (kind === 'unlock') {
          if (caught instanceof ApiError && caught.code === 'invalid_unlock_code') {
            setUnlockError('invalid')
          } else if (caught instanceof ApiError && caught.code === 'ai_unavailable') {
            setUnlockError('ai_unavailable')
          } else {
            setUnlockError('failed')
          }
        } else if (caught instanceof ApiError && caught.code === 'invalid_query') {
          setError(t.businessValidation)
        } else {
          setError(t.businessErrorGeneric)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
          setUnlockLoading(false)
        }
      }
    },
    [t],
  )

  // Re-run the last check in the new UI language so AI prose and labels agree.
  useEffect(() => {
    if (prevLangRef.current === lang) return
    prevLangRef.current = lang
    if (!lastRequest) return
    const unlock = result?.unlocked ? (unlockedCodeRef.current ?? undefined) : undefined
    void runAnalysis({
      queryText: lastRequest.query,
      region: lastRequest.regionCode,
      analysisLang: lang,
      unlock,
      kind: 'lang',
    })
  }, [lang, lastRequest, result, runAnalysis])

  const submitFree = (text: string) => {
    const trimmed = text.trim()
    if (trimmed.length < 2) {
      setError(t.businessValidation)
      return
    }
    unlockedCodeRef.current = null
    setUnlockCode('')
    setUnlockError(null)
    void runAnalysis({
      queryText: trimmed,
      region: regionCode,
      analysisLang: lang,
      kind: 'free',
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitFree(query)
  }

  const handleExample = (label: string) => {
    setQuery(label)
    submitFree(label)
  }

  const handleUnlock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!result) return
    const code = unlockCode.trim()
    if (!code) {
      setUnlockError('invalid')
      return
    }
    void runAnalysis({
      queryText: result.query,
      region: result.region.code,
      analysisLang: lang,
      unlock: code,
      kind: 'unlock',
    })
  }

  const sectorName = (result: AnalyzeResult): string => {
    const sector = result.sector
    if (!sector) return ''
    if (lang === 'uz') return sector.name_uz || sector.name_en
    if (lang === 'ru') return sector.name_ru || sector.name_en
    return sector.name_en
  }

  const score = result?.similarity.score ?? null
  const ringStyle = {
    '--score': Math.max(0, Math.min(100, score ?? 0)),
  } as CSSProperties

  const components = result
    ? [
        {
          key: 'sector',
          label: t.componentSector,
          value: result.similarity.components.sector,
          basis: t.componentSectorBasis,
          series: t.componentSectorSeries,
        },
        {
          key: 'region',
          label: t.componentRegion,
          value: result.similarity.components.region,
          basis: t.componentRegionBasis,
          series: t.componentRegionSeries,
        },
        {
          key: 'ai',
          label: t.componentAi,
          value: result.similarity.components.ai,
          basis: result.ai.available ? t.componentAiBasis : t.componentAiUnavailableBasis,
          series: t.componentAiSeries,
        },
      ]
    : []

  const paywallFeatures: StringKey[] = [
    'businessPaywallFeature1',
    'businessPaywallFeature2',
    'businessPaywallFeature3',
    'businessPaywallFeature4',
  ]

  return (
    <section className="band paper business-section" id="business">
      <div className="wrap">
        <Reveal className="chapter-head">
          <span className="chapter-index" aria-hidden="true">
            03
          </span>
          <div className="chapter-copy">
            <p className="chapter-kicker">{t.businessKicker}</p>
            <h2 className="section-title">{t.businessTitle}</h2>
            <p className="section-dek">{t.businessDek}</p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <form className="business-form" onSubmit={handleSubmit} noValidate>
            <div className="business-field business-field-query">
              <label htmlFor="business-query">{t.businessQueryLabel}</label>
              <textarea
                id="business-query"
                name="business-query"
                rows={2}
                maxLength={500}
                value={query}
                placeholder={t.businessQueryPlaceholder}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="business-field business-field-region">
              <label htmlFor="business-region">{t.businessRegionLabel}</label>
              <select
                id="business-region"
                name="business-region"
                value={regionCode}
                onChange={(event) => setRegionCode(event.target.value)}
              >
                {options.map((region) => (
                  <option key={region.code} value={region.code}>
                    {regionName(region.code, region.name_en, lang)}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary business-submit" disabled={loading}>
              {loading ? t.businessSubmitting : t.businessSubmit}
            </button>
          </form>

          <div className="business-examples">
            <span className="business-examples-label">{t.businessExamplesLabel}</span>
            {EXAMPLES.map((key) => (
              <button
                key={key}
                type="button"
                className="example-chip"
                onClick={() => handleExample(t[key])}
              >
                {t[key]}
              </button>
            ))}
          </div>
        </Reveal>

        {error ? (
          <p className="business-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            {error}
          </p>
        ) : null}

        {!result && loading ? (
          <div className="business-pending" aria-live="polite">
            <span className="pending-bar" aria-hidden="true" />
            {t.businessSubmitting}
          </div>
        ) : null}

        {result ? (
          <motion.div
            className={`business-result ${loading ? 'is-loading' : ''}`}
            aria-busy={loading}
            aria-live="polite"
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="result-top">
              <div className="score-card">
                <span className="score-card-kicker">{t.businessScoreTitle}</span>
                <div className="score-ring" style={ringStyle} role="img" aria-label={`${t.businessScoreTitle}: ${score ?? '—'} / 100`}>
                  <div className="score-ring-inner">
                    <span className="score-ring-value">
                      {score !== null ? score : '—'}
                      <small>/100</small>
                    </span>
                  </div>
                </div>
                {score !== null ? (
                  <p className="score-card-note">
                    {interpolate(t.businessScoreNote, { used: result.similarity.used.length })}
                  </p>
                ) : null}
              </div>

              <div className="score-side">
                <p className="score-derived">{t.businessScoreDerived}</p>
                <div className="score-components" aria-label={t.businessComponentsTitle}>
                  {components.map((component) => (
                    <div className="score-component" key={component.key}>
                      <div className="score-component-head">
                        <span className="score-component-label">{component.label}</span>
                        <span
                          className={`score-component-value ${component.value === null ? 'is-muted' : ''}`}
                        >
                          {component.value !== null ? component.value : t.componentUnavailable}
                        </span>
                      </div>
                      <p className="score-component-basis">{component.basis}</p>
                      <span className="score-component-series">{component.series}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="result-grid">
              <article className="result-card">
                <div className="result-card-head">
                  <div>
                    <span className="result-card-kicker">{t.businessSectorKicker}</span>
                    <h3 className="result-card-title">
                      {result.sector ? `${result.sector.code} · ${sectorName(result)}` : t.businessSectorKicker}
                    </h3>
                  </div>
                  <span className="result-series-badge">
                    {result.sector?.series.sector_operating
                      ? `SIAT ${result.sector.series.sector_operating.siat_id}`
                      : 'SIAT'}
                  </span>
                </div>
                {result.sector ? (
                  <>
                    <p className="result-card-meta">
                      {result.sector.share_of_operating !== null &&
                      result.sector.rank_operating !== null &&
                      result.sector.operating_total_year !== null &&
                      result.sector.sections_count !== null
                        ? interpolate(t.businessSectorMeta, {
                            year: result.sector.operating_total_year,
                            share: fmtDecimal(result.sector.share_of_operating, lang),
                            rank: result.sector.rank_operating,
                            sections: result.sector.sections_count,
                          })
                        : interpolate(t.businessSectorNoShare, {
                            year:
                              result.sector.series.sector_operating?.year ??
                              result.sector.operating_total_year ??
                              '—',
                          })}
                    </p>
                    <div className="fact-list">
                      {SECTOR_FACTS.map(({ key, label }) => {
                        const item = result.sector?.series[key]
                        if (!item) return null
                        return (
                          <FactRow
                            key={key}
                            label={t[label]}
                            item={item}
                            t={t}
                            lang={lang}
                          />
                        )
                      })}
                    </div>
                    {result.sector_match.matched_by === 'keywords' &&
                    result.sector_match.matched_terms.length ? (
                      <p className="result-keywords">
                        {interpolate(t.businessKeywords, {
                          terms: result.sector_match.matched_terms.join(', '),
                        })}
                      </p>
                    ) : result.sector_match.matched_by === 'ai' ? (
                      <p className="result-keywords">{t.businessKeywordNone}</p>
                    ) : null}
                  </>
                ) : (
                  <p className="result-empty">{t.businessSectorNone}</p>
                )}
              </article>

              <article className="result-card">
                <div className="result-card-head">
                  <div>
                    <span className="result-card-kicker">{t.businessRegionKicker}</span>
                    <h3 className="result-card-title">
                      {regionName(result.region.code, result.region.name_en, lang)}
                    </h3>
                  </div>
                  <span className="result-series-badge">SIAT 257 / 256</span>
                </div>
                <p className="result-card-meta">
                  {result.region.rank_operating !== null
                    ? interpolate(t.businessRegionMeta, { rank: result.region.rank_operating })
                    : t.businessRegionMetaNoRank}
                  {` · ${interpolate(t.businessRegionScoreNote, {
                    score: result.region.score ?? '—',
                    year: result.region.score_year,
                  })}`}
                </p>
                <div className="fact-list">
                  {REGION_FACTS.map(({ key, label }) => {
                    const item = result.region.facts[key]
                    if (!item) return null
                    return <FactRow key={key} label={t[label]} item={item} t={t} lang={lang} />
                  })}
                </div>
              </article>
            </div>

            {result.ai.available && result.ai.summary ? (
              <div className="ai-summary">
                <div className="ai-summary-head">
                  <Sparkles size={16} aria-hidden="true" />
                  <span>{t.businessAiTitle}</span>
                  {result.ai.score !== null ? (
                    <span className="ai-summary-score">{result.ai.score}/100</span>
                  ) : null}
                </div>
                <p className="ai-summary-text">{result.ai.summary}</p>
                <p className="ai-summary-note">{t.businessAiDisclaimer}</p>
              </div>
            ) : (
              <div className="ai-unavailable" role="status">
                <AlertCircle size={18} aria-hidden="true" />
                <div>
                  <strong>{t.businessAiMissingTitle}</strong>
                  <p>{t.businessAiMissingBody}</p>
                </div>
              </div>
            )}

            {result.unlocked && result.full ? (
              <div className="full-report">
                <div className="full-report-head">
                  <span className="full-report-badge">
                    <Check size={14} aria-hidden="true" />
                    {t.businessFullBadge}
                  </span>
                  <span className="full-report-brand">Groq · Biznes Kompas</span>
                </div>
                {result.full.headline ? (
                  <div className="full-block full-block-lead">
                    <h3>{t.businessFullHeadline}</h3>
                    <p>{result.full.headline}</p>
                  </div>
                ) : null}
                <div className="full-grid">
                  {result.full.market ? (
                    <div className="full-block">
                      <h3>{t.businessFullMarket}</h3>
                      <p>{result.full.market}</p>
                    </div>
                  ) : null}
                  {result.full.region ? (
                    <div className="full-block">
                      <h3>{t.businessFullRegion}</h3>
                      <p>{result.full.region}</p>
                    </div>
                  ) : null}
                </div>
                <div className="full-columns">
                  {result.full.risks.length ? (
                    <div className="full-block">
                      <h3>{t.businessFullRisks}</h3>
                      <ul className="full-list">
                        {result.full.risks.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {result.full.opportunities.length ? (
                    <div className="full-block">
                      <h3>{t.businessFullOpportunities}</h3>
                      <ul className="full-list">
                        {result.full.opportunities.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
                {result.full.action_plan.length ? (
                  <div className="full-block">
                    <h3>{t.businessFullPlan}</h3>
                    <ol className="full-list full-steps">
                      {result.full.action_plan.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}
                {result.full.data_caveats ? (
                  <div className="full-block full-caveats">
                    <h3>{t.businessFullCaveats}</h3>
                    <p>{result.full.data_caveats}</p>
                  </div>
                ) : null}
                <p className="full-disclaimer">{t.businessFullDisclaimer}</p>
              </div>
            ) : (
              <div className="paywall">
                <div className="paywall-copy">
                  <div className="paywall-head">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <span className="paywall-badge">{t.businessLockedBadge}</span>
                  </div>
                  <h3 className="paywall-title">{t.businessPaywallTitle}</h3>
                  <p className="paywall-desc">{t.businessPaywallDesc}</p>
                  <ul className="paywall-list">
                    {paywallFeatures.map((key) => (
                      <li key={key}>
                        <Check size={15} aria-hidden="true" />
                        <span>{t[key]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <form className="unlock-form" onSubmit={handleUnlock} noValidate>
                  <label htmlFor="business-unlock">{t.businessUnlockLabel}</label>
                  <input
                    id="business-unlock"
                    name="business-unlock"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={64}
                    value={unlockCode}
                    placeholder={t.businessUnlockPlaceholder}
                    onChange={(event) => setUnlockCode(event.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary unlock-button"
                    disabled={unlockLoading || loading}
                  >
                    {unlockLoading ? t.businessUnlocking : t.businessUnlockButton}
                  </button>
                  {unlockError ? (
                    <p className="unlock-error" role="alert">
                      {t[UNLOCK_ERROR_KEYS[unlockError] ?? 'businessUnlockFailed']}
                    </p>
                  ) : null}
                  <p className="business-demo-hint">{t.businessDemoHint}</p>
                </form>
              </div>
            )}
          </motion.div>
        ) : null}
      </div>
    </section>
  )
}
