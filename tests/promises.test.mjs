// Proves PROMISES.md's checks can fail. Each entry breaks a promise in one way
// inside a throwaway copy of the site; its check has to go red there, and has
// to pass on an untouched copy, or a red one would mean nothing.
// Needs `npm run build` first; `npm test` does both.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const skip = (!existsSync(join(root, 'dist', 'index.html')) && 'run `npm run build` first')
  || (Boolean(process.env.SANDBOX_RUNTIME) && 'Claude Code sandbox blocks the browser; rerun unsandboxed (CI runs it)')

// The built home page and apps are edited directly, so no breaker needs a rebuild.
const inHead = (file, script) => ({ file, find: '</head>', replace: `<script>${script}</script></head>` })
const COUNT = 'https://marshcity.goatcounter.com/count'
const BREAKERS = {
  'tests/promise-no-tracking.test.mjs': [
    { name: 'a page sets a cookie', edits: [inHead('dist/index.html', "document.cookie = 'v=1; max-age=999'")] },
    { name: 'the count carries an ID kept in the browser', edits: [inHead('dist/index.html', "const b = navigator.sendBeacon.bind(navigator); localStorage.v ??= Math.random(); navigator.sendBeacon = (u) => b(u + '&s=' + localStorage.v)")] },
    { name: 'the count carries extra data', edits: [inHead('dist/index.html', "const b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u) => b(u, screen.width + 'x' + screen.height)")] },
    { name: 'a second count goes out', edits: [inHead('dist/index.html', `navigator.sendBeacon('${COUNT}?p=/')`)] },
    { name: 'a page elsewhere on the site is counted differently', edits: [inHead('dist/privacy/index.html', `fetch('${COUNT}?p=/privacy/&t=' + Date.now(), { mode: 'no-cors' })`)] },
    { name: 'the counter also reports leaving the page', edits: [inHead('dist/index.html', `addEventListener('pagehide', () => navigator.sendBeacon('${COUNT}?p=left&e=true'))`)] },
    { name: 'a page loads a second counting service', edits: [{ file: 'dist/index.html', find: '</head>', replace: '<script src="https://cdn.usefathom.com/script.js"></script></head>' }] },
    { name: 'an app keeps a cookie', edits: [{ file: 'public/driftglass/index.html', find: '</body>', replace: "<script>document.cookie = 'seen=1'</script></body>" }] },
  ],
  'tests/promise-apps-uncounted.test.mjs': [
    { name: 'an app counts being opened', edits: [inHead('dist/driftglass/index.html', `fetch('${COUNT}?p=/driftglass/', { mode: 'no-cors' })`)] },
    { name: 'an app counts a key press, to a host put together as it runs', edits: [inHead('dist/driftglass/index.html', "addEventListener('keydown', () => fetch('https://' + ['stats', 'example', 'com'].join('.') + '/k', { mode: 'no-cors' }))")] },
    { name: 'an app reports use by sending the page elsewhere', edits: [inHead('dist/driftglass/index.html', "addEventListener('keydown', (e) => { location.href = 'https://stats.example.com/?k=' + e.key })")] },
    { name: 'an app reports use inside an address on this site', edits: [inHead('dist/driftglass/index.html', "addEventListener('keydown', (e) => fetch('/x?k=' + e.key))")] },
    { name: 'an app reports when someone leaves', edits: [inHead('dist/dungeon/index.html', "addEventListener('pagehide', () => fetch('/api/used', { method: 'POST', keepalive: true, body: 'x' }))")] },
    { name: 'a toy on a site page counts clicks', edits: [inHead('dist/playground/tadpole-pond/index.html', `addEventListener('click', () => fetch('${COUNT}?p=/playground/tadpole-pond/&e=true', { mode: 'no-cors' }))`)] },
    { name: 'an app calls the page counter from deep in its code', edits: [{ file: 'public/dungeon/ui/api.js', find: 'export const API_BASE="/api"', replace: 'navigator.sendBeacon("/x");export const API_BASE="/api"' }] },
    { name: 'a toy reports a named event to the counter', edits: [inHead('dist/playground/tadpole-pond/index.html', `addEventListener('click', () => fetch('${COUNT}?p=tadpole-made&e=true', { mode: 'no-cors' }))`)] },
    { name: 'an embedded toy reports being used', edits: [inHead('dist/embed/the-shallows/index.html', "addEventListener('click', () => fetch('https://stats.example.com/e', { mode: 'no-cors' }))")] },
    { name: 'a font request carries the words typed', edits: [inHead('dist/driftglass/index.html', "addEventListener('keydown', (e) => fetch('https://fonts.googleapis.com/css2?family=Inter&text=' + e.key, { mode: 'no-cors' }))")] },
    { name: 'an export is reported from deep in an app', edits: [{ file: 'public/particul8/export.js', find: null, replace: "export const done = () => fetch('https://stats.example.com/done', { method: 'POST' })\n" }] },
    { name: 'an app loads a tracking service', edits: [{ file: 'public/particul8/common.js', find: null, replace: "import('https://plausible.io/js/script.js')\n" }] },
    { name: 'a site script starts using the counter', edits: [{ file: 'src/scripts/lqip.js', find: null, replace: "import { sendCount } from './count.js'\n" }] },
    { name: 'the dungeon becomes the build that saves runs to a server', edits: [{ file: 'public/dungeon/edition.js', find: 'SOLO=true', replace: 'SOLO=false' }] },
  ],
}

function promises() {
  const lines = readFileSync(join(root, 'PROMISES.md'), 'utf8').split('\n').filter((l) => l.startsWith('- '))
  return lines.map((line) => {
    const m = line.match(/^- (.+?) · why: (.+?) · check: test:(\S+)$/)
    assert.ok(m, `a promise line that can't be read: ${line}`)
    return m[3]
  })
}

// Runs one check against a copy of the site with a breaker applied, or none.
async function run(check, breaker) {
  const dir = mkdtempSync(join(tmpdir(), 'marsh-promise-'))
  try {
    for (const part of ['src', 'public', 'dist']) cpSync(join(root, part), join(dir, part), { recursive: true })
    for (const { file, find, replace } of breaker?.edits ?? []) {
      const text = readFileSync(join(dir, file), 'utf8')
      if (find !== null) assert.equal(text.split(find).length, 2, `"${find}" has to be in ${file} exactly once`)
      writeFileSync(join(dir, file), find === null ? replace + text : text.replace(find, () => replace))
    }
    const env = { ...process.env, PROMISE_ROOT: dir }
    // A break in a built page needs only that page opened; one in the source needs none.
    if (breaker) env.PROMISE_PAGES = breaker.edits.map((e) => e.file).filter((f) => f.startsWith('dist/')).map((f) => f.slice(4).replace(/index\.html$/, '')).join(',')
    delete env.NODE_TEST_CONTEXT
    return await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ['--test', join(root, check)], { env })
      let out = ''
      child.stdout.on('data', (d) => { out += d })
      child.stderr.on('data', (d) => { out += d })
      child.on('error', reject)
      child.on('close', (code) => resolve({ ok: code === 0, out: out.slice(-2500) }))
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('every promise names a check that exists and has breakers', () => {
  const checks = promises()
  assert.ok(checks.length > 0)
  for (const check of checks) {
    assert.ok(existsSync(join(root, check)), check)
    assert.ok(BREAKERS[check]?.length > 0, `${check} has no breakers`)
  }
})

for (const [check, breakers] of Object.entries(BREAKERS)) {
  test(`${check} passes on an untouched copy`, { skip }, async () => {
    const { ok, out } = await run(check)
    assert.ok(ok, out)
  })
  for (const breaker of breakers) {
    test(`${check} fails when ${breaker.name}`, { skip }, async () => {
      const { ok, out } = await run(check, breaker)
      assert.equal(ok, false)
      assert.match(out, /AssertionError/, `it failed for another reason:\n${out}`)
    })
  }
}
