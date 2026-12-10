import { RAW_CODE, ROUTE_RULE, routePathOf, WAIVERS_FILE } from './route-checks.js'

const CREATE_ROUTE = /(^|\/)(new|create)(\/|$)/
const RAW = new RegExp(RAW_CODE)
const COUNT_HEADS = /^(id|#|no\.?|count|total|size|requests|version|port|ttl|priority|order)$/i

const make = (rule, severity, message) => ({ rule: `${ROUTE_RULE}/${rule}`, severity, message })

function blockFindings(snapshot, path, waivers) {
  if (snapshot.blocks.length || waivers[path]) return []
  return [
    make(
      'no-block',
      'error',
      `${path} renders no element with data-block: the screen was not started from a block. ` +
        `Start it from one (\`npx @aziontech/ui search\`, then \`add\`), or name the route in ` +
        `${WAIVERS_FILE} ("routes": { "${path}": "<why no block fits>" }).`
    )
  ]
}

function documentFindings(snapshot, path) {
  const out = []
  if (!snapshot.lang) out.push(make('html-lang', 'error', `${path}: <html> has no lang attribute.`))
  if (CREATE_ROUTE.test(path) && snapshot.active === 'BODY')
    out.push(
      make(
        'focus-on-open',
        'error',
        `${path}: focus stays on BODY after the create page opens; put it in the first field (azion-ui-keyboard).`
      )
    )
  if (snapshot.creates.length > 1)
    out.push(
      make(
        'one-create',
        'error',
        `${path}: ${snapshot.creates.length} visible Create buttons (${snapshot.creates.map((t) => `"${t}"`).join(', ')}); a page shows one.`
      )
    )
  return out
}

function textareaFindings(snapshot, path) {
  return snapshot.textareas
    .filter((t) => t.json || /^name$/i.test(t.label.trim()))
    .map((t) =>
      make(
        'textarea-control',
        'error',
        t.json
          ? `${path}: a textarea holds JSON ("${t.label}"): give each value its own control (azion-ui-form, "From an API schema to controls").`
          : `${path}: the Name field is a textarea; a name is one line in an Input.`
      )
    )
}

function codeFindings(snapshot, path) {
  const out = snapshot.options.map((code) =>
    make(
      'raw-option',
      'error',
      `${path}: the option "${code}" shows its API code; map each code to a label.`
    )
  )
  for (const column of snapshot.columns) {
    const raw = column.cells.find((cell) => RAW.test(cell))
    if (raw)
      out.push(
        make(
          'raw-code-cell',
          'error',
          `${path}: the "${column.head}" column shows the API code "${raw}"; map each code to its label (azion-ui-api-data).`
        )
      )
  }
  return out
}

function referenceFindings(snapshot, path) {
  return snapshot.columns
    .filter((column) => column.head && !COUNT_HEADS.test(column.head.trim()))
    .filter((column) => {
      const filled = column.cells.filter(Boolean)
      return filled.length > 0 && filled.every((cell) => /^\d+$/.test(cell))
    })
    .map((column) =>
      make(
        'bare-reference',
        'warn',
        `${path}: the "${column.head}" column prints digits only; a reference to another resource shows its name, else "Unknown <noun> (ID n)" (azion-ui-api-data).`
      )
    )
}

function shapeFindings(snapshot, path) {
  const out = []
  if (CREATE_ROUTE.test(path) && snapshot.rail)
    out.push(
      make(
        'create-without-rail',
        'warn',
        `${path}: a create page renders the console rail; create/create-page sits outside the console layout under top-bar/top-bar-creation.`
      )
    )
  const lone = snapshot.breadcrumbs.some((count) => count === 1)
  if (lone && snapshot.rail?.includes(path))
    out.push(
      make(
        'lone-breadcrumb',
        'warn',
        `${path}: a one-item breadcrumb on a page the rail already marks; a first-level page shows none (azion-ui-navigation).`
      )
    )
  return out
}

/** @returns {Array<{rule: string, severity: 'error'|'warn', message: string}>} */
export function routeFindings(snapshot, waivers = {}) {
  const path = routePathOf(snapshot.url)
  return [
    ...blockFindings(snapshot, path, waivers),
    ...documentFindings(snapshot, path),
    ...textareaFindings(snapshot, path),
    ...codeFindings(snapshot, path),
    ...referenceFindings(snapshot, path),
    ...shapeFindings(snapshot, path)
  ]
}

/** @returns {Array<{rule: string, severity: 'error'|'warn', message: string}>} */
export function unknownRouteFindings(snapshot, { rail = true } = {}) {
  const noRail = rail && !snapshot.rail
  if (snapshot.statusCode && !noRail) return []
  const missing = [!snapshot.statusCode && 'no StatusCode', noRail && 'no rail']
    .filter(Boolean)
    .join(' and ')
  return [
    make(
      'unknown-route',
      'warn',
      `an unknown path renders ${missing}: route it to state/state-error-page inside the console layout.`
    )
  ]
}
