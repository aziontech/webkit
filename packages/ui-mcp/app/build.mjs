import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'vite'

const iconsDir = fileURLToPath(new URL('../../icons/', import.meta.url))

if (!existsSync(join(iconsDir, 'dist', 'index.css'))) {
  const result = spawnSync('pnpm', ['run', 'build'], { cwd: iconsDir, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

await build({ configFile: fileURLToPath(new URL('./vite.config.mjs', import.meta.url)) })
