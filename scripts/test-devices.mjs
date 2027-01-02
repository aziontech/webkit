import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const VISUAL = join(ROOT, 'apps/visual')
const IMAGE = 'azion-ui-android:35'

const docker = (args, options = {}) => spawnSync('docker', args, { stdio: 'inherit', ...options })

const fail = (message) => {
  console.error(`test:devices: ${message}`)
  process.exit(1)
}

if (!existsSync('/dev/kvm'))
  fail('the Android emulator needs hardware virtualization (/dev/kvm); run the Devices workflow')
if (!existsSync(join(ROOT, 'apps/docs/dist/demos/index.html')))
  fail('build the site first: pnpm build:demos:docs && pnpm build:docs')
if (docker(['image', 'inspect', IMAGE], { stdio: 'ignore' }).status !== 0) {
  console.log('Building the emulator image (once, about 3 GB)')
  if (docker(['build', '-t', IMAGE, join(VISUAL, 'devices')]).status !== 0)
    fail('the emulator image did not build')
}
const { status } = docker([
  'run',
  '--rm',
  '--device=/dev/kvm',
  '--memory=8g',
  '--shm-size=1g',
  '-v',
  `${ROOT}:${ROOT}`,
  '-w',
  VISUAL,
  IMAGE,
  'devices/with-emulator.sh',
  'node',
  'scripts/devices.mjs',
  '--device',
  'android',
  ...process.argv.slice(2)
])
process.exit(status ?? 1)
