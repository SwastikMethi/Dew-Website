import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {installer, installerUrl} from '../public/installer.mjs'
import {api, download, installerAsset} from '../lib/release.mjs'
import {verify} from '../scripts/update-download.mjs'
import current from '../public/windows.mjs'

const tag = 'v0.3.12'
const bytes = 'sample MSI'
const sha256 = createHash('sha256').update(bytes).digest('hex')
const approved = {tag, assetId:42, size:bytes.length, sha256, beta:true}
const sums = sha256 + '  ' + installer + '\n'
const assets = [
  {id:42, name:installer, state:'uploaded', size:bytes.length},
  {id:43, name:'SHA256SUMS', state:'uploaded', size:sums.length}
]
const direct = 'https://github.com/SwastikMethi/Dew/releases/download/v0.3.12/Dew-windows-x64.msi'
const target = 'https://release-assets.githubusercontent.com/test'
function fixture(changes={}, checksums=sums) {
  return async (url, options) => {
    if (url === api + '/tags/' + tag)
      return Response.json({tag_name:tag, draft:false, published_at:'2026-12-01', prerelease:true, assets, ...changes})
    assert.equal(options.redirect, 'manual')
    if (url === api + '/assets/43') return new Response(checksums)
    if (url === direct) return Response.redirect(target)
    assert.equal(String(url), target)
    return new Response(bytes, {headers:{'content-type':'application/octet-stream','content-length':String(bytes.length),'location':target}})
  }
}

test('published beta, stable, numeric version order and retry', async () => {
  assert.deepEqual(await verify(tag, {tag:'v0.3.9'}, fixture()), approved)
  assert.deepEqual(await verify(tag, approved, fixture()), approved)
  assert.equal((await verify(tag, null, fixture({prerelease:false}))).beta, false)
  if (current) {
    assert.match(current.tag, /^v\d+\.\d+\.\d+$/)
    assert.match(current.sha256, /^[a-f0-9]{64}$/)
    assert.ok(Number.isSafeInteger(current.assetId) && current.assetId > 0 && current.size > 0)
  }
})

test('refuse stale, replaced, draft, incomplete or corrupt releases', async () => {
  for (const invalid of ['latest','v1.2','v1.02.3',tag+'/extra','https://example.com'])
    await assert.rejects(verify(invalid, null, fixture()), /Invalid version/)
  await assert.rejects(verify(tag, {tag:'v0.3.13'}, fixture()), /downgrade/)
  await assert.rejects(verify(tag, {...approved,assetId:5}, fixture()), /changed/)
  for (const change of [{draft:true},{tag_name:'v1.0.0'},{assets:assets.slice(1)},{assets:assets.slice(0,1)}])
    await assert.rejects(verify(tag, null, fixture(change)))
  for (const invalid of [sums+sums, sums.replace(sha256,'0'.repeat(64)), sums.replace(installer,'source.zip')])
    await assert.rejects(verify(tag, null, fixture({},invalid)))
})

test('legacy links redirect only the approved version to the direct MSI', () => {
  assert.equal(installerUrl(tag), direct)
  const result = download(approved, tag)
  assert.equal(result.status, 302)
  assert.equal(result.headers.get('location'), direct)
  for (const release of [null, {...approved, tag:'v0.3.13'}]) {
    const missing = download(release, tag)
    assert.equal(missing.status, 404)
    assert.equal(missing.headers.get('location'), null)
  }
})

test('verification identifies failed requests and rejects unsafe redirects and invalid content', async () => {
  await assert.rejects(verify(tag, null, async () => new Response(null,{status:403})), /Release v0.3.12 unavailable .*HTTP 403/)
  for (const [response, reason] of [
    [Response.redirect('https://example.com/'), /Unexpected asset redirect/],
    [new Response(null,{status:404}), /Dew-windows-x64.msi unavailable .*HTTP 404/],
    [new Response(bytes,{headers:{'content-length':String(bytes.length)}}), /Unexpected installer response/]
  ]) {
    let requests = 0
    await assert.rejects(installerAsset(direct, bytes.length, async () => {requests++; return response}), reason)
    assert.equal(requests, 1)
  }
})

test('each download activation counts once without redirecting or waiting', async () => {
  const script = readFileSync(new URL('../public/download.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '')
  const reports = []
  const navigator = {sendBeacon(url, blob) { reports.push([url, blob]) }}
  const buttons = ['hero','setup'].map(button => ({
    dataset:{button}, childNodes:[], parentNode:{after() {}}, replaceWith(link) { this.link = link }
  }))
  const document = {
    querySelectorAll:() => buttons, getElementById:() => ({}),
    createElement:() => ({append() {}, setAttribute() {}, addEventListener(type, fn) { this[type] = fn }})
  }
  runInNewContext(script, {release:null, document, navigator, Blob, installerUrl})
  assert.ok(buttons.every(button => !button.link))
  runInNewContext(script, {release:approved, document, navigator, Blob, installerUrl})
  assert.equal(reports.length, 0)
  for (const {link} of buttons) {
    link.click()
    link.auxclick({button:1})
    link.auxclick({button:2})
  }
  assert.equal(reports.length, 4)
  for (const [index,[url, blob]] of reports.entries()) {
    assert.equal(url, '/metrics')
    assert.equal(blob.type, 'application/json')
    assert.deepEqual(JSON.parse(await blob.text()), {
      event:'download_click', version:'0.3.12', button:index < 2 ? 'hero' : 'setup'
    })
  }
  for (const send of [() => false, () => { throw Error('blocked') }]) {
    navigator.sendBeacon = send
    for (const {link} of buttons) {
      link.click()
      assert.equal(link.href, direct)
    }
  }
})
