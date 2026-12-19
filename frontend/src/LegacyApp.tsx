import { useCallback, useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { ReportedFigures } from './components/ReportedFigures'
import { RegionSection } from './components/RegionSection'
import { ChangeLog } from './components/ChangeLog'
import { BusinessCheck } from './components/BusinessCheck'
import { ItLaunchpad } from './components/ItLaunchpad'
import brandMark from './assets/bk-mark-reversed.svg'
import {
  ApiError,
  apiGet,
  endpoints,
  type Changelog,
  type MetaResponse,
  type NationalMonthly,
  type Region,
  type RegionAnnual,
  type ReportedFigure,
} from './lib/api'
import { STRINGS, type Lang, type StringKey } from './lib/i18n'

const LANG_KEY = 'bk-lang'
const THEME_KEY = 'bk-theme'

type Theme = 'dark' | 'light'

function readInitialTheme(): Theme {
  const stored = window.localStorage.getItem(THEME_KEY)
  return stored === 'light' ? 'light' : 'dark'
}

function readInitialLang(): Lang {
  const stored = window.localStorage.getItem(LANG_KEY)
  if (stored === 'uz' || stored === 'ru' || stored === 'en') return stored
  return 'uz'
}

function LoadingScreen({ t }: { t: Record<StringKey, string> }) {
  return (
    <div className="state-screen">
      <div className="loader-mark">
        <img src={brandMark} alt="" width={54} height={54} />
      </div>
      <p className="state-loading-text">{t.loading}</p>
    </div>
  )
}

function ErrorScreen({
  t,
  detail,
  onRetry,
}: {
  t: Record<StringKey, string>
  detail: string
  onRetry: () => void
}) {
  return (
    <div className="state-screen">
      <img src={brandMark} alt="" width={62} height={62} />
      <h1 className="state-title">{t.errorTitle}</h1>
      <p className="state-copy">{t.errorBody}</p>
      <p className="state-detail">{detail}</p>
      <button type="button" className="retry-button" onClick={onRetry}>
        {t.retry}
      </button>
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readInitialLang)
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const t = STRINGS[lang]

  const [meta, setMeta] = useState<MetaResponse | null>(null)
  const [regions, setRegions] = useState<Region[]>([])
  const [monthly, setMonthly] = useState<NationalMonthly | null>(null)
  const [changelog, setChangelog] = useState<Changelog | null>(null)
  const [reported, setReported] = useState<ReportedFigure[]>([])
  const [annuals, setAnnuals] = useState<Record<string, RegionAnnual>>({})
  const [selectedCode, setSelectedCode] = useState('1700')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    document.documentElement.lang = lang
    window.localStorage.setItem(LANG_KEY, lang)
    document.title = `${t.brand} — ${t.heroTitle}`
  }, [lang, t])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_KEY, theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f7f5f0' : '#0e0e10')
  }, [theme])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [metaRes, regionsRes, monthlyRes, changelogRes] = await Promise.all([
          apiGet<MetaResponse>(endpoints.meta, signal),
          apiGet<Region[]>(endpoints.regions, signal),
          apiGet<NationalMonthly>(endpoints.monthly, signal),
          apiGet<Changelog>(endpoints.changelog, signal),
        ])

        let figures: ReportedFigure[] = []
        try {
          figures = await apiGet<ReportedFigure[]>(endpoints.reportedFigures, signal)
        } catch (caught) {
          if (caught instanceof ApiError && caught.status === 404) figures = []
          else if (signal.aborted) return
          else figures = []
        }

        const annualPairs = await Promise.all(
          regionsRes.map(async (region) => {
            const data = await apiGet<RegionAnnual>(endpoints.annual(region.code), signal)
            return [region.code, data] as const
          }),
        )
        if (signal.aborted) return

        setMeta(metaRes)
        setRegions(regionsRes)
        setMonthly(monthlyRes)
        setChangelog(changelogRes)
        setReported(figures)
        setAnnuals(Object.fromEntries(annualPairs))
        setSelectedCode((current) =>
          regionsRes.some((r) => r.code === current) ? current : '1700',
        )
        setLoading(false)
      } catch (caught) {
        if (signal.aborted) return
        if (caught instanceof ApiError) setError(caught.message)
        else if (caught instanceof Error) setError(caught.message)
        else setError(String(caught))
        setLoading(false)
      }
    }

    void load()
    return () => controller.abort()
  }, [retryKey])

  const latestPoint = useMemo(() => {
    if (!monthly?.points.length) return null
    return monthly.points[monthly.points.length - 1]
  }, [monthly])

  const handleLangChange = useCallback((next: Lang) => setLang(next), [])
  const handleThemeToggle = useCallback(
    () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
    [],
  )
  const handleSelect = useCallback((code: string) => setSelectedCode(code), [])
  const handleRetry = useCallback(() => setRetryKey((key) => key + 1), [])

  if (loading) return <LoadingScreen t={t} />
  if (error || !meta || !monthly || !changelog) {
    return <ErrorScreen t={t} detail={error ?? 'missing data'} onRetry={handleRetry} />
  }

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <Header
        lang={lang}
        onLangChange={handleLangChange}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        t={t}
      />
      <main id="main">
        <Hero
          monthly={monthly}
          latest={latestPoint}
          snapshotDate={meta.snapshot_date}
          reportedCount={reported.length}
          regionCount={regions.length}
          changelogCount={changelog.entries.length}
          t={t}
          lang={lang}
        />
        {reported.length ? <ReportedFigures figures={reported} t={t} lang={lang} /> : null}
        <RegionSection
          regions={regions}
          selectedCode={selectedCode}
          onSelect={handleSelect}
          annuals={annuals}
          annual={annuals[selectedCode] ?? null}
          annualLoading={!annuals[selectedCode]}
          t={t}
          lang={lang}
        />
        <BusinessCheck
          regions={regions}
          defaultRegionCode={selectedCode === '1700' ? '1726' : selectedCode}
          t={t}
          lang={lang}
        />
        <ItLaunchpad t={t} lang={lang} regions={regions} />
        <ChangeLog changelog={changelog} t={t} lang={lang} />
      </main>
      <Footer meta={meta} lastAsOf={latestPoint?.as_of ?? null} t={t} lang={lang} />
    </div>
  )
}
