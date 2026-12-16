#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { globSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONFIG = join(PKG, 'tsconfig.test.json')
const OUT = join(PKG, 'node_modules/.cache/typecheck-tests')
const VUE_TSC = join(PKG, 'node_modules/.bin/vue-tsc')
const DEFAULT_CHUNKS = 3

export function testFiles(pkg = PKG) {
  const config = JSON.parse(readFileSync(join(pkg, 'tsconfig.test.json'), 'utf8'))
  const exclude = (config.exclude ?? []).map((pattern) => `${pattern}/**`)
  const files = new Set()
  for (const pattern of config.include) {
    for (const file of globSync(pattern, { cwd: pkg, exclude })) {
      if (statSync(join(pkg, file)).isFile()) files.add(file)
    }
  }
  return [...files].sort()
}

const AMBIENT = /^\s*declare\s+(module|global)\b/m

export function isAmbient(file, pkg = PKG) {
  return AMBIENT.test(readFileSync(join(pkg, file), 'utf8'))
}

export function splitChunks(files, count, shared = () => false) {
  const common = files.filter(shared)
  const rest = files.filter((file) => !shared(file))
  const size = Math.ceil(rest.length / count)
  const chunks = []
  for (let i = 0; i < rest.length; i += size) chunks.push([...common, ...rest.slice(i, i + size)])
  return chunks
}

function readChunkCount(argv) {
  const flag = argv.find((arg) => arg.startsWith('--chunks='))
  const count = flag ? Number(flag.slice('--chunks='.length)) : DEFAULT_CHUNKS
  if (!Number.isInteger(count) || count < 1) throw new Error(`invalid --chunks: ${flag}`)
  return count
}

function runChunk(files, index, total) {
  const config = join(OUT, `tsconfig.chunk-${index + 1}.json`)
  writeFileSync(
    config,
    JSON.stringify({ extends: CONFIG, files: files.map((file) => join(PKG, file)), include: [] })
  )
  console.log(`typecheck:tests chunk ${index + 1} of ${total} (${files.length} files)`)
  return spawnSync(VUE_TSC, ['--noEmit', '-p', config], { cwd: PKG, stdio: 'inherit' }).status
}

function main() {
  const chunks = splitChunks(testFiles(), readChunkCount(process.argv.slice(2)), (file) =>
    isAmbient(file)
  )
  rmSync(OUT, { recursive: true, force: true })
  mkdirSync(OUT, { recursive: true })
  const failed = chunks.filter((files, index) => runChunk(files, index, chunks.length) !== 0)
  if (failed.length) {
    console.error(`typecheck:tests: ${failed.length} of ${chunks.length} chunk(s) failed`)
    process.exit(1)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
