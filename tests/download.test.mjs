import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {api, download, installer} from '../lib/release.mjs'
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
const target = 'https://release-assets.githubusercontent.com/test'
function fixture(changes={}, checksums=sums) {
  return async (url, options) => {
    if (url === api + '/tags/' + tag)
      return Response.json({tag_name:tag, draft:false, published_at:'2026-12-01', prerelease:true, assets, ...changes})
    assert.equal(options.redirect, 'manual')
    if (url === api + '/assets/43') return new Response(checksums)
    if (url === api + '/assets/42') return Response.redirect(target)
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

test('only the approved version streams as an attachment without redirect headers', async () => {
  const result = await download(approved, tag, fixture())
  assert.equal(result.status, 200)
  assert.equal(result.headers.get('location'), null)
  assert.equal(result.headers.get('content-disposition'), 'attachment; filename="' + installer + '"')
  assert.equal(await result.text(), bytes)
  for (const release of [null, {...approved, tag:'v0.3.13'}])
    assert.equal((await download(release, tag, fixture())).status, 404)
})

test('bad redirects, unavailable assets and invalid content return local help', async () => {
  for (const response of [Response.redirect('https://example.com/'), new Response(null,{status:404}), new Response('<html>error</html>')]) {
    let requests = 0
    const result = await download(approved, tag, async () => {requests++; return response})
    assert.equal(requests, 1)
    assert.equal(result.status, 502)
    assert.equal(result.headers.get('location'), null)
    assert.match(await result.text(), /href="\/#troubleshooting"/)
  }
})
