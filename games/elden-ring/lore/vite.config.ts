import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, cpSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'

export default defineConfig({
  build: {
    copyPublicDir: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('.md?raw')) {
            return id.match(/\/content\/(brief|standard|complete|extra)\//)?.[1] || 'references'
          }
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
        },
      },
    },
  },
  server: { host: '0.0.0.0', fs: { allow: [process.cwd(), resolve('../guides/交界地往事/原稿')] } },
  preview: { host: '0.0.0.0' },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'offline-library',
      apply: 'build',
      writeBundle({ dir: output }) {
        if (!output) return
        // Art preparation can leave hundreds of MB of scratch files under public.
        for (const dir of ['public', 'art']) {
          if (existsSync(dir))
            cpSync(dir, dir === 'public' ? output : resolve(output, 'art'), {
              recursive: true,
              filter: (file) =>
                !file.endsWith('.py') && !file.split(/[\\/]/).some((part) => part.startsWith('.')),
            })
        }
        const urls = readdirSync(output, { recursive: true, withFileTypes: true })
          .filter((f) => f.isFile() && f.name !== 'sw.js')
          .map((f) =>
            encodeURI(
              resolve(f.parentPath, f.name).slice(resolve(output).length).split('\\').join('/'),
            ),
          )
        writeFileSync(
          resolve(output, 'sw.js'),
          `
 const id='er-lore-${randomUUID()}'
 self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(${JSON.stringify(urls)})).then(()=>self.skipWaiting())))
 self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('er-lore-')&&k!==id).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
 self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET') return
 e.respondWith(caches.open(id).then(c=>c.match(u.pathname==='/'?'/index.html':u.pathname)).then(r=>r||fetch(e.request)))
 })
 `,
        )
      },
    },
  ],
})
