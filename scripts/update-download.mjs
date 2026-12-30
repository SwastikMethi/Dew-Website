import {createHash} from 'node:crypto'
import {writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {api, asset, installerAsset} from '../lib/release.mjs'
import {installer, installerUrl} from '../public/installer.mjs'
import current from '../public/windows.mjs'

export async function verify(tag, previous, request = fetch) {
  const url = installerUrl(tag)
  if (previous && tag.localeCompare(previous.tag, 'en', {numeric:true}) < 0)
    throw Error('Refusing a downgrade')
  const response = await request(api + '/tags/' + tag, {redirect:'error'})
  if (!response.ok) throw Error(`Release ${tag} unavailable (HTTP ${response.status})`)
  const release = await response.json()
  if (release.tag_name !== tag || release.draft !== false || !release.published_at ||
      typeof release.prerelease !== 'boolean') throw Error('Expected a published release')
  function required(name) {
    const files = release.assets.filter(a => a.name === name)
    if (files.length !== 1 || !Number.isSafeInteger(files[0].id) || files[0].id < 1 ||
        files[0].state !== 'uploaded' || !Number.isSafeInteger(files[0].size) || files[0].size < 1)
      throw Error('Missing or invalid ' + name)
    return files[0]
  }
  const file = required(installer)
  const sums = await asset(api + '/assets/' + required('SHA256SUMS').id, 'SHA256SUMS', request)
  const entries = (await sums.text()).split(/\r?\n/).filter(line => line.endsWith(installer))
  const match = entries[0]?.match(/^([a-f0-9]{64}) [ *]Dew-windows-x64\.msi$/)
  if (entries.length !== 1 || !match) throw Error('Expected one MSI checksum')
  const msi = await installerAsset(url, file.size, request)
  const hash = createHash('sha256')
  let size = 0
  for await (const chunk of msi.body) {
    size += chunk.length
    hash.update(chunk)
  }
  const sha256 = hash.digest('hex')
  if (size !== file.size || sha256 !== match[1]) throw Error('Installer verification failed')
  if (previous?.tag === tag && (previous.sha256 !== sha256 || previous.assetId !== file.id))
    throw Error('The existing version changed. Publish a new version.')
  return {tag, assetId:file.id, size, sha256, beta:release.prerelease}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const next = await verify(process.argv[2], current).catch(error => {
    console.error('Windows release verification failed', error.message)
    process.exit(1)
  })
  await writeFile(new URL('../public/windows.mjs', import.meta.url), 'export default ' + JSON.stringify(next, null, 2) + '\n')
  console.log(`Update ${current?.tag || 'pending'} to ${next.tag} at ${installerUrl(next.tag)}`)
  console.log(`Asset ${next.assetId}, SHA-256 ${next.sha256}`)
}
