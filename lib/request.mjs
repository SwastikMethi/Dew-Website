export async function readBody(request, limit) {
  const length = request.headers.get('content-length')
  if (length !== null && !/^\d+$/.test(length)) return [400]
  if (Number(length) > limit) return [413]
  // Content-Length may be absent or inaccurate. Enforce each route's limit on actual bytes.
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

export const reply = status => new Response(null, {status, headers: {Allow: 'POST', 'Cache-Control': 'no-store'}})
