#!/usr/bin/env node

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  getGenerativeCatalog,
  loadCatalogFrom,
  validateGenerativeTree
} from '../src/catalog/index.js'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const EVALS = join(PKG, 'test/generative/evals')
const REPORT = resolve(PKG, '../../node_modules/.cache/generative-evals/report.json')
const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = process.env.GENERATIVE_EVAL_MODEL || 'claude-opus-5-5'

const apiKey = process.env.ANTHROPIC_API_KEY

if (!apiKey) {
  process.stdout.write('skipped: set ANTHROPIC_API_KEY to run the live generative evals\n')
  process.exit(0)
}

const generative = getGenerativeCatalog(loadCatalogFrom(join(PKG, 'catalog.json')))
const catalog = JSON.parse(readFileSync(join(PKG, 'catalog/generative.json'), 'utf8'))

const system = [
  'You answer questions about the Azion console with a generated view drawn from Azion UI components.',
  'Reply with one JSON array of nodes and nothing else: no prose, no code fence.',
  'Use only the components, props and children of this catalog:',
  JSON.stringify(generative)
].join('\n\n')

const cases = readdirSync(EVALS)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => JSON.parse(readFileSync(join(EVALS, file), 'utf8')))
  .filter((evalCase) => evalCase.expect === 'valid')

async function ask(prompt) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'server-side-fallback-2026-07-01'
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 16000,
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  const body = await response.json()
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${body?.error?.message ?? ''}`)
  if (body.stop_reason === 'refusal') throw new Error('the model declined')
  return body.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
}

function parseTree(text) {
  const start = text.indexOf('[')
  const end = text.lastIndexOf(']')
  if (start < 0 || end < start) throw new Error('no JSON array in the answer')
  return JSON.parse(text.slice(start, end + 1))
}

const results = []
for (const evalCase of cases) {
  let entry
  try {
    const tree = parseTree(await ask(evalCase.prompt))
    const issues = validateGenerativeTree(tree, catalog)
    entry = { id: evalCase.id, ok: issues.length === 0, issues, tree }
  } catch (error) {
    entry = { id: evalCase.id, ok: false, error: String(error?.message ?? error) }
  }
  results.push(entry)
  process.stdout.write(`${entry.ok ? '✓' : '✖'} ${evalCase.id}\n`)
}

const passed = results.filter((entry) => entry.ok).length
mkdirSync(dirname(REPORT), { recursive: true })
writeFileSync(
  REPORT,
  `${JSON.stringify({ model: MODEL, passed, total: results.length, results }, null, 2)}\n`
)
process.stdout.write(`${passed} of ${results.length} answers are valid trees. Report: ${REPORT}\n`)
process.exit(passed === results.length ? 0 : 1)
