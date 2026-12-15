import { vosChangelog } from './scripts/vos-changelog/vos-changelog-vite.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BACKEND = process.env.VITE_COACH_API_URL || 'http://127.0.0.1:9150'

// Vite 8 / Rolldown appends a content-hash to the `__VITE_PRELOAD__` marker
// (`__VITE_PRELOAD__50b3…`). Vite's import-analysis then replaces only the
// 16-char marker, leaving `[]50b3…` — invalid JS (black screen, same as vos-6pack).
// Preventive: React.lazy chunks + future Capacitor lazy `import('./web')`.
function fixRolldownPreloadMarker() {
  return {
    name: 'fix-rolldown-preload-marker',
    renderChunk(code) {
      if (!code.includes('__VITE_PRELOAD__')) return null
      const next = code.replace(/__VITE_PRELOAD__[a-f\d]{8,}/g, '__VITE_PRELOAD__')
      return next === code ? null : { code: next, map: null }
    },
  }
}

export default defineConfig(({ command, mode }) => ({
  define: { __RELAX_CLOUD__: JSON.stringify(command === 'build' && mode !== 'local') },
  // Tailscale Serve/Funnel mounts this dev server beneath /relax/. Vite's
  // injected HMR client must use that prefix too; production builds stay
  // relative so the Firebase PWA remains mountable under any path.
  base: command === 'serve' ? '/relax/' : './',
  resolve: {
    alias: {
      // Standalone-Default: API wird von Coach :9150 bereitgestellt. Im vitalos-Firebase-Build biegt
      // die Shell '@db' auf shell/db/relax.js → firestore/sessions.js um.
      '@db': resolve(__dirname, command === 'build' && mode !== 'local' ? 'src/lib/db/index.firestore.js' : 'src/lib/db/index.js'),
    },
  },
  plugins: [vosChangelog({ appId: 'relax', appName: 'Entspannungstrainer', accent: '#fb923c' }),
    {
      name: 'relax-strip-dev-entry-from-build-html',
      apply: 'build',
      // order: 'post' ist Pflicht — ohne das läuft der Hook VOR Vite's
      // eigenem internen Entry-Scan (vite:build-html) und der Script-Tag
      // ist beim Bundlen schon weg. Ergebnis: Rollup findet main.jsx nie
      // als Entry, das Bundle enthält nur noch den PWA-Registration-Stub
      // (711 Bytes statt der echten App). Erst mit 'post' greift die
      // Entfernung nur noch auf das fertig geschriebene HTML.
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          return html.replace(
            /\s*<script type="module"[^>]*src="[^"]*\/main\.[jt]sx?"[^>]*><\/script>\s*/u,
            '\n'
          )
        },
      },
    },
    react(),
    fixRolldownPreloadMarker(),
    // PWA nach dem habits-Muster: workbox precached mit Content-Hashes,
    // ersetzt public/sw.js (relax-v2, manuell versioniert → archive/).
    VitePWA({
      base: './',
      scope: './',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: {
        name: 'Entspannungstrainer — Präventiver Vitaltrainer',
        short_name: 'Entspannung',
        description: 'Lern- und Praxisbegleiter für das Entspannungstrainer-Modul der Präventiven Vitaltrainer-Ausbildung.',
        lang: 'de',
        theme_color: '#1e1e2e',
        background_color: '#1e1e2e',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        importScripts: ['./meditation-reminder.js'],
        globPatterns: [],
        // glob misses all wildcard matches in the current toolchain. Enumerate
        // the emitted files so lazy views and index.html really work offline.
        manifestTransforms: [async entries => {
          const directory = resolve(__dirname, 'dist')
          const files = readdirSync(directory, { recursive: true })
            .filter(file => /\.(js|css|html|ico|png|svg|woff2)$/.test(file) && !/^(sw\.js|workbox-)/.test(file))
            .map(file => ({ url: file.replaceAll('\\', '/'), revision: createHash('sha256').update(readFileSync(resolve(directory, file))).digest('hex') }))
          if (!files.some(file => file.url === 'index.html') || !files.some(file => file.url.startsWith('assets/') && file.url.endsWith('.js'))) throw new Error('Incomplete offline app: missing HTML or JavaScript')
          return { manifest: [...new Map([...entries, ...files].map(entry => [entry.url, entry])).values()], warnings: [] }
        }],
        navigateFallback: './index.html',
        navigateFallbackDenylist: [/^\/api/, /^\/relax-api/, /^\/session/, /^\/journal/, /^\/stats/, /^\/techniques/, /^\/export/, /^\/theme/, /^\/health/],
      },
    }),
  ],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    allowedHosts: ['ideapad.tail7a15d6.ts.net'],
    proxy: {
      '/relax-api': { target: BACKEND },
      '/api': { target: BACKEND, rewrite: (path) => '/api/relax' + path },
      '/session':   { target: BACKEND, rewrite: (path) => '/relax-api' + path },
      '/journal':   { target: BACKEND, rewrite: (path) => '/relax-api' + path },
      '/stats':     { target: BACKEND, rewrite: (path) => '/relax-api' + path },
      '/techniques': { target: BACKEND, rewrite: (path) => '/relax-api' + path },
      '/export':    { target: BACKEND, rewrite: (path) => '/relax-api' + path },
      '/theme':     { target: BACKEND, rewrite: (path) => '/relax-api' + path },
      '/health':    { target: BACKEND, rewrite: (path) => '/relax-api' + path },
    }
  },
  build: {
    outDir: 'dist',
  }
}))
