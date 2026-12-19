import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import brandMark from '../assets/bk-mark-reversed.svg'
import { useActiveSection, useReduced } from '../lib/hooks'
import type { Lang } from '../lib/i18n'
import { LANGS, type StringKey } from '../lib/i18n'

interface HeaderProps {
  lang: Lang
  onLangChange: (lang: Lang) => void
  theme: 'dark' | 'light'
  onThemeToggle: () => void
  t: Record<StringKey, string>
}

const CHAPTERS = [
  { id: 'numbers', index: '01', key: 'navNumbers' as const },
  { id: 'regions', index: '02', key: 'navRegions' as const },
  { id: 'business', index: '03', key: 'navBusiness' as const },
  { id: 'changes', index: '04', key: 'navChanges' as const },
  { id: 'sources', index: '05', key: 'navSources' as const },
]

function ScrollProgress() {
  const reduced = useReduced()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reduced) return
    let frame = 0
    const update = () => {
      frame = 0
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced])

  return (
    <div className="header-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${reduced ? 0 : progress})` }} />
    </div>
  )
}

export function Header({ lang, onLangChange, theme, onThemeToggle, t }: HeaderProps) {
  const active = useActiveSection(CHAPTERS.map((chapter) => chapter.id))

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="#top" aria-label={t.brand}>
          <img src={brandMark} alt="" className="brand-mark" width={32} height={32} />
          <span className="brand-name">{t.brand}</span>
        </a>
        <nav className="site-nav" aria-label={t.navAria}>
          {CHAPTERS.map((chapter) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className={active === chapter.id ? 'active' : undefined}
              aria-current={active === chapter.id ? 'location' : undefined}
            >
              <span className="nav-index">{chapter.index}</span>
              {t[chapter.key]}
            </a>
          ))}
        </nav>
        <div className="header-controls">
          <button
            type="button"
            className="theme-toggle"
            aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
            title={theme === 'dark' ? t.themeToLight : t.themeToDark}
            onClick={onThemeToggle}
          >
            {theme === 'dark' ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
          </button>
          <div className="lang-switch" role="group" aria-label={t.langAria}>
            {LANGS.map((item) => (
              <button
                key={item.code}
                type="button"
                className={item.code === lang ? 'active' : ''}
                aria-pressed={item.code === lang}
                aria-label={item.full}
                onClick={() => onLangChange(item.code)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <ScrollProgress />
    </header>
  )
}
