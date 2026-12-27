import * as Dialog from '@radix-ui/react-dialog'
import * as Slider from '@radix-ui/react-slider'
import { X } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { editions, versions, type Edition, page, chapters, pad } from './library'
import { defaults } from './reader'

export function Sigil() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 76"
      width="40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <circle cx="32" cy="33" r="26" />
      <circle cx="32" cy="33" r="23" strokeDasharray="32 4" />
      <path d="M32 0V75M16 70Q32 58 30 43L28 28 18 16M48 70Q32 58 34 43L36 28 46 16M5 33H59M29 37L16 28 12 20M35 37L48 28 52 20M30 46L17 40 10 29M34 46L47 40 54 29M24 71L32 57 40 71M26 9L32 23 38 9" />
    </svg>
  )
}
export function Icon({
  title,
  children,
  action,
}: {
  title: string
  children: ReactNode
  action: () => void
}) {
  return (
    <button className="icon" aria-label={title} title={title} onClick={action}>
      {children}
    </button>
  )
}
export function Drawer({
  title,
  close,
  children,
  wide = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <Dialog.Root open onOpenChange={(o) => !o && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            const input = (e.currentTarget as HTMLElement)?.querySelector('input')
            if (input) {
              e.preventDefault()
              input.focus()
            }
          }}
          className={'drawer ' + (wide ? 'wide' : '')}
        >
          <div className="flex justify-between items-center mb-6">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label="关闭" className="icon">
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Choices({
  options,
  selected,
  pick,
}: {
  options: string[]
  selected: string
  pick: (x: string) => void
}) {
  return (
    <div className="choices">
      {options.map((o) => (
        <button key={o} aria-pressed={selected === o} onClick={() => pick(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}
export function Editions({ v, pick }: { v: Edition; pick: (x: Edition) => void }) {
  return (
    <Choices
      options={Object.values(editions)}
      selected={editions[v]}
      pick={(x) => pick(versions.find((k) => editions[k] === x)!)}
    />
  )
}
export function Preferences({
  prefs,
  set,
}: {
  prefs: typeof defaults
  set: (x: typeof defaults) => void
}) {
  const ranges = [
    ['size', '字号', 15, 32, 1],
    ['width', '版心宽度', 480, 940, 10],
    ['spacing', '行距', 1.5, 2.6, 0.1],
  ] as const
  return (
    <div className="space-y-6">
      <Choices
        options={['夜幕', '羊皮纸', '晨光']}
        selected={prefs.theme}
        pick={(theme) => set({ ...prefs, theme })}
      />
      <Choices
        options={['宋体', '黑体', '楷体']}
        selected={prefs.font}
        pick={(font) => set({ ...prefs, font })}
      />
      {ranges.map(([k, label, min, max, step]) => (
        <div key={k}>
          {label}
          <span className="float-right">{prefs[k]}</span>
          <Slider.Root
            className="slider"
            min={min}
            max={max}
            step={step}
            value={[prefs[k]]}
            onValueChange={([value]) => set({ ...prefs, [k]: value })}
          >
            <Slider.Track className="track">
              <Slider.Range className="range" />
            </Slider.Track>
            <Slider.Thumb className="thumb" aria-label={label} />
          </Slider.Root>
        </div>
      ))}
      <button onClick={() => set(defaults)}>恢复默认</button>
      <p className="minor">← → 翻章　/ 搜索　B 书签　F 全屏　Esc 关闭</p>
    </div>
  )
}
export function Search({ v, read }: { v: Edition; read: (n: number, line: number) => void }) {
  const [q, type] = useState('')
  const term = q.trim().toLowerCase()
  const hits = term
    ? chapters.flatMap((n) => {
        const { title, body } = page(v, n)
        return [title, ...body.split('\n')].flatMap((s, line) => {
          const i = s.toLowerCase().indexOf(term)
          return i < 0
            ? []
            : [
                {
                  n,
                  line,
                  title,
                  before: s.slice(Math.max(i - 28, 0), i),
                  word: s.slice(i, i + term.length),
                  after: s.slice(i + term.length, i + term.length + 40),
                },
              ]
        })
      })
    : []
  return (
    <>
      <input
        type="search"
        aria-label="搜索全文"
        placeholder={'搜索' + editions[v] + '全部章节'}
        value={q}
        onChange={(e) => type(e.target.value)}
      />
      {term && <p className="minor my-4">{hits.length} 处匹配</p>}
      {hits.map((h) => (
        <button key={h.n + '-' + h.line} className="row" onClick={() => read(h.n, h.line)}>
          <small>
            {pad(h.n)}　{h.title}
          </small>
          <div>
            {h.before}
            <mark>{h.word}</mark>
            {h.after}
          </div>
        </button>
      ))}
    </>
  )
}
