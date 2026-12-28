import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { planSources } from './css-sources.js'

export const SURFACES = ['app', 'site', 'docs']
export const SURFACES_FILE = '.agents/azion-ui.json'

const LAYOUT_SURFACE = { 'console-layout': 'app', 'site-layout': 'site', 'doc-layout': 'docs' }
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/

const inOrder = (names) => SURFACES.filter((name) => names.includes(name))

const words = (text) =>
  String(text)
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean)

export function parseSurfaces(text) {
  const names = words(text)
  if (names.length === 1 && names[0] === 'all') return [...SURFACES]
  if (!names.length || names.some((name) => !SURFACES.includes(name))) return null
  return inOrder(names)
}

export const SURFACE_ERROR = `--surface takes ${SURFACES.join(', ')}, several separated by commas, or all`

export function surfacesFlag(parsed) {
  if (parsed.surface === undefined) return { surfaces: undefined }
  const surfaces = parseSurfaces(parsed.surface)
  return surfaces ? { surfaces } : { error: `${SURFACE_ERROR} (got "${parsed.surface}")\n` }
}

export function ruleSurfaces(content) {
  const line = FRONTMATTER.exec(content)?.[1].match(/^surfaces:\s*\[([^\]]*)\]/m)
  return (line && parseSurfaces(line[1])) || [...SURFACES]
}

export function storedSurfaces(projectDir) {
  const path = join(projectDir, SURFACES_FILE)
  if (!existsSync(path)) return null
  try {
    const { surfaces } = JSON.parse(readFileSync(path, 'utf8'))
    return Array.isArray(surfaces) ? parseSurfaces(surfaces.join(',')) : null
  } catch {
    return null
  }
}

export function surfacesAction(projectDir, surfaces) {
  if (!surfaces || storedSurfaces(projectDir)?.join() === surfaces.join()) return null
  return {
    type: 'write',
    path: SURFACES_FILE,
    content: `${JSON.stringify({ surfaces }, null, 2)}\n`
  }
}

export function suggestedSurfaces(projectDir) {
  const { subpaths } = planSources(projectDir)
  return inOrder(subpaths.map((subpath) => LAYOUT_SURFACE[subpath]))
}

export async function askSurfaces(question, suggested) {
  const preset = suggested.length ? suggested.join(',') : 'all'
  const text = `What does this project build? app (a console or another product), site (a marketing site), docs (a documentation site), several with commas, or all [${preset}] `
  for (;;) {
    const answer = parseSurfaces((await question(text)).trim() || preset)
    if (answer) return answer
  }
}

export function surfacesLine(surfaces) {
  return surfaces
    ? `rules for: ${surfaces.join(', ')}`
    : `every rule is copied: no app type is set. \`npx @aziontech/ui sync --surface ${SURFACES.join('|')}\` keeps only the ones the app needs`
}
