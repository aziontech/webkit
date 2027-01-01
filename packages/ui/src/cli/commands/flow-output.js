import { MANIFEST } from '../blocks.js'
import { listFlows } from '../flows.js'
import { out } from './output.js'

export function printFlows() {
  out('Flows (npx @aziontech/ui add flow/<name>):\n')
  for (const flow of listFlows()) out(`  ${flow.name.padEnd(16)} ${flow.description}\n`)
}

const flowOutput = (plan) => [...plan.files, ...plan.routeFiles]

const filesWith = (plan, status) =>
  flowOutput(plan)
    .filter((file) => file.status === status)
    .map((f) => f.path)

const reusedFiles = (plan) => plan.files.filter((file) => file.reused).map((file) => file.path)

export function flowReport(id, plan, parsed, { written, sources }) {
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
          reused: reusedFiles(plan),
          blocks: Object.keys(plan.blocks),
          routes: plan.routes,
          router: plan.router.path,
          registered: plan.registered,
          requires: plan.requires,
          packages: plan.packages
        }
      : { error: plan.reason }),
    written,
    ...(sources ? { sources } : {})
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
      `\n${shell.routesFile} has the ${shell.path} shell route already: ` +
        `import * as ${plan.binding} from '../router/flows/${plan.flow}' there ` +
        `and add ${spreadList(plan, [shell.binding])} to its children.\n`
    )
  }
}

function printSeparateFlows(plan) {
  if (!plan.separateFlows.length) return
  const names = plan.separateFlows.join(', ')
  out(
    `\nAdded by an earlier version, with a shell route of their own: ${names}. They keep working. ` +
      'To share one shell route, take their imports out of the router and run add flow/<name> for each again.\n'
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

export function printFlowAdded(id, plan, dryRun) {
  out(`\n${id} (${plan.title}): the pages, block copies and glue the demo runs\n\n`)
  const all = flowOutput(plan)
  for (const file of all) if (file.status !== 'unchanged') out(fileLine(file, dryRun))
  const reused = reusedFiles(plan).length
  if (reused) out(`reused ${reused} block file(s) the app has already, where they are\n`)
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
