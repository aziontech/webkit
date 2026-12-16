import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { contentType } from './content-types.mjs'
import { inParallel } from './storage.mjs'

export const KEEP_PER_MAJOR = 10
const PARALLEL = 64
const RECORDS = 'versions/'
const VERSION = /^v(\d+)-(\d{14})$/
const HASHED_ASSET = /^_app\//

const recordKey = (id) => `${RECORDS}${id}.json`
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
  await inParallel(plan.upload, PARALLEL, (path) =>
    storage.put(`${id}/${path}`, readFileSync(join(dir, path)), contentType(path))
  )
  await inParallel([...plan.copy, ...plan.carried], PARALLEL, (path) =>
    storage.copy(`${previous.id}/${path}`, `${id}/${path}`, contentType(path))
  )
  const stored = new Set((await storage.list(`${id}/`)).map(({ key }) => key))
  const expected = [...plan.upload, ...plan.copy, ...plan.carried]
  const absent = expected.filter((path) => !stored.has(`${id}/${path}`))
  if (absent.length) throw new Error(`${id} is incomplete, ${absent.length} files are missing`)
  const carried = plan.carried.map((path) => [path, { ...previous.files[path], carried: true }])
  const record = { id, files: { ...files, ...Object.fromEntries(carried) } }
  await storage.put(recordKey(id), JSON.stringify(record), contentType('.json'))
  return plan
}

export async function removeVersion(storage, id) {
  await inParallel(await storage.listVersions(recordKey(id)), 1, storage.remove)
  await inParallel(await storage.listVersions(`${id}/`), PARALLEL, storage.remove)
}
