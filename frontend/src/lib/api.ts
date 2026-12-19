export interface MetaSeries {
  key: string
  siat_id: number
  code?: string
  name_en: string
  unit?: string
  reference: string
  periods?: string
  geography?: string
  excludes?: string
  includes?: string
  identity?: string
  notes?: string
  url?: string
}

export interface MetaResponse {
  source: string
  license: string
  snapshot_date: string
  series: MetaSeries[]
}

export interface Region {
  code: string
  name_en: string
  level: 'republic' | 'region'
}

export interface AnnualPoint {
  year: number
  value: number | null
}

export interface AnnualSeries {
  siat_id: number
  reference: string
  points: AnnualPoint[]
}

export type AnnualKey = 'registered' | 'operating' | 'inactive' | 'new' | 'liquidated'

export interface RegionAnnual {
  code: string
  name_en: string
  series: Record<AnnualKey, AnnualSeries>
}

export interface MonthlyPoint {
  month: string
  as_of: string
  operating_excl_farms: number | null
  operating_incl_farms: number | null
  farms_gap: number | null
}

export interface NationalMonthly {
  series: { operating_excl_farms: number; operating_incl_farms: number }
  points: MonthlyPoint[]
}

export interface ChangelogEntry {
  id: string
  effective: string
  status: string
  type: string
  series: number[]
  summary: string
  effect: string
  source: string
}

export interface Changelog {
  title: string
  updated: string
  status_legend?: Record<string, string>
  entries: ChangelogEntry[]
}

export interface ReportedFigure {
  value: number
  as_of: string
  outlet: string
  url: string
  matched_series: number | null
  match_note: string
  definition_stated_in_article: boolean
  definition_quote?: string | null
  kind?: string
  status?: string
  checked?: string
}

export interface FigureChange {
  siat_id: number
  year: number
  value: number | null
  prev_year: number | null
  prev_value: number | null
  change: number | null
  change_pct: number | null
}

export interface SectorBlock {
  code: string
  name_en: string
  name_uz: string
  name_ru: string
  series: {
    sector_operating?: FigureChange
    sector_inactive?: FigureChange
    sector_liquidated?: FigureChange
  }
  operating_total: number | null
  operating_total_year: number | null
  share_of_operating: number | null
  rank_operating: number | null
  sections_count: number | null
}

export interface RegionBlock {
  code: string
  name_en: string
  score: number | null
  score_year: number
  components: {
    activity: number | null
    renewal: number | null
    survival: number | null
    operating_scale: number | null
  }
  metrics: {
    operating_share: number | null
    new_per_registered: number | null
    survival: number | null
    operating_2025: number | null
  }
  facts: Partial<Record<'registered' | 'operating' | 'inactive' | 'new' | 'liquidated', FigureChange>>
  rank_operating: number | null
  regions_count: number
}

export interface AiCheck {
  available: boolean
  score: number | null
  summary: string | null
  error: string | null
}

export interface FullAnalysis {
  headline: string
  market: string
  region: string
  risks: string[]
  opportunities: string[]
  action_plan: string[]
  data_caveats: string
}

export interface AnalyzeResult {
  query: string
  lang: string
  region: RegionBlock
  sector: SectorBlock | null
  sector_match: {
    matched_by: 'keywords' | 'ai' | null
    lexical_score: number
    matched_terms: string[]
  }
  ai: AiCheck
  similarity: {
    score: number | null
    max: number
    components: { sector: number | null; region: number | null; ai: number | null }
    used: string[]
    weights: Record<string, string>
    is_official_statistic: boolean
    note: string
  }
  unlocked: boolean
  full: FullAnalysis | null
}

// Base URL of the Django API. Empty in dev (Vite proxies /api); on Cloudflare
// Pages set VITE_API_URL=https://tonibey.pythonanywhere.com at build time.
export const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
export const apiUrl = (path: string) => `${API_BASE}${path}`

export class ApiError extends Error {
  status: number
  code?: string
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(apiUrl(path), {
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!response.ok) {
    let message = `HTTP ${response.status}`
    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // keep HTTP status text
    }
    throw new ApiError(response.status, message)
  }
  return (await response.json()) as T
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  if (!response.ok) {
    let message = `HTTP ${response.status}`
    let code: string | undefined
    try {
      const data = (await response.json()) as { error?: string; code?: string }
      if (data.error) message = data.error
      code = data.code
    } catch {
      // keep HTTP status text
    }
    throw new ApiError(response.status, message, code)
  }
  return (await response.json()) as T
}

export const endpoints = {
  meta: '/api/meta',
  regions: '/api/regions',
  annual: (code: string) => `/api/regions/${encodeURIComponent(code)}/annual`,
  monthly: '/api/national/monthly',
  changelog: '/api/changelog',
  reportedFigures: '/api/reported-figures',
  sectors: '/api/sectors',
  analyze: '/api/analyze',
}
