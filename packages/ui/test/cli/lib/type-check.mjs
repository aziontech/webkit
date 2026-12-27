import { existsSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

import { PKG_ROOT } from './cli-project.mjs'

const DEMOS = resolve(PKG_ROOT, '../../apps/demos')

export const ts = createRequire(join(DEMOS, 'package.json'))('typescript')

export function typeErrors(dir, files) {
  const modules = join(dir, 'node_modules')
  for (const name of ['vue', 'vue-router']) {
    if (!existsSync(join(modules, name)))
      symlinkSync(join(PKG_ROOT, 'node_modules', name), join(modules, name), 'dir')
  }
  const shim = join(dir, 'vue-shim.d.ts')
  writeFileSync(
    shim,
    "declare module '*.vue' {\n  import type { DefineComponent } from 'vue'\n  const component: DefineComponent\n  export default component\n}\n"
  )
  const program = ts.createProgram([...files.map((file) => join(dir, file)), shim], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
    types: [],
    strict: true,
    skipLibCheck: true,
    noEmit: true
  })
  const found = ts.getPreEmitDiagnostics(program)
  rmSync(shim)
  return found.map((entry) => ts.flattenDiagnosticMessageText(entry.messageText, '\n'))
}
