// Run with node scripts/check.mjs from lore, or use an absolute script path.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const ids = Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0'))
const groups = ['brief', 'standard', 'complete', 'extra', 'research']
const errors = [], warnings = [], docs = [], urls = new Set()
const images = new Set(['cover', ...ids].map(id => 'public/art/' + id + '.jpg'))
images.add('public/plates/stars.webp')
const stats = {}
const local = path => resolve(root, path)
const exists = path => statSync(local(path), { throwIfNoEntry: false })?.isFile()
const sha = data => createHash('sha256').update(data).digest('hex')

function inspect(file, group, id) {
  if (!exists(file)) return
  let body = readFileSync(local(file), 'utf8').trim()
  if (!/^#\s+\S/.test(body)) warnings.push(file + ' 缺一级标题')
  let count = 0
  function link(target, image = false) {
    try {
      if (/^https?:\/\//i.test(target)) {
        const url = new URL(target)
        if (image) warnings.push(file + ' 外部图无法离线显示 ' + target)
        else { urls.add(url.href); count++ }
        return
      }
      if (/^(?:\w+:|\/\/)/.test(target) || !target) throw Error()
      if (target.startsWith('#')) return
      const path = decodeURIComponent(target.split(/[?#]/)[0])
      const dest = relative(root, path.startsWith('/') ? local('public' + path) : resolve(root, dirname(file), path))
      if (dest.startsWith('..')) throw Error()
      if (image) images.add(dest)
      else if (!exists(dest)) warnings.push(file + ' 本地链接待核 ' + target)
    } catch { errors.push(file + ' 无效地址 ' + target) }
  }
  // Project convention: inline Markdown links, including one level of URL parentheses.
  body = body.replace(/(!?)\[([^\]\n]*)\]\(\s*((?:[^()\s]|\([^()\s]*\))*)(?:\s+"[^"]*")?\s*\)/g,
    (_, bang, label, target) => { link(target, !!bang); return bang ? '' : label })
  if (/\]\(/.test(body)) warnings.push(file + ' 有未解析的链接')
  body = body.replace(/https?:\/\/[^\s<>\u3000-\u303f，。；！？）]+/gi, url => { link(url); return '' })
  const plain = body.replace(/^#+ .*$/gm, '').replace(/[^\p{L}\p{N}]/gu, '')
  const length = [...plain].length
  if (!length) errors.push(file + ' 正文为空')
  if (group === 'research' && !count) warnings.push(file + ' 无外部引用')
  docs.push({ file, plain, length, count, group, id })
  return { length, count }
}

for (const group of groups) {
  const folder = group === 'research' ? group : 'content/' + group
  stats[group] = ids.map(id => inspect(folder + '/' + id + '.md', group, id))
  const missing = ids.filter((_, i) => !stats[group][i])
  if (missing.length) errors.push(folder + ' 缺章 ' + missing.join(' '))
}
for (const file of statSync(local('research'), {throwIfNoEntry:false}) ? readdirSync(local('research')) : []) {
  if (/\.md$/.test(file) && !/^\d\d\.md$/.test(file)) inspect('research/' + file, 'research')
}
console.log('章号  ' + groups.join('  ') + '  （字数/外链次数）')
for (const [i, id] of ids.entries()) {
  const row = groups.map(g => stats[g][i])
  console.log(id, ...row.map(v => (v ? v.length + '/' + v.count : '-').padStart(9)))
  const [b, s, c] = row
  if (b && s && c && !(b.length < s.length && s.length < c.length)) warnings.push(id + ' 三版字数未递增')
}
for (const group of groups) {
  const pages = stats[group].filter(Boolean)
  console.log(group, pages.length + '/30', pages.reduce((a,v)=>a+v.length,0) + ' 字',
    pages.reduce((a,v)=>a+v.count,0) + ' 次外链')
}
console.log('含专题共', docs.reduce((a,v)=>a+v.count,0), '次外链，去重', urls.size, '个（离线统计）')

// Compare normalized bodies, including across editions, independent of title and markup.
for (const [i, a] of docs.entries()) {
  a.grams = new Set()
  for (let j = 0; j <= a.plain.length - 8; j++) a.grams.add(a.plain.slice(j,j+8))
  for (const b of docs.slice(0,i)) {
    if (!a.length || !b.length) continue
    const pair = a.file + ' ↔ ' + b.file
    if (a.plain === b.plain) { errors.push('正文重复 ' + pair); continue }
    const [x,y] = a.grams.size < b.grams.size ? [a.grams,b.grams] : [b.grams,a.grams]
    if (x.size < 50 || x.size < y.size * 0.7) continue
    let common = 0
    for (const gram of x) if (y.has(gram)) common++
    const score = 2 * common / (x.size + y.size)
    if (score >= 0.7) warnings.push('正文相似 ' + Math.round(score*100) + '% ' + pair)
  }
}

const hashes = new Map(), files = []
for (const file of images) {
  if (!exists(file)) { errors.push('缺图 ' + file); continue }
  const data = readFileSync(local(file))
  if (!data.length || (/\.jpg$/i.test(file) && (data[0] !== 255 || data[1] !== 216 || data.at(-2) !== 255 || data.at(-1) !== 217)) ||
      (/\.webp$/i.test(file) && data.toString('ascii',8,12) !== 'WEBP')) {
    errors.push('图片异常 ' + file)
    continue
  }
  if (file === 'public/plates/stars.webp' && data.length >= 1048576) errors.push('星图达到或超过 1 MiB')
  files.push(file)
  const hash = sha(data)
  if (hashes.has(hash)) errors.push('图片重复 ' + hashes.get(hash) + ' ↔ ' + file)
  else hashes.set(hash,file)
}
console.log('图片通过基本检查', files.length + '/' + images.size)
// Optional decoding and perceptual comparison. No network or package installation.
if (files.length) {
  const result = spawnSync('python3', ['-c', `
from PIL import Image
import sys
for path in sys.argv[1:]:
    try:
        with Image.open(path) as im:
            im.load()
            p = list(im.convert('L').resize((9,8)).getdata())
            print(''.join(str(int(p[i]>p[i+1])) for i in range(72) if i%9!=8))
    except Exception:
        print('invalid')
`, ...files], { cwd: root, encoding: 'utf8' })
  if (result.status !== 0) warnings.push('未运行解码及近似图比较，请检查 python3 和 Pillow')
  else {
    const bits = result.stdout.trim().split('\n')
    for (const [i, a] of bits.entries()) {
      if (a === 'invalid') { errors.push('解码失败 ' + files[i]); continue }
      for (let j=0; j<i; j++) {
        if (bits[j].length === 64 && [...a].filter((c,k)=>c!==bits[j][k]).length <= 5)
          warnings.push('画面相似 ' + files[j] + ' ↔ ' + files[i])
      }
    }
  }
}
for (const msg of warnings) console.log('复核', msg)
for (const msg of errors) console.log('错误', msg)
console.log(errors.length, '项错误，', warnings.length, '项待复核')
process.exitCode = errors.length ? 1 : 0
