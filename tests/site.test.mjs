import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync } from 'node:fs'

const site = new URL('../public/', import.meta.url)
const read = name => readFileSync(new URL(name, site), 'utf8')
const home = read('index.html')

test('Dew source, setup and support stay available before release', () => {
  const repo = 'https://github.com/SwastikMethi/Dew'
  for (const path of ['', '/blob/main/clients/windows/README.md#terra-bar-with-local-speech', '/issues']) {
    assert.ok(home.includes(`href="${repo}${path}"`), path)
  }
  assert.equal(home.match(/data-open="download"/g)?.length, 2)
  assert.match(read('dew.js'), /Dew is coming to Windows/)
  assert.doesNotMatch(home + read('dew.js'), /\/releases\/|install\.sh|\.zip/i)
})

test('both entry points use local assets and simulated demos', () => {
  for (const name of readdirSync(site)) {
    if (!/\.(html|js|css)$/.test(name)) continue
    const source = read(name)
    assert.doesNotMatch(source, /getUserMedia|getDisplayMedia|new WebSocket|\bfetch\s*\(/, name)
    for (const [, link, media] of source.matchAll(/(?:src|href)="\.\/([^"#?]+)"|\b(media\/[\w.-]+\.\w+)/g)) {
      const file = link || media
      assert.ok(statSync(new URL(file, site)).size, file)
    }
  }
  assert.match(home, /data-style="ripple"/)
  assert.doesNotMatch(home, /midnight|editorial|id="compare"/)
  assert.match(read('app.html'), /id="shell"/)
})

