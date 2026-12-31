// The check behind PROMISES.md: "Nothing you do inside the apps on this site is
// counted." It opens each app and uses it: presses its buttons, keys and
// controls. tests/promises.test.mjs breaks it on purpose.
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { appPages, eachOf, everyPage, filesUnder, isFont, launch, read, sitePages, skip, visitor, SITE } from './promise-site.mjs'

let browser
before(async () => { if (!skip) browser = await launch() })
after(() => browser?.close())

async function use(page) {
  await page.mouse.move(200, 200)
  await page.mouse.click(300, 300).catch(() => {})
  for (const key of ['Enter', 'Space', 'ArrowRight', 'ArrowUp', 'a', 'Escape']) await page.keyboard.press(key)
  // Pressed from inside the page, so one covered by another still gets pressed.
  // Hidden ones aren't: nobody can use them.
  await page.evaluate(() => {
    for (const el of [...document.querySelectorAll('button, [role="button"], input, select, summary')].filter((el) => el.checkVisibility()).slice(0, 60)) {
      try {
        el.dispatchEvent(new Event('input', { bubbles: true }))
        el.dispatchEvent(new Event('change', { bubbles: true }))
        if (!['file', 'color'].includes(el.type)) el.click()
      } catch { /* one control failing doesn't stop the rest */ }
    }
  })
  await page.waitForTimeout(400)
}

test('using an app sends nothing out', { skip }, async () => {
  const apps = [...appPages(), ...sitePages().filter((p) => /^\/playground\/./.test(p))]
  if (everyPage) for (const known of ['/driftglass/', '/dungeon/']) assert.ok(apps.includes(known), `${known} was found`)
  const problems = []
  await eachOf(apps, async (path) => {
    const { context, sent, stay, leave, counts } = await visitor(browser)
    context.on('page', (p) => p.on('dialog', (d) => d.dismiss().catch(() => {})))
    const page = await context.newPage()
    await page.goto(SITE + path, { waitUntil: 'load' })
    await page.waitForTimeout(300)
    const site = path.startsWith('/playground/')
    if (counts().length > (site ? 1 : 0)) problems.push(`${path}: opening it was counted`)
    const opened = sent.length
    stay()
    await use(page)
    // Leaving is when a page usually reports what was done in it.
    await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); document.dispatchEvent(new Event('visibilitychange')) }).catch(() => {})
    await page.waitForTimeout(150)
    for (const r of sent.slice(opened)) if (!isFont(r)) problems.push(`${path}: using it sent ${r.method} ${r.url}`)
    for (const r of sent.slice(0, opened)) if (!site && !isFont(r)) problems.push(`${path}: opening it sent ${r.method} ${r.url}`)
    await leave()
  })
  assert.deepEqual(problems, [])
})

// Things only seen deep inside an app wouldn't come up above, so the code is read too.
test('only the page counter can count, and only the page layout runs it', () => {
  const code = [...filesUnder('src'), ...filesUnder('public')].filter((f) => /\.(m?js|astro|mdx?|html)$/.test(f))
  const holding = (pattern) => code.filter((f) => pattern.test(read(f))).sort()
  assert.deepEqual(holding(/sendBeacon/), ['src/scripts/count.js'])
  assert.deepEqual(holding(/goatcounter\.com/), ['src/pages/privacy.astro', 'src/scripts/count.js'])
  assert.deepEqual(holding(/scripts\/count\.js|\bsendCount\b/).filter((f) => f !== 'src/pages/privacy.astro'), ['src/layouts/Base.astro', 'src/scripts/count.js'])
  assert.deepEqual(holding(/google-analytics|googletagmanager|\bgtag\(|plausible\.io|umami|posthog|mixpanel|segment\.(io|com)|cloudflareinsights|sentry\.io|new WebSocket|new EventSource|XMLHttpRequest/), [])
})

// Every place an app or script asks for something over the network, by file. A
// new one is added here only after reading it: does it send what someone did?
// All of today's load the site's own files, apart from the dungeon's api.js,
// which its solo build (below) never calls.
const FETCHES = {
  'public/dungeon/main.js': 2,
  'public/dungeon/sw.js': 1,
  'public/dungeon/ui/api.js': 2,
  'public/dungeon/ui/checksui.js': 1,
  'public/particul8/export.js': 1,
  'public/talks/star-2026/deck.html': 1,
  'src/scripts/lqip.js': 1,
}

test('nothing new asks for anything over the network', () => {
  const found = {}
  for (const file of [...filesUnder('src'), ...filesUnder('public')].filter((f) => /\.(m?js|astro|mdx?|html)$/.test(f) && !f.includes('/vendor/'))) {
    const n = [...read(file).matchAll(/\bfetch\((?!\))/g)].length
    if (n) found[file] = n
  }
  assert.deepEqual(found, FETCHES)
})

test('the dungeon game stays the build with no server behind it', () => {
  assert.match(read('public/dungeon/edition.js'), /export const SOLO\s*=\s*true/)
})
