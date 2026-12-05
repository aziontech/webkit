#!/usr/bin/env node

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const SETTINGS = join(ROOT, '.claude/settings.json')
const DEFAULT_BASE = 'origin/feat/webkit-ai-ready'
const PIPELINE_MARK = 'contributing/commands/component-create.md'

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

export function hookInput(file, before, after, transcript) {
  const file_path = join(ROOT, file)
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

function runHook(command, input) {
  const [bin, ...args] = command.split(' ')
  const result = spawnSync(bin, args, {
    cwd: ROOT,
    input: JSON.stringify(input),
    encoding: 'utf8'
  })
  return { blocked: result.status === 2, output: `${result.stdout}${result.stderr}`.trim() }
}

export function replay({ base = DEFAULT_BASE, pipeline = false, files: only = null } = {}) {
  const hooks = writeHooks()
  const { mergeBase, files } = changedFiles(base)
  const scratch = mkdtempSync(join(tmpdir(), 'azion-ui-hooks-'))
  const transcript = pipeline ? join(scratch, 'transcript.txt') : null
  if (transcript) writeFileSync(transcript, PIPELINE_MARK)
  const blocks = []
  try {
    for (const file of only ?? files) {
      const path = join(ROOT, file)
      if (!existsSync(path)) continue
      const raw = readFileSync(path)
      if (!isText(raw)) continue
      const after = raw.toString('utf8')
      const before = baseContent(mergeBase, file)
      if (before === after) continue
      const input = hookInput(file, before, after, transcript)
      try {
        if (before === null) unlinkSync(path)
        else writeFileSync(path, before)
        for (const command of hooks.pre) {
          const result = runHook(command, input)
          if (result.blocked) blocks.push({ file, command, phase: 'pre', output: result.output })
        }
      } finally {
        writeFileSync(path, raw)
      }
      for (const command of hooks.post) {
        const result = runHook(command, input)
        if (result.blocked) blocks.push({ file, command, phase: 'post', output: result.output })
      }
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
  return { mergeBase, files: only ?? files, hooks, blocks }
}

function main(argv) {
  const value = (flag) => {
    const index = argv.indexOf(flag)
    return index >= 0 ? argv[index + 1] : undefined
  }
  const result = replay({
    base: value('--base') ?? DEFAULT_BASE,
    pipeline: argv.includes('--pipeline')
  })
  if (argv.includes('--json')) {
    console.log(JSON.stringify(result, null, 2))
    return result.blocks.length ? 2 : 0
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
  console.log(
    `✓ ${count} write-time hook(s) from .claude/settings.json pass on ${result.files.length} changed file(s) since ${result.mergeBase.slice(0, 9)}.`
  )
  return 0
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))
