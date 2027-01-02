import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const EXAMPLE_GROUPS = [
  'Variants',
  'Severities',
  'Statuses',
  'Types',
  'Sizes',
  'States',
  'Icons',
  'Content',
  'Layout',
  'Behavior',
  'Compositions'
]

export const EXAMPLE_GROUPS_BLOCK = true

const PASCAL = /^[A-Z][A-Za-z0-9]*$/
const UNGROUPED_MAX = 2

export function exampleGroupProblems(json) {
  const examples = Array.isArray(json?.examples) ? json.examples : []
  const problems = []
  for (const [at, example] of examples.entries()) {
    const label = example?.file ?? `#${at + 1}`
    if (!PASCAL.test(example?.name ?? '')) problems.push(`${label}: name is not PascalCase`)
    if (!example?.summary) problems.push(`${label}: no summary`)
    if (!example?.file) problems.push(`#${at + 1}: no file`)
  }
  const grouped = examples.filter((example) => example?.group)
  if (!grouped.length) {
    if (examples.length > UNGROUPED_MAX)
      problems.push(`${examples.length} examples and none has a group`)
    return problems
  }
  let rank = -1
  for (const [at, example] of examples.entries()) {
    const label = example?.file ?? `#${at + 1}`
    if (!example?.group) {
      if (at > 0) problems.push(`${label}: no group (only the first example may have none)`)
      continue
    }
    const next = EXAMPLE_GROUPS.indexOf(example.group)
    if (next === -1) {
      problems.push(`${label}: group "${example.group}" is not in ${EXAMPLE_GROUPS.join(', ')}`)
      continue
    }
    if (next < rank)
      problems.push(`${label}: group "${example.group}" comes after "${EXAMPLE_GROUPS[rank]}"`)
    rank = Math.max(rank, next)
  }
  return problems
}

export function checkExampleGroups(dir) {
  const findings = []
  if (!existsSync(dir)) return findings
  const files = readdirSync(dir, { recursive: true })
    .map(String)
    .filter((name) => name === 'examples.json' || name.endsWith('/examples.json'))
    .sort()
  for (const name of files) {
    const folder = name.replace(/\/?examples\.json$/, '')
    let json
    try {
      json = JSON.parse(readFileSync(join(dir, name), 'utf8'))
    } catch {
      findings.push({ dir: folder, problem: 'examples.json is not valid JSON' })
      continue
    }
    for (const problem of exampleGroupProblems(json)) findings.push({ dir: folder, problem })
  }
  return findings
}
