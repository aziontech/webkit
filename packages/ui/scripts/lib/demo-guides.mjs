import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

import { pathPattern } from '../../src/cli/demos.js'

const GUIDES_DIR = 'flows'

const MIN_GUIDE_CHARS = 3000
const BASE_GUIDE_CHARS = 1200
const CHARS_PER_ROUTE = 250
const SECTIONS = ['When to use', 'When not to use', 'Steps', 'States', 'Adapt it']
const STATE = /^`([^`]+)`: ([^.]+)\.\s*(.*)$/

const oneLine = (text) => text.trim().replace(/\s*\n\s*/g, ' ')

function splitHeadings(text, mark) {
  const [lead, ...parts] = text.split(new RegExp(`^${mark} `, 'm'))
  return {
    lead: oneLine(lead),
    sections: parts.map((part) => {
      const end = part.indexOf('\n')
      return end < 0
        ? { title: part.trim(), body: '' }
        : { title: part.slice(0, end).trim(), body: part.slice(end + 1) }
    })
  }
}

const listItems = (body) => body.split(/^- /m).slice(1).map(oneLine)

function stateOf(item) {
  const match = STATE.exec(item)
  return match
    ? { address: match[1], name: match[2].trim(), text: match[3].trim() }
    : { address: '', name: item, text: '' }
}

function parseGuide(source) {
  const front = /^---\n([\s\S]*?)\n---\n/.exec(source)
  const flow = /^flow:\s*(\S+)\s*$/m.exec(front?.[1] ?? '')?.[1] ?? ''
  const { lead, sections } = splitHeadings(source.slice(front?.[0].length ?? 0), '##')
  const body = (title) => sections.find((section) => section.title === title)?.body ?? ''
  return {
    flow,
    sections: sections.map((section) => section.title),
    guide: {
      purpose: lead,
      whenToUse: listItems(body('When to use')),
      whenNotToUse: listItems(body('When not to use')),
      steps: splitHeadings(body('Steps'), '###').sections.map((step) => ({
        path: step.title,
        text: oneLine(step.body)
      })),
      states: listItems(body('States')).map(stateOf),
      adapt: listItems(body('Adapt it'))
    }
  }
}

function guideFiles(demosRoot) {
  const dir = join(demosRoot, GUIDES_DIR)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .sort()
}

export function readGuide(demosRoot, flow) {
  const file = join(demosRoot, GUIDES_DIR, `${flow}.md`)
  return existsSync(file) ? parseGuide(readFileSync(file, 'utf8')).guide : null
}

function stepProblems(steps, routes) {
  const problems = []
  const named = steps.map((step) => step.path)
  for (const path of routes) {
    if (!named.includes(path)) problems.push(`has no step for ${path}`)
  }
  for (const step of steps) {
    if (!routes.includes(step.path)) {
      problems.push(`has a step for ${step.path}, which is not a route of the flow`)
    } else if (!step.text) problems.push(`says nothing under the step ${step.path}`)
  }
  if (!problems.length && named.join() !== routes.join()) {
    problems.push('lists its steps in another order than the routes of flows.json')
  }
  return problems
}

function stateProblems(states, routes) {
  return states.flatMap(({ address, name }) => {
    if (!address)
      return [`has a state with no address ("${name}"): write \`/address\`: Name. Text.`]
    const path = address.split(/[?#]/)[0]
    return routes.some((route) => pathPattern(route).test(path))
      ? []
      : [`opens the state ${name} at ${address}, which is not a route of the flow`]
  })
}

const maxGuideChars = (routes) =>
  Math.max(MIN_GUIDE_CHARS, BASE_GUIDE_CHARS + CHARS_PER_ROUTE * routes)

export function guideProblems(name, source, flows) {
  const { flow, sections, guide } = parseGuide(source)
  const declared = flows.find((entry) => entry.name === name)
  if (!declared) return ['names no flow of flows.json']
  const problems = []
  if (flow !== name) problems.push(`says "flow: ${flow}" and the file is named ${name}`)
  if (!guide.purpose) problems.push('opens with no purpose paragraph')
  for (const title of SECTIONS) {
    if (!sections.includes(title)) problems.push(`has no "## ${title}" section`)
  }
  for (const title of sections) {
    if (!SECTIONS.includes(title)) problems.push(`has an unknown section "## ${title}"`)
  }
  const limit = maxGuideChars(declared.routes.length)
  if (source.length > limit) {
    problems.push(`is ${source.length} characters long: keep it at most ${limit}`)
  }
  return [
    ...problems,
    ...stepProblems(guide.steps, declared.routes),
    ...stateProblems(guide.states, declared.routes)
  ]
}

export function readGuideProblems(demosRoot, flows) {
  const files = guideFiles(demosRoot)
  const missing = flows
    .filter((flow) => !files.includes(`${flow.name}.md`))
    .map((flow) => ({
      file: `${GUIDES_DIR}/${flow.name}.md`,
      problem: 'is missing: every flow needs its content file, so it has a docs page'
    }))
  const drifted = files.flatMap((file) =>
    guideProblems(
      basename(file, '.md'),
      readFileSync(join(demosRoot, GUIDES_DIR, file), 'utf8'),
      flows
    ).map((problem) => ({ file: `${GUIDES_DIR}/${file}`, problem }))
  )
  return [...missing, ...drifted]
}
