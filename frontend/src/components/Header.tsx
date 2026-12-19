import brandMark from '../assets/bk-mark-reversed.svg'
import type { Lang } from '../lib/i18n'
import { LANGS, type StringKey } from '../lib/i18n'

interface HeaderProps {
  lang: Lang
  onLangChange: (lang: Lang) => void
  t: Record<StringKey, string>
}

export function Header({ lang, onLangChange, t }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="#top" aria-label={t.brand}>
          <img src={brandMark} alt="" className="brand-mark" width={36} height={36} />
          <span className="brand-name">{t.brand}</span>
        </a>
        <nav className="site-nav" aria-label="Primary">
          <a href="#numbers">{t.navNumbers}</a>
          <a href="#regions">{t.navRegions}</a>
          <a href="#changes">{t.navChanges}</a>
          <a href="#sources">{t.navSources}</a>
        </nav>
        <div className="lang-switch" role="group" aria-label="Language">
          {LANGS.map((item) => (
            <button
              key={item.code}
              type="button"
              className={item.code === lang ? 'active' : ''}
              aria-pressed={item.code === lang}
              onClick={() => onLangChange(item.code)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
