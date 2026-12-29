import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  askClaude,
  askClaudeCode,
  buildPrompt,
  collectChanges,
  DEFAULT_TEXT_AREA,
  generateNotes,
  MODEL,
  NOTHING_CHANGED,
  parseArgs,
  parseLog,
  parseSubject,
  pickRange,
  readCommits,
  readSources,
  releaseFile,
  SHARED_BEHAVIOUR_AREA,
  SYSTEM_PROMPT,
  userFacingArea,
  userFacingAreas,
  writeRelease,
  writer
} from '../../../../scripts/release-notes.mjs'
import { RELEASES_DIR } from '../../../../scripts/lib/release-note-files.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const sources = readSources(ROOT)
const workflow = readFileSync(resolve(ROOT, '.github/workflows/release-notes.yml'), 'utf8')

test('only what people use counts: components, theme, icons, the MCP server, brand and templates', () => {
  for (const file of [
    'packages/ui/scripts/check-naming.mjs',
    'packages/theme/scripts/build.mjs',
    'apps/docs/content/README.md',
    'apps/docs/content/releases/6.0.0.md',
    'apps/docs/src/pages/home-page.vue',
    'apps/visual/tests/probes.spec.ts',
    '.github/workflows/governance.yml',
    'contributing/rules/naming.md',
    'packages/ui/src/components/action/button/button.test.ts',
    'packages/ui/src/test/blocks/view/view-table.test.ts',
    'pnpm-lock.yaml',
    'skills/azion-ui-adoption/SKILL.md'
  ])
    assert.equal(userFacingArea(file, sources), null, file)
  for (const [file, name] of [
    ['packages/theme/src/tokens/semantic/colors.js', 'Theme'],
    ['packages/icons/src/icons.json', 'Icons'],
    ['packages/ui-mcp/src/server.js', 'MCP server'],
    ['apps/docs/content/brand/logo.md', 'Brand pages'],
    ['apps/docs/content/content/messaging.md', 'Brand pages'],
    ['apps/docs/content/templates/slides.md', 'Templates']
  ])
    assert.equal(userFacingArea(file, sources)?.name, name, file)
  assert.deepEqual(userFacingArea('packages/ui/src/components/action/button/button.vue', sources), {
    kind: 'component',
    name: 'Button'
  })
  assert.deepEqual(
    userFacingArea('packages/ui/src/components/data/table/table-row/table-row.vue', sources),
    { kind: 'component', name: 'Table' }
  )
  assert.deepEqual(
    userFacingArea('packages/ui/blocks/account/account-billing/parts/billing-plan.vue', sources),
    { kind: 'block', name: 'AccountBilling block (account/account-billing)' }
  )
  assert.equal(userFacingArea('apps/demos/src/pages/applications-page.vue', sources)?.kind, 'demo')
  assert.deepEqual(userFacingArea('apps/demos/flows.json', sources), {
    kind: 'demo',
    name: 'Demo flows'
  })
  const pattern = sources.patterns.patterns[0]
  assert.deepEqual(userFacingArea(`skills/${pattern.skill}/SKILL.md`, sources), {
    kind: 'pattern',
    name: `${pattern.title} pattern`
  })
  assert.deepEqual(userFacingArea('skills/patterns.json', sources), {
    kind: 'pattern',
    name: 'Patterns index'
  })
})

test('shared composables, helpers and default text count as component changes', () => {
  assert.deepEqual(
    userFacingArea(
      'packages/ui/src/composables/use-anchored-popover/use-anchored-popover.ts',
      sources
    ),
    { kind: 'component', name: SHARED_BEHAVIOUR_AREA }
  )
  assert.deepEqual(userFacingArea('packages/ui/src/utils/clipboard.ts', sources), {
    kind: 'component',
    name: SHARED_BEHAVIOUR_AREA
  })
  assert.deepEqual(userFacingArea('packages/ui/src/locales/en.ts', sources), {
    kind: 'component',
    name: DEFAULT_TEXT_AREA
  })
  for (const file of [
    'packages/ui/src/composables/use-anchored-popover/use-anchored-popover.test.ts',
    'packages/ui/src/utils/clipboard.test.ts'
  ])
    assert.equal(userFacingArea(file, sources), null, file)
  assert.match(SYSTEM_PROMPT, new RegExp(SHARED_BEHAVIOUR_AREA))
  assert.match(SYSTEM_PROMPT, new RegExp(DEFAULT_TEXT_AREA))
})

test('a change lists each component, block, demo or pattern it touched once', () => {
  const areas = userFacingAreas(
    [
      'packages/ui/src/components/action/button/button.vue',
      'packages/ui/src/components/action/button/button.test.ts',
      'packages/ui/src/components/action/button/lib/press.ts',
      'packages/ui/catalog.json',
      'apps/docs/src/lib/i18n.ts'
    ],
    sources
  )
  assert.deepEqual(areas, [{ kind: 'component', name: 'Button' }])
})

test('the subject gives the type, the breaking mark and the pull request', () => {
  assert.deepEqual(parseSubject('feat(ui)!: rename the Tabs parts (#1300)'), {
    type: 'feat',
    breaking: true,
    pr: 1300,
    title: 'rename the Tabs parts'
  })
  assert.deepEqual(parseSubject('fix: keep the menu open'), {
    type: 'fix',
    breaking: false,
    pr: null,
    title: 'keep the menu open'
  })
})

test('the range defaults to the latest two release tags', () => {
  const tags = ['@aziontech/webkit@5.14.0', 'v6.0.0', 'v6.1.0', 'unrelated', 'v6.0.1']
  assert.deepEqual(pickRange(tags), { current: 'v6.1.0', previous: 'v6.0.1' })
  assert.deepEqual(pickRange(tags, '6.0.0'), {
    current: 'v6.0.0',
    previous: '@aziontech/webkit@5.14.0'
  })
  assert.deepEqual(pickRange(tags, 'v6.1.0', 'v6.0.0'), { current: 'v6.1.0', previous: 'v6.0.0' })
  assert.throws(() => pickRange(['@aziontech/webkit@5.14.0'], '5.14.0'), /no release before/)
})

test('the git log is read commit by commit with its files, no network', () => {
  const output =
    '\x1eabc\x1ffeat(ui): add the Meter (#12)\x1fBody text\x1f\n\npackages/ui/src/components/feedback/meter/meter.vue\napps/docs/src/lib/i18n.ts\n' +
    '\x1edef\x1fchore: bump deps\x1f\x1f\n\npnpm-lock.yaml\n'
  const calls = []
  const commits = readCommits('v6.0.0', 'v6.1.0', (args) => {
    calls.push(args)
    return output
  })
  assert.deepEqual(calls[0].at(-1), 'v6.0.0..v6.1.0')
  assert.deepEqual(parseLog(output), commits)
  assert.equal(commits.length, 2)
  assert.deepEqual(commits[0].files, [
    'packages/ui/src/components/feedback/meter/meter.vue',
    'apps/docs/src/lib/i18n.ts'
  ])
})

test('changes keep only user-facing commits and read the pull request when a token is set', async () => {
  const commits = [
    {
      hash: 'a',
      subject: 'feat(ui): add a ghost variant (#7)',
      body: '',
      files: ['packages/ui/src/components/action/button/button.vue']
    },
    { hash: 'b', subject: 'ci: faster gates (#8)', body: '', files: ['scripts/gates.mjs'] }
  ]
  const asked = []
  const changes = await collectChanges(commits, sources, {
    token: 'token',
    pullRequest: async (number) => {
      asked.push(number)
      return {
        title: 'feat(ui): Button gets a ghost variant',
        body: 'BREAKING CHANGE: none really'
      }
    }
  })
  assert.deepEqual(asked, [7])
  assert.equal(changes.length, 1)
  assert.equal(changes[0].title, 'Button gets a ghost variant')
  assert.equal(changes[0].breaking, true)
  const offline = await collectChanges(commits, sources, {
    pullRequest: async () => assert.fail('no token, no request')
  })
  assert.equal(offline[0].title, 'add a ghost variant')
})

test('the prompt names every change and the areas it touched', () => {
  const prompt = buildPrompt({
    version: '7.0.0',
    previous: '6.4.0',
    major: true,
    changes: [
      {
        type: 'feat',
        breaking: false,
        title: 'add the ghost variant',
        body: 'Adds a ghost look.',
        areas: [{ kind: 'component', name: 'Button' }]
      }
    ]
  })
  assert.match(prompt, /Version: 7\.0\.0/)
  assert.match(prompt, /Major version: yes/)
  assert.match(prompt, /Touches: Button \(component\)/)
  assert.match(prompt, /Adds a ghost look\./)
  for (const heading of ['### Breaking', '### New', '### Improved', '### Fixed'])
    assert.ok(SYSTEM_PROMPT.includes(heading), heading)
  assert.match(
    SYSTEM_PROMPT,
    /components, blocks, demos and patterns, theme tokens and fonts, icons, the MCP server, brand pages and templates/
  )
  assert.match(SYSTEM_PROMPT, /No em dashes/)
})

test('no user-facing change writes the one-line note without asking Claude', async () => {
  const notes = await generateNotes({ version: '6.0.1', previous: '6.0.0', changes: [] }, () =>
    assert.fail('Claude is not called')
  )
  assert.equal(notes, NOTHING_CHANGED)
})

test('Claude is called once with the model, the fallback and the prompt (stubbed)', async () => {
  const requests = []
  const client = {
    beta: {
      messages: {
        create: async (request) => {
          requests.push(request)
          return {
            stop_reason: 'end_turn',
            content: [{ type: 'text', text: '### New\n\n- **Button**: a ghost look.' }]
          }
        }
      }
    }
  }
  const change = {
    type: 'feat',
    breaking: false,
    title: 'ghost',
    body: '',
    areas: [{ kind: 'component', name: 'Button' }]
  }
  const notes = await generateNotes(
    { version: '6.1.0', previous: '6.0.0', changes: [change] },
    (r) => askClaude(r, client)
  )
  assert.equal(notes, '### New\n\n- **Button**: a ghost look.')
  assert.equal(requests.length, 1)
  assert.equal(requests[0].model, MODEL)
  assert.equal(requests[0].fallbacks, 'default')
  assert.deepEqual(requests[0].betas, ['server-side-fallback-2026-07-01'])
  assert.equal(requests[0].system, SYSTEM_PROMPT)
  assert.match(requests[0].messages[0].content, /Major version: no/)
  const refusing = {
    beta: { messages: { create: async () => ({ stop_reason: 'refusal', content: [] }) } }
  }
  await assert.rejects(askClaude({ system: '', prompt: '' }, refusing), /declined/)
})

test('the release file carries its version and date, under the docs content folder', () => {
  const root = mkdtempSync(join(tmpdir(), 'release-notes-'))
  try {
    const file = writeRelease(
      { version: '6.1.0', date: '2026-12-17', notes: '### Fixed\n\n- x' },
      root
    )
    assert.equal(file, join(root, RELEASES_DIR, '6.1.0.md'))
    assert.equal(
      readFileSync(file, 'utf8'),
      '---\nversion: 6.1.0\ndate: 2026-12-17\n---\n\n### Fixed\n\n- x\n'
    )
    assert.equal(
      releaseFile({ version: '6.1.0', date: '2026-12-17', notes: ' a \n' }).endsWith('a\n'),
      true
    )
    assert.throws(
      () => writeRelease({ version: '6.1.0', date: '2026-12-17', notes: 'other' }, root),
      /already exists/
    )
    assert.match(readFileSync(file, 'utf8'), /- x/)
    writeRelease({ version: '6.1.0', date: '2026-12-17', notes: 'other' }, root, { force: true })
    assert.match(readFileSync(file, 'utf8'), /other/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a version names its tag, whether the tag is vX.Y.Z or an old package tag', () => {
  const tags = ['@aziontech/webkit@5.13.1', '@aziontech/webkit@5.14.0', 'v6.0.0']
  assert.equal(pickRange(tags, '@aziontech/webkit@5.14.0').current, '@aziontech/webkit@5.14.0')
  assert.equal(pickRange(tags, '5.14.0').current, '@aziontech/webkit@5.14.0')
  assert.equal(pickRange(tags, '5.14.0').previous, '@aziontech/webkit@5.13.1')
  assert.equal(pickRange(tags, 'v6.0.0').current, 'v6.0.0')
})

test('files under the old package folder packages/webkit count as Azion UI', () => {
  const sources = {
    catalog: { imports: {}, blocks: {} },
    patterns: { patterns: [] },
    flows: { flows: [] }
  }
  assert.deepEqual(
    userFacingArea('packages/webkit/src/components/sections/use-cases/use-cases.vue', sources),
    {
      kind: 'component',
      name: 'UseCases'
    }
  )
  assert.equal(
    userFacingArea('packages/webkit/src/components/sections/use-cases/use-cases.test.ts', sources),
    null
  )
})

test('--force is a flag, not a version', () => {
  assert.deepEqual(parseArgs(['v6.1.0', '--force']), {
    version: 'v6.1.0',
    previous: undefined,
    force: true,
    claudeCode: false
  })
  assert.equal(parseArgs(['v6.1.0']).force, false)
  assert.equal(parseArgs(['v6.1.0', '--claude-code']).claudeCode, true)
})

test('--claude-code writes the notes through the signed-in Claude Code CLI, with no tools', () => {
  const calls = []
  const run = (command, args, options) => {
    calls.push({ command, args, options })
    return '  The notes.  \n'
  }
  const text = askClaudeCode({ system: SYSTEM_PROMPT, prompt: 'Changes' }, run)
  assert.equal(text, 'The notes.')
  const [{ command, args, options }] = calls
  assert.equal(command, 'claude')
  assert.equal(args[args.indexOf('--model') + 1], MODEL)
  assert.equal(args[args.indexOf('--system-prompt') + 1], SYSTEM_PROMPT)
  assert.equal(args[args.indexOf('--tools') + 1], '')
  assert.ok(args.includes('-p'))
  assert.equal(options.input, 'Changes')
  assert.equal(options.cwd, tmpdir())
  assert.equal(options.env.CLAUDECODE, undefined)
  assert.throws(() => askClaudeCode({ system: 's', prompt: 'p' }, () => ' '), /no text/)
})

test('without ANTHROPIC_API_KEY the script stops with a clear message', async () => {
  const write = await writer({}, {})
  assert.throws(() => write({ system: '', prompt: '' }), /ANTHROPIC_API_KEY is not set/)
})

test('the workflow runs on a published release and by hand, and opens a pull request', () => {
  assert.match(workflow, /release:\n\s+types: \[published\]/)
  assert.match(workflow, /workflow_dispatch:/)
  assert.match(workflow, /^permissions: \{\}$/m)
  assert.match(workflow, /fetch-depth: 0/)
  assert.match(workflow, /ANTHROPIC_API_KEY: \$\{\{ secrets\.ANTHROPIC_API_KEY \}\}/)
  assert.match(workflow, /node scripts\/release-notes\.mjs/)
  assert.match(workflow, /docs\(ui\): release notes for/)
  assert.match(workflow, /force:\n\s+description:/)
  assert.match(workflow, /apps\/docs\/content\/releases\/\$VERSION\.md/)
  assert.match(workflow, /for path in "\$file" CHANGELOG\.md; do/)
  assert.match(workflow, /-X DELETE "repos\/\$GH_REPO\/contents\/\$path"/)
  const [write, pullRequest] = workflow.split(/^  pull-request:$/m)
  assert.ok(pullRequest, 'the pull request has its own job')
  assert.match(write, /contents: read\n\s+pull-requests: read/)
  assert.doesNotMatch(write, /: write/)
  assert.match(write, /npm ci [^\n]*--ignore-scripts/)
  assert.match(pullRequest, /contents: write/)
  assert.doesNotMatch(pullRequest, /\bnpm\b|\bnode\b/)
  assert.ok(
    pullRequest.indexOf('force=true') > pullRequest.indexOf('if [ -z "$open" ]'),
    'a branch is reset only when no pull request is open on it'
  )
  for (const uses of workflow.matchAll(/uses: ([^\s#]+)/g))
    assert.match(uses[1], /@[0-9a-f]{40}$/, uses[1])
  const releasePlease = readFileSync(resolve(ROOT, '.github/workflows/release-please.yml'), 'utf8')
  const notesStep = releasePlease.slice(releasePlease.indexOf('Dispatch the release notes'))
  assert.match(notesStep, /continue-on-error: true/)
  assert.ok(
    releasePlease.indexOf('Dispatch the release notes') >
      releasePlease.indexOf('Attach a CycloneDX SBOM'),
    'the notes dispatch runs after the SBOMs'
  )
  assert.doesNotMatch(
    releasePlease.slice(0, releasePlease.indexOf('Dispatch the release notes')),
    /release-notes\.yml/
  )
})

test('a generated or style file of the demos app is not a demo change', () => {
  for (const file of [
    'apps/demos/src/azion-ui.sources.css',
    'apps/demos/src/env.d.ts',
    'apps/demos/README.md'
  ])
    assert.equal(userFacingArea(file, sources), null, file)
  assert.deepEqual(userFacingArea('apps/demos/src/router.ts', sources), {
    kind: 'demo',
    name: 'Demos app'
  })
})

test('the PR step keeps only a real blob sha, so a missing file is created', () => {
  assert.match(workflow, /--jq \.sha 2>\/dev\/null\)" \|\| sha=""/)
  assert.match(workflow, /\[\[ "\$sha" =~ \^\[0-9a-f\]\{40\}\$ \]\] \|\| sha=""/)
  assert.doesNotMatch(workflow, /--jq \.sha 2>\/dev\/null \|\| true/)
})
