// Runs every request of the API reference against a throwaway Homeport server and compares the answers.
//
//   npm run test-server -- /path/to/homeport        in one terminal
//   npm run check:api -- http://localhost:3994      in another
//
// It runs the same curl commands the site shows. What it checks: the status, every field, and every value that is
// not marked `like` in content/api. The test server has no real Docker and no GitHub, so a deploy, an approval and a
// rollback are checked up to the "accepted" answer. A finished deploy is then written by hand (see finishDeploy).
import { execFile } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { groups, commonErrors, samples } from '../content/api/index.js'
import { roles } from '../content/roles.js'
import { curl, fill, isLike, plain } from '../lib/example.js'

const base = (process.argv[2] || '').replace(/\/+$/, '')
const show = process.argv.includes('--show')
const testDir = path.resolve(process.env.TEST_DIR || '.test-server')
if (!/^https?:\/\//.test(base)) {
  console.error('Usage: npm run check:api -- http://localhost:3994')
  process.exit(1)
}

const run = promisify(execFile)
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const read = (file) => fs.readFileSync(path.join(testDir, file), 'utf8').trim()
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'homeport-check-'))

const status = await (await fetch(`${base}/auth/signup-status`)).json()
if (!status.first_user) {
  console.error('This server already has an owner. Only use a fresh test server: npm run test-server')
  process.exit(1)
}
const key = JSON.parse(read('data/secrets.json')).HOMEPORT_API_KEY
const vars = { app: samples.app, password: samples.password, setup_code: read('data/setup-code') }

async function send(command, as) {
  const env = { ...process.env, TOKEN: vars[`${as}_token`] || '', HOMEPORT_API_KEY: key }
  const limit = command.includes(' -N') ? '-m 3' : '-m 20'
  const { stdout } = await run('bash', ['-c', `${command} -s ${limit} -w '\\n%{http_code}'`], { cwd: workDir, env }).catch((err) => err)
  const cut = stdout.lastIndexOf('\n')
  const text = stdout.slice(0, cut)
  let body
  try { body = JSON.parse(text) } catch { body = text }
  return { status: Number(stdout.slice(cut + 1)), body }
}

// ---- comparing ----------------------------------------------------------------------------------------------------

const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'list' : typeof v)

function differences(wanted, got, at = 'answer') {
  if (isLike(wanted)) {
    const want = wanted.value
    if (kind(want) !== kind(got)) return [`${at}: expected ${kind(want)}, got ${kind(got)}`]
    if (Array.isArray(want) && got.some((v) => kind(v) !== kind(want[0]))) return [`${at}: expected a list of ${kind(want[0])}`]
    if (Array.isArray(want) && !got.length) return [`${at}: the list is empty`]
    return []
  }
  if (kind(wanted) !== kind(got)) return [`${at}: expected ${kind(wanted)}, got ${kind(got)} ${JSON.stringify(got)?.slice(0, 120)}`]
  if (kind(wanted) === 'list' && wanted.length !== got.length) return [`${at}: expected ${wanted.length} items, got ${got.length}`]
  if (wanted && typeof wanted === 'object') {
    const names = new Set([...Object.keys(wanted), ...Object.keys(got)])
    return [...names].flatMap((name) => {
      if (!(name in got)) return [`${at}.${name}: missing in the answer`]
      if (!(name in wanted)) return [`${at}.${name}: not documented (${JSON.stringify(got[name])})`]
      return differences(wanted[name], got[name], `${at}.${name}`)
    })
  }
  return wanted === got ? [] : [`${at}: expected ${JSON.stringify(wanted)}, got ${JSON.stringify(got)}`]
}

const pick = (value, where) => where.split('.').reduce((v, name) => v[name], value)

// ---- things that have to happen between two examples ----------------------------------------------------------------

async function call(method, route, body, as = 'owner') {
  const auth = as === 'key' ? { 'x-api-key': key } : as ? { Authorization: `Bearer ${vars[`${as}_token`]}` } : {}
  const res = await fetch(base + route, { method, headers: { ...auth, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(`Setup: ${method} ${route} answered ${res.status}: ${data.message}`)
  return data
}

const phone = { secret: '', step: 0, backup: [] }

/** The 6-digit code an authenticator app shows (RFC 6238). Each step is used once, so this may wait for the next one. */
async function newPhoneCode() {
  const now = () => Math.floor(Date.now() / 30000)
  phone.step = Math.max(phone.step + 1, now() - 1)
  while (phone.step > now() + 1) await wait(500)
  const bits = [...phone.secret].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('')
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(phone.step))
  const mac = crypto.createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)))).update(counter).digest()
  vars.phone_code = String((mac.readUInt32BE(mac.at(-1) & 15) & 0x7fffffff) % 1e6).padStart(6, '0')
}

async function join(username, role, body = {}) {
  await call('POST', '/auth/confirm', { password: vars.password })
  const invite = await call('POST', '/invites', { role, ...body })
  return call('POST', '/auth/register', { username, email: `${username}@example.com`, password: vars.password, invite: invite.token }, null)
}

const settled = (state) => /^(FAILED|SUCCESS|ROLLED_BACK)/.test(state)
async function waitForPipeline(deployment) {
  for (let i = 0; i < 80; i += 1) {
    if (settled((await call('GET', `/deployments/${deployment}`)).state)) return
    await wait(250)
  }
  throw new Error(`The pipeline of ${deployment} did not end`)
}

const setups = {
  async phoneCodesOn() {
    Object.assign(phone, { step: 0, secret: (await call('POST', '/auth/2fa/setup', { password: vars.password })).secret })
    await newPhoneCode()
    const on = await call('POST', '/auth/2fa/enable', { code: vars.phone_code })
    phone.backup = on.backup_codes
    vars.owner_token = on.accessToken
  },
  nextPhoneCode: newPhoneCode,
  async phoneCodesOnThenCode() { await setups.phoneCodesOn(); await newPhoneCode() },
  async phoneCodesOff() { await call('POST', '/auth/2fa/disable', { password: vars.password, code: phone.backup.pop() }) },
  async confirmAgain() { vars.confirm_token = (await call('POST', '/auth/confirm', { password: vars.password })).token },
  async secondCliCode() { vars.device_code = (await call('POST', '/auth/cli/start', { device: 'another' }, null)).device_code },
  async backToSolo() {
    await call('DELETE', '/invites/1', undefined, 'key')
    await call('PATCH', '/orgs/me', { mode: 'solo' }, 'key')
  },
  /** The fake git makes the pipeline stop at the clone. Write what a finished deploy leaves behind. */
  async finishDeploy() {
    await waitForPipeline(vars.deployment)
    const record = path.join(testDir, 'repos', vars.app, 'deployments', `${vars.deployment}.json`)
    fs.writeFileSync(record, JSON.stringify({ ...JSON.parse(fs.readFileSync(record)), failure_reason: null }))
    await call('PATCH', `/deployments/${vars.deployment}/state`, { state: 'SUCCESS', commit_hash: '9f2c4e1b7a6d5c3f8e0a1b2c3d4e5f6071829304' }, 'key')
    const file = (name) => path.join(testDir, 'repos', vars.app, name)
    if (fs.existsSync(file('active_image.txt'))) fs.renameSync(file('active_image.txt'), file('previous_image.txt'))
    fs.writeFileSync(file('active_image.txt'), `${vars.app}:${vars.deployment}\n`)
    fs.writeFileSync(file('active_container.txt'), `${vars.app}\n`)
  },
  async importOldShop() {
    const { app } = await call('POST', '/apps/import', { repo_name: 'old-shop', repo_url: 'https://github.com/you/old-shop' })
    await waitForPipeline(app.deployment_id)
    await call('POST', '/auth/confirm', { password: vars.password })
  },
  async vikJoins() { vars.vik = (await join('vik', 'viewer')).user.id },
  async veraJoins() { vars.viewer_token = (await join('vera', 'viewer', { apps: [vars.app] })).accessToken },
  async anotherInvite() { vars.invite = (await call('POST', '/invites', { role: 'viewer' })).id },
  async danaAsksAgain() { vars.request = (await call('POST', `/apps/${vars.app}/deploy`, { branch: 'main' }, 'developer')).deployment_id },
  async limitDanasBranches() { await call('PUT', `/apps/${vars.app}/access`, { user_ids: [vars.dana], branches: { [vars.dana]: ['dana/*'] } }) },
}

// ---- the run ------------------------------------------------------------------------------------------------------

const count = { passed: 0, failed: 0 }
const unchecked = []
const later = []

function report(name, problems) {
  if (problems.length) { count.failed += 1; console.log(`FAIL  ${name}`); problems.forEach((p) => console.log(`        ${p}`)) }
  else { count.passed += 1; console.log(`ok    ${name}`) }
}

async function attempt(name, test) {
  try { report(name, await test()) } catch (err) { report(name, [err.message]) }
}

async function runExample(callData, example) {
  if (example.setup) await setups[example.setup]()
  const got = await send(curl(callData, example, { base, vars }), example.as)
  if (show) console.log(JSON.stringify(got, null, 2))
  if (got.status !== example.status) return [`status: expected ${example.status}, got ${got.status} ${JSON.stringify(got.body)}`]
  if (callData.stream) return got.body.startsWith(example.response) ? [] : [`stream: got ${got.body}`]
  const answer = example.only ? got.body.slice(0, example.only) : got.body
  const problems = differences(fill(example.response, vars), answer)
  if (!problems.length) for (const [name, where] of Object.entries(example.save || {})) vars[name] = pick(got.body, where)
  return problems
}

async function runError(callData, error, request) {
  if (request.setup) await setups[request.setup]()
  const example = { ...callData.examples?.[0], ...request }
  const command = curl(callData, example, { base, vars }).replace('-c cookies.txt', '-c /dev/null') // keep the good cookie
  const got = await send(command, example.as)
  if (got.status === error.status && got.body.message === error.message) return []
  return [`expected ${error.status} "${error.message}"`, `got ${got.status} ${JSON.stringify(got.body)}`]
}

async function runErrors(callData) {
  for (const error of callData.errors) {
    const name = `${callData.method} ${callData.path}  ${error.status}  ${error.message.slice(0, 60)}`
    if (error.unchecked) unchecked.push(`${name}  (${error.unchecked})`)
    else if (error.later) later.push([name, callData, error])
    else await attempt(name, () => runError(callData, error, error.try))
  }
}

for (const group of groups) {
  console.log(`\n${group.title}`)
  for (const callData of group.calls) {
    if (callData.errorsFirst) await runErrors(callData)
    for (const example of callData.examples) {
      await attempt(`${callData.method} ${callData.path}  ${example.status}  ${example.title}`, () => runExample(callData, example))
    }
    if (!callData.errorsFirst) await runErrors(callData)
  }
}

console.log('\nErrors that need a team, and errors of any call')
for (const [name, callData, error] of later) await attempt(name, () => runError(callData, error, error.later))
for (const error of commonErrors.filter((e) => e.try)) {
  await attempt(`any call  ${error.status}  ${error.message}`, () => runError(error.try, error, error.try))
}

console.log('\nWhat each role may do')
for (const role of Object.keys(roles)) {
  await attempt(`role ${role}`, async () => differences(roles[role].permissions, (await call('GET', '/orgs/me', undefined, role)).permissions))
}

fs.rmSync(workDir, { recursive: true, force: true })
console.log(`\n${count.passed} passed, ${count.failed} failed, ${unchecked.length} not checked:`)
unchecked.forEach((line) => console.log(`  ${line}`))
process.exit(count.failed ? 1 : 0)
