import { useLayoutEffect, useState, useRef } from 'react'
import { versions, type Edition, pad } from './library'
export const defaults = { size: 20, width: 710, spacing: 2, font: '宋体', theme: '夜幕' }
export type Spot = { v: Edition; n: number; line: number; offset: number; progress: number }
export type Mark = Spot & { quote: string }
export function saved<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('lore:' + key) || 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function save(key: string, data: unknown) {
  try {
    localStorage.setItem('lore:' + key, JSON.stringify(data))
  } catch {
    document.body.dataset.storage = 'failed'
  }
}
function route(): Spot {
  const [, version, chapter, line] = location.hash.split('/')
  const v = versions.find((s) => s === version) || saved<Edition>('edition', 'standard')
  const n = Number(chapter)
  return {
    v: versions.includes(v) ? v : 'standard',
    n: Number.isInteger(n) && n > 0 && n <= 30 ? n : 0,
    line: Number(line) || 0,
    offset: 0,
    progress: 0,
    ...history.state?.spot,
  }
}
export function useReader() {
  const [current, set] = useState(route)
  const [hidden, hide] = useState(false)
  const [progress, update] = useState(current.progress)
  const root = useRef<HTMLElement>(null)
  const spot = useRef(current)
  const [initialFar] = useState(() => saved('far', 1))
  const far = useRef(initialFar)
  function go(v: Edition, n: number, target: Partial<Spot> = {}) {
    const next = { line: 0, offset: 0, progress: 0, ...target, v, n }
    history.replaceState({ spot: spot.current }, '')
    history.pushState(
      { spot: next },
      '',
      '#/' + v + (n ? '/' + pad(n) + (next.line ? '/' + next.line : '') : ''),
    )
    set(next)
  }
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    const back = () => set(route())
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])
  useLayoutEffect(() => {
    const el = root.current!
    const { v, n } = current
    save('edition', v)
    spot.current = current
    hide(false)
    update(current.progress)
    if (!n || !el.querySelector('[data-line]')) {
      el.scrollTop = 0
      return
    }
    far.current = Math.max(far.current, n)
    save('far', far.current)
    const blocks = Array.from(el.querySelectorAll<HTMLElement>('[data-line]'))
    let measuredHeight = 0,
      prev = 0,
      frame = 0,
      timer = 0
    const restore = ({ line, offset }: Spot) => {
      const block = blocks.findLast((b) => Number(b.dataset.line) <= line)
      el.scrollTop = block
        ? el.scrollTop + block.getBoundingClientRect().top - 98 + offset * block.offsetHeight
        : offset
      measuredHeight = el.scrollHeight
      prev = el.scrollTop
    }
    function record() {
      // A pending scroll frame can run before ResizeObserver after a layout change.
      if (measuredHeight !== el.scrollHeight) restore(spot.current)
      const y = el.scrollTop
      const block = blocks.findLast((b) => b.getBoundingClientRect().top <= 99)
      const progress = Math.min(1, y / Math.max(1, el.scrollHeight - el.clientHeight))
      const next = {
        v,
        n,
        line: Number(block?.dataset.line) || 0,
        offset: block ? (98 - block.getBoundingClientRect().top) / block.offsetHeight : y,
        progress,
      }
      spot.current = next
      update(progress)
      // scrollend can fire before the last animation frame. Persist the measured value.
      window.clearTimeout(timer)
      timer = window.setTimeout(persist, 90)
      if (Math.abs(y - prev) > 6 || y < 70) {
        hide(y > 90 && y > prev && progress < 0.998)
        prev = y
      }
    }
    function scroll() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(record)
    }
    function storePosition() {
      save('last:' + v, spot.current)
      save(v + n, spot.current)
    }
    function persist() {
      storePosition()
      history.replaceState({ spot: spot.current }, '')
    }
    restore(current)
    record()
    // Reflow after font loading, rotation or preferences should preserve the top paragraph.
    const resize = new ResizeObserver(() => {
      restore(spot.current)
      record()
    })
    resize.observe(el)
    resize.observe(el.querySelector('article')!)

    el.addEventListener('scroll', scroll)
    storePosition()
    window.addEventListener('pagehide', persist)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      el.removeEventListener('scroll', scroll)
      window.clearTimeout(timer)
      storePosition()
      window.removeEventListener('pagehide', persist)
    }
  }, [current])
  return { current, root, hidden, hide, progress, go, spot, far }
}
