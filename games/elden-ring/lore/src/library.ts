import { lazy } from 'react'
import credits from '../public/art/credits.md?raw'
import names from '../atlas/names.json'
import original from '../../guides/交界地往事/原稿/世界史.md?raw'
import audit from '../../guides/交界地往事/原稿/核查索引.md?raw'

export const editions = { brief: '速览版', standard: '故事版', complete: '完整版' }
export type Edition = keyof typeof editions
export const versions = Object.keys(editions) as Edition[]
export const chapters = Array.from({ length: 30 }, (_, i) => i + 1)
export const pad = (n: number) => String(n).padStart(2, '0')
const files = import.meta.glob<string>(
  ['../content/{brief,standard,complete,extra}/*.md', '../research/*.md'],
  { eager: true, query: '?raw', import: 'default' },
)
export function page(v: Edition, n: number) {
  const id = pad(n)
  const raw = files['../content/' + v + '/' + id + '.md']?.trim() || ''
  const [heading, ...lines] = raw.split(/\r?\n/)
  return {
    title: heading.replace(/^#\s+/, '') || '待收录',
    body: lines.join('\n').trim(),
    research: files['../research/' + id + '.md'],
    extra: files['../content/extra/' + id + '.md'],
  }
}
const audiences = {
  brief: '想快速理清大事脉络',
  standard: '想跟着故事读懂交界地',
  complete: '想细读人物与历史细节',
}
export function editionNote(v: Edition) {
  const words = chapters.reduce((sum, n) => {
    const prose = page(v, n).body.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    return sum + (prose.match(/[\p{L}\p{N}]/gu)?.length ?? 0)
  }, 0)
  return audiences[v] + '　·　约 ' + Math.ceil(words / 300) + ' 分钟'
}
export const volumes = [
  { start: 1, name: '卷一 · 黄金之前' },
  { start: 6, name: '卷二 · 王朝与王族' },
  { start: 11, name: '卷三 · 黑刀与破碎' },
  { start: 17, name: '卷四 · 褪色者归来' },
  { start: 24, name: '卷五 · 黄金树幽影' },
  { start: 28, name: '卷六 · 最后的王' },
]
export const volumeFor = (n: number) => volumes.findLast((vol) => vol.start <= n)!
const indexes = import.meta.glob<string>(
  ['../research/*.md', '!../research/[0-9][0-9].md', '../content/*.md'],
  { eager: true, query: '?raw', import: 'default' },
)
export const sources: Record<string, string> = {
  '原稿 · 世界史': original.replace(/^---[\s\S]*?---/, '').trim(),
  '原稿 · 核查索引': audit,
  原作图源与配图说明: credits,
  ...Object.fromEntries(
    Object.entries(indexes).map(([k, v]) => [k.split('/').pop()!.slice(0, -3), v]),
  ),
}
export const tabs = ['人物', '年表', '地图'] as const
export type Tab = (typeof tabs)[number]
export const Atlas = lazy(() => import('../atlas/Atlas'))
export const people = new Set(names.filter(Boolean).sort((a, b) => b.length - a.length))
export const pattern = people.size
  ? new RegExp(
      '(' + [...people].map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')',
      'g',
    )
  : null
