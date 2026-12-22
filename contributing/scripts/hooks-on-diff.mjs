#!/usr/bin/env node

import { execFileSync, spawn, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { releaseBaseOpen } from '../../packages/ui/scripts/lib/base-ref.mjs'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const SETTINGS = join(ROOT, '.claude/settings.json')
const DEFAULT_BASE = releaseBaseOpen() ? 'origin/feat/webkit-ai-ready' : 'origin/main'
const PIPELINE_MARK = 'contributing/commands/component-create.md'
const SCRATCH_PREFIX = 'azion-ui-hooks-'
const PROGRESS_EVERY_MS = 10_000
const SIGNAL_CODES = { SIGINT: 130, SIGTERM: 143 }

const git = (args) =>
  execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 256 * 1024 * 1024
  })

export function writeHooks(settings = JSON.parse(readFileSync(SETTINGS, 'utf8'))) {
  const pick = (phase) =>
    (settings.hooks?.[phase] ?? [])
      .filter((group) => /\bWrite\b/.test(group.matcher ?? ''))
      .flatMap((group) => group.hooks.map((hook) => hook.command))
  return { pre: [...new Set(pick('PreToolUse'))], post: [...new Set(pick('PostToolUse'))] }
}

export function changedFiles(base) {
  const mergeBase = git(['merge-base', 'HEAD', base]).trim()
  const tracked = git(['diff', '--name-only', '--diff-filter=AMR', mergeBase])
  const untracked = git(['ls-files', '--others', '--exclude-standard'])
  const files = `${tracked}\n${untracked}`.split('\n').filter(Boolean)
  return { mergeBase, files: [...new Set(files)].sort() }
}

function baseContent(mergeBase, file) {
  try {
    return git(['show', `${mergeBase}:${file}`])
  } catch {
    return null
  }
}

export function isText(buffer) {
  if (buffer.subarray(0, 8000).includes(0)) return false
  return Buffer.from(buffer.toString('utf8'), 'utf8').equals(buffer)
}

export function hookInput(file, before, after, transcript, root = ROOT) {
  const file_path = join(root, file)
  const tool_input =
    before === null || before === ''
      ? { file_path, content: after }
      : { file_path, old_string: before, new_string: after }
  return {
    tool_name: 'old_string' in tool_input ? 'Edit' : 'Write',
    tool_input,
    ...(transcript ? { transcript_path: transcript } : {})
  }
}

export function shadowTree(dir, file, before, root = ROOT) {
  const parts = file.split('/')
  let real = root
  let shadow = dir
  mkdirSync(shadow, { recursive: true })
  for (const [depth, part] of parts.entries()) {
    for (const entry of readdirSync(real)) {
      if (entry !== part) symlinkSync(join(real, entry), join(shadow, entry))
    }
    if (depth === parts.length - 1) break
    real = join(real, part)
    shadow = join(shadow, part)
    mkdirSync(shadow)
  }
  if (before !== null) writeFileSync(join(dir, file), before)
  return dir
}

function processAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}

export function removeStaleScratch(dir = tmpdir()) {
  const pattern = new RegExp(`^${SCRATCH_PREFIX}(\\d+)-`)
  for (const entry of readdirSync(dir)) {
    const pid = Number(pattern.exec(entry)?.[1])
    if (pid && pid !== process.pid && !processAlive(pid)) {
      rmSync(join(dir, entry), { recursive: true, force: true })
    }
  }
}

function* replaySteps({ base, pipeline, files: only, deadline, onProgress }) {
  const hooks = writeHooks()
  const { mergeBase, files } = changedFiles(base)
  const list = only ?? files
  removeStaleScratch()
  const scratch = mkdtempSync(join(tmpdir(), `${SCRATCH_PREFIX}${process.pid}-`))
  const transcript = pipeline ? join(scratch, 'transcript.txt') : null
  if (transcript) writeFileSync(transcript, PIPELINE_MARK)
  const blocks = []
  let checked = 0
  let timedOut = false
  try {
    for (const [index, file] of list.entries()) {
      if (deadline && Date.now() > deadline) {
        timedOut = true
        break
      }
      onProgress?.(index, list.length, file)
      checked = index + 1
      const path = join(ROOT, file)
      if (!existsSync(path)) continue
      const raw = readFileSync(path)
      if (!isText(raw)) continue
      const after = raw.toString('utf8')
      const before = baseContent(mergeBase, file)
      if (before === after) continue
      if (hooks.pre.length) {
        const tree = shadowTree(join(scratch, `tree-${index}`), file, before)
        const input = hookInput(file, before, after, transcript, tree)
        try {
          for (const command of hooks.pre) {
            const result = yield { command, input, cwd: tree }
            if (result.blocked) blocks.push({ file, command, phase: 'pre', output: result.output })
          }
        } finally {
          rmSync(tree, { recursive: true, force: true })
        }
      }
      const input = hookInput(file, before, after, transcript)
      for (const command of hooks.post) {
        const result = yield { command, input, cwd: ROOT }
        if (result.blocked) blocks.push({ file, command, phase: 'post', output: result.output })
      }
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
  return { mergeBase, files: list, hooks, blocks, checked, timedOut }
}

function runHook({ command, input, cwd }, env) {
  const [bin, ...args] = command.split(' ')
  const result = spawnSync(bin, args, {
    cwd,
    env,
    input: JSON.stringify(input),
    encoding: 'utf8'
  })
  return { blocked: result.status === 2, output: `${result.stdout}${result.stderr}`.trim() }
}

function runHookAsync({ command, input, cwd }, children) {
  const [bin, ...args] = command.split(' ')
  return new Promise((done, fail) => {
    const child = spawn(bin, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] })
    children.add(child)
    let output = ''
    child.stdout.on('data', (chunk) => (output += chunk))
    child.stderr.on('data', (chunk) => (output += chunk))
    child.on('error', fail)
    child.on('close', (status) => {
      children.delete(child)
      done({ blocked: status === 2, output: output.trim() })
    })
    child.stdin.on('error', () => {})
    child.stdin.end(JSON.stringify(input))
  })
}

const replayOptions = ({
  base = DEFAULT_BASE,
  pipeline = false,
  files = null,
  timeout = 0,
  onProgress
} = {}) => ({
  base,
  pipeline,
  files,
  deadline: timeout > 0 ? Date.now() + timeout * 1000 : 0,
  onProgress
})

export function replay(options) {
  const steps = replaySteps(replayOptions(options))
  let step = steps.next()
  while (!step.done) step = steps.next(runHook(step.value, options?.env))
  return step.value
}

export async function replayAsync(options) {
  const steps = replaySteps(replayOptions(options))
  const children = new Set()
  let stopped = null
  const stop = (signal) => {
    stopped = signal
    for (const child of children) child.kill(signal)
  }
  for (const signal of Object.keys(SIGNAL_CODES)) process.on(signal, stop)
  try {
    let step = steps.next()
    while (!step.done) {
      const result = await runHookAsync(step.value, children)
      if (stopped) return { stopped }
      step = steps.next(result)
    }
    return step.value
  } finally {
    steps.return()
    for (const signal of Object.keys(SIGNAL_CODES)) process.off(signal, stop)
  }
}

function progressReporter(quiet) {
  const started = Date.now()
  let last = started
  return (index, total, file) => {
    const now = Date.now()
    if (quiet || (index > 0 && now - last < PROGRESS_EVERY_MS)) return
    last = now
    const seconds = Math.round((now - started) / 1000)
    console.error(`… ${index}/${total} file(s) replayed in ${seconds} s, next ${file}`)
  }
}

export const USAGE = `Usage: node contributing/scripts/hooks-on-diff.mjs [--base <ref>] [options]

Replays the write-time hooks of .claude/settings.json (every PreToolUse and PostToolUse hook
whose matcher names Write) over each file changed since the merge base of HEAD and <ref>,
untracked files included, as if each file had just been written. It never touches the checkout.

  --base <ref>     compare with this branch or commit (default ${DEFAULT_BASE});
                   pass the branch you started from, or HEAD for uncommitted work only
  --pipeline       mark the run as inside /component-create, for a new component .vue
  --timeout <s>    stop after this many seconds (exit 3)
  --json           print the result as JSON
  --quiet          no progress lines
  --help           print this text

Exit codes: 0 pass, 1 bad option or base, 2 a hook blocked a file, 3 timeout.`

export function resolveBase(base) {
  try {
    return git(['merge-base', 'HEAD', base]).trim()
  } catch {
    return null
  }
}

export async function main(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE)
    return 0
  }
  const value = (flag) => {
    const index = argv.indexOf(flag)
    return index >= 0 ? argv[index + 1] : undefined
  }
  const timeout = Number(value('--timeout') ?? 0)
  if (!Number.isFinite(timeout) || timeout < 0) {
    console.error('✖ --timeout takes a number of seconds.')
    return 1
  }
  const given = value('--base')
  const base = given ?? DEFAULT_BASE
  const mergeBase = resolveBase(base)
  if (!mergeBase) {
    console.error(
      `✖ no merge base with ${base}${given ? '' : ' (the default)'}. Fetch it, or pass --base <the branch you started from>.`
    )
    return 1
  }
  if (!argv.includes('--json')) {
    console.error(
      given
        ? `Base: ${base} (merge base ${mergeBase.slice(0, 9)}).`
        : `Base: ${base} (merge base ${mergeBase.slice(0, 9)}), the default. Pass --base <the branch you started from> to compare with another.`
    )
  }
  const result = await replayAsync({
    base,
    pipeline: argv.includes('--pipeline'),
    timeout,
    onProgress: progressReporter(argv.includes('--quiet'))
  })
  if (result.stopped) {
    console.error(`\n✖ stopped by ${result.stopped}; the checkout was not touched.`)
    return SIGNAL_CODES[result.stopped]
  }
  if (argv.includes('--json')) {
    console.log(JSON.stringify(result, null, 2))
    return result.blocks.length ? 2 : result.timedOut ? 3 : 0
  }
  for (const block of result.blocks) {
    console.error(`\n✖ ${block.command} blocked ${block.file} (${block.phase}):\n${block.output}`)
  }
  const count = result.hooks.pre.length + result.hooks.post.length
  if (result.blocks.length) {
    console.error(
      `\n✖ ${result.blocks.length} write-time block(s) over ${result.files.length} changed file(s). Fix the file, then run this again.`
    )
    return 2
  }
  if (result.timedOut) {
    console.error(
      `\n✖ --timeout ${timeout} s reached after ${result.checked} of ${result.files.length} changed file(s), with no block so far. Run it again with a nearer --base or a longer --timeout.`
    )
    return 3
  }
  console.log(
    `✓ ${count} write-time hook(s) from .claude/settings.json pass on ${result.files.length} changed file(s) since ${result.mergeBase.slice(0, 9)} (merge base with ${base}).`
  )
  return 0
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  process.exit(await main(process.argv.slice(2)))
