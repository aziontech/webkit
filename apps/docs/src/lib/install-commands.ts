import type { PackageManager } from './settings'

const INSTALL_PACKAGES = '@aziontech/ui @aziontech/theme @aziontech/icons'

const ADD: Record<PackageManager, string> = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add'
}

const RUN: Record<PackageManager, string> = {
  pnpm: 'pnpm dlx',
  npm: 'npx',
  yarn: 'yarn dlx',
  bun: 'bunx'
}

export const installCommand = (manager: PackageManager) => `${ADD[manager]} ${INSTALL_PACKAGES}`

export const setupCommands = (manager: PackageManager) =>
  `${installCommand(manager)}\n${RUN[manager]} @aziontech/ui init`

export const PACKAGE_MANAGER_ICONS: Record<PackageManager, string> = {
  pnpm: 'az-color az-pnpm',
  npm: 'az-color az-npm',
  yarn: 'az-color az-yarn',
  bun: 'az-color az-bun'
}
