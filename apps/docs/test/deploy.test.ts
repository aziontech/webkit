import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'

import { createStorage, createThrottle } from '../scripts/lib/storage.mjs'
import {
  expiredVersions,
  listVersions,
  planVersion,
  publishVersion,
  readVersion,
  removeVersion,
  unfinishedVersions,
  versionId,
  versionsToClean
} from '../scripts/lib/versions.mjs'

const PAGE_SIZE = 3
const objects = new Map<string, { body: Buffer; type: string }>()
const calls: string[] = []
let failures = 0
let deleteMany = true
const md5 = (data: Buffer | string) => createHash('md5').update(data).digest('hex')
let endpoint = ''
let dir = ''

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://storage')
  const key = decodeURIComponent(url.pathname.replace(/^\/bucket\/?/, ''))
  const chunks: Buffer[] = []
  req.on('data', (chunk) => chunks.push(chunk))
  req.on('end', () => {
    const answer = (status: number, body: string | Buffer = '') => res.writeHead(status).end(body)
    if (!/^AWS4-HMAC-SHA256 Credential=key\//.test(req.headers.authorization ?? ''))
      return answer(403)
    if (failures > 0) {
      failures -= 1
      return answer(503)
    }
    const type = req.headers['content-type'] ?? ''
    const source = req.headers['x-amz-copy-source']
    if (req.method === 'PUT' && source) {
      const from = objects.get(decodeURIComponent(String(source)).replace('/bucket/', ''))
      if (!from) return answer(404, '<Error><Code>NoSuchKey</Code></Error>')
      objects.set(key, { body: from.body, type })
      calls.push(`copy ${key}`)
      return answer(200)
    }
    if (req.method === 'PUT') {
      objects.set(key, { body: Buffer.concat(chunks), type })
      calls.push(`put ${key}`)
      return answer(200)
    }
    if (req.method === 'DELETE') {
      objects.delete(key)
      return answer(204)
    }
    if (req.method === 'POST' && url.searchParams.has('delete')) {
      if (!deleteMany) return answer(501, '<Error><Code>NotImplemented</Code></Error>')
      const body = Buffer.concat(chunks).toString()
      for (const match of body.matchAll(/<Key>([\s\S]*?)<\/Key>/g))
        objects.delete(match[1].replace(/&apos;/g, "'").replace(/&amp;/g, '&'))
      calls.push('delete-many')
      return answer(200, '<DeleteResult></DeleteResult>')
    }
    if (key) return objects.has(key) ? answer(200, objects.get(key)?.body) : answer(404)
    if (url.searchParams.get('delimiter') === '/') {
      const folders = [...new Set([...objects.keys()].map((name) => name.split('/')[0] + '/'))]
      return answer(
        200,
        `<R><IsTruncated>false</IsTruncated>${folders
          .map((prefix) => `<CommonPrefixes><Prefix>${prefix}</Prefix></CommonPrefixes>`)
          .join('')}</R>`
      )
    }
    const keys = [...objects.keys()]
      .filter((name) => name.startsWith(url.searchParams.get('prefix') ?? ''))
      .sort()
    const versions = url.searchParams.has('versions')
    const marker = url.searchParams.get(versions ? 'key-marker' : 'continuation-token') ?? ''
    const rest = keys.filter((name) => name > marker)
    const page = rest.slice(0, PAGE_SIZE)
    const tag = versions ? 'Version' : 'Contents'
    const last = versions ? 'NextKeyMarker' : 'NextContinuationToken'
    return answer(
      200,
      `<R><IsTruncated>${rest.length > PAGE_SIZE}</IsTruncated><${last}>${page.at(-1) ?? ''}</${last}>${page
        .map(
          (name) =>
            `<${tag}><Key>${name.replace(/&/g, '&amp;')}</Key><ETag>"${md5(objects.get(name)?.body ?? '')}"</ETag><Size>${objects.get(name)?.body.length ?? 0}</Size></${tag}>`
        )
        .join('')}</R>`
    )
  })
})

const storage = () =>
  createStorage({
    bucket: 'bucket',
    accessKey: 'key',
    secretKey: 'secret',
    endpoint,
    retryDelay: 1
  })

function build(files: Record<string, string>) {
  rmSync(dir, { recursive: true, force: true })
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
}

before(async () => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  endpoint = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  dir = mkdtempSync(join(tmpdir(), 'docs-deploy-'))
})
after(() => {
  server.close()
  rmSync(dir, { recursive: true, force: true })
})
beforeEach(() => {
  objects.clear()
  calls.length = 0
  failures = 0
  deleteMany = true
})

test('a version is named after the package major and the time', () => {
  assert.equal(versionId('6.2.1', new Date('2027-01-02T03:04:05Z')), 'v6-20270102030405')
})

test('a second version uploads only what changed and is whole on its own', async () => {
  build({
    'index.html': 'home',
    'docs.js': 'one',
    '_app/a-1.js': 'a',
    '_app/vue-1.js': 'vue',
    "brand/it's (1)&.svg": 'x'
  })
  await publishVersion({ storage: storage(), dir, id: 'v6-20270101000000', previous: null })
  const previous = await readVersion(storage(), 'v6-20270101000000')
  calls.length = 0

  build({
    'index.html': 'home',
    'docs.js': 'two',
    '_app/a-2.js': 'a2',
    '_app/vue-1.js': 'vue',
    "brand/it's (1)&.svg": 'x'
  })
  await publishVersion({ storage: storage(), dir, id: 'v6-20270102000000', previous })
  const puts = calls.filter((call) => call.startsWith('put')).sort()
  assert.deepEqual(puts, [
    'put v6-20270102000000/_app/a-2.js',
    'put v6-20270102000000/docs.js',
    'put versions/v6-20270102000000.json'
  ])
  assert.equal(objects.get('v6-20270102000000/_app/a-1.js')?.body.toString(), 'a')
  assert.equal(objects.get('v6-20270102000000/index.html')?.type, 'text/html; charset=utf-8')
  assert.equal(objects.get('v6-20270101000000/docs.js')?.body.toString(), 'one')

  const second = await readVersion(storage(), 'v6-20270102000000')
  assert.equal(second.files['_app/a-1.js'].carried, true)
  assert.deepEqual(planVersion({}, second).carried.sort(), ['_app/a-2.js', '_app/vue-1.js'])
})

test('a busy storage is retried; an upload that keeps failing leaves no version behind', async () => {
  build({ 'index.html': 'home' })
  failures = 2
  await publishVersion({ storage: storage(), dir, id: 'v6-20270101000000', previous: null })
  assert.deepEqual(await listVersions(storage()), ['v6-20270101000000'])
  const broken = publishVersion({
    storage: storage(),
    dir,
    id: 'v6-20270102000000',
    previous: {
      id: 'v6-gone',
      files: await readVersion(storage(), 'v6-20270101000000').then((v) => v.files)
    }
  })
  await assert.rejects(broken, /404 NoSuchKey/)
  assert.deepEqual(await listVersions(storage()), ['v6-20270101000000'])
})

test('each major keeps its ten newest versions, and never loses a protected one', () => {
  const ids = (major: number, count: number) =>
    Array.from(
      { length: count },
      (_, n) => `v${major}-202701${String(n + 1).padStart(2, '0')}000000`
    )
  const expired = expiredVersions(
    [...ids(5, 12), ...ids(6, 11), ...ids(10, 3)],
    ['v5-20270101000000']
  )
  assert.deepEqual(expired.sort(), ['v5-20270102000000', 'v6-20270101000000'])
})

test('the cleanup spares the live version and a deploy that is still running', async () => {
  for (const day of Array.from({ length: 12 }, (_, n) => String(n + 1).padStart(2, '0')))
    objects.set(`versions/v6-202701${day}000000.json`, { body: Buffer.from('{}'), type: '' })
  for (const folder of ['v6-20270105120000', 'v6-20270201000000'])
    objects.set(`${folder}/a.txt`, { body: Buffer.from('1'), type: '' })
  assert.deepEqual(await versionsToClean(storage(), 'v6-20270101000000'), [
    'v6-20270102000000',
    'v6-20270105120000'
  ])
})

test('removing a version leaves the others whole', async () => {
  build({ 'a.txt': '1', 'b.txt': '2', 'c.txt': '3', 'd.txt': '4' })
  for (const id of ['v5-20270101000000', 'v6-20270101000000'])
    await publishVersion({ storage: storage(), dir, id, previous: null })
  await removeVersion(storage(), 'v5-20270101000000')
  assert.deepEqual(await listVersions(storage()), ['v6-20270101000000'])
  assert.equal(objects.size, 5)
})

test('a storage without batch delete still removes a version one file at a time', async () => {
  build({ 'a.txt': '1', 'b.txt': '2' })
  for (const id of ['v5-20270101000000', 'v6-20270101000000'])
    await publishVersion({ storage: storage(), dir, id, previous: null })
  deleteMany = false
  await removeVersion(storage(), 'v5-20270101000000')
  assert.deepEqual(await listVersions(storage()), ['v6-20270101000000'])
  assert.equal(objects.size, 3)
})

test('a large version is removed in batches of a thousand, every file of it', async () => {
  const names = Array.from({ length: 2500 }, (_, index) => `v5-20270101000000/${index}.txt`)
  for (const name of [...names, 'v6-20270101000000/a.txt'])
    objects.set(name, { body: Buffer.from('1'), type: 'text/plain' })
  await storage().removeMany(names.map((key) => ({ key })))
  assert.equal(calls.filter((call) => call === 'delete-many').length, 3)
  assert.deepEqual([...objects.keys()], ['v6-20270101000000/a.txt'])
})

test('a version that stopped half way resumes in its folder and uploads only what is missing', async () => {
  build({ 'a.txt': '1', 'b.txt': '2', 'c.txt': '3' })
  objects.set('v6-20270101000000/a.txt', { body: Buffer.from('1'), type: 'text/plain' })
  objects.set('v6-20270101000000/b.txt', { body: Buffer.from('stale'), type: 'text/plain' })
  assert.deepEqual(await unfinishedVersions(storage()), ['v6-20270101000000'])
  const plan = await publishVersion({
    storage: storage(),
    dir,
    id: 'v6-20270101000000',
    previous: null
  })
  assert.equal(plan.resumed, 1)
  assert.deepEqual(calls.filter((call) => call.startsWith('put')).sort(), [
    'put v6-20270101000000/b.txt',
    'put v6-20270101000000/c.txt',
    'put versions/v6-20270101000000.json'
  ])
  assert.equal(objects.get('v6-20270101000000/b.txt')?.body.toString(), '2')
  assert.deepEqual(await unfinishedVersions(storage()), [])
})

test('a resumed version keeps nothing of the build that was interrupted', async () => {
  build({ 'index.html': 'home', 'button.html': 'live', 'same.html': 'same' })
  await publishVersion({ storage: storage(), dir, id: 'v6-20270101000000', previous: null })
  const previous = await readVersion(storage(), 'v6-20270101000000')
  const put = (path: string, text: string) =>
    objects.set(`v6-20270102000000/${path}`, { body: Buffer.from(text), type: 'text/html' })
  put('button.html', 'next')
  put('same.html', 'same')
  put('withdrawn.html', 'withdrawn')

  const plan = await publishVersion({
    storage: storage(),
    dir,
    id: 'v6-20270102000000',
    previous
  })
  assert.deepEqual(plan.copy.sort(), ['button.html', 'index.html', 'same.html'])
  assert.equal(plan.resumed, 1)
  assert.equal(objects.get('v6-20270102000000/button.html')?.body.toString(), 'live')
  assert.equal(objects.get('v6-20270102000000/same.html')?.body.toString(), 'same')
  assert.ok(!objects.has('v6-20270102000000/withdrawn.html'), 'a page this build has not')
  assert.equal(objects.get('v6-20270101000000/button.html')?.body.toString(), 'live')
})

test('the throttle halves on a busy answer, pauses everyone, and climbs back one at a time', async () => {
  const throttle = createThrottle({ start: 8, min: 2, max: 10 })
  await throttle.acquire()
  const began = Date.now()
  throttle.release('busy', 20)
  assert.equal(throttle.limit, 4)
  await throttle.acquire()
  assert.ok(Date.now() - began >= 20, 'the Retry-After pause holds new requests')
  throttle.release('ok')
  for (let i = 0; i < 4; i++) {
    await throttle.acquire()
    throttle.release('ok')
  }
  assert.equal(throttle.limit, 5)
  const held = await Promise.all(Array.from({ length: 5 }, () => throttle.acquire()))
  assert.equal(held.length, 5)
  assert.equal(throttle.active, 5)
  let sixth = false
  const waiting = throttle.acquire().then(() => (sixth = true))
  await new Promise((done) => setTimeout(done, 5))
  assert.equal(sixth, false, 'no more than the limit at once')
  throttle.release('ok')
  await waiting
  assert.equal(sixth, true)
})
