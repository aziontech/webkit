import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import { budget } from '../../../scripts/lib/build-budgets.mjs'
import { azionCliProblem, BUILD_STAMP, DEPLOY_BRANCH, deployProblems } from './lib/deploy-guard.mjs'
import { createStorage } from './lib/storage.mjs'
import {
  listVersions,
  planVersion,
  publishVersion,
  readBuild,
  readVersion,
  removeVersion,
  unfinishedVersions,
  versionId,
  versionsToClean
} from './lib/versions.mjs'

const USAGE = `node scripts/deploy.mjs                    publish dist as a new version and switch to it
node scripts/deploy.mjs --dry-run           say what a deploy would upload, change nothing
node scripts/deploy.mjs --dry-run --against <record.json>   the same, with no network
node scripts/deploy.mjs --record <file>     write the list of files of dist, change nothing
node scripts/deploy.mjs --list              list the versions in storage
node scripts/deploy.mjs --activate <id>     switch to a version already in storage (rollback)
node scripts/deploy.mjs --clean             remove the versions past the ten newest of each major`

const APP = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(APP, 'dist')
const PROJECT = join(APP, 'azion/azion.json')
const CONFIG = join(APP, 'azion.config.cjs')
const API = 'https://api.azion.com/v6/workspace/storage/credentials'
const CREDENTIAL_MINUTES = 60
const CAPABILITIES = ['listAllBucketNames', 'listBuckets', 'listFiles', 'readFiles', 'writeFiles']

const { values } = parseArgs({
  options: {
    'dry-run': { type: 'boolean' },
    against: { type: 'string' },
    record: { type: 'string' },
    list: { type: 'boolean' },
    activate: { type: 'string' },
    clean: { type: 'boolean' },
    help: { type: 'boolean' }
  }
})

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const megabytes = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`
const project = readJson(PROJECT)

function accessToken() {
  if (process.env.AZION_PERSONAL_TOKEN) return process.env.AZION_PERSONAL_TOKEN
  const settings = join(homedir(), '.azion/default/settings.toml')
  const token =
    existsSync(settings) && /^token\s*=\s*["'](.+)["']/im.exec(readFileSync(settings, 'utf8'))
  if (!token) throw new Error('log in with `azion login` or set AZION_PERSONAL_TOKEN')
  return token[1]
}

async function withStorage(run, { write = false } = {}) {
  const headers = { authorization: `token ${accessToken()}`, 'content-type': 'application/json' }
  const response = await fetch(API, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: `docs-deploy-${Date.now()}`,
      buckets: [project.bucket],
      capabilities: write ? [...CAPABILITIES, 'deleteFiles'] : CAPABILITIES.slice(0, 4),
      expiration_date: new Date(Date.now() + CREDENTIAL_MINUTES * 60_000).toISOString()
    })
  })
  if (!response.ok) throw new Error(`no storage credential: the Azion API said ${response.status}`)
  const { data } = await response.json()
  try {
    return await run(
      createStorage({
        bucket: project.bucket,
        accessKey: data.access_key,
        secretKey: data.secret_key
      })
    )
  } finally {
    await fetch(`${API}/${data.id}`, { method: 'DELETE', headers }).catch(() => {})
  }
}

function git(args) {
  const { status, stdout } = spawnSync('git', args, { cwd: APP, encoding: 'utf8' })
  if (status !== 0) throw new Error(`git ${args[0]} failed`)
  return stdout.trim()
}

function assertAzionCli() {
  const { stdout } = spawnSync('azion', ['--version'], { cwd: APP, encoding: 'utf8' })
  const problem = azionCliProblem(stdout)
  if (problem) throw new Error(problem)
}

function assertDeployable() {
  git(['fetch', '--quiet', 'origin', DEPLOY_BRANCH])
  const problems = deployProblems({
    deployFilesDirty: git(['status', '--porcelain', '--', PROJECT, CONFIG]) !== '',
    dirty: git(['status', '--porcelain', '--untracked-files=no']) !== '',
    head: git(['rev-parse', 'HEAD']),
    branchHead: git(['rev-parse', `origin/${DEPLOY_BRANCH}`]),
    stamp: existsSync(BUILD_STAMP) ? readJson(BUILD_STAMP) : null
  })
  if (problems.length) throw new Error(`no deploy:\n- ${problems.join('\n- ')}`)
}

function azion(args) {
  const { status } = spawnSync('azion', args, { cwd: APP, stdio: 'inherit' })
  if (status !== 0) throw new Error(`azion ${args[0]} failed`)
}

function activate(id) {
  const before = [PROJECT, CONFIG].map((file) => [file, readFileSync(file, 'utf8')])
  const { prefix, 'rotate-prefix': rotate } = readJson(PROJECT)
  if (rotate !== false)
    throw new Error(
      'azion/azion.json must set "rotate-prefix": false, or the CLI renames the folder'
    )
  if (!before[1][1].includes(`prefix: '${prefix}'`))
    throw new Error('azion.config.cjs and azion/azion.json name different versions')
  try {
    for (const [file, text] of before) writeFileSync(file, text.replaceAll(prefix, id))
    azion(['build'])
    azion(['deploy', '--local', '--auto', '--no-prompt', '--skip-build', '--timeout', '10m'])
  } catch (error) {
    for (const [file, text] of before) writeFileSync(file, text)
    throw error
  }
}

function report(files, plan) {
  const size = (paths) =>
    megabytes(paths.reduce((total, path) => total + (files[path]?.size ?? 0), 0))
  const pages = plan.upload.filter((path) => path.endsWith('.html')).length
  console.log(`upload  ${plan.upload.length} files, ${size(plan.upload)}, ${pages} of them pages`)
  console.log(`copy    ${plan.copy.length} files, ${size(plan.copy)}, inside storage`)
  console.log(`carry   ${plan.carried.length} files of the version before, for tabs still open`)
}

async function dryRun() {
  const files = readBuild(DIST)
  if (values.against) return report(files, planVersion(files, readJson(values.against)))
  return withStorage(async (storage) => {
    const [latest] = await listVersions(storage)
    console.log(latest ? `against ${latest}` : 'no version in storage yet')
    report(files, planVersion(files, latest && (await readVersion(storage, latest))))
  })
}

function rollback(id) {
  assertAzionCli()
  if (git(['status', '--porcelain', '--', PROJECT, CONFIG]) !== '')
    throw new Error('commit azion.config.cjs and azion/azion.json before a rollback')
  return withStorage(async (storage) => {
    if (!(await readVersion(storage, id))) throw new Error(`${id} is not in storage`)
    activate(id)
  })
}

async function clean() {
  const live = project.prefix
  const old = await withStorage((storage) => versionsToClean(storage, live))
  for (const id of old) {
    await withStorage((storage) => removeVersion(storage, id), { write: true })
    console.log(`removed ${id}`)
  }
  console.log(`${old.length} old version(s) removed, ${live} is live`)
}

async function deploy() {
  assertAzionCli()
  assertDeployable()
  const { version } = readJson(join(APP, '../../packages/ui/package.json'))
  const started = performance.now()
  const seconds = () => `${((performance.now() - started) / 1000).toFixed(0)} s`
  await withStorage(
    async (storage) => {
      const versions = await listVersions(storage)
      const unfinished = await unfinishedVersions(storage)
      const resume = unfinished.find((folder) => !versions[0] || folder > versions[0])
      const id = resume ?? versionId(version)
      if (resume) console.log(`resuming ${resume}, which an earlier deploy left unfinished`)
      const previous = versions[0] && (await readVersion(storage, versions[0]))
      const files = readBuild(DIST)
      const plan = await publishVersion({ storage, dir: DIST, id, previous, files })
      report(files, plan)
      if (plan.resumed) console.log(`resumed ${plan.resumed} files already in ${id}`)
      console.log(
        `${id} is complete in storage, ${seconds()}, up to ${storage.throttle.limit} requests at once`
      )
      activate(id)
      console.log(`${id} is live, ${seconds()}`)
    },
    { write: true }
  )
  const { goal, limit } = budget('times', 'docs-deploy')
  const total = (performance.now() - started) / 1000
  const verdict = total > limit ? 'over the limit' : 'within the limit'
  console.log(`deploy took ${total.toFixed(0)} s, ${verdict} of ${limit} s (goal ${goal} s)`)
  console.log('commit azion.config.cjs and azion/azion.json now: they name the live version')
  console.log('old versions go at night, or now with --clean')
}

if (values.help) console.log(USAGE)
else if (values.record)
  writeFileSync(values.record, JSON.stringify({ id: 'local', files: readBuild(DIST) }))
else if (values['dry-run']) await dryRun()
else if (values.list)
  console.log((await withStorage(listVersions)).join('\n') || 'no version in storage yet')
else if (values.clean) await clean()
else if (values.activate) await rollback(values.activate)
else await deploy()
