#!/usr/bin/env node

import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { STARTERS_DIR, starterFiles, TEMPLATES } from '../src/cli/create.js'
import { readFlowDeclarations, resolveFlow } from '../src/cli/demos.js'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const PKG = resolve(SCRIPT_DIR, '..')
const DEMOS = resolve(PKG, '../../apps/demos')
const ALWAYS = ['package.json', 'azion-ui.blocks.json']

export function cleanStarters(pkg = PKG) {
  rmSync(join(pkg, 'starters'), { recursive: true, force: true })
}

export function copyStarters(demos = DEMOS, pkg = PKG) {
  cleanStarters(pkg)
  if (!existsSync(join(demos, 'src/router.ts'))) {
    throw new Error(`missing ${demos} — the starters are the demo pages`)
  }
  const files = new Set(ALWAYS)
  for (const template of Object.keys(TEMPLATES)) {
    for (const file of starterFiles(demos, template).keys()) files.add(file)
  }
  for (const flow of readFlowDeclarations(demos)) {
    const resolved = resolveFlow(demos, flow)
    for (const file of [...resolved.pages, ...resolved.blockFiles, ...resolved.glue])
      files.add(file)
  }
  const target = join(pkg, STARTERS_DIR)
  for (const file of [...files].sort()) {
    if (!existsSync(join(demos, file))) continue
    mkdirSync(dirname(join(target, file)), { recursive: true })
    copyFileSync(join(demos, file), join(target, file))
  }
  return files.size
}

const invoked = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (invoked) {
  if (process.argv.includes('--clean')) {
    cleanStarters()
    process.stdout.write('Starter copies removed from the package directory\n')
  } else {
    process.stdout.write(`Starters copied into the package: ${copyStarters()} files\n`)
  }
}
