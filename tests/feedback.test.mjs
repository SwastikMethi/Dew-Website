import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {onRequest} from '../lib/feedback.mjs'

const origin = 'https://getdew.pages.dev'
function post(data, headers = {}) {
  const body = JSON.stringify(data)
  return new Request(origin + '/feedback', {
    method: 'POST', body,
    headers: {origin, 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)), ...headers}
  })
}

test('only valid same-origin messages reach D1', async () => {
  for (const [request, expected] of [
    [new Request(origin + '/feedback'), 405],
    [post({feedback:'x'}, {origin:'https://other.example'}), 403],
    [post({feedback:'x'}, {'content-type':'text/plain'}), 415],
    [post({feedback:'x'.repeat(17000)}), 413],
    ...[null, {}, {feedback:42}, {feedback:'  '}, {feedback:'x', website:'spam'},
      {feedback:'x',name:42}, {feedback:'x',name:'a'.repeat(81)}, {feedback:'x'.repeat(2001)}]
      .map(data => [post(data), 400])
  ]) assert.equal((await onRequest({request})).status, expected)
})

test('bound parameters, private alerts and durable saves', async t => {
  const rows = [], alerts = [], pending = []
  const env = {
    ALERT_URL:'https://script.google.com/macros/s/example/exec', ALERT_SECRET:'test-only',
    FEEDBACK_DB: {prepare(sql) {
      assert.match(sql, /SELECT \?, \? WHERE/)
      return {bind: (...values) => ({run() {
        rows.push(values)
        return {success:true,meta:{changes:1,last_row_id:rows.length}}
      }})}
    }}
  }
  const submit = async data => (await onRequest({request:post(data), env, waitUntil:p => pending.push(p)})).status
  const warn = t.mock.method(console, 'warn', () => {})
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    alerts.push(JSON.parse(options.body))
    if (alerts.length === 2) throw new Error('timeout')
    return new Response(alerts.length === 1 ? 'sent' : 'failed')
  })
  assert.equal(await submit({feedback:"  <b>'</b>  "}), 201)
  assert.equal(await submit({name:' Alice ', feedback:'private'}), 201)
  assert.equal(await submit({name:' ', feedback:'third'}), 201)
  await Promise.all(pending)
  assert.deepEqual(rows, [[null,"<b>'</b>"], ['Alice','private'], [null,'third']])
  assert.deepEqual(alerts, Array(3).fill({secret:'test-only'}))
  assert.deepEqual(warn.mock.calls.map(c => c.arguments), [['Feedback alert failed',2],['Feedback alert failed',3]])
  env.FEEDBACK_DB.prepare = () => ({bind: () => ({run: () => ({success:true,meta:{changes:0}})})})
  assert.equal(await submit({feedback:'limited'}), 429)
  env.FEEDBACK_DB.prepare = () => { throw new Error('unavailable') }
  assert.equal(await submit({feedback:'retry'}), 503)
  assert.equal(pending.length, 3)
})

test('Apps Script verifies the secret and fixes the recipient and message', () => {
  const sent = []
  const context = {
    PropertiesService:{getScriptProperties:()=>({getProperty:key=>({ALERT_SECRET:'test-only',ALERT_TO:'owner@example.org'})[key]})},
    MailApp:{sendEmail:(...args)=>sent.push(args)},
    ContentService:{createTextOutput:text=>text}
  }
  runInNewContext(readFileSync(new URL('../scripts/feedback.gs', import.meta.url),'utf8'),context)
  const send = secret => context.doPost({postData:{contents:JSON.stringify({secret,to:'other',feedback:'private'})}})
  assert.equal(send('wrong'),'failed')
  assert.equal(send('test-only'),'sent')
  assert.deepEqual(sent,[['owner@example.org','New Dew feedback','A message was saved. Review feedback in Cloudflare D1.']])
  context.MailApp.sendEmail = () => {throw new Error('quota')}
  assert.equal(send('test-only'),'failed')
})
test('the browser keeps a failed draft and blocks duplicate submissions', async () => {
  const button = {}, status = {focus() {}}, message = {value:'draft'}
  const form = {
    querySelector: selector => selector === 'button' ? button : status,
    elements: Object.assign([message], {feedback: message}),
    reset() { message.value = '' }
  }
  let resolve, requests = 0
  runInNewContext(readFileSync(new URL('../public/feedback.js', import.meta.url),'utf8'), {
    document:{querySelector:()=>form}, AbortSignal,
    FormData:class { *[Symbol.iterator]() { yield ['feedback',message.value] } },
    fetch(url, options) {
      assert.equal(url,'/feedback')
      assert.equal(options.method,'POST')
      requests++
      return new Promise(done => {resolve = done})
    }
  })
  const send = () => form.onsubmit({preventDefault(){}})
  const first = send()
  assert.equal(button.disabled,true)
  await send()
  assert.equal(requests,1)
  resolve({status:503})
  await first
  assert.equal(message.value,'draft')
  assert.equal(button.disabled,false)
  const retry = send()
  resolve({status:201})
  await retry
  assert.equal(message.value,'')
  assert.match(status.textContent,/saved/)
})
