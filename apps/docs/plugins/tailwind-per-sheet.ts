import tailwindcss from '@tailwindcss/vite'
import type { Plugin, ResolvedConfig } from 'vite'

type TransformHook = Extract<Plugin['transform'], { handler: unknown }>
type TailwindParts = { scan: Plugin; generate: TransformHook }

function tailwindParts(): TailwindParts {
  const plugins = tailwindcss()
  const scan = plugins.find((plugin) => plugin.name === '@tailwindcss/vite:scan')
  const build = plugins.find((plugin) => plugin.name === '@tailwindcss/vite:generate:build')
  const generate = build?.transform
  if (!scan || !generate || typeof generate === 'function') {
    throw new Error(
      '@tailwindcss/vite changed its plugin shape; update plugins/tailwind-per-sheet.ts'
    )
  }
  return { scan, generate }
}

async function freshTailwind(config: ResolvedConfig): Promise<TransformHook> {
  const { scan, generate } = tailwindParts()
  const configResolved = scan.configResolved
  const hook = typeof configResolved === 'function' ? configResolved : configResolved?.handler
  await hook?.call(undefined as never, config)
  return generate
}

export function tailwindPerSheet(): Plugin[] {
  const serve = tailwindcss()
    .filter((plugin) => plugin.name !== '@tailwindcss/vite:generate:build')
    .map((plugin) => ({ ...plugin, apply: 'serve' as const }))
  let config: ResolvedConfig | undefined
  const build: Plugin = {
    name: 'docs-tailwind-per-sheet',
    apply: 'build',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved
    },
    transform: {
      filter: tailwindParts().generate.filter,
      async handler(code, id, options) {
        if (!config) return null
        const generate = await freshTailwind(config)
        return generate.handler.call(this, code, id, options)
      }
    }
  }
  return [build, ...serve]
}
