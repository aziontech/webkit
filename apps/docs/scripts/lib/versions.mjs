import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { contentType } from './content-types.mjs'
import { inParallel } from './storage.mjs'

const KEEP_PER_MAJOR = 10
const PARALLEL = 16
const RECORDS = 'versions/'
const VERSION = /^v(\d+)-(\d{14})$/
const HASHED_ASSET = /^_app\//

const recordKey = (id) => `${RECORDS}${id}.json`
const workersFor = (storage) => storage.throttle?.max ?? PARALLEL
const md5 = (data) => createHash('md5').update(data).digest('hex')
const timeOf = (id) => VERSION.exec(id)[2]

export function versionId(packageVersion, now = new Date()) {
  const stamp = now.toISOString().replace(/\D/g, '').slice(0, 14)
  return `v${packageVersion.split('.')[0]}-${stamp}`
}

export function readBuild(dir) {
  const files = {}
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    const path = join(entry.parentPath, entry.name)
    const data = readFileSync(path)
    files[relative(dir, path).split(sep).join('/')] = {
      hash: createHash('sha256').update(data).digest('hex'),
      size: data.length
    }
  }
  return files
}

export function planVersion(files, previous) {
  const upload = []
  const copy = []
  for (const [path, file] of Object.entries(files)) {
    if (previous?.files[path]?.hash === file.hash) copy.push(path)
    else upload.push(path)
  }
  const carried = Object.entries(previous?.files ?? {})
    .filter(([path, file]) => HASHED_ASSET.test(path) && !file.carried && !files[path])
    .map(([path]) => path)
  return { upload, copy, carried }
}

export function expiredVersions(ids, protectedIds = [], keep = KEEP_PER_MAJOR) {
  const majors = Map.groupBy(ids, (id) => VERSION.exec(id)[1])
  return [...majors.values()].flatMap((group) =>
    group
      .toSorted((a, b) => timeOf(b).localeCompare(timeOf(a)))
      .slice(keep)
      .filter((id) => !protectedIds.includes(id))
  )
}

export async function listVersions(storage) {
  const records = await storage.list(RECORDS)
  return records
    .map(({ key }) => key.slice(RECORDS.length).replace(/\.json$/, ''))
    .filter((id) => VERSION.test(id))
    .sort((a, b) => timeOf(b).localeCompare(timeOf(a)))
}

export async function readVersion(storage, id) {
  const record = await storage.get(recordKey(id))
  return record && JSON.parse(record.toString())
}

export async function publishVersion({ storage, dir, id, previous, files = readBuild(dir) }) {
  const plan = planVersion(files, previous)
  const present = new Map((await storage.list(`${id}/`)).map((item) => [item.key, item]))
  const workers = workersFor(storage)
  const alreadyStored = (path, read) => {
    const object = present.get(`${id}/${path}`)
    return Boolean(object?.etag && object.size === files[path].size && object.etag === md5(read()))
  }
  let resumed = 0
  await inParallel(plan.upload, workers, async (path) => {
    const data = readFileSync(join(dir, path))
    if (alreadyStored(path, () => data)) {
      resumed += 1
      return
    }
    await storage.put(`${id}/${path}`, data, contentType(path))
  })
  await inParallel([...plan.copy, ...plan.carried], workers, async (path) => {
    const kept = files[path]
      ? alreadyStored(path, () => readFileSync(join(dir, path)))
      : present.has(`${id}/${path}`)
    if (kept) {
      resumed += 1
      return
    }
    await storage.copy(`${previous.id}/${path}`, `${id}/${path}`, contentType(path))
  })
  const stored = new Set((await storage.list(`${id}/`)).map(({ key }) => key))
  const expected = [...plan.upload, ...plan.copy, ...plan.carried]
  const absent = expected.filter((path) => !stored.has(`${id}/${path}`))
  if (absent.length) throw new Error(`${id} is incomplete, ${absent.length} files are missing`)
  const wanted = new Set(expected.map((path) => `${id}/${path}`))
  await removeAll(
    storage,
    [...stored].filter((key) => !wanted.has(key)).map((key) => ({ key }))
  )
  const carried = plan.carried.map((path) => [path, { ...previous.files[path], carried: true }])
  const record = { id, files: { ...files, ...Object.fromEntries(carried) } }
  await storage.put(recordKey(id), JSON.stringify(record), contentType('.json'))
  return { ...plan, resumed }
}

export async function unfinishedVersions(storage) {
  const finished = new Set(await listVersions(storage))
  return (await storage.folders())
    .filter((folder) => VERSION.test(folder) && !finished.has(folder))
    .sort((a, b) => timeOf(b).localeCompare(timeOf(a)))
}

export async function versionsToClean(storage, live) {
  const versions = await listVersions(storage)
  const newest = versions[0]
  if (!newest) return []
  const abandoned = (await unfinishedVersions(storage)).filter(
    (folder) => timeOf(folder) < timeOf(newest) && folder !== live
  )
  return [...expiredVersions(versions, [newest, live]), ...abandoned]
}

async function removeAll(storage, objects) {
  if (!objects.length) return
  if (storage.removeMany) {
    try {
      await storage.removeMany(objects)
      return
    } catch (error) {
      if (!/\b(501|NotImplemented|MethodNotAllowed|405)\b/.test(error.message)) throw error
    }
  }
  await inParallel(objects, workersFor(storage), storage.remove)
}

export async function removeVersion(storage, id) {
  await removeAll(storage, await storage.listVersions(recordKey(id)))
  await removeAll(storage, await storage.listVersions(`${id}/`))
}
