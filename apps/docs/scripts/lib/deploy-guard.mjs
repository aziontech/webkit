import { fileURLToPath } from 'node:url'

export const DEPLOY_BRANCH = 'feat/webkit-ai-ready'
export const BUILD_STAMP = fileURLToPath(
  new URL('../../../../node_modules/.cache/docs-build.json', import.meta.url)
)

const MIN_AZION_CLI = '4.28.0'

export function azionCliProblem(output) {
  const need = `the deploy needs Azion CLI ${MIN_AZION_CLI} or newer`
  const found = /(\d+)\.(\d+)\.(\d+)/.exec(output ?? '')
  if (!found) return `${need}, and \`azion --version\` gave no version: install it or update it`
  const minimum = MIN_AZION_CLI.split('.').map(Number)
  const parts = found.slice(1).map(Number)
  const at = parts.findIndex((part, index) => part !== minimum[index])
  if (at === -1 || parts[at] > minimum[at]) return null
  return `${need}, and this is ${found[0]}: older versions fail with "Azion configuration not found". Update the CLI and run the deploy again`
}

export function deployProblems({ dirty, head, branchHead, stamp, deployFilesDirty }) {
  const problems = []
  if (deployFilesDirty)
    problems.push(
      'azion.config.cjs or azion/azion.json has changes nobody committed: commit the deploy before this one'
    )
  if (dirty) problems.push('the working tree has changes: deploy only committed work')
  if (head !== branchHead)
    problems.push(`HEAD is not origin/${DEPLOY_BRANCH}: the site serves only that branch`)
  if (!stamp) problems.push('dist has no build stamp: run `pnpm build:docs` first')
  else if (stamp.commit !== head || stamp.dirty)
    problems.push('dist was not built from HEAD with a clean tree: run `pnpm build:docs` again')
  return problems
}
