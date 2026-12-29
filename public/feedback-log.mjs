export const logLimit = 512 * 1024
export const validLog = (text, name) => typeof text === 'string' &&
  typeof name === 'string' && /\.(log|txt|jsonl?)$/i.test(name) &&
  new TextEncoder().encode(text).length <= logLimit &&
  !/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(text)

export function maskLog(text) {
  return text
    .replace(/\bBearer\s+[^\s"',;]+/gi, 'Bearer [masked]')
    .replace(/(["']?\b(?:api[_ -]?key|(?:access[_ -]?|refresh[_ -]?|id[_ -]?)?token|password|(?:client[_ -]?)?secret|authorization|cookie)["']?\s*[:=]\s*)(?:"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'|[^\r\n,}]+)/gi, '$1"[masked]"')
    .replace(/\b(?:sk-|sb_secret_|AIza)[\w-]{12,}\b/g, '[masked]')
    .replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]+\b/g, '[masked]')
}
