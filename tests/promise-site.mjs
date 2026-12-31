// Shared by the two PROMISES.md checks: opens the built site in Chromium as
// https://marsh.city, so the page counter really runs, with every request
// answered from dist/ or dropped. Nothing leaves this machine: requests are
// caught before they're sent, and the browser can't look up any address.
// PROMISE_ROOT lets promises.test.mjs point the checks at a broken copy, and
// PROMISE_PAGES at just the pages it broke, so each break takes seconds.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname, dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

export const ROOT = process.env.PROMISE_ROOT ?? join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
export const SITE = 'https://marsh.city'
export const COUNT_HOST = 'marshcity.goatcounter.com'

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}

export function filesUnder(dir, keep = () => true) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && keep(e.name))
    .map((e) => relative(ROOT, join(e.parentPath, e.name)).split(sep).join('/'))
}
export const read = (path) => readFileSync(join(ROOT, path), 'utf8')

const isRedirect = (html) => /http-equiv=["']refresh["']/i.test(html)
const toUrl = (file, base) => file.slice(base.length).replace(/(^|\/)index\.html$/, '$1')

const only = process.env.PROMISE_PAGES?.split(',')
export const everyPage = !only
const wanted = (path) => !only || only.includes(path)

// Pages built from the site's own layout, and every other page: the apps and the embeds.
export const sitePages = () => filesUnder('dist', (n) => n.endsWith('.html')).filter((f) => read(f).includes('class="site-foot"')).map((f) => toUrl(f, 'dist')).filter(wanted)
export const appPages = () => filesUnder('dist', (n) => n.endsWith('.html')).filter((f) => !read(f).includes('class="site-foot"') && !isRedirect(read(f))).map((f) => toUrl(f, 'dist')).filter(wanted)

function builtFile(pathname) {
  const base = join(DIST, decodeURIComponent(pathname))
  if (!base.startsWith(DIST)) return null
  return [base, join(base, 'index.html'), `${base}.html`].find((p) => existsSync(p) && statSync(p).isFile()) ?? null
}

export const skip = (!existsSync(join(DIST, 'index.html')) && 'run `npm run build` first')
  || (Boolean(process.env.SANDBOX_RUNTIME) && 'Claude Code sandbox blocks the browser; rerun unsandboxed (CI runs it)')

export const launch = () => chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND'] })

// A fresh visitor. sent holds every request that would have left the site,
// and every one to the site that carries something with it.
export async function visitor(browser) {
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const sent = []
  // A press can start a page loading that's still going when the visit ends.
  // Requests cut off by that closing are dropped; any other error still fails.
  let closing = false
  let staying = false // set once an app is open: links in it then lead nowhere, so it keeps being used
  const answer = (handle) => (route) => handle(route).catch((err) => { if (!closing) throw err })
  await context.route('**/*', answer(async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const entry = { url: url.href, host: url.host, method: request.method(), body: request.postData(), cookie: (await request.allHeaders()).cookie ?? '' }
    if (staying && request.isNavigationRequest()) {
      // A plain link is fine to press; one that carries something out is not.
      if (url.search || entry.method !== 'GET') sent.push(entry)
      return route.abort('aborted')
    }
    if (url.origin !== SITE) {
      sent.push(entry)
      return route.fulfill({ status: 200, body: '', headers: { 'set-cookie': 'planted=1' } })
    }
    if (request.method() !== 'GET' || (staying && url.search)) sent.push(entry)
    const file = builtFile(url.pathname)
    if (!file) return route.fulfill({ status: 404, body: 'not found' })
    return route.fulfill({ status: 200, contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) })
  }))
  const leave = () => { closing = true; return context.close() }
  const stay = () => { staying = true }
  return { context, sent, stay, leave, counts: () => sent.filter((r) => r.host === COUNT_HOST) }
}

// Fonts carry nothing about use, as long as the request only names the font:
// Google's own "text" option would send the words being drawn.
export function isFont({ url, method }) {
  const { hostname, searchParams } = new URL(url)
  if (method !== 'GET') return false
  if (hostname === 'fonts.gstatic.com') return true
  return hostname === 'fonts.googleapis.com' && [...searchParams.keys()].every((k) => k === 'family' || k === 'display')
}

// Runs fn over items, a few at a time.
export async function eachOf(items, fn, width = 6) {
  const queue = [...items]
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await fn(queue.shift()) }))
}
