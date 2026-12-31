import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {onRequest} from '../lib/metrics.mjs'
import release from '../public/windows.mjs'

const site = 'https://preview.getdew.pages.dev'
const install = {event:'fresh_install', version:'0.3.16'}
const click = {event:'download_click', version:release?.tag.slice(1), button:'hero'}
function send(data, db, headers={}, method='POST') {
  const request = new Request(site + '/metrics', {
    method, headers:{'content-type':'application/json', ...headers},
    body:typeof data === 'string' ? data : JSON.stringify(data)
  })
  return onRequest({request, env:{FEEDBACK_DB:db}})
}

test('daily counters keep buttons, versions and success types separate', async () => {
  const {DatabaseSync} = await import('node:sqlite')
  const db = new DatabaseSync(':memory:')
  const migration = readFileSync(new URL('../migrations/0003_metrics.sql', import.meta.url), 'utf8')
  db.exec(migration)
  db.exec(migration)
  const binding = {prepare:sql => ({bind:(...args) => ({run() {
    return {success:db.prepare(sql).run(...args).changes === 1}
  }})})}
  const reports = [send({...install,event:'upgrade'}, binding), send({...install,version:'0.3.17'}, binding),
    ...Array.from({length:20}, () => send(install, binding))]
  if (release) for (const button of ['hero','setup'])
    reports.push(send({...click, button}, binding, {origin:site}))
  for (const response of await Promise.all(reports)) assert.equal(response.status, 204)
  const rows = db.prepare("SELECT version, event, button, total FROM daily_metrics WHERE day=date('now') ORDER BY event, version, button").all()
  assert.deepEqual(rows.map(Object.values), [
    ...(release ? [[click.version,'download_click','hero',1], [click.version,'download_click','setup',1]] : []),
    ['0.3.16','fresh_install','',20], ['0.3.17','fresh_install','',1], ['0.3.16','upgrade','',1]
  ])
  db.close()
})

test('reject invalid reports before storage and handle D1 outages', async () => {
  for (const data of ['{', null, {...install,event:'repair'}, {...install,button:''},
    {...install,ip:'private'}, {...install,version:'01.2.3'}, {...install,version:['0.3.16']}])
    assert.equal((await send(data)).status, 400)
  for (const data of [{...click,button:'unknown'}, {...click,version:'999.999.999'}, {...click,id:'x'}])
    assert.equal((await send(data, null, {origin:site})).status, 400)
  assert.equal((await send(click)).status, 403)
  assert.equal((await send(click, null, {origin:'https://other.example'})).status, 403)
  assert.equal((await send(install, null, {origin:site})).status, 403)
  assert.equal((await send(undefined, null, {}, 'GET')).status, 405)
  assert.equal((await send(install, null, {'content-type':'text/plain'})).status, 415)
  assert.equal((await send('x'.repeat(257))).status, 413)
  assert.equal((await send(install)).status, 503)
})
