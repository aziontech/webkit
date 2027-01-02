#!/usr/bin/env node

import { pathToFileURL } from 'node:url'

import { draftPages, noteProblems, readNotes } from '../../../scripts/lib/release-note-files.mjs'
import { REPO_ROOT } from './lib/base-ref.mjs'
import { changedFiles } from './lib/changed-files.mjs'
import { releaseNoteProblem } from './lib/release-note-rule.mjs'
import { SIX_ZERO_TITLE } from './run-gates.mjs'

export function main(env = process.env) {
  const drafts = draftPages(REPO_ROOT)
  const problems = readNotes(REPO_ROOT).flatMap(noteProblems)
  if (drafts.length > 1)
    problems.push(`Only the next version is written ahead of its release: ${drafts.join(', ')}.`)
  const changes = changedFiles()
  if (changes) {
    const problem = releaseNoteProblem({
      ...changes,
      title: env.CI && env.PR_TITLE !== SIX_ZERO_TITLE ? (env.PR_TITLE ?? '') : '',
      body: env.PR_BODY ?? '',
      isDraftPage: (path) => drafts.includes(path)
    })
    if (problem) problems.push(problem)
  }
  if (!problems.length) {
    process.stdout.write(
      'Release notes: every note is well formed, and this change needs no other.\n'
    )
    return 0
  }
  process.stderr.write(`Release notes:\n${problems.join('\n')}\n`)
  return 1
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(main())
