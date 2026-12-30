import {installer, installerUrl} from '../public/installer.mjs'

export const api = 'https://api.github.com/repos/SwastikMethi/Dew/releases'

export async function asset(url, name, request) {
  let response = await request(url, {
    redirect: 'manual',
    headers: {Accept: 'application/octet-stream', 'User-Agent': 'Dew-Website'}
  })
  if (response.status === 302) {
    const target = new URL(response.headers.get('location'))
    if (target.origin !== 'https://release-assets.githubusercontent.com' || target.username || target.password)
      throw Error('Unexpected asset redirect')
    response = await request(target, {redirect: 'manual'})
  }
  if (response.status !== 200 || !response.body) throw Error(`${name} unavailable (HTTP ${response.status})`)
  return response
}

export async function installerAsset(url, size, request) {
  const response = await asset(url, installer, request)
  if (Number(response.headers.get('content-length')) !== size ||
      !/^application\/(octet-stream|x-msi|x-msdownload)(;|$)/i.test(response.headers.get('content-type')))
    throw Error('Unexpected installer response')
  return response
}

export function download(release, version) {
  if (release && release.tag === version) return Response.redirect(installerUrl(release.tag), 302)
  console.warn('Windows download requested for an unavailable version')
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dew for Windows</title><link rel="stylesheet" href="/dew.css"><main class="wrap"><h2>Download unavailable</h2><p>Check the current version or try again later.</p><a class="textbtn" href="/#troubleshooting">Get help on Dew →</a></main></html>',
    {status:404, headers: {'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store'}}
  )
}
