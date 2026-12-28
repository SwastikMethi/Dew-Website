import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync } from 'node:fs'

const site = new URL('../public/', import.meta.url)
const read = name => readFileSync(new URL(name, site), 'utf8')
const home = read('index.html')

test('setup and troubleshooting stay on Dew before and after release', () => {
  for (const id of ['install','troubleshooting']) {
    assert.ok(home.includes(`href="#${id}"`))
    assert.ok(home.includes(`<details id="${id}">`))
  }
  assert.equal(home.match(/data-open="download"/g)?.length, 2)
  assert.match(read('dew.js'), /Dew is coming to Windows/)
  assert.doesNotMatch(home + read('dew.js'), /\/releases\/|install\.sh|\.zip/i)
})

test('both entry points use local assets and simulated demos', () => {
  for (const name of readdirSync(site)) {
    if (!/\.(html|m?js|css)$/.test(name) && name !== '_redirects') continue
    const source = read(name)
    assert.doesNotMatch(source, /github|(?:src|href)=["'](?:https?:)?\/\//i, name)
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

