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

export async function onRequest({request, env, waitUntil}) {
  const reply = status => new Response(null, {status, headers: {Allow: 'POST', 'Cache-Control': 'no-store'}})
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('origin') !== new URL(request.url).origin) return reply(403)
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
  const length = request.headers.get('content-length')
  if (!length) return reply(411)
  if (Number(length) > 16384) return reply(413)
  const data = await request.json().catch(() => null)
  if (typeof data?.feedback !== 'string' || typeof (data.name ?? '') !== 'string' || data.website) return reply(400)
  const name = data.name?.trim() || null
  const feedback = data.feedback.trim()
  if (!feedback || feedback.length > 2000 || name?.length > 80) return reply(400)

  let result
  try {
    // Bound bursts across the beta without collecting visitor identifiers.
    result = await env.FEEDBACK_DB.prepare(`
      INSERT INTO feedback (name, feedback)
      SELECT ?, ? WHERE (SELECT count(*) FROM feedback WHERE created_at >= datetime('now','-1 minute')) < 10
    `).bind(name, feedback).run()
  } catch {
    return reply(503)
  }
  if (!result.success) return reply(503)
  if (!result.meta.changes) return reply(429)
  waitUntil(notify(env, result.meta.last_row_id))
  return reply(201)
}
