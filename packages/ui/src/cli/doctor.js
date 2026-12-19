import { join } from 'node:path'

import { appLayout, inSrc } from './app-layout.js'
import { configProviderCheck, entryImportChecks, toastCheck } from './doctor/app-checks.js'
import { blocksFileCheck } from './doctor/blocks-check.js'
import { bundleCheck } from './doctor/bundle-check.js'
import {
  buildOutputCheck,
  catalogCheck,
  eslintConfigCheck,
  lintPluginCheck,
  mcpCheck,
  stylelintConfigCheck
} from './doctor/config-checks.js'
import {
  rawColoursCheck,
  sourceExclusionCheck,
  sourceRegistrationCheck,
  sourcesFileCheck,
  tailwindBuildCheck,
  themeImportCheck
} from './doctor/css-checks.js'
import { gitHooksCheck } from './doctor/git-hooks.js'
import { nuxtPropsTypeCheck } from './doctor/nuxt-checks.js'
import { listSrcFiles, parsedPackage, readText } from './doctor/project.js'
import {
  dependencyVersionsCheck,
  tailwindVersionCheck,
  themeVersionCheck,
  typescriptCheck,
  vueTscCheck,
  vueVersionCheck
} from './doctor/version-checks.js'
import {
  ESLINT_CONFIG_CANDIDATES,
  firstExisting,
  read,
  STYLELINT_CONFIG_CANDIDATES
} from './init/project-files.js'

const CHECKS = [
  catalogCheck,
  blocksFileCheck,
  eslintConfigCheck,
  stylelintConfigCheck,
  sourceRegistrationCheck,
  sourceExclusionCheck,
  sourcesFileCheck,
  tailwindBuildCheck,
  mcpCheck,
  gitHooksCheck,
  buildOutputCheck,
  rawColoursCheck,
  entryImportChecks,
  vueVersionCheck,
  tailwindVersionCheck,
  themeImportCheck,
  lintPluginCheck,
  configProviderCheck,
  toastCheck,
  nuxtPropsTypeCheck,
  dependencyVersionsCheck,
  typescriptCheck,
  vueTscCheck,
  themeVersionCheck,
  bundleCheck
]

/** @returns {Array<{check: string, status: 'ok'|'warn'|'fail'|'skip', detail: string}>} */
export function planDoctor(projectDir) {
  const checks = []
  const eslintCfg = firstExisting(projectDir, ESLINT_CONFIG_CANDIDATES)
  const layout = appLayout(projectDir)
  const cssFile = inSrc(layout, 'azion-ui.css')
  const context = {
    layout,
    cssFile,
    projectDir,
    add: (check, status, detail) => checks.push({ check, status, detail }),
    pkg: parsedPackage(projectDir),
    eslintCfg,
    eslintText: readText(projectDir, eslintCfg),
    stylelintCfg: firstExisting(projectDir, STYLELINT_CONFIG_CANDIDATES),
    cssEntry: read(join(projectDir, cssFile)),
    srcFiles: listSrcFiles(projectDir, layout.srcDir)
  }
  for (const check of CHECKS) check(context)
  return checks
}
