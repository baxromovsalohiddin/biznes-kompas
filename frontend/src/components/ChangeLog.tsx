import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { Reveal } from './Reveal'
import { useReduced } from '../lib/hooks'
import type { Changelog, ChangelogEntry } from '../lib/api'
import type { Lang, StringKey } from '../lib/i18n'
import {
  formatDate,
  interpolate,
  statusDescription,
  statusLabel,
} from '../lib/i18n'

interface ChangeLogProps {
  changelog: Changelog
  t: Record<StringKey, string>
  lang: Lang
}

const STATUSES = ['confirmed', 'reported', 'observed', 'data-quality']

function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g)
  return (
    <>
      {parts.map((part, index) =>
        /^https?:\/\//.test(part) ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noreferrer"
            className="detail-link"
          >
            {part}
          </a>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

function LogEntry({
  entry,
  open,
  onToggle,
  t,
  lang,
}: {
  entry: ChangelogEntry
  open: boolean
  onToggle: () => void
  t: Record<StringKey, string>
  lang: Lang
}) {
  const reduced = useReduced()
  const effective =
    entry.effective && entry.effective !== 'n/a'
      ? formatDate(entry.effective, lang)
      : entry.effective || '—'

  return (
    <li className={`log-item ${open ? 'open' : ''}`}>
      <button type="button" className="log-toggle" aria-expanded={open} onClick={onToggle}>
        <span className="log-date">{effective}</span>
        <span className="log-main">
          <span className="log-heading">
            <span className="log-id">{entry.id}</span>
            <span className={`status-tag status-${entry.status}`}>
              {statusLabel(entry.status, t)}
            </span>
            <span className="log-type">{entry.type}</span>
          </span>
          <span className="log-summary">{entry.summary}</span>
        </span>
        <ChevronDown className="log-chevron" size={18} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            className="log-details-wrap"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="log-details">
              <div className="detail-row">
                <span className="detail-label">{t.changelogEffect}</span>
                <span className="detail-text">
                  <Linkified text={entry.effect} />
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">{t.changelogSource}</span>
                <span className="detail-text">
                  <Linkified text={entry.source} />
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">{t.changelogSeries}</span>
                <span className="detail-text">
                  {entry.series.map((id) => (
                    <span className="series-chip" key={id}>
                      SIAT {id}
                    </span>
                  ))}
                </span>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  )
}

export function ChangeLog({ changelog, t, lang }: ChangeLogProps) {
  const [filter, setFilter] = useState<'all' | string>('all')
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set())

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: changelog.entries.length }
    for (const status of STATUSES) map[status] = 0
    for (const entry of changelog.entries) {
      map[entry.status] = (map[entry.status] ?? 0) + 1
    }
    return map
  }, [changelog.entries])

  const visible = useMemo(
    () =>
      filter === 'all'
        ? changelog.entries
        : changelog.entries.filter((entry) => entry.status === filter),
    [changelog.entries, filter],
  )

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section className="band paper change-section" id="changes">
      <div className="wrap">
        <Reveal className="chapter-head">
          <span className="chapter-index" aria-hidden="true">
            04
          </span>
          <div className="chapter-copy">
            <p className="chapter-kicker">{t.changelogKicker}</p>
            <h2 className="section-title">{t.changelogTitle}</h2>
            <p className="section-dek">{t.changelogDek}</p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="status-legend">
            {STATUSES.map((status) => (
              <div className="status-legend-item" key={status}>
                <span className={`status-dot status-dot-${status}`} aria-hidden="true" />
                <div>
                  <span className="status-legend-name">{statusLabel(status, t)}</span>
                  <span className="status-legend-desc">{statusDescription(status, t)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="filter-row" role="group" aria-label={t.changelogTitle}>
            <button
              type="button"
              className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              {t.changelogFilterAll}
              <span>{counts.all}</span>
            </button>
            {STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-chip ${filter === status ? 'active' : ''}`}
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
              >
                {statusLabel(status, t)}
                <span>{counts[status] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="changelog-meta-row">
            <p className="changelog-note">{t.changelogOriginalNote}</p>
            <p className="changelog-note changelog-updated">
              {interpolate(t.changelogUpdated, { date: formatDate(changelog.updated, lang) })}
            </p>
          </div>

          <ul className="log-list">
            {visible.map((entry) => (
              <LogEntry
                key={entry.id}
                entry={entry}
                open={openIds.has(entry.id)}
                onToggle={() => toggle(entry.id)}
                t={t}
                lang={lang}
              />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
