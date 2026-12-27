import {
  applyAdd,
  applyRemove,
  MANIFEST,
  planAdd,
  planDiff,
  planRemove,
  rehashBlock
} from '../blocks.js'
import { planSources, writeSources } from '../css-sources.js'
import { applyAddFlow, isFlowId, listFlows, planAddFlow } from '../flows.js'
import { catalogFor, resolveAzionUi } from '../source.js'
import { colorize, diffStats } from '../text-diff.js'
import { err, json, out, useColor } from './output.js'

function refreshSources(projectDir, quiet) {
  const plan = planSources(projectDir)
  if (plan.current === null || !plan.resolved || !writeSources(plan)) return null
  if (!quiet) out(`updated ${plan.file} — ${plan.files.length} Azion UI file(s)\n`)
  return plan.file
}

const sourcesField = (sources) => (sources ? { sources } : {})

function addReport(plan, parsed, { written, sources }) {
  return {
    ok: plan.ok,
    dryRun: parsed.dryRun,
    ...(plan.id ? { id: plan.id, version: plan.version } : {}),
    files: (plan.files || []).map(({ content: _content, ...f }) => f),
    ...(plan.guidelines ? { guidelines: plan.guidelines.path } : {}),
    ...(plan.superseded?.length ? { superseded: plan.superseded } : {}),
    imports: plan.imports,
    route: plan.route,
    written,
    ...sourcesField(sources),
    errors: plan.errors,
    warnings: plan.warnings || [],
    ...(plan.suggestions?.length ? { suggestions: plan.suggestions } : {})
  }
}

function printAddFailure(plan) {
  for (const e of plan.errors) err(`ERROR ${e}\n`)
  if (plan.suggestions?.length) err(`Did you mean: ${plan.suggestions.join(', ')}?\n`)
}

function addFileLine(file, verb) {
  if (file.status === 'unchanged' || file.status === 'kept') {
    return `shared ${file.path}  ← already copied for ${file.sharedWith.join(', ')}\n`
  }
  return `${verb} ${file.path}${file.exists ? ' (overwritten)' : ''}  ← ${file.variant}\n`
}

function printAddFiles(plan, dryRun) {
  const verb = dryRun ? 'would write' : 'wrote'
  for (const f of plan.files) out(addFileLine(f, verb))
  for (const path of plan.superseded) {
    out(`${dryRun ? 'would delete' : 'deleted'} ${path}  ← replaced by the shared copy\n`)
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
  const sources = written.length ? refreshSources(projectDir, parsed.json) : null
  return { written, sources }
}

const flowOutput = (plan) => [...plan.files, ...plan.routeFiles]

const filesWith = (plan, status) =>
  flowOutput(plan)
    .filter((file) => file.status === status)
    .map((f) => f.path)

function flowReport(id, plan, parsed, { written, sources }) {
  return {
    ok: plan.ok,
    dryRun: parsed.dryRun,
    id,
    ...(plan.ok
      ? {
          files: plan.files.map((file) => file.path),
          routesFile: plan.routesFile?.path ?? null,
          routesIndex: plan.routesIndex?.path ?? null,
          shells: plan.hostedShells.map(({ path, routesFile }) => ({ path, routesFile })),
          separateFlows: plan.separateFlows,
          unchanged: filesWith(plan, 'unchanged'),
          kept: filesWith(plan, 'kept'),
          blocks: Object.keys(plan.blocks),
          routes: plan.routes,
          router: plan.router.path,
          registered: plan.registered,
          requires: plan.requires,
          packages: plan.packages
        }
      : { error: plan.reason }),
    written,
    ...sourcesField(sources)
  }
}

const FILE_VERBS = {
  new: ['wrote', 'would write'],
  update: ['updated', 'would update'],
  overwrite: ['overwrote', 'would overwrite'],
  kept: ['kept', 'would keep']
}

function fileLine(file, dryRun) {
  const verb = FILE_VERBS[file.status][dryRun ? 1 : 0]
  const note = file.status === 'kept' ? ' (yours differs from the demo; --force replaces it)' : ''
  return `${verb} ${file.path}${note}\n`
}

function fromRouter(plan, path) {
  const target = path.replace(/(?:\/index)?\.ts$/, '')
  const from = plan.router.path?.startsWith('src/router/') ? 'src/router/' : 'src/'
  return `./${target.slice(from.length)}`
}

const spreadList = (plan, keys) => keys.map((key) => `...${plan.binding}.${key}`).join(', ')

function printIndexWiring(plan) {
  const { routesIndex } = plan
  if (!routesIndex) return
  const router = plan.router.path ?? 'your router'
  if (routesIndex.status === 'kept') {
    out(`\n${routesIndex.path} is yours (it was edited), so add this flow to it by hand:\n`)
    out(`  import * as ${plan.binding} from './${plan.flow}'\n`)
    if (plan.exported.routes) out(`  ${spreadList(plan, ['routes'])} in routes\n`)
    for (const shell of plan.exported.shells)
      out(`  ${spreadList(plan, [shell.binding])} in the children of ${shell.path}\n`)
    return
  }
  out(`\n${routesIndex.path} joins the routes of every flow under one shell route.\n`)
  if (routesIndex.imported) {
    out('The app imports it already: there is nothing to register.\n')
    return
  }
  out(
    `Register it once in ${router}: import flowRoutes from '${fromRouter(plan, routesIndex.path)}', add ...flowRoutes to routes.\n`
  )
}

function printHostedShells(plan) {
  for (const shell of plan.hostedShells) {
    out(
      `\n${shell.routesFile} has the ${shell.path} shell route already: import * as ${plan.binding} from '../router/flows/${plan.flow}' there and add ${spreadList(plan, [shell.binding])} to its children.\n`
    )
  }
}

function printSeparateFlows(plan) {
  if (!plan.separateFlows.length) return
  const names = plan.separateFlows.join(', ')
  out(
    `\nAdded by an earlier version, with a shell route of their own: ${names}. They keep working. To share one shell route, take their imports out of the router and run add flow/<name> for each again.\n`
  )
}

function printRouteWiring(plan) {
  if (plan.registered) {
    out(`\nThe app registers these routes already, in src/routes/*.ts (an app made with create).\n`)
    return
  }
  out(`\nThe routes of these pages are in ${plan.routesFile.path}:\n`)
  for (const route of plan.routes) {
    out(`  ${route.path}${route.name ? `  (${route.name})` : ''}\n`)
  }
  printIndexWiring(plan)
  printHostedShells(plan)
  printSeparateFlows(plan)
}

function printRouterNote(plan) {
  if (!plan.importsRouter || plan.router.defaultExport) return
  const where = plan.router.path ?? 'src/router/index.ts'
  out(`\nThe pages import the app router as the default export of ${where}: export it there.\n`)
}

function printFlowAdded(id, plan, dryRun) {
  out(`\n${id} (${plan.title}): the pages, block copies and glue the demo runs\n\n`)
  const all = flowOutput(plan)
  for (const file of all) if (file.status !== 'unchanged') out(fileLine(file, dryRun))
  const unchanged = all.filter((file) => file.status === 'unchanged').length
  if (unchanged) out(`unchanged ${unchanged} file(s) the app already has with the same content\n`)
  out(
    `${dryRun ? 'would record' : 'recorded'} ${Object.keys(plan.blocks).join(', ')} in ${MANIFEST}\n`
  )
  printRouteWiring(plan)
  printRouterNote(plan)
  if (plan.packages.length)
    out(`\nInstall the packages the pages import: ${plan.packages.join(' ')}\n`)
  if (plan.requires.length) out(`\nThe pages also read: ${plan.requires.join(', ')}\n`)
  if (dryRun) out('\nDry run — no files were written.\n')
}

const pageList = (value) =>
  String(value ?? '')
    .split(',')
    .map((page) => page.trim())
    .filter(Boolean)

function runAddFlow(projectDir, id, parsed) {
  if (id === 'flow/' || id === 'flow') {
    if (parsed.json) json({ flows: listFlows() })
    else printFlows()
    return 0
  }
  const plan = planAddFlow(projectDir, id, { force: parsed.force, pages: pageList(parsed.pages) })
  const applied = applyPlan(projectDir, plan, parsed, applyAddFlow)
  if (parsed.json) {
    json(flowReport(id, plan, parsed, applied))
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
  const applied = applyPlan(projectDir, plan, parsed, applyAdd)
  if (parsed.json) {
    json(addReport(plan, parsed, applied))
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
  for (const file of plan.shared) out(`kept ${file.path}: ${file.blocks.join(', ')} uses it too\n`)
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
  const sources = removed.length ? refreshSources(projectDir, parsed.json) : null
  if (parsed.json) {
    json({ ...plan, dryRun: parsed.dryRun, removed, ...sourcesField(sources) })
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

function runRehash(projectDir, target, parsed) {
  const result = rehashBlock(projectDir, resolveAzionUi(projectDir), target)
  if (parsed.json) json(result)
  else if (!result.ok) err(`${result.error}\n`)
  else if (!result.rehashed.length)
    out(`${result.id}: every checksum already matches ${result.version}.\n`)
  else {
    out(
      `${result.id}: recorded ${result.rehashed.length} file${result.rehashed.length === 1 ? '' : 's'} as reviewed against ${result.version} in ${MANIFEST}.\n`
    )
  }
  return result.ok ? 0 : 2
}

export function runDiff(projectDir, target, parsed) {
  if (!target) {
    err('Usage: npx @aziontech/ui diff <block-id|path> [--rehash]\n')
    return 2
  }
  if (parsed.rehash) return runRehash(projectDir, target, parsed)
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
