import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync } from 'node:fs'

const site = new URL('../public/', import.meta.url)
const read = name => readFileSync(new URL(name, site), 'utf8')
const home = read('index.html')

test('remote providers require a simulated connection in setup and settings', () => {
  const events = read('events.js').split('document.addEventListener')[0]
  for (const action of ['connect-next', 'activate']) for (const i of [0, 1, 2]) {
    const dialog = { replaceChildren() {}, showModal() { this.open = true }, close() { this.open = false } }
    const demo = runInNewContext(read('app.js') + '\n' + events + `
      chosen = ${i}
      go = page => screenId = page
      redraw = () => {}
      ;({ actions, prefs, get page() { return screenId } })
    `, { document: { querySelector: () => dialog }, icons: {}, matchMedia: () => ({}),
      runActions: {}, launch() {}, restoreApp() {}, minimize() {} })
    const { actions, prefs } = demo
    actions[action](i)
    assert.equal(dialog.open, true)
    assert.ok(dialog.innerHTML.includes(`data-do="linked" data-id="${i}"`))
    assert.equal(prefs.active, null)
    actions.linked(i)
    assert.ok(prefs.accounts.includes(i))
    assert.equal(dialog.open, false)
    if (action === 'activate') assert.equal(prefs.active, i)
    else assert.equal(demo.page, 'planner')
  }
})

test('both policies are reachable from setup and the footer without a download', () => {
  const setup = home.match(/<details id="install">([\s\S]*?)<\/details>/)[1]
  const footer = home.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)[1]
  for (const path of ['privacy', 'code-signing']) {
    for (const section of [setup, footer]) assert.ok(section.includes(`href="/${path}"`))
    assert.match(read(path + '.html'), /<h1>[^<]+ policy<\/h1>/)
  }
  assert.match(home, /href="\/privacy#feedback"/)
  assert.match(read('privacy.html'), /id="feedback"/)
  assert.match(read('code-signing.html'), /href="\/privacy"/)
})

test('setup and troubleshooting stay on Dew before and after release', () => {
  for (const id of ['install','troubleshooting']) {
    assert.ok(home.includes(`href="#${id}"`))
    assert.ok(home.includes(`<details id="${id}">`))
  }
  assert.equal(home.match(/data-open="download"/g)?.length, 2)
  for (const button of ['hero','setup']) assert.ok(home.includes(`data-open="download" data-button="${button}"`))
  assert.match(home, /href="\/privacy#counts"/)
  assert.match(read('privacy.html'), /id="counts"/)
  assert.ok(read('download.js').includes('link.href = installerUrl(tag)'))
  assert.match(read('dew.js'), /Dew is coming to Windows/)
  assert.doesNotMatch(home + read('dew.js'), /\/releases\/|install\.sh|\.zip/i)
})

test('both entry points use local assets and simulated demos', () => {
  for (const name of readdirSync(site)) {
    if (!/\.(html|m?js|css)$/.test(name) && name !== '_redirects') continue
    const source = read(name)
    const checked = name === 'installer.mjs' ? source.replace('https://github.com/SwastikMethi/Dew/releases/download/', '') :
      name === 'privacy.html' ? source.replace('GitHub serves installer downloads.', '') : source
    assert.doesNotMatch(checked, /github|(?:src|href)=["'](?:https?:)?\/\//i, name)
    const local = name === 'feedback.js' ? source.replace("fetch('/feedback',", '') : source
    assert.doesNotMatch(local, /getUserMedia|getDisplayMedia|new WebSocket|\bfetch\s*\(/, name)
    for (const [, link, media] of source.matchAll(/(?:src|href)="\.\/([^"#?]+)"|\b(media\/[\w.-]+\.\w+)/g)) {
      const file = link || media
      assert.ok(statSync(new URL(file, site)).size, file)
    }
  }
  assert.match(home, /data-style="ripple"/)
  assert.doesNotMatch(home, /midnight|editorial|id="compare"/)
  assert.match(read('app.html'), /id="shell"/)
})

