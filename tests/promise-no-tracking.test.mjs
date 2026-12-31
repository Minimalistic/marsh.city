// The check behind PROMISES.md: "Visits are counted without cookies or an ID
// that follows you." tests/promises.test.mjs breaks it on purpose.
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { everyPage, filesUnder, launch, read, sitePages, skip, visitor, eachOf, isFont, COUNT_HOST, SITE } from './promise-site.mjs'

let browser
before(async () => { if (!skip) browser = await launch() })
after(() => browser?.close())

test('each page sends one count holding only its address and the linking site, the same for every visitor and visit', { skip }, async () => {
  const pages = sitePages()
  if (everyPage) assert.ok(pages.length > 10, 'the site pages were found')
  const problems = []
  await eachOf(pages, async (path) => {
    const seen = []
    for (const who of ['first visitor', 'second visitor']) {
      const { context, sent, leave, counts } = await visitor(browser)
      for (const visit of ['first visit', 'second visit']) {
        const page = await context.newPage()
        const before = counts().length
        await page.goto(`${SITE}${path}?utm_id=abc#part`, { waitUntil: 'load', referer: 'https://www.example.com/feed?user=7' })
        // Stay a moment, scroll, click and leave: none of that is counted either.
        await page.evaluate(() => {
          scrollTo(0, document.body.scrollHeight)
          document.body.click()
          window.dispatchEvent(new Event('pagehide'))
          document.dispatchEvent(new Event('visibilitychange'))
        })
        await page.waitForTimeout(150)
        const mine = counts().slice(before)
        if (mine.length !== 1) problems.push(`${path}: ${mine.length} counts on the ${visit} of the ${who}`)
        for (const c of mine) {
          seen.push(c.url)
          if (c.cookie) problems.push(`${path}: a cookie went with the count`)
          if (c.body) problems.push(`${path}: the count carried extra data: ${c.body}`)
        }
        await page.close()
      }
      // Anything else a page contacts: the drawing library the privacy page names, and fonts.
      for (const r of sent) if (r.host !== COUNT_HOST && r.host !== 'cdn.jsdelivr.net' && !isFont(r)) problems.push(`${path}: contacted ${r.url}`)
      const cookies = (await context.cookies()).filter((c) => c.name !== 'planted')
      if (cookies.length) problems.push(`${path}: set cookies ${cookies.map((c) => c.name)}`)
      await leave()
    }
    const wanted = `https://${COUNT_HOST}/count?${new URLSearchParams({ p: path, r: 'https://www.example.com' })}`
    for (const url of new Set(seen)) if (url !== wanted) problems.push(`${path}: sent ${url}`)
  })
  assert.deepEqual(problems, [])
})

test('nothing in the site or its apps touches cookies', () => {
  const code = [...filesUnder('src'), ...filesUnder('public')].filter((f) => /\.(m?js|astro|mdx?|html)$/.test(f) && !f.includes('/vendor/'))
  assert.deepEqual(code.filter((f) => /document\.cookie|\bcookieStore\b/.test(read(f))), [])
})
