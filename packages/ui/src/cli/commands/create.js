import { resolve } from 'node:path'

import { createStarter, TEMPLATES, validName } from '../create.js'
import { err, out } from './output.js'

const USAGE = `Usage: npx @aziontech/ui create <name> --template ${Object.keys(TEMPLATES).join('|')} [--no-ci]\n`

const CI_LINE = '\nEvery pull request runs the Azion UI checks in .github/workflows/azion-ui.yml.\n'

const NEXT_STEPS = (name, ci) =>
  `\nNext:\n  cd ${name}\n  npm install\n  npm run dev\n\nThe app has the Azion UI agent files (AGENTS.md, .agents/) and the MCP server in .mcp.json.\n${ci ? CI_LINE : ''}`

function invalid(name, template) {
  if (!validName(name)) {
    return `${name ? `"${name}" is not a valid app name (lowercase letters, digits, . _ -). ` : ''}${USAGE}`
  }
  return TEMPLATES[template] ? null : `Unknown template "${template}". ${USAGE}`
}

function report(created) {
  out(`\n@aziontech/ui create — ${created.name} from the ${created.template} demo pages\n\n`)
  for (const file of created.files) out(`WRITE  ${file}\n`)
  for (const result of created.results) {
    const line = `${result.detail || result.action.type}\n`
    if (result.result === 'error') err(`ERROR  ${line}`)
    else if (result.result !== 'advised') out(`INIT   ${line}`)
  }
}

export function runCreate(projectDir, parsed) {
  const name = parsed.args[0]
  const template = parsed.template ?? 'app'
  const problem = invalid(name, template)
  if (problem) {
    err(problem)
    return 1
  }
  const created = createStarter(resolve(projectDir, name), template, { ci: !parsed.noCi })
  report(created)
  if (created.results.some((result) => result.result === 'error')) return 1
  out(NEXT_STEPS(name, !parsed.noCi))
  return 0
}
