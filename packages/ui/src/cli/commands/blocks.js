import {
  acceptDiff,
  applyAdd,
  applyRemove,
  MANIFEST,
  planAdd,
  planDiff,
  planRemove
} from '../blocks.js'
import { planSources, writeSources } from '../css-sources.js'
import { applyAddFlow, isFlowId, listFlows, planAddFlow } from '../flows.js'
import { catalogFor, resolveAzionUi } from '../source.js'
import { colorize, diffStats } from '../text-diff.js'
import { err, json, out, useColor } from './output.js'

function refreshSourcesAfterAdd(projectDir) {
  const plan = planSources(projectDir)
  if (plan.current === null || !plan.resolved) return
  if (writeSources(plan)) out(`updated ${plan.file} — ${plan.files.length} Azion UI file(s)\n`)
}

function addReport(plan, parsed, written) {
  return {
    ok: plan.ok,
    dryRun: parsed.dryRun,
    ...(plan.id ? { id: plan.id, version: plan.version } : {}),
    files: (plan.files || []).map(({ content: _content, ...f }) => f),
    ...(plan.guidelines ? { guidelines: plan.guidelines.path } : {}),
    imports: plan.imports,
    route: plan.route,
    written,
    errors: plan.errors,
    warnings: plan.warnings || [],
    ...(plan.suggestions?.length ? { suggestions: plan.suggestions } : {})
  }
}

function printAddFailure(plan) {
  for (const e of plan.errors) err(`ERROR ${e}\n`)
  if (plan.suggestions?.length) err(`Did you mean: ${plan.suggestions.join(', ')}?\n`)
}

function printAddFiles(plan, dryRun) {
  const verb = dryRun ? 'would write' : 'wrote'
  for (const f of plan.files) {
    out(`${verb} ${f.path}${f.exists ? ' (overwritten)' : ''}  ← ${f.variant}\n`)
  }
  if (plan.guidelines) out(`${verb} ${plan.guidelines.path}  ← guidelines\n`)
  out(`${dryRun ? 'would record' : 'recorded'} ${plan.id} in ${MANIFEST}\n`)
}

function routeText(route) {
  if (route.fileRouted) return `\nNo route to add: ${route.note}\n`
  return `\nAdd the route${route.router ? ` in ${route.router}` : ''}:\n  ${route.entry}\n`
}

function printAdded(plan, dryRun) {
  out(`\n${plan.id} (${plan.name}) from @aziontech/ui@${plan.version}\n`)
  if (plan.viewsReason) out(`views directory: ${plan.viewsReason}\n`)
  out('\n')
  printAddFiles(plan, dryRun)
  out(`imports: ${plan.imports.ui.length} @aziontech/ui subpath(s), all exported\n`)
  out(routeText(plan.route))
  out(
    `\nChange only the content (copy, data, handlers); keep the components, their order and the classes. Read the guidelines: npx @aziontech/ui view ${plan.id}\n`
  )
  if (dryRun) out('\nDry run — no files were written.\n')
}

function printFlows() {
  out('Flows (npx @aziontech/ui add flow/<name>):\n')
  for (const flow of listFlows()) out(`  ${flow.name.padEnd(16)} ${flow.description}\n`)
}

function applyPlan(projectDir, plan, parsed, apply) {
  const written = plan.ok && !parsed.dryRun ? apply(projectDir, plan) : []
  if (written.length && !parsed.json) refreshSourcesAfterAdd(projectDir)
  return written
}

function flowReport(id, plan, parsed, written) {
  return {
    ok: plan.ok,
    dryRun: parsed.dryRun,
    id,
    ...(plan.ok
      ? {
          files: plan.files.map((file) => file.path),
          blocks: Object.keys(plan.blocks),
          routes: plan.routes,
          requires: plan.requires,
          packages: plan.packages
        }
      : { error: plan.reason }),
    written
  }
}

function printFlowAdded(id, plan, dryRun) {
  const verb = dryRun ? 'would write' : 'wrote'
  out(`\n${id} (${plan.title}): the pages, block copies and glue the demo runs\n\n`)
  for (const file of plan.files) out(`${verb} ${file.path}\n`)
  out(
    `${dryRun ? 'would record' : 'recorded'} ${Object.keys(plan.blocks).join(', ')} in ${MANIFEST}\n`
  )
  out('\nAdd the routes (the demo registers them in src/routes/*.ts):\n')
  for (const route of plan.routes) out(`  ${route.path}  → ${route.files.join(', ')}\n`)
  if (plan.packages.length)
    out(`\nInstall the packages the pages import: ${plan.packages.join(' ')}\n`)
  if (plan.requires.length) out(`\nThe pages also read: ${plan.requires.join(', ')}\n`)
  if (dryRun) out('\nDry run — no files were written.\n')
}

function runAddFlow(projectDir, id, parsed) {
  if (id === 'flow/' || id === 'flow') {
    if (parsed.json) json({ flows: listFlows() })
    else printFlows()
    return 0
  }
  const plan = planAddFlow(projectDir, id, { force: parsed.force })
  const written = applyPlan(projectDir, plan, parsed, applyAddFlow)
  if (parsed.json) {
    json(flowReport(id, plan, parsed, written))
    return plan.ok ? 0 : 1
  }
  if (!plan.ok) {
    err(`ERROR ${plan.reason}\n`)
    return 1
  }
  printFlowAdded(id, plan, parsed.dryRun)
  return 0
}

export function runAdd(projectDir, id, parsed) {
  if (!id) {
    err('Usage: npx @aziontech/ui add <block-id|flow/<name>> (find one with `search`)\n')
    return 1
  }
  if (isFlowId(id) || id === 'flow') return runAddFlow(projectDir, id, parsed)
  const ui = resolveAzionUi(projectDir)
  const plan = planAdd(projectDir, ui, catalogFor(ui), id, {
    dest: parsed.dest,
    variant: parsed.variant,
    withGuidelines: parsed.withGuidelines,
    force: parsed.force
  })
  const written = applyPlan(projectDir, plan, parsed, applyAdd)
  if (parsed.json) {
    json(addReport(plan, parsed, written))
    return plan.ok ? 0 : 1
  }
  for (const w of plan.warnings || []) err(`WARN  ${w}\n`)
  if (!plan.ok) {
    printAddFailure(plan)
    return 1
  }
  printAdded(plan, parsed.dryRun)
  return 0
}

function printRemoved(plan, dryRun) {
  const verb = dryRun ? 'would delete' : 'deleted'
  for (const file of plan.files) {
    out(
      file.exists
        ? `${verb} ${file.path}\n`
        : `${file.path}: already gone, dropped from ${MANIFEST}\n`
    )
  }
  out(
    `${dryRun ? 'would drop' : 'dropped'} ${plan.whole ? plan.id : `${plan.files.length} file(s) of ${plan.id}`} from ${MANIFEST}\n`
  )
  for (const path of plan.outside) out(`${path}: outside the project, left in place\n`)
  if (plan.importers.length) {
    out('\nStill imported by (remove these imports and the route):\n')
    for (const hit of plan.importers) out(`  ${hit.file}: ${hit.imports}\n`)
  }
  if (dryRun) out('\nDry run — no files were deleted.\n')
}

export function runRemove(projectDir, target, parsed) {
  if (!target) {
    err('Usage: npx @aziontech/ui remove <block-id|path> [--dry-run]\n')
    return 2
  }
  const plan = planRemove(projectDir, target)
  if (!plan.ok) {
    if (parsed.json) json(plan)
    else err(`${plan.error}\n`)
    return 1
  }
  const removed = parsed.dryRun ? [] : applyRemove(projectDir, plan)
  if (removed.length && !parsed.json) refreshSourcesAfterAdd(projectDir)
  if (parsed.json) {
    json({ ...plan, dryRun: parsed.dryRun, removed })
    return 0
  }
  printRemoved(plan, parsed.dryRun)
  return 0
}

function upstreamNote(f, result) {
  if (!f.upstreamChanged) return ''
  return result.recordedVersion === result.version
    ? ` — the installed canonical block differs from the copy recorded at the same version (${result.version})`
    : ` — the canonical block changed since it was copied (${result.recordedVersion} → ${result.version})`
}

function printDiffFile(f, result, color) {
  const upstream = upstreamNote(f, result)
  if (f.status === 'identical') {
    out(`${f.path}: identical to ${f.source}${upstream}\n`)
  } else if (f.status === 'missing') {
    out(`${f.path}: missing (recorded in ${MANIFEST})\n`)
  } else if (f.status === 'removed-upstream') {
    out(`${f.path}: ${f.source} is not in @aziontech/ui@${result.version}\n`)
  } else {
    const { added, removed } = diffStats(f.patch)
    out(`${f.path}: +${added} -${removed} against ${f.source}${upstream}\n`)
    out(color ? `${colorize(f.patch)}\n` : f.patch)
  }
}

function runAccept(projectDir, target, parsed) {
  const result = acceptDiff(projectDir, resolveAzionUi(projectDir), target)
  if (!result.ok) {
    if (parsed.json) json(result)
    else err(`${result.error}\n`)
    return 2
  }
  if (parsed.json) {
    json(result)
    return 0
  }
  out(
    result.accepted.length
      ? `Recorded the canonical ${result.id} of @aziontech/ui@${result.version} as the baseline of ${result.accepted.join(', ')} in ${MANIFEST}.\n`
      : `${MANIFEST} already records the canonical ${result.id} of @aziontech/ui@${result.version}.\n`
  )
  return 0
}

export function runDiff(projectDir, target, parsed) {
  if (!target) {
    err('Usage: npx @aziontech/ui diff <block-id|path> [--accept]\n')
    return 2
  }
  if (parsed.accept) return runAccept(projectDir, target, parsed)
  const result = planDiff(projectDir, resolveAzionUi(projectDir), target)
  if (!result.ok) {
    if (parsed.json) json(result)
    else err(`${result.error}\n`)
    return 2
  }
  const differs = result.files.some((f) => f.status !== 'identical')
  if (parsed.json) {
    json({ ...result, differs })
    return differs ? 1 : 0
  }
  const color = useColor()
  for (const f of result.files) printDiffFile(f, result, color)
  return differs ? 1 : 0
}
