import assert from 'node:assert/strict'
import test from 'node:test'

import {
  commitInput,
  parseArgs,
  parseStatus
} from '../../../../contributing/scripts/push-signed-commit.mjs'

test('the signed push reads additions and deletions from git status', () => {
  const porcelain = [
    ' M packages/ui/catalog.json',
    '?? packages/ui/catalog/new.json',
    ' D packages/ui/catalog/old.json',
    'R  packages/ui/llms/b.md',
    'packages/ui/llms/a.md',
    ''
  ].join('\0')
  assert.deepEqual(parseStatus(porcelain), {
    additions: [
      'packages/ui/catalog.json',
      'packages/ui/catalog/new.json',
      'packages/ui/llms/b.md'
    ],
    deletions: ['packages/ui/catalog/old.json', 'packages/ui/llms/a.md']
  })
})

test('the commit input expects the base commit and sends file contents in base64', () => {
  const input = commitInput({
    repo: 'aziontech/webkit',
    branch: 'chore/sync-base',
    base: 'abc',
    message: 'chore(ui): sync the base after abc\n\nBody line.',
    additions: ['a.json'],
    deletions: ['b.json'],
    read: () => Buffer.from('{}')
  })
  assert.deepEqual(input, {
    branch: { repositoryNameWithOwner: 'aziontech/webkit', branchName: 'chore/sync-base' },
    expectedHeadOid: 'abc',
    message: { headline: 'chore(ui): sync the base after abc', body: 'Body line.' },
    fileChanges: {
      additions: [{ path: 'a.json', contents: 'e30=' }],
      deletions: [{ path: 'b.json' }]
    }
  })
  assert.equal(parseArgs(['--branch', 'x', '--dry-run']).dryRun, true)
})
