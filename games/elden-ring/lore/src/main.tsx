import * as Dialog from '@radix-ui/react-dialog'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  useEffect,
  useLayoutEffect,
  useState,
  Suspense,
  memo,
  useCallback,
  type CSSProperties,
} from 'react'
import { motion, MotionConfig } from 'motion/react'
import {
  Search as Lens,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  ArrowLeft,
  Maximize,
  Minimize,
  Settings2,
  List,
  LibraryBig,
  BookOpen,
  ScrollText,
  Expand,
  Trash2,
  Menu,
  X,
  Users,
  Map,
  History,
  BookMarked,
} from 'lucide-react'
import {
  Atlas,
  tabs,
  page,
  sources,
  editionNote,
  volumeFor,
  pad,
  chapters,
  editions,
  type Edition,
  type Tab,
} from './library'
import { saved, save, useReader, defaults, type Mark, type Spot } from './reader'
import { Drawer, Icon, Editions, Preferences, Search, Sigil } from './ui'
import { Prose } from './Markdown'
import '@fontsource/noto-serif-sc/400.css'
import './style.css'

type Panel =
  | '卷目'
  | '全文搜索'
  | '书签'
  | '阅读偏好'
  | '资料与纠错'
  | '考据'
  | '延伸阅读'
  | '导航'
  | '切换版本'
  | '原文'
const Body = memo(Prose)
const symbols = [Users, History, Map]
function App() {
  const { current, root, hidden, hide, progress, go, spot, far } = useReader()
  const { v, n } = current
  const { title, body, research, extra } = page(v, n)
  const [panel, open] = useState<Panel>()
  const [atlas, show] = useState<{ tab: Tab; query?: string }>()
  const person = useCallback((query: string) => show({ tab: '人物', query }), [])
  const [source, select] = useState({ name: '', text: '' })
  const [image, zoom] = useState('')
  const [large, enlarge] = useState(false)
  useEffect(() => enlarge(false), [image])
  const [full, screen] = useState(!!document.fullscreenElement)
  const [prefs, setPrefs] = useState(() => saved('prefs', defaults))
  const [marks, store] = useState(() => saved<Mark[]>('marks', []))
  const resume = n ? undefined : saved<Spot | undefined>('last:' + v, undefined)
  const marked = marks.find((m) => m.v === v && m.n === n && m.line === spot.current.line)
  const art = '/art/' + (n ? pad(n) : 'cover') + '.jpg'
  function close() {
    open(undefined)
    show(undefined)
    hide(false)
    zoom('')
  }
  function read(ch: number, target?: Partial<Spot>, version = v) {
    close()
    go(version, ch, target)
  }
  function change(version: Edition) {
    if (version === v) {
      close()
      return
    }
    const prev = saved<Spot | undefined>(version + n, undefined)
    const line = Math.round(
      (spot.current.line * page(version, n).body.split('\n').length) / body.split('\n').length,
    )
    read(n, prev || { line }, version)
  }
  function toggle(m = marked) {
    const quote =
      root.current
        ?.querySelector('[data-line="' + spot.current.line + '"]')
        ?.textContent?.slice(0, 55) || title
    const next = m ? marks.filter((x) => x !== m) : [{ ...spot.current, quote }, ...marks]
    store(next)
    save('marks', next)
  }
  function fullscreen() {
    const action = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
    action?.catch(() => screen(false))
  }
  useLayoutEffect(() => {
    document.title = n ? title + ' · 交界地往事' : '交界地往事'
    const pop = () => close()
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [current])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = n ? prefs.theme : '夜幕'
    save('prefs', prefs)
  }, [prefs, n])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        e.key.toLowerCase() === 'k' &&
        !image &&
        !atlas
      ) {
        e.preventDefault()
        open('全文搜索')
        return
      }
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return
      if (image) return
      if (atlas || panel) return
      if (n && ['PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) {
        e.preventDefault()
        const el = root.current!
        if (e.key === 'Home' || e.key === 'End')
          el.scrollTop = e.key === 'Home' ? 0 : el.scrollHeight
        else el.scrollBy(0, (el.clientHeight - 135) * (e.key === 'PageDown' ? 1 : -1))
        return
      }
      switch (e.key.toLowerCase()) {
        case '/':
          e.preventDefault()
          open('全文搜索')
          break
        case 'b':
          if (n && body) toggle()
          else open('书签')
          break
        case 'f':
          fullscreen()
          break
        case 'arrowleft':
          if (n) read(n - 1)
          break
        case 'arrowright':
          if (n < 30) read(n + 1)
          break
        case 'escape':
          hide(false)
          break
      }
    }
    const sync = () => screen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    window.addEventListener('keydown', keys)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      window.removeEventListener('keydown', keys)
    }
  })
  const nav = (
    <>
      <button onClick={() => open('卷目')}>
        <List />
        卷目
      </button>
      {tabs.map((tab, i) => {
        const Symbol = symbols[i]
        return (
          <button
            key={tab}
            onClick={() => {
              close()
              show({ tab })
            }}
          >
            <Symbol />
            {tab}
          </button>
        )
      })}
    </>
  )
  const tools = (
    <>
      <Icon title="全文搜索" action={() => open('全文搜索')}>
        <Lens />
      </Icon>
      <Icon title="书签" action={() => open('书签')}>
        <BookMarked />
      </Icon>
      {!!n && (
        <Icon title="阅读偏好" action={() => open('阅读偏好')}>
          <Settings2 />
        </Icon>
      )}
      {document.fullscreenEnabled && (
        <Icon title={full ? '退出全屏' : '全屏'} action={fullscreen}>
          {full ? <Minimize /> : <Maximize />}
        </Icon>
      )}
    </>
  )
  const library = (
    <button onClick={() => open('资料与纠错')}>
      <LibraryBig />
      原始资料与纠错争议索引
    </button>
  )
  const extras = (
    <>
      {research && (
        <button onClick={() => open('考据')}>
          <ScrollText />
          考据
        </button>
      )}
      {extra && (
        <button onClick={() => open('延伸阅读')}>
          <BookOpen />
          延伸阅读
        </button>
      )}
    </>
  )
  const style = {
    '--size': prefs.size + 'px',
    '--width': prefs.width + 'px',
    '--reader-line-height': prefs.spacing,
    '--font':
      prefs.font === '黑体'
        ? 'var(--sans)'
        : prefs.font === '楷体'
          ? 'KaiTi, STKaiti, "Kaiti SC", var(--song)'
          : 'var(--song)',
  } as CSSProperties

  return (
    <div className={n ? 'reading' : 'home'} style={style}>
      <header className={hidden && !panel ? 'hiddenBar' : ''}>
        <button className="brand" onClick={() => (n ? read(0) : open('资料与纠错'))}>
          <Sigil />
          {n ? '交界地往事' : '艾尔登法环'}
        </button>
        <nav>{nav}</nav>
        <div className="tools">{tools}</div>
        <div className="mobile">
          <Icon title="全文搜索" action={() => open('全文搜索')}>
            <Lens />
          </Icon>
          {!!n && (
            <Icon title="阅读偏好" action={() => open('阅读偏好')}>
              <Settings2 />
            </Icon>
          )}
          <Icon title="导航" action={() => open('导航')}>
            <Menu />
          </Icon>
        </div>
      </header>
      <main
        ref={root}
        tabIndex={0}
        onClick={(e) => {
          if (n && !(e.target as Element).closest('button,a') && !window.getSelection()?.toString())
            hide(!hidden)
        }}
      >
        {!n ? (
          <section className="cover">
            <motion.div
              className="landscape"
              initial={{ scale: 1.04 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2.6 }}
            />
            <motion.div
              className="intro"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75 }}
            >
              <div className="kicker">
                <i />
                艾尔登法环　·　黄金树幽影
              </div>
              <h1>交界地往事</h1>
              <div className="ornament">
                <span />✧<span />
              </div>
              <Editions v={v} pick={change} />
              <p className="edition-note" aria-live="polite">
                {editionNote(v)}
              </p>
              <button className="primary" onClick={() => read(resume?.n || 1, resume)}>
                {resume ? '继续阅读' : '开始阅读'}
                <ArrowRight />
              </button>
              {resume && (
                <div className="resume">
                  第 {pad(resume.n)} 章　{page(v, resume.n).title}　·　
                  {Math.round(resume.progress * 100)}%
                </div>
              )}
            </motion.div>
            <footer>
              {library}
              <span>全三十章　 /　 含本篇与幽影之地结局剧透</span>
            </footer>
          </section>
        ) : (
          <section key={v + n}>
            <div className="plate" style={{ backgroundImage: 'url(' + art + ')' }}>
              <Icon title="放大扉图" action={() => zoom(art)}>
                <Expand />
              </Icon>
            </div>
            <article>
              <div className="chapter">
                <div className="volume-title">{volumeFor(n).name}</div>第 {pad(n)} 章　 /　{' '}
                {editions[v]}
              </div>
              <h1>{title}</h1>
              <div className="ornament">
                <span />✧<span />
              </div>
              <div className="prose">
                {body ? (
                  <Body stars={n === 3} text={body} person={person} zoom={zoom} />
                ) : (
                  <p>本章尚未收录。可在资料中查阅原稿。</p>
                )}
              </div>
              <div className="links">
                {extras}
                {library}
              </div>
              <div className="turn">
                <button onClick={() => read(n - 1)}>
                  <ArrowLeft />
                  <span>
                    {n === 1 ? '封面' : '上一章'}
                    <small>{n > 1 && page(v, n - 1).title}</small>
                  </span>
                </button>
                <button onClick={() => read(n === 30 ? 0 : n + 1)}>
                  <span>
                    {n === 30 ? '返回封面' : '下一章'}
                    <small>{n < 30 && page(v, n + 1).title}</small>
                  </span>
                  <ArrowRight />
                </button>
              </div>
            </article>
          </section>
        )}
      </main>
      {!!n && (
        <>
          <div className="meter" style={{ width: progress * 100 + '%' }} />
          <div className={'dock ' + (hidden ? 'hiddenBar' : '')}>
            <button onClick={() => open('卷目')}>
              <List />
              {pad(n)} / 30
            </button>
            <span>{Math.round(progress * 100)}%</span>
            <button onClick={() => open('切换版本')}>{editions[v]}</button>
            {extras}
            {body && (
              <Icon title={marked ? '移除书签' : '添加书签'} action={() => toggle()}>
                {marked ? <BookmarkCheck /> : <Bookmark />}
              </Icon>
            )}
          </div>
        </>
      )}
      {panel && (
        <Drawer
          key={panel}
          title={
            panel === '原文'
              ? source.name
              : panel === '考据'
                ? '第 ' + pad(n) + ' 章 · 考据'
                : panel
          }
          close={close}
          wide={['考据', '延伸阅读', '原文'].includes(panel)}
        >
          {panel === '导航' && (
            <div className="menu">
              {nav}
              {tools}
              {library}
            </div>
          )}
          {panel === '卷目' && (
            <>
              <Editions
                v={v}
                pick={(x) => {
                  go(x, n, n ? saved(x + n, { line: 0 }) : {})
                }}
              />
              {chapters.map((i) => {
                const volume = volumeFor(i)
                const savedSpot = saved<Spot | undefined>(v + i, undefined)
                return (
                  <div key={i}>
                    {volume.start === i && <h3 className="volume-heading">{volume.name}</h3>}
                    <button
                      className="row flex items-center gap-4"
                      aria-current={i === n}
                      onClick={() => read(i)}
                    >
                      <small>{pad(i)}</small>
                      {page(v, i).title}
                      <small className="ml-auto">
                        {savedSpot && Math.round(savedSpot.progress * 100) + '%'}
                      </small>
                    </button>
                  </div>
                )
              })}
            </>
          )}
          {panel === '切换版本' && <Editions v={v} pick={change} />}
          {panel === '全文搜索' && <Search v={v} read={(i, line) => read(i, { line })} />}
          {panel === '书签' &&
            (marks.length ? (
              marks.map((m, i) => (
                <div className="flex items-center" key={i}>
                  <button className="row" onClick={() => read(m.n, m, m.v)}>
                    <small>
                      {editions[m.v]}　{pad(m.n)}　{page(m.v, m.n).title}
                    </small>
                    <div>{m.quote}</div>
                  </button>
                  <Icon title="删除书签" action={() => toggle(m)}>
                    <Trash2 />
                  </Icon>
                </div>
              ))
            ) : (
              <p>阅读时点击书签图标，收藏当前段落。</p>
            ))}
          {panel === '阅读偏好' && <Preferences prefs={prefs} set={setPrefs} />}
          {panel === '资料与纠错' && (
            <>
              <p className="minor">原稿共 28 章，章节编号与本站略有不同。</p>
              {Object.keys(sources).map((s) => (
                <button
                  className="row"
                  key={s}
                  onClick={() => {
                    select({ name: s, text: sources[s] })
                    open('原文')
                  }}
                >
                  {s}
                </button>
              ))}
              <h3 className="mt-8">纠错与争议 · 分章考据</h3>
              {chapters.map(
                (i) =>
                  page(v, i).research && (
                    <button
                      className="row"
                      key={i}
                      onClick={() => {
                        select({ name: '第 ' + pad(i) + ' 章考据', text: page(v, i).research })
                        open('原文')
                      }}
                    >
                      {pad(i)}　{page(v, i).title}
                    </button>
                  ),
              )}
            </>
          )}
          {['考据', '延伸阅读', '原文'].includes(panel) && (
            <div className="prose" style={style}>
              {panel === '原文' && (
                <button className="mb-6" onClick={() => open('资料与纠错')}>
                  ← 返回资料索引
                </button>
              )}
              <Prose
                text={panel === '原文' ? source.text : panel === '考据' ? research : extra}
                zoom={zoom}
              />
            </div>
          )}
        </Drawer>
      )}
      {atlas &&
        createPortal(
          <Suspense fallback={<div className="shade">正在载入…</div>}>
            <Atlas {...atlas} chapter={far.current} onRead={(i) => read(i)} onClose={close} />
          </Suspense>,
          document.body,
        )}
      {image && (
        <Dialog.Root open onOpenChange={(o) => !o && zoom('')}>
          <Dialog.Portal>
            <Dialog.Content
              aria-describedby={undefined}
              className="viewer"
              onClick={() => zoom('')}
            >
              <Dialog.Title className="sr-only">插图</Dialog.Title>
              <Icon title="关闭图片" action={() => zoom('')}>
                <X />
              </Icon>
              <img
                src={image}
                alt="插图"
                className={large ? 'large' : ''}
                onClick={(e) => {
                  e.stopPropagation()
                  enlarge(!large)
                }}
              />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')
