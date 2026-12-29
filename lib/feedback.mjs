import {logLimit, validLog, maskLog} from '../public/feedback-log.mjs'

async function notify(env, id) {
  try {
    if (env.ALERT_SECRET && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.ALERT_URL)) {
      const reply = await fetch(env.ALERT_URL, {
        method: 'POST', body: JSON.stringify({secret: env.ALERT_SECRET}),
        signal: AbortSignal.timeout(8000)
      })
      if (reply.ok && await reply.text() === 'sent') return
    }
  } catch {
    // The submission has already been saved. Never log the URL or payload.
  }
  console.warn('Feedback alert failed', id)
}

async function readBody(request, limit) {
  const length = request.headers.get('content-length')
  if (length !== null && !/^\d+$/.test(length)) return [400]
  if (Number(length) > limit) return [413]
  const reader = request.body?.getReader()
  if (!reader) return [400]
  try {
    let size = 0, body = ''
    const decoder = new TextDecoder('utf-8', {fatal: true})
    for (;;) {
      const {done, value} = await reader.read()
      if (done) break
      size += value.length
      if (size > limit) {
        await reader.cancel()
        return [413]
      }
      body += decoder.decode(value, {stream: true})
    }
    return [0, JSON.parse(body + decoder.decode()), size]
  } catch {
    return [400]
  }
}

const reply = status => new Response(null, {status, headers: {Allow: 'POST', 'Cache-Control': 'no-store'}})
const operations = ['restore-key', 'saved-key', 'account', 'provider', 'speech', 'local-model', 'memory', 'settings', 'task', 'app']
const codes = ['policy-block', 'verification-expired', 'key-changed', 'network', 'unavailable', 'unknown']

export async function onRequest({request, env, waitUntil}) {
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('origin') !== new URL(request.url).origin) return reply(403)
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
  const [error, data, bytes] = await readBody(request, 6 * logLimit + 16384)
  if (error) return reply(error)
  if (typeof data?.feedback !== 'string' || typeof (data.name ?? '') !== 'string' || data.website) return reply(400)
  if (Object.keys(data).some(key => !['name', 'feedback', 'website', 'log'].includes(key))) return reply(400)
  if (data.log === undefined && bytes > 16384) return reply(413)
  const name = data.name?.trim() || null
  const feedback = data.feedback.trim()
  if (!feedback || feedback.length > 2000 || name?.length > 80) return reply(400)
  let log = null
  if (data.log !== undefined) {
    if (!data.log || typeof data.log !== 'object' || Object.keys(data.log).length !== 2 || !validLog(data.log.text, data.log.name)) return reply(400)
    log = maskLog(data.log.text)
    if (!validLog(log, data.log.name)) return reply(400)
  }

  let result
  try {
    result = await env.FEEDBACK_DB.prepare(
       (log === null ? 'INSERT INTO feedback (name, feedback) SELECT ?, ?' :
        'INSERT INTO feedback (name, feedback, log_text) SELECT ?, ?, ?') +
      " WHERE (SELECT count(*) FROM feedback WHERE incident_id IS NULL AND created_at >= datetime('now','-1 minute')) < 10"
    ).bind(...(log === null ? [name, feedback] : [name, feedback, log]))
      .run()
  } catch {
    return reply(503)
  }
  if (!result.success) return reply(503)
  if (!result.meta.changes) return reply(429)
  waitUntil(notify(env, result.meta.last_row_id))
  return reply(201)
}

export async function onAppFeedback({request, env, waitUntil}) {
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
  const [error, data] = await readBody(request, 512)
  if (error) return reply(error)
  if (!data || typeof data !== 'object' || Object.keys(data).length !== 4) return reply(400)
  const {version, operation, code, incident} = data
  if (typeof version !== 'string' || !/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(version) ||
      !operations.includes(operation) || !codes.includes(code) ||
      typeof incident !== 'string' || !/^[a-f0-9]{32}$/.test(incident)) return reply(400)

  const savedResponse = status => Response.json({saved:true}, {status, headers:{'Cache-Control':'no-store'}})
  try {
    const result = await env.FEEDBACK_DB.prepare(`
      INSERT INTO feedback (incident_id, feedback)
      SELECT ?, ? WHERE (SELECT count(*) FROM feedback WHERE incident_id IS NOT NULL AND created_at >= datetime('now','-1 minute')) < 10
      ON CONFLICT(incident_id) DO NOTHING
    `).bind(incident, 'Dew '+version+' · '+operation+' · '+code).run()
    if (!result.success) return reply(503)
    if (!result.meta.changes) {
      const saved = await env.FEEDBACK_DB.prepare('SELECT id FROM feedback WHERE incident_id = ?').bind(incident).first()
      return saved ? savedResponse(200) : reply(429)
    }
    waitUntil(notify(env, result.meta.last_row_id))
    return savedResponse(201)
  } catch {
    return reply(503)
  }
}
