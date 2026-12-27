import { useEffect, useRef, useState } from 'react'
import { aliases, lives } from './lives'
import { chronology, eras } from './chronology'
import Geography from './Geography'
import './atlas.css'

const tabs = ['人物', '年表', '地图'] as const
type Tab = (typeof tabs)[number]
type Props = {
  tab: Tab
  chapter: number
  onRead: (chapter: number) => void
  onClose: () => void
  query?: string
}
export type View = { limit: number; onRead: Props['onRead'] }
export function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function Atlas({ tab, chapter, onRead, onClose, query }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [section, setSection] = useState(tab)
  const [all, setAll] = useState(false)
  const progress = Number.isFinite(chapter) ? Math.max(0, Math.min(30, Math.floor(chapter))) : 0
  const limit = all ? 30 : progress
  useEffect(() => {
    const el = dialog.current!
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  useEffect(() => setSection(tab), [tab, query])
  return (
    <dialog
      ref={dialog}
      className="er-atlas"
      aria-label="交界地图鉴"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <div className="ea-head">
        <strong>交界地 · 图鉴</strong>
        <nav aria-label="图鉴分卷">
          {tabs.map((t) => (
            <button key={t} aria-pressed={section === t} onClick={() => setSection(t)}>
              {t}
            </button>
          ))}
        </nav>
        <label>
          <span>已读 {pad(progress)} / 30</span>
          {progress < 30 && (
            <>
              <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />
              查看全部（含剧透）
            </>
          )}
        </label>
        <button className="ea-close" onClick={onClose} aria-label="关闭图鉴">
          ×
        </button>
      </div>
      {!limit ? (
        <p className="ea-empty">读完第一章后，图鉴将随旅程展开。</p>
      ) : section === '人物' ? (
        <People key={query} limit={limit} query={query} onRead={onRead} />
      ) : section === '年表' ? (
        <History limit={limit} onRead={onRead} />
      ) : (
        <Geography limit={limit} onRead={onRead} />
      )}
    </dialog>
  )
}

function People({ limit, query, onRead }: View & { query?: string }) {
  const visible = lives.filter((entry) => entry.n <= limit)
  const people = [...new Set(visible.map((entry) => entry.name))]
  const knownAliases = aliases.filter(([, , n]) => n <= limit)
  const [selection, setSelection] = useState(query)
  const [filter, setFilter] = useState('')
  const bio = useRef<HTMLDivElement>(null)
  const key = knownAliases.find(([a]) => a === selection)?.[1] ?? selection
  const name = key && people.includes(key) ? key : people.at(-1)!
  function focus(person: string) {
    setSelection(person)
    setFilter('')
    bio.current?.scrollTo(0, 0)
  }
  function otherNames(person: string) {
    return knownAliases.filter(([, p]) => p === person).map(([a]) => a)
  }
  const results = people.filter((p) => [p, ...otherNames(p)].some((s) => s.includes(filter.trim())))
  const connections = visible.flatMap((entry) =>
    entry.links.flatMap(([target, label]) => {
      if (!people.includes(target)) return []
      if (entry.name === name) return [{ target, label }]
      if (target === name) return [{ target: entry.name, label: '← ' + label }]
      return []
    }),
  )
  return (
    <div className="ea-people">
      <div className="ea-index">
        <input
          type="search"
          placeholder={`检索人物 · ${people.length} 位`}
          aria-label="检索人物"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div>
          {results.map((p) => (
            <button key={p} aria-pressed={p === name} onClick={() => focus(p)}>
              {p}
            </button>
          ))}
          {!results.length && <small>当前范围内未找到人物</small>}
        </div>
      </div>
      <div className="ea-detail" ref={bio}>
        <div className="ea-paper">
          <small>人 物 列 传　 ／　 {pad(people.indexOf(name) + 1)}</small>
          <h2>{name}</h2>
          {otherNames(name).length > 0 && <small>亦称　{otherNames(name).join('、')}</small>}
          {visible
            .filter((entry) => entry.name === name)
            .map(({ n, story }) => (
              <div key={n}>
                <button className="ea-link" onClick={() => onRead(n)}>
                  第 {pad(n)} 章 ↗
                </button>
                <p>{story}</p>
              </div>
            ))}
        </div>
        <div className="ea-kin">
          <h3>
            人物关系　<small>轻触姓名聚焦</small>
          </h3>
          {connections.length ? (
            <Orbit key={name + limit} name={name} edges={connections} focus={focus} />
          ) : (
            <p>已读篇章中暂无关联记载。</p>
          )}
        </div>
      </div>
    </div>
  )
}

function Orbit({
  name,
  edges,
  focus,
}: {
  name: string
  edges: { target: string; label: string }[]
  focus: (name: string) => void
}) {
  const [page, setPage] = useState(0)
  const pages = Math.ceil(edges.length / 6)
  const items = edges.slice(page * 6, page * 6 + 6)
  const nodes = items.map((item, i) => {
    const angle = (2 * Math.PI * i) / items.length - Math.PI / 2
    return { ...item, x: 50 + 33 * Math.cos(angle), y: 50 + 36 * Math.sin(angle) }
  })
  return (
    <>
      <div className="ea-orbit">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {[19, 22, 36, 43, 44].map((r) => (
            <circle key={r} cx="50" cy="50" r={r} />
          ))}
          {nodes.map(({ x, y }, i) => (
            <path key={i} d={`M50 50 L${x} ${y}`} />
          ))}
        </svg>
        <b>{name}</b>
        {nodes.map(({ x, y, target, label }, i) => (
          <button key={i} style={{ left: x + '%', top: y + '%' }} onClick={() => focus(target)}>
            {target}
            <small>{label}</small>
          </button>
        ))}
      </div>
      <div className="ea-pages">
        {pages > 1 && (
          <>
            <button aria-label="上一组关系" onClick={() => setPage((page + pages - 1) % pages)}>
              ‹
            </button>
            {page + 1} / {pages}
            <button aria-label="下一组关系" onClick={() => setPage((page + 1) % pages)}>
              ›
            </button>
          </>
        )}
        <small>← 表示从对方看向中心</small>
      </div>
    </>
  )
}

function History({ limit, onRead }: View) {
  return (
    <div className="ea-history">
      <div>
        <h2>交界地年表</h2>
        <p>依叙事分期，章号不代表纪年。归乡后的诸线可换序，也可错过。</p>
        {eras.map(
          ([start, era], i) =>
            start <= limit && (
              <section key={era}>
                <h3>{era}</h3>
                {chronology
                  .filter(([n]) => n >= start && n < (eras[i + 1]?.[0] ?? 31) && n <= limit)
                  .map(([n, title, body, note]) => (
                    <button key={title} onClick={() => onRead(n)}>
                      <span>{pad(n)} ↗</span>
                      <div>
                        <b>{title}</b>
                        {note && <em>{note}</em>}
                        <p>{body}</p>
                      </div>
                    </button>
                  ))}
              </section>
            ),
        )}
      </div>
    </div>
  )
}
