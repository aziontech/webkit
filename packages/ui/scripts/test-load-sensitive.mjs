import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { nodeCommand } from '../../../scripts/lib/package-bin.mjs'
import { LOAD_SENSITIVE_SUITES } from '../src/test/load-sensitive.ts'

const cwd = fileURLToPath(new URL('..', import.meta.url))
const [file, args] = nodeCommand(
  'vitest',
  ['run', '--no-file-parallelism', '--retry=2', ...LOAD_SENSITIVE_SUITES, ...process.argv.slice(2)],
  { from: cwd }
)
const { status } = spawnSync(file, args, {
  cwd,
  stdio: 'inherit',
  env: { ...process.env, VITEST_SKIP_LOAD_SENSITIVE: '' }
})
process.exit(status ?? 1)
