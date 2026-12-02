import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { engineCrash } from './lib/engine-crash.mjs'

const cwd = fileURLToPath(new URL('..', import.meta.url))
const args = [
  'exec',
  'vitest',
  'run',
  '--config',
  'vitest.matrix.config.ts',
  ...process.argv.slice(2)
]
const ATTEMPTS = 2

function run() {
  return new Promise((resolve) => {
    let output = ''
    const child = spawn('pnpm', args, { cwd, env: process.env })
    const keep = (stream, target) =>
      stream.on('data', (chunk) => {
        output += chunk
        target.write(chunk)
      })
    keep(child.stdout, process.stdout)
    keep(child.stderr, process.stderr)
    child.on('close', (code) => resolve({ code: code ?? 1, output }))
  })
}

for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
  const { code, output } = await run()
  if (code === 0) process.exit(0)
  const crash = engineCrash(output)
  if (!crash || attempt === ATTEMPTS) process.exit(code)
  process.stdout.write(
    `\n::warning::${process.env.BROWSER ?? 'The browser'} broke off the run (${crash}) with no failure outside the file it lost; running the shard again (attempt ${attempt + 1} of ${ATTEMPTS}).\n\n`
  )
}
