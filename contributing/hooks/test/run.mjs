#!/usr/bin/env node
// Test runner for the spec pipeline hooks and shared lib.
// Usage: node contributing/hooks/test/run.mjs
// Exit 0 = all tests passed; exit 1 = at least one failure.
//
// No external deps. Uses spawnSync to feed JSON to the hooks via stdin.

import { spawnSync } from 'node:child_process'
import {
  existsSync,
  readFileSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  writeFileSync,
  rmSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  parseSpecFile,
  parseYamlFrontmatter,
  validateFrontmatter,
  getSection,
  parseTable,
  defaultCellIsStringUndefined,
  bodyChecksum,
  CONSTRAINTS_PATH,
  constraintsReferenceErrors,
  missingCanonicalConstraints,
  parseVueSfc,
  extractAnimationClasses,
  hasMotionReduceEscape,
  resolveSpecForComponentPath,
  templateSectionErrors,
  TEMPLATE_2_SECTIONS
} from '../lib/spec.mjs'
import { collectSpecViolations } from '../lib/spec-compliance-checks.mjs'
import { checkAllSpecs, checkSpecFile, refreshChecksums } from '../lib/spec-integrity.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../../..')

// ---- tiny assertion framework ----

const results = []
function test(name, fn) {
  try {
    fn()
    results.push({ name, ok: true })
    process.stdout.write(`  ✓ ${name}\n`)
  } catch (err) {
    results.push({ name, ok: false, err: err?.message ?? String(err) })
    process.stdout.write(`  ✗ ${name}\n    ${err?.message ?? err}\n`)
  }
}
function assertEqual(actual, expected, msg) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `${msg ?? 'assertEqual'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    )
  }
}
function assertTrue(cond, msg) {
  if (!cond) throw new Error(msg ?? 'assertTrue failed')
}
function group(name, fn) {
  process.stdout.write(`\n${name}\n`)
  fn()
}

function runHook(hookRelPath, input, cwd = ROOT) {
  const res = spawnSync(process.execPath, [resolve(ROOT, hookRelPath)], {
    input: JSON.stringify(input),
    cwd,
    encoding: 'utf-8'
  })
  return { code: res.status, stderr: res.stderr ?? '', stdout: res.stdout ?? '' }
}

// ---- lib tests ----

group('lib: parseYamlFrontmatter', () => {
  test('parses strings, ints, dates, nested figma', () => {
    const fm = parseYamlFrontmatter(
      [
        'name: tooltip',
        'category: feedback',
        'spec_version: 1',
        'created: 2026-05-22',
        'figma:',
        '  url: https://figma.com/design/abc',
        '  node_id: 10:42'
      ].join('\n')
    )
    assertEqual(fm.name, 'tooltip')
    assertEqual(fm.category, 'feedback')
    assertEqual(fm.spec_version, 1)
    assertEqual(fm.created, '2026-05-22')
    assertEqual(fm.figma?.url, 'https://figma.com/design/abc')
    assertEqual(fm.figma?.node_id, '10:42')
  })
})

group('lib: validateFrontmatter', () => {
  test('valid template frontmatter (with placeholders) reports errors as expected', () => {
    // The template has placeholder values like <kebab-case-name> — that's not a valid name.
    const tplPath = resolve(ROOT, '.specs/_template.md')
    const { frontmatter } = parseSpecFile(tplPath)
    const errs = validateFrontmatter(frontmatter)
    // Template is a draft with placeholder values — must NOT pass.
    assertTrue(errs.length > 0, 'template placeholders should fail validation')
  })
  test('valid filled-out frontmatter passes', () => {
    const fm = {
      name: 'tooltip',
      category: 'feedback',
      structure: 'monolithic',
      status: 'draft',
      spec_version: 1,
      created: '2026-05-22',
      last_updated: '2026-05-22'
    }
    assertEqual(validateFrontmatter(fm), [])
  })
  test('approved status without checksum fails', () => {
    const fm = {
      name: 'tooltip',
      category: 'feedback',
      structure: 'monolithic',
      status: 'approved',
      spec_version: 1,
      created: '2026-05-22',
      last_updated: '2026-05-22'
    }
    const errs = validateFrontmatter(fm)
    assertTrue(
      errs.some((e) => e.startsWith('checksum:')),
      'should flag missing checksum'
    )
  })
  test('stability takes preview or ga, and may be absent', () => {
    const fm = {
      name: 'tooltip',
      category: 'feedback',
      structure: 'monolithic',
      status: 'draft',
      spec_version: 1,
      created: '2026-05-22',
      last_updated: '2026-05-22'
    }
    assertEqual(validateFrontmatter({ ...fm, stability: 'preview' }), [])
    assertEqual(validateFrontmatter({ ...fm, stability: 'ga' }), [])
    assertTrue(
      validateFrontmatter({ ...fm, stability: 'beta' }).some((e) => e.startsWith('stability:')),
      'should flag an unknown stability'
    )
  })
  test('invalid category fails', () => {
    const fm = {
      name: 'tooltip',
      category: 'bogus',
      structure: 'monolithic',
      status: 'draft',
      spec_version: 1,
      created: '2026-05-22',
      last_updated: '2026-05-22'
    }
    const errs = validateFrontmatter(fm)
    assertTrue(
      errs.some((e) => e.startsWith('category:')),
      'should flag bad category'
    )
  })
})

group('lib: body parsing', () => {
  test('getSection finds Props section in template', () => {
    const { body } = parseSpecFile(resolve(ROOT, '.specs/_template.md'))
    const props = getSection(body, 'Props')
    assertTrue(props?.includes('| Prop |'), 'Props header row present')
  })
  test('parseTable extracts rows from Props', () => {
    const { body } = parseSpecFile(resolve(ROOT, '.specs/_template.md'))
    const rows = parseTable(getSection(body, 'Props'))
    assertTrue(rows.length >= 3, `expected >=3 rows, got ${rows.length}`)
    const propNames = rows.map((r) => r.prop.replace(/`/g, ''))
    assertTrue(propNames.includes('variant'), 'variant missing')
    assertTrue(propNames.includes('size'), 'size missing')
    assertTrue(propNames.includes('disabled'), 'disabled missing')
  })
  test('defaultCellIsStringUndefined flags quoted undefined/null only', () => {
    assertTrue(
      defaultCellIsStringUndefined("`'undefined'`") === true,
      "quoted 'undefined' should flag"
    )
    assertTrue(defaultCellIsStringUndefined("`'null'`") === true, "quoted 'null' should flag")
    assertTrue(
      defaultCellIsStringUndefined('`undefined`') === false,
      'unquoted undefined is legitimate'
    )
    assertTrue(defaultCellIsStringUndefined("`''`") === false, 'empty string is legitimate')
    assertTrue(
      defaultCellIsStringUndefined("`'medium'`") === false,
      'real string default is legitimate'
    )
  })
})

group('lib: template 2 sections', () => {
  const filled = TEMPLATE_2_SECTIONS.map((h) => `## ${h}\n\n- Filled in.\n`).join('\n')
  test('a template-1 spec created before the cutoff is exempt', () => {
    assertEqual(templateSectionErrors({ created: '2026-05-22' }, '## Purpose\n\nx\n'), [])
  })
  test('a spec created after the cutoff must declare template 2', () => {
    const errs = templateSectionErrors({ created: '2030-01-01' }, filled)
    assertTrue(
      errs.some((e) => e.startsWith('template:')),
      'should require template: 2'
    )
  })
  test('a template-2 spec with every section filled passes', () => {
    assertEqual(templateSectionErrors({ template: 2, created: '2030-01-01' }, filled), [])
  })
  test('a template-2 spec missing or leaving a section as a placeholder fails', () => {
    const tpl = getSection(parseSpecFile(resolve(ROOT, '.specs/_template.md')).body, 'Performance')
    const body = filled.replace('## Performance\n\n- Filled in.', `## Performance\n\n${tpl}`)
    const errs = templateSectionErrors(
      { template: 2 },
      body.replace(/## Responsive[\s\S]*?(?=## )/, '')
    )
    assertTrue(
      errs.some((e) => e.includes('Responsive') && e.includes('missing')),
      'flags missing section'
    )
    assertTrue(
      errs.some((e) => e.includes('Performance') && e.includes('placeholder')),
      'flags placeholder'
    )
  })
  test('the template itself declares template 2 and carries every section', () => {
    const { frontmatter, body } = parseSpecFile(resolve(ROOT, '.specs/_template.md'))
    assertEqual(frontmatter.template, 2)
    for (const h of TEMPLATE_2_SECTIONS)
      assertTrue(getSection(body, h) !== null, `template has ## ${h}`)
  })
})

group('lib: checksum', () => {
  test('bodyChecksum is deterministic', () => {
    const { body } = parseSpecFile(resolve(ROOT, '.specs/_template.md'))
    const a = bodyChecksum(body)
    const b = bodyChecksum(body)
    assertEqual(a, b)
    assertTrue(/^[a-f0-9]{64}$/.test(a), 'looks like sha256 hex')
  })
})

group('lib: constraints reference', () => {
  test('.specs/_constraints.md holds every canonical constraint', () => {
    assertEqual(missingCanonicalConstraints(readFileSync(CONSTRAINTS_PATH, 'utf-8')), [])
    assertEqual(missingCanonicalConstraints('').length > 0, true)
  })
  test('the template points at the shared file', () => {
    const { body } = parseSpecFile(resolve(ROOT, '.specs/_template.md'))
    assertEqual(constraintsReferenceErrors(body), [])
  })
  test('fixture _missing-constraints.md fails', () => {
    const { body } = parseSpecFile(resolve(ROOT, '.specs/__fixtures__/_missing-constraints.md'))
    assertEqual(constraintsReferenceErrors(body).length, 1)
  })
})

group('lib: .vue parser', () => {
  test('parseVueSfc returns empty shape for empty input', () => {
    const r = parseVueSfc('<template><div/></template>')
    assertEqual(r.props, [])
    assertEqual(r.emits, [])
    assertEqual(r.slots, [])
    assertEqual(r.defineOptionsName, null)
  })
  test('parseVueSfc extracts defineProps with JSDoc', () => {
    const sfc = `
<script setup lang="ts">
defineOptions({ name: 'Tooltip', inheritAttrs: false })
interface Props {
  /** Text shown inside the tooltip. */
  text?: string
  /** Disables tooltip activation. */
  disabled?: boolean
}
const props = withDefaults(defineProps<Props>(), { text: '', disabled: false })
const emit = defineEmits<{
  show: [event: MouseEvent]
  hide: [event: MouseEvent]
}>()
defineSlots<{ default(): unknown }>()
</script>
<template><div/></template>`
    const r = parseVueSfc(sfc)
    assertEqual(r.defineOptionsName, 'Tooltip')
    assertEqual(r.props.map((p) => p.name).sort(), ['disabled', 'text'])
    assertEqual(r.emits.map((e) => e.name).sort(), ['hide', 'show'])
    assertEqual(
      r.slots.map((s) => s.name),
      ['default']
    )
  })
  test('parseVueSfc extracts defineProps with indented closing brace', () => {
    const sfc = `
<script setup lang="ts">
  interface Props {
    /** Label text. */
    label?: string
    /** Disables the control. */
    disabled?: boolean
  }
  const props = withDefaults(defineProps<Props>(), { label: '', disabled: false })
</script>
<template><div /></template>`
    const r = parseVueSfc(sfc)
    assertEqual(r.props.map((p) => p.name).sort(), ['disabled', 'label'])
  })
})

group('lib: animation extraction', () => {
  test('extractAnimationClasses picks up animate-* and transition-*', () => {
    const vue =
      '<div class="animate-popup-scale-in transition-colors duration-150 ease-out motion-reduce:transition-none"></div>'
    const classes = extractAnimationClasses(vue)
    assertTrue(classes.includes('animate-popup-scale-in'))
    assertTrue(classes.includes('transition-colors'))
    assertTrue(classes.includes('duration-150'))
    assertTrue(classes.includes('ease-out'))
  })
  test('hasMotionReduceEscape detects motion-reduce escapes', () => {
    assertTrue(hasMotionReduceEscape('class="animate-fade-in motion-reduce:animate-none"'))
    assertTrue(!hasMotionReduceEscape('class="animate-fade-in"'))
  })
})

group('lib: component path resolution', () => {
  test('resolveSpecForComponentPath maps azion-ui-layer .vue', () => {
    const r = resolveSpecForComponentPath(
      resolve(ROOT, 'packages/ui/src/components/feedback/tooltip/tooltip.vue'),
      ROOT
    )
    assertEqual(r?.category, 'feedback')
    assertEqual(r?.name, 'tooltip')
  })
  test('resolveSpecForComponentPath returns null for non-azion-ui paths', () => {
    assertEqual(resolveSpecForComponentPath(resolve(ROOT, 'random/file.vue'), ROOT), null)
  })
})

const MISSING_SPEC_VUE = 'packages/ui/src/components/feedback/no-such-widget/no-such-widget.vue'

// ---- hook tests ----

group('hook: enforce-spec-exists.mjs', () => {
  test('non-target path passes through (exit 0)', () => {
    const r = runHook('contributing/hooks/enforce-spec-exists.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, 'random/file.vue') }
    })
    assertEqual(r.code, 0)
  })
  test('component with an approved spec passes (exit 0)', () => {
    const r = runHook('contributing/hooks/enforce-spec-exists.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/src/components/action/button/button.vue')
      }
    })
    assertEqual(r.code, 0)
  })
  test('new component without spec blocks (exit 2)', () => {
    assertTrue(!existsSync(resolve(ROOT, '.specs/no-such-widget.md')))
    const r = runHook('contributing/hooks/enforce-spec-exists.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, MISSING_SPEC_VUE) }
    })
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('Spec missing'), 'stderr mentions missing spec')
  })
  test('non-Write tool name skipped (exit 0)', () => {
    const r = runHook('contributing/hooks/enforce-spec-exists.mjs', {
      tool_name: 'Read',
      tool_input: { file_path: resolve(ROOT, 'random.vue') }
    })
    assertEqual(r.code, 0)
  })
})

group('hook: validate-spec-compliance.mjs', () => {
  test('non-target path passes through (exit 0)', () => {
    const r = runHook('contributing/hooks/validate-spec-compliance.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, 'random/file.vue') }
    })
    assertEqual(r.code, 0)
  })
  test('component that matches its spec passes (exit 0)', () => {
    const r = runHook('contributing/hooks/validate-spec-compliance.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/src/components/action/button/button.vue')
      }
    })
    assertEqual(r.code, 0)
  })
  test('non-existent .vue path passes through (exit 0)', () => {
    const r = runHook('contributing/hooks/validate-spec-compliance.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, MISSING_SPEC_VUE) }
    })
    assertEqual(r.code, 0)
  })
})

const MOTION_ROOT = mkdtempSync(join(tmpdir(), 'azion-ui-motion-'))
const motionSpec = (rows) =>
  [
    '---',
    'name: demo-panel',
    'category: overlay',
    'structure: composition',
    'status: implemented',
    '---',
    '',
    '## Motion & Animations',
    '',
    '| Trigger | Animation / Transition | Token | Reduced-motion fallback |',
    '| ------- | ---------------------- | ----- | ----------------------- |',
    ...rows,
    ''
  ].join('\n')
const motionVue = (cls) => `<template><div class="${cls}"></div></template>\n`
const MOTION_DIR = 'packages/ui/src/components/overlay/demo-panel'
const writeMotion = (rel, text) => {
  const abs = resolve(MOTION_ROOT, rel)
  mkdirSync(dirname(abs), { recursive: true })
  writeFileSync(abs, text)
  return abs
}
writeMotion(
  'packages/ui/catalog.json',
  JSON.stringify({ tokens: { animations: ['fade-in', 'fade-out', 'page-enter'] } })
)
const motionOf = (abs) =>
  (collectSpecViolations(abs, MOTION_ROOT)?.violations ?? []).filter((v) =>
    v.startsWith('Animation')
  )

group('lib: spec-compliance animations per part', () => {
  writeMotion(
    '.specs/demo-panel.md',
    motionSpec([
      '| open | `animate-fade-in` on the content | semantic | `motion-reduce:animate-none` |',
      '| close | `animate-fade-out` on the content | semantic | `motion-reduce:animate-none` |'
    ])
  )
  const root = writeMotion(`${MOTION_DIR}/demo-panel.vue`, motionVue('flex'))
  const content = writeMotion(
    `${MOTION_DIR}/demo-panel-content/demo-panel-content.vue`,
    motionVue('animate-fade-in data-[closed]:animate-fade-out motion-reduce:animate-none')
  )
  const trigger = writeMotion(
    `${MOTION_DIR}/demo-panel-trigger/demo-panel-trigger.vue`,
    motionVue('inline-flex')
  )
  test('a part that renders no animation is not flagged for the root table', () => {
    assertEqual(motionOf(trigger), [])
  })
  test('the part that renders the animations passes', () => {
    assertEqual(motionOf(content), [])
  })
  test('the root passes when its parts render every row', () => {
    assertEqual(motionOf(root), [])
  })
  test('the root is flagged for a row no file of the component renders', () => {
    writeMotion(
      `${MOTION_DIR}/demo-panel-content/demo-panel-content.vue`,
      motionVue('animate-fade-in motion-reduce:animate-none')
    )
    assertEqual(motionOf(root), ['Animation classes in spec but missing in .vue: animate-fade-out'])
    assertEqual(motionOf(trigger), [])
  })
  test('a part rendering an animation the spec does not list is flagged', () => {
    writeMotion(
      `${MOTION_DIR}/demo-panel-trigger/demo-panel-trigger.vue`,
      motionVue('animate-page-enter motion-reduce:animate-none')
    )
    assertEqual(motionOf(trigger), [
      'Animation classes in .vue but not in spec: animate-page-enter'
    ])
  })
  test('a part without a motion-reduce escape is flagged', () => {
    writeMotion(
      `${MOTION_DIR}/demo-panel-content/demo-panel-content.vue`,
      motionVue('animate-fade-in animate-fade-out')
    )
    assertTrue(motionOf(content).some((v) => v.includes('motion-reduce')))
  })
  test('a single-file component still reports its own missing rows', () => {
    writeMotion(
      '.specs/demo-chip.md',
      motionSpec(['| open | `animate-fade-in` | semantic | `motion-reduce:animate-none` |'])
    )
    const chip = writeMotion(
      'packages/ui/src/components/overlay/demo-chip/demo-chip.vue',
      motionVue('flex')
    )
    assertEqual(motionOf(chip), ['Animation classes in spec but missing in .vue: animate-fade-in'])
  })
})

group('lib: spec-compliance animations in private parts', () => {
  const dir = 'packages/ui/src/components/overlay'
  const importing = (from, cls = 'flex') =>
    `<script setup>\n  import Part from '${from}'\n</script>\n${motionVue(cls)}`
  const rows = ['| open | `animate-fade-in` | semantic | `motion-reduce:animate-none` |']
  writeMotion('.specs/demo-tip.md', motionSpec(rows).replace('demo-panel', 'demo-tip'))
  writeMotion('.specs/demo-note.md', motionSpec(rows).replace('demo-panel', 'demo-note'))
  const tip = writeMotion(`${dir}/demo-tip/demo-tip.vue`, importing('./parts/demo-tip-frame.vue'))
  writeMotion(`${dir}/demo-tip/parts/demo-tip-frame.vue`, importing('./demo-tip-bubble.vue'))
  const bubble = writeMotion(
    `${dir}/demo-tip/parts/demo-tip-bubble.vue`,
    motionVue('animate-fade-in motion-reduce:animate-none')
  )
  const note = writeMotion(
    `${dir}/demo-note/demo-note.vue`,
    importing('../demo-tip/parts/demo-tip-bubble.vue')
  )
  test('a root counts the animations of a private part it imports through another part', () => {
    assertEqual(motionOf(tip), [])
  })
  test('a root counts the animations of a private part of another component', () => {
    assertEqual(motionOf(note), [])
  })
  test('a file under parts/ is not checked against a spec on its own', () => {
    assertEqual(collectSpecViolations(bubble, MOTION_ROOT, { requireSpec: true }), null)
  })
  test('an animation in an imported private part that the spec does not list is flagged on the importer', () => {
    writeMotion(
      `${dir}/demo-tip/parts/demo-tip-bubble.vue`,
      motionVue('animate-fade-in animate-page-enter motion-reduce:animate-none')
    )
    assertEqual(motionOf(tip), ['Animation classes in .vue but not in spec: animate-page-enter'])
    assertEqual(motionOf(note), ['Animation classes in .vue but not in spec: animate-page-enter'])
    assertEqual(collectSpecViolations(bubble, MOTION_ROOT, { requireSpec: true }), null)
  })
  test('a root is flagged when the private part it imports stops rendering a spec row', () => {
    writeMotion(`${dir}/demo-tip/parts/demo-tip-bubble.vue`, motionVue('flex'))
    assertEqual(motionOf(tip), ['Animation classes in spec but missing in .vue: animate-fade-in'])
    assertEqual(motionOf(note), ['Animation classes in spec but missing in .vue: animate-fade-in'])
  })
})

group('hook: validate-authoring.mjs comments', () => {
  const write = (rel, content) =>
    runHook('contributing/hooks/validate-authoring.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, rel), content }
    })
  test('a prose comment in a component blocks (exit 2)', () => {
    const r = write('packages/ui/src/components/action/button/zz.ts', '// why\nexport const a = 1')
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('prose-comment'), 'names the check')
  })
  test('a prose comment in another package blocks (exit 2)', () => {
    assertEqual(write('packages/theme/src/zz.js', 'export const a = 1 // note').code, 2)
  })
  test('prop JSDoc and directives pass (exit 0)', () => {
    const sfc = [
      '<script setup lang="ts">',
      '  interface Props {',
      '    /** Visual variant. */',
      '    kind?: string',
      '  }',
      '  defineProps<Props>()',
      '  // eslint-disable-next-line no-console',
      '  console.log(1)',
      '</script>',
      '<template><div /></template>'
    ].join('\n')
    assertEqual(write('packages/ui/src/components/action/button/zz.vue', sfc).code, 0)
  })
  test('test files are out of scope (exit 0)', () => {
    assertEqual(write('packages/ui/src/components/action/button/zz.test.ts', '// ok\n').code, 0)
  })
})

group('hook: validate-authoring.mjs texture backdrop', () => {
  const write = (rel, content) =>
    runHook('contributing/hooks/validate-authoring.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, rel), content }
    })
  const example = (scene) =>
    [
      '<script setup>',
      "  import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'",
      '</script>',
      '<template>',
      `  <ConsoleShowcaseSection${scene}>`,
      '    <template #scene><Chart aria-label="Requests" /></template>',
      '  </ConsoleShowcaseSection>',
      '</template>'
    ].join('\n')
  test('a chart on a textured band in an example blocks (exit 2)', () => {
    const r = write('packages/ui/examples/chart/zz.vue', example(' title="Firewall"'))
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('texture-backdrop:graphic-on-texture'), 'names the check')
  })
  test('page JSON with a chart scene on a textured band blocks (exit 2)', () => {
    const entry = JSON.stringify({
      _id: 'console-showcase-section',
      props: { title: 'Firewall' },
      scenes: { scene: { component: 'Chart' } }
    })
    assertEqual(write('packages/ui/examples/chart/zz.json', entry).code, 2)
  })
  test('the diagram layout, which paints no texture, passes (exit 0)', () => {
    assertEqual(write('packages/ui/examples/chart/zz.vue', example(' variant="diagram"')).code, 0)
  })
})

group('hook: validate-authoring.mjs slot presence', () => {
  const write = (content) =>
    runHook('contributing/hooks/validate-authoring.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/src/components/action/button/zz.vue'),
        content
      }
    })
  const sfc = (presence) =>
    [
      '<script setup lang="ts">',
      "  import { computed, useSlots } from 'vue'",
      '  defineSlots<{',
      '    /** Media. */',
      '    media(): unknown',
      '  }>()',
      '  const slots = useSlots()',
      `  ${presence}`,
      '</script>',
      '<template><div v-if="hasMedia"><slot name="media" /></div></template>'
    ].join('\n')
  test('typed computed reading slot presence blocks (exit 2)', () => {
    const r = write(sfc('const hasMedia = computed<boolean>(() => Boolean(slots.media))'))
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('computed-slot-presence'), 'names the check')
  })
  test('render-time slot presence passes (exit 0)', () => {
    assertEqual(write(sfc('const hasMedia = () => Boolean(slots.media)')).code, 0)
  })
})

group('hook: validate-authoring.mjs built-in strings', () => {
  const write = (rel, content) =>
    runHook('contributing/hooks/validate-authoring.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: resolve(ROOT, rel), content }
    })
  const sfc = (template, defaults = '') =>
    [
      '<script setup lang="ts">',
      '  interface Props {',
      '    /** Visible label. */',
      '    label?: string',
      '  }',
      `  withDefaults(defineProps<Props>(), { ${defaults} })`,
      '</script>',
      `<template>${template}</template>`
    ].join('\n')
  test('a literal aria-label in a component template blocks (exit 2)', () => {
    const r = write(
      'packages/ui/src/components/action/button/zz.vue',
      sfc('<button aria-label="Close dialog" />')
    )
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('i18n:hardcoded-ui-string'), 'names the check')
  })
  test('an English prop default blocks (exit 2)', () => {
    const r = write(
      'packages/ui/src/components/action/button/zz.vue',
      sfc('<span />', "\n    label: 'Save changes'\n")
    )
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('i18n:hardcoded-default-string'), 'names the check')
  })
  test('a catalog-bound label passes (exit 0)', () => {
    const r = write(
      'packages/ui/src/components/action/button/zz.vue',
      sfc('<button :aria-label="t(\'dialog.close\')" />')
    )
    assertEqual(r.code, 0)
  })
  test('examples are product copy and out of scope (exit 0)', () => {
    assertEqual(
      write('packages/ui/examples/button/zz.vue', sfc('<button aria-label="Close dialog" />')).code,
      0
    )
  })
})

group('hook: validate-authoring-docs.mjs document size', () => {
  const DOCS_ROOT = mkdtempSync(join(realpathSync(tmpdir()), 'azion-ui-doc-size-'))
  spawnSync('git', ['init', '-q'], { cwd: DOCS_ROOT })
  writeFileSync(join(DOCS_ROOT, '.gitignore'), 'notes/\n')
  const write = (file, size) => {
    const path = join(DOCS_ROOT, file)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, 'x'.repeat(size))
    return runHook(
      'contributing/hooks/validate-authoring-docs.mjs',
      { tool_name: 'Write', tool_input: { file_path: path } },
      DOCS_ROOT
    )
  }
  test('blocks a rule over 24,000 characters and names the practice', () => {
    const r = write('contributing/rules/long.md', 24001)
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('24,001 characters, over the limit of 24,000'), r.stderr)
    assertTrue(r.stderr.includes('contributing/docs/SKILL_PRACTICES.md'), r.stderr)
  })
  test('blocks a document over 40,000 characters and passes one under it', () => {
    assertEqual(write('contributing/docs/long.md', 40001).code, 2)
    assertEqual(write('contributing/docs/short.md', 40000).code, 0)
  })
  test('blocks a document in a folder with no kind, not one git ignores', () => {
    const r = write('handbook/intro.md', 10)
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('[doc-kind]'), r.stderr)
    assertEqual(write('notes/intro.md', 50000).code, 0)
  })
  test('passes a register of any size', () => {
    assertEqual(write('ROADMAP.md', 90000).code, 0)
  })
  rmSync(DOCS_ROOT, { recursive: true, force: true })
})

group('hook: validate-references.mjs', () => {
  test('the Code Connect runtime resolves in a .figma.ts template (exit 0)', () => {
    const r = runHook('contributing/hooks/validate-references.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/src/components/action/button/zz.figma.ts'),
        content: "import figma from 'figma'"
      }
    })
    assertEqual(r.code, 0)
  })
  test('a named virtual module resolves, as Vite plugins serve it (exit 0)', () => {
    const r = runHook('contributing/hooks/validate-references.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'apps/docs/src/pages/zz-page.vue'),
        content:
          '<script setup lang="ts">\n  import FILES from \'virtual:docs-logo-files\'\n</script>\n'
      }
    })
    assertEqual(r.code, 0)
  })
  test('a block sample.ts may import types from its page before the page exists (exit 0)', () => {
    const r = runHook('contributing/hooks/validate-references.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/blocks/zz/zz-new/sample.ts'),
        content: "import type { ZzRow } from './zz-new.vue'\nexport const rows: ZzRow[] = []\n"
      }
    })
    assertEqual(r.code, 0)
  })
  test('a missing value import in a block still blocks (exit 2)', () => {
    const r = runHook('contributing/hooks/validate-references.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/blocks/zz/zz-new/zz-new.vue'),
        content: '<script setup lang="ts">\nimport { rows } from \'./sample\'\n</script>\n'
      }
    })
    assertEqual(r.code, 2)
  })
  test('a type import that leaves the block folder still blocks (exit 2)', () => {
    const r = runHook('contributing/hooks/validate-references.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/blocks/zz/zz-new/sample.ts'),
        content: "import type { Row } from '../../other/missing.vue'\n"
      }
    })
    assertEqual(r.code, 2)
  })
  test('the Code Connect runtime blocks outside a .figma.ts template (exit 2)', () => {
    const r = runHook('contributing/hooks/validate-references.mjs', {
      tool_name: 'Write',
      tool_input: {
        file_path: resolve(ROOT, 'packages/ui/src/components/action/button/zz.ts'),
        content: "import figma from 'figma'"
      }
    })
    assertEqual(r.code, 2)
  })
})

const INTEGRITY_ROOT = realpathSync(mkdtempSync(join(tmpdir(), 'azion-ui-integrity-')))
const CONSTRAINTS_REF =
  '## Constraints — DO NOT\n\nEvery constraint in [`_constraints.md`](_constraints.md) applies.\n'
const INTEGRITY_BODY = `\n# Gadget\n\n## Purpose\n\nA gadget.\n\n${CONSTRAINTS_REF}`
const integritySpec = (
  status,
  { checksum = bodyChecksum(INTEGRITY_BODY), body = INTEGRITY_BODY } = {}
) =>
  [
    '---',
    'name: gadget',
    'category: content',
    'structure: monolithic',
    `status: ${status}`,
    'spec_version: 1',
    ...(checksum ? [`checksum: ${checksum}`] : []),
    'created: 2026-01-01',
    'last_updated: 2026-01-01',
    '---',
    body
  ].join('\n')
const writeIntegritySpec = (text) => {
  mkdirSync(resolve(INTEGRITY_ROOT, '.specs'), { recursive: true })
  writeFileSync(resolve(INTEGRITY_ROOT, '.specs/gadget.md'), text)
  return resolve(INTEGRITY_ROOT, '.specs/gadget.md')
}
const GADGET_VUE = 'packages/ui/src/components/content/gadget/gadget.vue'
const kindsOf = (errors) => errors.map((e) => e.kind)

group('lib: spec-integrity (shared by enforce-spec-exists and check-spec-integrity)', () => {
  test('an implemented spec with a matching checksum passes', () => {
    assertEqual(
      kindsOf(checkSpecFile(writeIntegritySpec(integritySpec('implemented')), INTEGRITY_ROOT)),
      []
    )
  })
  test('a draft spec fails on status', () => {
    const errors = checkSpecFile(
      writeIntegritySpec(integritySpec('draft', { checksum: '' })),
      INTEGRITY_ROOT
    )
    assertEqual(kindsOf(errors), ['status'])
  })
  test('an edited body fails on checksum', () => {
    const path = writeIntegritySpec(
      integritySpec('implemented', { body: `${INTEGRITY_BODY}\nEdited.\n` })
    )
    assertEqual(kindsOf(checkSpecFile(path, INTEGRITY_ROOT)), ['checksum'])
  })
  test('locked is not a status', () => {
    assertEqual(
      kindsOf(checkSpecFile(writeIntegritySpec(integritySpec('locked')), INTEGRITY_ROOT)),
      ['frontmatter']
    )
  })
  const sealed = (body) => integritySpec('implemented', { body, checksum: bodyChecksum(body) })
  const kindsOfBody = (body) =>
    kindsOf(checkSpecFile(writeIntegritySpec(sealed(body)), INTEGRITY_ROOT))
  test('a spec with no link to _constraints.md, or with a pasted constraint, fails', () => {
    assertEqual(kindsOfBody(INTEGRITY_BODY.replace(CONSTRAINTS_REF, '')), ['constraints'])
    assertEqual(kindsOfBody(INTEGRITY_BODY.replace('(_constraints.md)', '(README.md)')), [
      'constraints'
    ])
    assertEqual(
      kindsOfBody(`${INTEGRITY_BODY}\n- Do not invent imports. Every path must exist.\n`),
      ['constraints']
    )
  })
  test('a limit of the component alone may follow the link', () => {
    assertEqual(kindsOfBody(`${INTEGRITY_BODY}\n- Never render two gadgets in one row.\n`), [])
  })
  test('a decision section, an internal code or a decision credit fails', () => {
    for (const text of [
      '## Decisions and open questions\n\n- **Blue.** It reads better.',
      '## Spec review\n\nApproved.',
      '### Open questions\n\n- Which blue?',
      'The gadget is blue (RV-T2-1).',
      'The gadget is blue (RV-D2c).',
      'Its hit area is 44 px (TT01).',
      'The gadget is blue (owner decision).',
      'The gadget is blue (owner 2026-11-18).'
    ])
      assertEqual(kindsOfBody(`\n${text}\n${INTEGRITY_BODY}`), ['history'])
  })
  test('standard names, literals in backticks, code and the owner of a value pass', () => {
    assertEqual(
      kindsOfBody(
        `\nUTF-8 text, a UTC-5 zone, the \`AB-12\` plate, F2 and Amazon S3. The owner decides.\n\n\`\`\`vue\n<A id="AB-12" />\n\`\`\`\n${INTEGRITY_BODY}`
      ),
      []
    )
  })
  test('refreshChecksums seals an edited spec and leaves the rest alone', () => {
    const path = writeIntegritySpec(
      integritySpec('implemented', { body: `${INTEGRITY_BODY}\nEdited.\n` })
    )
    const run = () => refreshChecksums(INTEGRITY_ROOT, { today: '2026-12-28' })
    assertEqual(run(), { written: ['.specs/gadget.md'], refused: [] })
    assertEqual(checkSpecFile(path, INTEGRITY_ROOT), [])
    assertEqual(parseSpecFile(path).frontmatter.last_updated, '2026-12-28')
    assertEqual(parseSpecFile(path).body, `${INTEGRITY_BODY}\nEdited.\n`)
    assertEqual(run(), { written: [], refused: [] })
  })
  test('refreshChecksums refuses a spec that breaks another rule, and an unknown name', () => {
    writeIntegritySpec(
      integritySpec('implemented', { body: `${INTEGRITY_BODY}\n## Decisions\n\n- Blue.\n` })
    )
    assertEqual(refreshChecksums(INTEGRITY_ROOT, { today: '2026-12-28' }), {
      written: [],
      refused: [{ file: '.specs/gadget.md', kinds: ['history'] }]
    })
    assertEqual(refreshChecksums(INTEGRITY_ROOT, { names: ['nope'], today: '2026-12-28' }), {
      written: [],
      refused: [{ file: '.specs/nope.md', kinds: ['missing'] }]
    })
  })
  const PART_LINE = 'Part: [Gadget: parts](gadget/parts.md), its parts. Open it to change one.'
  const PART_BODY =
    '- `gadget-knob`: see [the use](../gadget.md#purpose) and [the list](../_constraints.md#x).'
  const PARTED_BODY = `${INTEGRITY_BODY}\n## Sub-components\n\n${PART_LINE}\n`
  const WHOLE_BODY = PARTED_BODY.replace(
    PART_LINE,
    '- `gadget-knob`: see [the use](#purpose) and [the list](_constraints.md#x).'
  )
  const PART_OPENING = '# Gadget: parts\n\nPart of [the spec](../gadget.md).\n\n'
  const partPath = resolve(INTEGRITY_ROOT, '.specs/gadget/parts.md')
  const writeParted = (part = `${PART_OPENING}${PART_BODY}\n`) => {
    mkdirSync(dirname(partPath), { recursive: true })
    writeFileSync(partPath, part)
    return writeIntegritySpec(
      integritySpec('implemented', {
        body: PARTED_BODY,
        checksum: bodyChecksum(`${WHOLE_BODY}\n${PART_LINE}\n${PART_OPENING}`)
      })
    )
  }
  const failedKinds = () =>
    checkAllSpecs(INTEGRITY_ROOT).flatMap(({ file, errors }) =>
      errors.map((e) => `${file} ${e.kind}`)
    )
  test('a spec reads as one contract with its parts, and its checksum covers them', () => {
    const path = writeParted()
    assertEqual(parseSpecFile(path).body, WHOLE_BODY)
    assertEqual(getSection(parseSpecFile(path).body, 'Sub-components').startsWith('- `gad'), true)
    assertEqual(failedKinds(), [])
    writeFileSync(partPath, readFileSync(partPath, 'utf-8').replace('gadget-knob', 'gadget-dial'))
    assertEqual(failedKinds(), ['.specs/gadget.md checksum'])
    assertEqual(refreshChecksums(INTEGRITY_ROOT, { today: '2026-12-30' }), {
      written: ['.specs/gadget.md'],
      refused: []
    })
    assertEqual(failedKinds(), [])
    assertTrue(readFileSync(path, 'utf-8').includes(PART_LINE), 'the seal keeps the Part line')
  })
  test('the Part line and the opening line of a part are sealed and checked for history', () => {
    const path = writeParted()
    writeFileSync(partPath, readFileSync(partPath, 'utf-8').replace('.md).', '.md). Never use it.'))
    assertEqual(failedKinds(), ['.specs/gadget.md checksum'])
    writeParted()
    writeFileSync(path, readFileSync(path, 'utf-8').replace('its parts.', 'gone (owner decision).'))
    assertEqual(failedKinds(), ['.specs/gadget.md history', '.specs/gadget.md checksum'])
  })
  test('history in a part fails like history in the spec', () => {
    writeParted(`# Gadget: parts\n\nPart of [the spec](../gadget.md).\n\nBlue (owner decision).\n`)
    assertTrue(failedKinds().includes('.specs/gadget.md history'))
  })
  test('a part that is missing, malformed, nested or of another spec fails', () => {
    for (const part of [
      PART_BODY,
      `# Gadget: parts\n\nNo link back.\n\n${PART_BODY}\n`,
      `# Gadget: parts\n\nPart of [the spec](../gadget.md).\n\n${PART_LINE}\n`
    ]) {
      writeParted(part)
      assertEqual(failedKinds(), ['.specs/gadget.md read'])
    }
    writeParted()
    rmSync(partPath)
    assertEqual(failedKinds(), ['.specs/gadget.md read'])
    writeIntegritySpec(
      integritySpec('implemented', { body: PARTED_BODY.replace('(gadget/', '(widget/') })
    )
    assertEqual(failedKinds(), ['.specs/gadget.md read'])
  })
  test('a part no spec reads fails, with or without a spec beside it', () => {
    writeParted()
    writeIntegritySpec(integritySpec('implemented'))
    assertEqual(failedKinds(), ['.specs/gadget/parts.md orphan'])
    writeParted()
    mkdirSync(resolve(INTEGRITY_ROOT, '.specs/ghost'), { recursive: true })
    writeFileSync(resolve(INTEGRITY_ROOT, '.specs/ghost/parts.md'), '# Ghost\n')
    assertEqual(failedKinds(), ['.specs/ghost/parts.md orphan'])
    rmSync(resolve(INTEGRITY_ROOT, '.specs/ghost'), { recursive: true })
    rmSync(dirname(partPath), { recursive: true })
  })
  test('an approved spec passes until its component ships, then must be implemented', () => {
    const path = writeIntegritySpec(integritySpec('approved'))
    assertEqual(kindsOf(checkSpecFile(path, INTEGRITY_ROOT)), [])
    mkdirSync(resolve(INTEGRITY_ROOT, dirname(GADGET_VUE)), { recursive: true })
    assertEqual(kindsOf(checkSpecFile(path, INTEGRITY_ROOT)), ['shipped-status'])
    assertEqual(kindsOf(checkSpecFile(path, INTEGRITY_ROOT, { shipped: false })), [])
  })
  test('checkAllSpecs skips _template.md, _constraints.md and README.md', () => {
    writeFileSync(resolve(INTEGRITY_ROOT, '.specs/_template.md'), 'status: draft\n')
    writeFileSync(resolve(INTEGRITY_ROOT, '.specs/README.md'), '# Specs\n')
    writeFileSync(resolve(INTEGRITY_ROOT, '.specs/_constraints.md'), '# Constraints\n')
    writeIntegritySpec(integritySpec('implemented'))
    assertEqual(checkAllSpecs(INTEGRITY_ROOT), [])
  })
  test('the hook blocks a Write when the spec is draft (exit 2)', () => {
    writeIntegritySpec(integritySpec('draft', { checksum: '' }))
    const r = runHook(
      'contributing/hooks/enforce-spec-exists.mjs',
      { tool_name: 'Write', tool_input: { file_path: resolve(INTEGRITY_ROOT, GADGET_VUE) } },
      INTEGRITY_ROOT
    )
    assertEqual(r.code, 2)
    assertTrue(r.stderr.includes('Spec status is "draft"'), 'stderr names the status')
  })
})

// ---- summary ----

const failed = results.filter((r) => !r.ok)
process.stdout.write(
  `\n${results.length} tests, ${results.length - failed.length} passed, ${failed.length} failed.\n`
)
rmSync(MOTION_ROOT, { recursive: true, force: true })
rmSync(INTEGRITY_ROOT, { recursive: true, force: true })
process.exit(failed.length === 0 ? 0 : 1)
