import {readBody, reply} from './request.mjs'
import release from '../public/windows.mjs'

export async function onRequest({request, env}) {
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
  const [error, data] = await readBody(request, 256)
  if (error) return reply(error)
  const {event, version, button} = data ?? {}
  if (typeof version !== 'string' || !/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){2}$/.test(version)) return reply(400)
  const origin = request.headers.get('origin')
  // Browser clicks belong to the release currently offered on this site.
  // A saved MSI can run later and sends no browser Origin. Neither check authenticates a caller.
  if (event === 'download_click') {
    if (origin !== new URL(request.url).origin) return reply(403)
    if (Object.keys(data).length !== 3 || !['hero','setup'].includes(button) ||
        release?.tag !== 'v' + version) return reply(400)
  } else {
    if (origin !== null) return reply(403)
    if (Object.keys(data).length !== 2 || !['fresh_install','upgrade'].includes(event)) return reply(400)
  }

  try {
    // Increment in one statement so simultaneous requests cannot overwrite each other's counts.
    const result = await env.FEEDBACK_DB.prepare(`
      INSERT INTO daily_metrics (day, version, event, button)
      VALUES (date('now'), ?, ?, ?)
      ON CONFLICT (day, version, event, button) DO UPDATE SET total = total + 1
    `).bind(version, event, button ?? '').run()
    return reply(result.success ? 204 : 503)
  } catch {
    return reply(503)
  }
}
