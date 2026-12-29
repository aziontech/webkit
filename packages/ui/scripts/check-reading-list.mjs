#!/usr/bin/env node

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { REPO_ROOT } from './lib/base-ref.mjs'
import { changedFiles } from './lib/changed-files.mjs'
import {
  consumerSkills,
  kindReport,
  kindsOf,
  loadReadingList,
  pieceKinds,
  readingListProblems,
  readingPage,
  readLine,
  READING_LIST,
  READING_PAGE,
  REVIEW_RECORD_BLOCKS_FROM,
  reviewProblems,
  reviewRecordBlocks
} from './lib/reading-list.mjs'

const USAGE = `check-reading-list.mjs [mode]
  (none)              check the table of what each kind of piece reads
  --write             write ${READING_PAGE} from the table
  --changed           print what to read for the files this branch changed
  --files <path>...   print what to read for these files
  --kind <kind>...    print what to read for these kinds (component/chart, block/view, demo)
  --pr                with one of the three above, print only the lines the pull request needs
  --body              check that PR_BODY names what was read for the changed files
                      (a warning before ${REVIEW_RECORD_BLOCKS_FROM}, an error from that day)`

export function checkTable(root = REPO_ROOT) {
  const list = loadReadingList(root)
  const problems = readingListProblems(list, {
    kinds: pieceKinds(root),
    skills: consumerSkills(root),
    exists: (path) => existsSync(join(root, path))
  })
  const page = join(root, READING_PAGE)
  if (!problems.length && (!existsSync(page) || readFileSync(page, 'utf8') !== readingPage(list)))
    problems.push(
      `${READING_PAGE} is not what the table says. Run: pnpm --filter @aziontech/ui run check:reading-list --write`
    )
  return problems
}

const valuesAfter = (argv, flag) => {
  const at = argv.indexOf(flag)
  if (at < 0) return null
  const rest = argv.slice(at + 1)
  const end = rest.findIndex((arg) => arg.startsWith('--'))
  return end < 0 ? rest : rest.slice(0, end)
}

function askedKinds(argv) {
  const kinds = valuesAfter(argv, '--kind')
  if (kinds) return kinds
  const files = valuesAfter(argv, '--files')
  if (files) return kindsOf(files)
  return kindsOf(changedFiles()?.paths ?? [])
}

function printKinds(argv) {
  const list = loadReadingList()
  const kinds = askedKinds(argv)
  const unknown = kinds.filter((kind) => !list.kinds[kind])
  if (unknown.length) {
    process.stderr.write(`No row for ${unknown.join(', ')} in ${READING_LIST}.\n`)
    return 1
  }
  if (!kinds.length) {
    process.stdout.write('No piece in these files: nothing to read.\n')
    return 0
  }
  const pr = kinds.map((kind) => `- ${readLine(kind, list)}`).join('\n')
  if (argv.includes('--pr')) process.stdout.write(`${pr}\n`)
  else
    process.stdout.write(
      `${kinds.map((kind) => kindReport(kind, list)).join('\n\n')}\n\nPaste in the pull request, under "ui-craft review":\n${pr}\n`
    )
  return 0
}

export function checkBody({ body, paths, today = new Date() }) {
  const list = loadReadingList()
  const kinds = kindsOf(paths)
  const problems = reviewProblems(body, kinds, list)
  if (!problems.length) {
    process.stdout.write(
      kinds.length
        ? `The pull request lists what was read for ${kinds.join(', ')}.\n`
        : 'No piece changed: the pull request needs no reading list.\n'
    )
    return 0
  }
  const blocks = reviewRecordBlocks(today)
  if (!blocks && process.env.GITHUB_ACTIONS)
    process.stdout.write(
      `::warning title=Review record::The pull request does not say what the ui-craft review read. This blocks from ${REVIEW_RECORD_BLOCKS_FROM}.\n`
    )
  process.stderr.write(
    `The pull request does not say what the ui-craft review read:\n  ${problems.join('\n  ')}\n` +
      `Read them, then paste under "ui-craft review" (a skill you left out stays on its line, with the reason):\n${kinds.map((kind) => `- ${readLine(kind, list)}`).join('\n')}\n` +
      'Then push, or close and reopen the pull request: a new run reads the new text.\n' +
      (blocks ? '' : `A warning for now. It blocks from ${REVIEW_RECORD_BLOCKS_FROM}.\n`)
  )
  return blocks ? 1 : 0
}

export function main(argv) {
  if (argv.includes('--help')) {
    process.stdout.write(`${USAGE}\n`)
    return 0
  }
  if (argv.includes('--body'))
    return checkBody({ body: process.env.PR_BODY, paths: changedFiles()?.paths ?? [] })
  if (['--changed', '--files', '--kind'].some((flag) => argv.includes(flag)))
    return printKinds(argv)
  if (argv.includes('--write')) {
    writeFileSync(join(REPO_ROOT, READING_PAGE), readingPage(loadReadingList()))
    process.stdout.write(`Wrote ${READING_PAGE}\n`)
  }
  const problems = checkTable()
  if (problems.length) {
    process.stderr.write(
      `${problems.length} problem(s) in ${READING_LIST}:\n  ${problems.join('\n  ')}\n`
    )
    return 1
  }
  process.stdout.write(
    'Every kind of piece has its reading list, and every visual skill a reader.\n'
  )
  return 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href)
  process.exit(main(process.argv.slice(2)))
