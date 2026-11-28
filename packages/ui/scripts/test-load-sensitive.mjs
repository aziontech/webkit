import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { LOAD_SENSITIVE_SUITES } from '../src/test/load-sensitive.ts'

const cwd = fileURLToPath(new URL('..', import.meta.url))
const { status } = spawnSync(
  'pnpm',
  [
    'exec',
    'vitest',
    'run',
    '--no-file-parallelism',
    ...LOAD_SENSITIVE_SUITES,
    ...process.argv.slice(2)
  ],
  { cwd, stdio: 'inherit', env: { ...process.env, VITEST_SKIP_LOAD_SENSITIVE: '' } }
)
process.exit(status ?? 1)
