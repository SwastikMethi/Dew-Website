export const api = 'https://api.github.com/repos/SwastikMethi/Dew/releases'
export const installer = 'Dew-windows-x64.msi'

// Follow signed asset redirects here so the browser stays on Dew.
export async function asset(id, request = fetch) {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Invalid asset ID')
  let response = await request(api + '/assets/' + id, {
    redirect: 'manual',
    headers: {Accept: 'application/octet-stream', 'User-Agent': 'Dew-Website'}
  })
  if (response.status === 302) {
    const target = new URL(response.headers.get('location'))
    if (target.origin !== 'https://release-assets.githubusercontent.com' || target.username || target.password)
      throw Error('Unexpected asset redirect')
    response = await request(target, {redirect: 'manual'})
  }
  if (response.status !== 200 || !response.body) throw Error('Asset unavailable')
  return response
}

export async function installerAsset(id, size, request) {
  const response = await asset(id, request)
  if (Number(response.headers.get('content-length')) !== size ||
      !/^application\/(octet-stream|x-msi|x-msdownload)(;|$)/i.test(response.headers.get('content-type')))
    throw Error('Unexpected installer response')
  return response
}

export async function download(release, version, request = fetch) {
  const unavailable = status => new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dew for Windows</title><link rel="stylesheet" href="/dew.css"><main class="wrap"><h2>Download unavailable</h2><p>Check the current version or try again later.</p><a class="textbtn" href="/#troubleshooting">Get help on Dew →</a></main></html>',
    {status, headers: {'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store'}}
  )
  if (!release || release.tag !== version) return unavailable(404)
  try {
    const response = await installerAsset(release.assetId, release.size, request)
    return new Response(response.body, {headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="' + installer + '"',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store'
    }})
  } catch {
    return unavailable(502)
  }
}
