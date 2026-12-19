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

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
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

export const endpoints = {
  meta: '/api/meta',
  regions: '/api/regions',
  annual: (code: string) => `/api/regions/${encodeURIComponent(code)}/annual`,
  monthly: '/api/national/monthly',
  changelog: '/api/changelog',
  reportedFigures: '/api/reported-figures',
}
