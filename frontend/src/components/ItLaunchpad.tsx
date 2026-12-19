import { useState, useEffect } from 'react'
import { apiPost, type Region } from '../lib/api'
import { type Lang, type StringKey } from '../lib/i18n'

interface ItLaunchpadProps {
  t: Record<StringKey, string>
  lang: Lang
  regions: Region[]
}

interface DistrictOption {
  code: string
  name_uz: string
  name_ru: string
  name_en: string
  rent_usd_m2: number
  class: string
  category: string
}

interface RoleItem {
  role_id: string
  title_uz: string
  title_ru: string
  title_en: string
  count: number
  salary_usd: number
  total_cost_usd: number
  why_needed_uz: string
  why_needed_ru: string
  why_needed_en: string
}

interface TaxItem {
  tax_name_uz: string
  tax_name_ru: string
  tax_name_en: string
  regular_llc_rate: string
  it_park_rate: string
  legal_basis: string
  annual_saving_usd: number
}

interface SmetaItem {
  name_uz: string
  name_ru: string
  name_en: string
  amount_usd: number
}

interface CashflowItem {
  month: number
  revenue_usd: number
  opex_usd: number
  net_cashflow_usd: number
  ending_balance_usd: number
}

interface ItLaunchpadResult {
  is_pro: boolean
  input_summary: {
    budget_usd: number
    budget_uzs: number
    requested_runway_months: number
    target_market: string
    selected_district: DistrictOption
  }
  summary: {
    recommended_team_size: number
    recommended_office_m2: number
    total_capex_usd: number
    total_monthly_opex_usd: number
    calculated_runway_months: number
    annual_tax_savings_usd: number
  }
  team_planning: {
    total_team_members: number
    total_monthly_payroll_usd: number
    total_monthly_payroll_uzs: number
    roles: RoleItem[]
  }
  district_comparison: DistrictOption[] & {
    rent_monthly_total_usd?: number
    fitout_one_time_usd?: number
    max_capacity_people?: number
  }[]
  utilities_breakdown: {
    electricity: { monthly_cost_usd: number; monthly_kwh: number }
    heating: { monthly_cost_usd: number }
    water: { monthly_cost_usd: number }
    internet: { monthly_cost_usd: number }
    cleaning: { monthly_cost_usd: number }
    total_monthly_utilities_usd: number
  }
  tax_benefits: {
    annual_tax_savings_usd: number
    tax_comparison: TaxItem[]
  }
  smeta: {
    capex_items: SmetaItem[]
    total_capex_usd: number
    total_capex_uzs: number
    opex_monthly_items: SmetaItem[]
    total_monthly_opex_usd: number
    total_monthly_opex_uzs: number
    runway_months_projected: number
  }
  cashflow_12m: CashflowItem[] | null
  sources: {
    id: string
    title_uz: string
    title_ru: string
    title_en: string
    url: string
    details_uz: string
    details_ru: string
    details_en: string
  }[]
}

export function ItLaunchpad({ t, lang }: ItLaunchpadProps) {
  const [budget, setBudget] = useState<string>('25000')
  const [currency, setCurrency] = useState<'USD' | 'UZS'>('USD')
  const [districtCode, setDistrictCode] = useState<string>('1726269') // Mirzo Ulug'bek default
  const [runwayMonths, setRunwayMonths] = useState<string>('6')
  const [unlockCode, setUnlockCode] = useState<string>('KOMPAS-2026')
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ItLaunchpadResult | null>(null)
  const [tab, setTab] = useState<'smeta' | 'team' | 'districts' | 'taxes' | 'cashflow'>('smeta')

  const fetchLaunchpad = async (overrideUnlock?: string) => {
    setLoading(true)
    setError(null)
    try {
      const numBudget = parseFloat(budget) || 25000
      const res = await apiPost<ItLaunchpadResult>('/api/it-launchpad', {
        budget: numBudget,
        currency,
        district_code: districtCode,
        runway_months: parseInt(runwayMonths) || 6,
        unlock_code: overrideUnlock !== undefined ? overrideUnlock : unlockCode,
        lang,
      })
      setData(res)
    } catch (err: any) {
      setError(err?.message || 'Failed to calculate IT launchpad.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLaunchpad()
  }, [])

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault()
    fetchLaunchpad()
  }

  const getDistrictName = (d: DistrictOption) => {
    if (lang === 'ru') return d.name_ru
    if (lang === 'en') return d.name_en
    return d.name_uz
  }
  void getDistrictName

  const getRoleTitle = (r: RoleItem) => {
    if (lang === 'ru') return r.title_ru
    if (lang === 'en') return r.title_en
    return r.title_uz
  }

  const getRoleWhy = (r: RoleItem) => {
    if (lang === 'ru') return r.why_needed_ru
    if (lang === 'en') return r.why_needed_en
    return r.why_needed_uz
  }

  const getTaxName = (ti: TaxItem) => {
    if (lang === 'ru') return ti.tax_name_ru
    if (lang === 'en') return ti.tax_name_en
    return ti.tax_name_uz
  }

  const getSourceTitle = (s: any) => {
    if (lang === 'ru') return s.title_ru
    if (lang === 'en') return s.title_en
    return s.title_uz
  }

  const getSourceDetails = (s: any) => {
    if (lang === 'ru') return s.details_ru
    if (lang === 'en') return s.details_en
    return s.details_uz
  }

  return (
    <section className="it-launchpad-section" id="it-launchpad">
      <div className="section-header">
        <span className="section-kicker">
          {lang === 'ru' ? 'IT Стартап Калькулятор (Ташкент)' : lang === 'en' ? 'IT Startup Launchpad (Tashkent)' : 'IT Startap Launchpad (Toshkent)'}
        </span>
        <h2 className="section-title">
          {lang === 'ru'
            ? 'Сколько стоит открыть IT-компанию и на что хватит бюджета?'
            : lang === 'en'
            ? 'How much does it cost to launch an IT company and what fits your budget?'
            : 'Budjetingiz IT kompaniya ochishga yetadimi va smeta qanday bo‘ladi?'}
        </h2>
        <p className="section-dek">
          {lang === 'ru'
            ? 'Введите ваш бюджет — калькулятор рассчитает команду, зарплаты, аренду по районам Ташкента и пригорода, коммунальные расходы и сравнит налоги обычной ООО с резидентом IT Park.'
            : lang === 'en'
            ? 'Enter your budget — the calculator computes optimal team size, salaries, office lease across Tashkent & region, utility bills, and IT Park tax savings.'
            : 'Budjetingizni kiriting — kalkulyator jamoa tarkibi, oylik maoshlar, Toshkent va viloyat tumanlari bo‘yicha ofis ijarasi, kommunal xarajatlar va IT Park soliq imtiyozlarini to‘liq hisoblab beradi.'}
        </p>
      </div>

      <div className="launchpad-grid">
        {/* Controls Card */}
        <form className="launchpad-form card" onSubmit={handleCalculate}>
          <h3 className="card-title">
            {lang === 'ru' ? 'Параметры стартапа' : lang === 'en' ? 'Startup Parameters' : 'Startap parametrlari'}
          </h3>

          <div className="form-field">
            <label htmlFor="launch-budget">
              {lang === 'ru' ? 'Общий бюджет' : lang === 'en' ? 'Total Budget' : 'Umumiy budjet'}
            </label>
            <div className="budget-input-group">
              <input
                id="launch-budget"
                type="number"
                min="1000"
                max="10000000"
                step="500"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="text-input"
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as 'USD' | 'UZS')}
                className="select-input currency-select"
              >
                <option value="USD">USD ($)</option>
                <option value="UZS">UZS (so‘m)</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="launch-district">
              {lang === 'ru' ? 'Предпочитаемый район (ТЧ / Таш. область)' : lang === 'en' ? 'Target District (Tashkent City / Region)' : 'Tuman / Hududni tanlang'}
            </label>
            <select
              id="launch-district"
              value={districtCode}
              onChange={(e) => setDistrictCode(e.target.value)}
              className="select-input"
            >
              <optgroup label={lang === 'ru' ? 'Центр Ташкента (Класс A / B+)' : lang === 'en' ? 'Tashkent Center (Class A / B+)' : 'Toshkent markazi (Klass A / B+)'}>
                <option value="1726266">Mirobod ($24/m²)</option>
                <option value="1726287">Yakkasaroy ($22/m²)</option>
                <option value="1726294">Shayxontohur ($21/m²)</option>
              </optgroup>
              <optgroup label={lang === 'ru' ? 'IT Кластеры (Рекомендуется)' : lang === 'en' ? 'IT Hubs (Recommended)' : 'IT Klasterlar (Tavsiya etiladi)'}>
                <option value="1726269">Mirzo Ulug‘bek — IT Park markazi ($16/m²)</option>
                <option value="1726273">Yunusobod — Metro & Kadrlar ($15/m²)</option>
                <option value="1726277">Chilonzor — Hamyonbop ofislar ($14/m²)</option>
              </optgroup>
              <optgroup label={lang === 'ru' ? 'Спальные и внешние районы ТЧ' : lang === 'en' ? 'Outer Tashkent Districts' : 'Toshkent shahar tashqi tumanlari'}>
                <option value="1726290">Yashnobod ($11/m²)</option>
                <option value="1726284">Sergeli ($10/m²)</option>
                <option value="1726280">Olmazor ($10/m²)</option>
                <option value="1726262">Uchtepa ($9.5/m²)</option>
                <option value="1726260">Bektemir ($8/m²)</option>
                <option value="1726296">Yangihayot ($8.5/m²)</option>
              </optgroup>
              <optgroup label={lang === 'ru' ? 'Toshkent viloyati va Shaharlar' : lang === 'en' ? 'Tashkent Region & Cities' : 'Toshkent viloyati va shaharlar'}>
                <option value="1727248">Qibray (Zero Risk imtiyozli) ($7/m²)</option>
                <option value="1727224">Zangiota ($6.5/m²)</option>
                <option value="1727265">Toshkent tumani ($6/m²)</option>
                <option value="1727404">Chirchiq shahri (Bepul joy imkoni) ($4.5/m²)</option>
                <option value="1727410">Yangiyo‘l shahri ($4/m²)</option>
                <option value="1727407">Olmaliq shahri ($3.5/m²)</option>
              </optgroup>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="launch-runway">
              {lang === 'ru' ? 'Запас прочности (Runway, месяцев)' : lang === 'en' ? 'Runway (months)' : 'Moliyaviy zaxira (oylar)'}
            </label>
            <select
              id="launch-runway"
              value={runwayMonths}
              onChange={(e) => setRunwayMonths(e.target.value)}
              className="select-input"
            >
              <option value="3">3 oy (Tezkor start)</option>
              <option value="6">6 oy (Standart xavfsizlik)</option>
              <option value="12">12 oy (Barqaror zaxira)</option>
              <option value="18">18 oy (Kengaytirilgan reja)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="launch-unlock">
              {lang === 'ru' ? 'Demo код для полного Cashflow' : lang === 'en' ? 'Demo code for full Cashflow' : 'Pro analitika demo kodi'}
            </label>
            <input
              id="launch-unlock"
              type="text"
              value={unlockCode}
              onChange={(e) => setUnlockCode(e.target.value)}
              placeholder="KOMPAS-2026"
              className="text-input"
            />
            <span className="field-hint">
              {lang === 'ru' ? 'Введите KOMPAS-2026 для 12-месячного прогноза cashflow.' : lang === 'en' ? 'Enter KOMPAS-2026 to unlock 12-month cashflow.' : 'KOMPAS-2026 kodini kiriting (12 oylik pul oqimi uchun).'}
            </span>
          </div>

          <button type="submit" className="button primary-button" disabled={loading}>
            {loading ? (lang === 'ru' ? 'Считаем…' : lang === 'en' ? 'Calculating…' : 'Hisoblanmoqda…') : (lang === 'ru' ? 'Пересчитать смету' : lang === 'en' ? 'Recalculate Smeta' : 'Smetani hisoblash')}
          </button>
        </form>

        {/* Results Overview Card */}
        <div className="launchpad-overview card">
          {error && <div className="error-banner">{error}</div>}
          {loading && !data && <div className="loading-box">{t.loading}</div>}

          {data && (
            <>
              <div className="overview-headline-box">
                <div className="overview-metric">
                  <span className="metric-label">
                    {lang === 'ru' ? 'Рекомендуемый штат' : lang === 'en' ? 'Recommended Team' : 'Tavsiya etilgan jamoa'}
                  </span>
                  <span className="metric-value">
                    {data.summary.recommended_team_size}{' '}
                    <span className="metric-unit">{lang === 'ru' ? 'сотрудник(ов)' : lang === 'en' ? 'members' : 'kishi'}</span>
                  </span>
                </div>
                <div className="overview-metric">
                  <span className="metric-label">
                    {lang === 'ru' ? 'Ofis maydoni' : lang === 'en' ? 'Office Area' : 'Ofis maydoni'}
                  </span>
                  <span className="metric-value">
                    {data.summary.recommended_office_m2}{' '}
                    <span className="metric-unit">m²</span>
                  </span>
                </div>
                <div className="overview-metric">
                  <span className="metric-label">
                    {lang === 'ru' ? 'Oylik OPEX (Xarajat)' : lang === 'en' ? 'Monthly OPEX' : 'Oylik OPEX'}
                  </span>
                  <span className="metric-value">${data.summary.total_monthly_opex_usd.toLocaleString()}</span>
                </div>
                <div className="overview-metric highlight-metric">
                  <span className="metric-label">
                    {lang === 'ru' ? 'Годовая экономия на налогах (IT Park)' : lang === 'en' ? 'Annual IT Park Tax Savings' : 'IT Park soliq imtiyozi (Yillik)'}
                  </span>
                  <span className="metric-value">
                    +${data.summary.annual_tax_savings_usd.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Tabs for detailed breakdown */}
              <div className="launchpad-tabs">
                <button
                  type="button"
                  className={`tab-btn ${tab === 'smeta' ? 'active' : ''}`}
                  onClick={() => setTab('smeta')}
                >
                  {lang === 'ru' ? 'Смета (CAPEX & OPEX)' : lang === 'en' ? 'Smeta (CAPEX & OPEX)' : 'Smeta (CAPEX va OPEX)'}
                </button>
                <button
                  type="button"
                  className={`tab-btn ${tab === 'team' ? 'active' : ''}`}
                  onClick={() => setTab('team')}
                >
                  {lang === 'ru' ? 'Состав команды и зарплаты' : lang === 'en' ? 'Team & Salaries' : 'Jamoa va maoshlar'}
                </button>
                <button
                  type="button"
                  className={`tab-btn ${tab === 'districts' ? 'active' : ''}`}
                  onClick={() => setTab('districts')}
                >
                  {lang === 'ru' ? 'Районы и аренда (OLX)' : lang === 'en' ? 'Districts & Rent' : 'Tumanlar va ijara'}
                </button>
                <button
                  type="button"
                  className={`tab-btn ${tab === 'taxes' ? 'active' : ''}`}
                  onClick={() => setTab('taxes')}
                >
                  {lang === 'ru' ? 'Льготы IT Park' : lang === 'en' ? 'IT Park Tax Privileges' : 'IT Park imtiyozlari'}
                </button>
                {data.is_pro && (
                  <button
                    type="button"
                    className={`tab-btn pro-tab ${tab === 'cashflow' ? 'active' : ''}`}
                    onClick={() => setTab('cashflow')}
                  >
                    12-M Cashflow 🚀
                  </button>
                )}
              </div>

              {/* Tab 1: Smeta */}
              {tab === 'smeta' && (
                <div className="tab-pane">
                  <h4 className="pane-title">
                    {lang === 'ru' ? '1. Первоначальные расходы (CAPEX)' : lang === 'en' ? '1. One-time Setup CAPEX' : '1. Bir martalik ochilish xarajatlari (CAPEX)'}
                  </h4>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Статья расходов' : lang === 'en' ? 'Expense Item' : 'Xarajat bandi'}</th>
                        <th className="num-col">USD ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.smeta.capex_items.map((item, idx) => (
                        <tr key={idx}>
                          <td>{lang === 'ru' ? item.name_ru : lang === 'en' ? item.name_en : item.name_uz}</td>
                          <td className="num-col">${item.amount_usd.toLocaleString()}</td>
                        </tr>
                      ))}
                      <tr className="total-row">
                        <td><strong>{lang === 'ru' ? 'Итого CAPEX' : lang === 'en' ? 'Total CAPEX' : 'Jami CAPEX'}</strong></td>
                        <td className="num-col"><strong>${data.smeta.total_capex_usd.toLocaleString()}</strong></td>
                      </tr>
                    </tbody>
                  </table>

                  <h4 className="pane-title" style={{ marginTop: '24px' }}>
                    {lang === 'ru' ? '2. Ежемесячные расходы (OPEX)' : lang === 'en' ? '2. Monthly Operating OPEX' : '2. Oylik doimiy xarajatlar (OPEX)'}
                  </h4>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Статья OPEX' : lang === 'en' ? 'OPEX Item' : 'Oylik xarajat turi'}</th>
                        <th className="num-col">USD ($ / oy)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.smeta.opex_monthly_items.map((item, idx) => (
                        <tr key={idx}>
                          <td>{lang === 'ru' ? item.name_ru : lang === 'en' ? item.name_en : item.name_uz}</td>
                          <td className="num-col">${item.amount_usd.toLocaleString()}</td>
                        </tr>
                      ))}
                      <tr className="total-row">
                        <td><strong>{lang === 'ru' ? 'Итого в месяц' : lang === 'en' ? 'Total Monthly OPEX' : 'Jami oylik xarajat'}</strong></td>
                        <td className="num-col"><strong>${data.smeta.total_monthly_opex_usd.toLocaleString()}</strong></td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="utilities-summary-box">
                    <h5>{lang === 'ru' ? 'Коммунальные тарифы (свет, тепло, вода, интернет):' : lang === 'en' ? 'Utilities breakdown:' : 'Kommunal xarajatlar va infratuzilma:'}</h5>
                    <p>
                      ⚡ Elektr (yuridik tarifi 1,000 so‘m/kVt): ~${data.utilities_breakdown.electricity.monthly_cost_usd} | 
                      🔥 Isitish: ~${data.utilities_breakdown.heating.monthly_cost_usd} | 
                      💧 Suv: ~${data.utilities_breakdown.water.monthly_cost_usd} | 
                      🌐 B2B Internet: ~${data.utilities_breakdown.internet.monthly_cost_usd} | 
                      🧹 Tozalash: ~${data.utilities_breakdown.cleaning.monthly_cost_usd}
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 2: Team */}
              {tab === 'team' && (
                <div className="tab-pane">
                  <h4 className="pane-title">
                    {lang === 'ru' ? 'Рекомендуемый состав команды под ваш бюджет' : lang === 'en' ? 'Recommended Team Composition for your Budget' : 'Budjetingizga mos tavsiya etilgan jamoa'}
                  </h4>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Роль в IT' : lang === 'en' ? 'IT Role' : 'Mutaxassislik'}</th>
                        <th className="num-col">{lang === 'ru' ? 'Кол-во' : lang === 'en' ? 'Count' : 'Soni'}</th>
                        <th className="num-col">{lang === 'ru' ? 'Зарплата ($)' : lang === 'en' ? 'Salary ($)' : 'Oylik ($)'}</th>
                        <th className="num-col">{lang === 'ru' ? 'Всего ($)' : lang === 'en' ? 'Total ($)' : 'Jami ($)'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.team_planning.roles.map((r, idx) => (
                        <tr key={idx}>
                          <td>
                            <strong>{getRoleTitle(r)}</strong>
                            <div className="role-reason">{getRoleWhy(r)}</div>
                          </td>
                          <td className="num-col">{r.count}</td>
                          <td className="num-col">${r.salary_usd.toLocaleString()}</td>
                          <td className="num-col">${r.total_cost_usd.toLocaleString()}</td>
                        </tr>
                      ))}
                      <tr className="total-row">
                        <td colSpan={3}><strong>{lang === 'ru' ? 'Итого фонд оплаты труда (ФОТ)' : lang === 'en' ? 'Total Payroll Fund' : 'Jami oylik maoshlar fondi'}</strong></td>
                        <td className="num-col"><strong>${data.team_planning.total_monthly_payroll_usd.toLocaleString()}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 3: Districts */}
              {tab === 'districts' && (
                <div className="tab-pane">
                  <h4 className="pane-title">
                    {lang === 'ru' ? 'Сравнение районов Ташкента и области (Аренда & OLX)' : lang === 'en' ? 'Tashkent District Comparison (Lease & OLX medians)' : 'Toshkent shahri va viloyati tumanlari solishtiruvi (Ijara)'}
                  </h4>
                  <div className="district-table-wrapper">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>{lang === 'ru' ? 'Район / Город' : lang === 'en' ? 'District / City' : 'Tuman / Shahar'}</th>
                          <th>{lang === 'ru' ? 'Класс' : lang === 'en' ? 'Class' : 'Klass'}</th>
                          <th className="num-col">$/m² oy</th>
                          <th className="num-col">{lang === 'ru' ? 'Аренда за {m2}m²' : lang === 'en' ? 'Rent for {m2}m²' : `${data.summary.recommended_office_m2} m² ijarasi`}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.district_comparison.map((dist: any, idx: number) => (
                          <tr key={idx} className={dist.code === districtCode ? 'highlight-district-row' : ''}>
                            <td>
                              <strong>{lang === 'ru' ? dist.name_ru : lang === 'en' ? dist.name_en : dist.name_uz}</strong>
                              <div className="district-desc">{lang === 'ru' ? dist.description_ru : lang === 'en' ? dist.description_en : dist.description_uz}</div>
                            </td>
                            <td>{dist.class}</td>
                            <td className="num-col">${dist.rent_usd_m2}</td>
                            <td className="num-col">${dist.rent_monthly_total_usd.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 4: Taxes */}
              {tab === 'taxes' && (
                <div className="tab-pane">
                  <h4 className="pane-title">
                    {lang === 'ru' ? 'Сравнение налогов: Обычное ООО vs IT Park Резидент' : lang === 'en' ? 'Tax Comparison: Regular LLC vs IT Park Resident' : 'Soliq solishtiruvi: Oddiy MChJ vs IT Park Rezidenti'}
                  </h4>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Налог / Сбор' : lang === 'en' ? 'Tax Type' : 'Soliq turi'}</th>
                        <th>{lang === 'ru' ? 'Обычное ООО' : lang === 'en' ? 'Regular LLC' : 'Oddiy MChJ'}</th>
                        <th>{lang === 'ru' ? 'IT Park Резидент' : lang === 'en' ? 'IT Park Resident' : 'IT Park Rezidenti'}</th>
                        <th className="num-col">{lang === 'ru' ? 'Годовая экономия' : lang === 'en' ? 'Annual Saving' : 'Yillik tejam'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.tax_benefits.tax_comparison.map((ti, idx) => (
                        <tr key={idx}>
                          <td>
                            <strong>{getTaxName(ti)}</strong>
                            <div className="tax-basis">{ti.legal_basis}</div>
                          </td>
                          <td>{ti.regular_llc_rate}</td>
                          <td className="itpark-privilege-cell">{ti.it_park_rate}</td>
                          <td className="num-col">${ti.annual_saving_usd.toLocaleString()}</td>
                        </tr>
                      ))}
                      <tr className="total-row">
                        <td colSpan={3}><strong>{lang === 'ru' ? 'Итого годовая экономия на налогах' : lang === 'en' ? 'Total Annual Tax Savings' : 'Jami yillik soliq imtiyozi'}</strong></td>
                        <td className="num-col"><strong>+${data.tax_benefits.annual_tax_savings_usd.toLocaleString()}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 5: Cashflow (Pro) */}
              {tab === 'cashflow' && data.cashflow_12m && (
                <div className="tab-pane">
                  <h4 className="pane-title">
                    {lang === 'ru' ? 'Прогноз денежных потоков (Cashflow) на 12 месяцев' : lang === 'en' ? '12-Month Cashflow Projections' : '12 oylik pul oqimi (Cashflow) prognozi'}
                  </h4>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Месяц' : lang === 'en' ? 'Month' : 'Oy'}</th>
                        <th className="num-col">{lang === 'ru' ? 'Выручка ($)' : lang === 'en' ? 'Revenue ($)' : 'Tushum ($)'}</th>
                        <th className="num-col">OPEX ($)</th>
                        <th className="num-col">{lang === 'ru' ? 'Чистый поток ($)' : lang === 'en' ? 'Net Flow ($)' : 'Sof oqim ($)'}</th>
                        <th className="num-col">{lang === 'ru' ? 'Остаток баланса ($)' : lang === 'en' ? 'Ending Balance ($)' : 'Qoldiq ($)'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.cashflow_12m.map((cf) => (
                        <tr key={cf.month}>
                          <td>{lang === 'ru' ? `Месяц ${cf.month}` : lang === 'en' ? `Month ${cf.month}` : `${cf.month}-oy`}</td>
                          <td className="num-col">${cf.revenue_usd.toLocaleString()}</td>
                          <td className="num-col">${cf.opex_usd.toLocaleString()}</td>
                          <td className={`num-col ${cf.net_cashflow_usd >= 0 ? 'positive-flow' : 'negative-flow'}`}>
                            ${cf.net_cashflow_usd.toLocaleString()}
                          </td>
                          <td className="num-col"><strong>${cf.ending_balance_usd.toLocaleString()}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Sources & Trust Section */}
              <div className="launchpad-sources">
                <h4 className="sources-title">
                  {lang === 'ru' ? '🔗 Официальные источники и правовая база' : lang === 'en' ? '🔗 Official Sources & Legal Basis' : '🔗 Foydalanilgan rasmiy manbalar va huquqiy asoslar'}
                </h4>
                <div className="sources-list">
                  {data.sources.map((src) => (
                    <div key={src.id} className="source-item">
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="source-link-title">
                        {getSourceTitle(src)} ↗
                      </a>
                      <p className="source-details">{getSourceDetails(src)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
