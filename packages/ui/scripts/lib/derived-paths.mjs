const DERIVED_PATHS = [
  {
    glob: 'packages/ui/catalog.json',
    why: 'Built from the specs, exports, examples and blocks by build-catalog.mjs.',
    regenerate: 'pnpm --filter @aziontech/ui build:catalog'
  },
  {
    glob: 'packages/ui/catalog/**',
    why: 'The catalog parts (components, blocks, assets, tokens, demos.json) written by build-catalog.mjs.',
    regenerate: 'pnpm --filter @aziontech/ui build:catalog'
  },
  {
    glob: 'packages/ui/llms/**',
    why: 'llms.txt, llms-full*.txt and the Markdown pages written by build-llms.mjs from catalog.json.',
    regenerate: 'pnpm --filter @aziontech/ui build:llms'
  },
  {
    glob: 'apps/demos/src/blocks/**',
    why: 'Block copies the demos install from packages/ui/blocks with azion-ui add; check:demos holds them to the block.',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: 'apps/demos/azion-ui.blocks.json',
    why: 'The manifest azion-ui add writes for the demo block copies (checksums and sources).',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: '**/azion-ui.sources.css',
    why: 'The @source list written by the Azion UI Vite plugin or npx @aziontech/ui css.',
    regenerate: 'npx @aziontech/ui css'
  },
  {
    glob: 'packages/ui/scripts/*-baseline.json',
    why: 'Ratchet baselines the check scripts write with --update; only the base can prune them.',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: 'packages/ui/scripts/api-snapshot.json',
    why: 'The public API snapshot check-migrations.mjs writes.',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: 'packages/ui/docs/reviews/size-budgets-v6.md',
    why: 'Append-only record of budget raises, settled on the base.',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: 'contributing/docs/DECISIONS.md',
    why: 'Append-only owner decision register, settled on the base.',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: 'ROADMAP.md',
    why: 'Append-only plan, settled on the base.',
    regenerate: 'pnpm sync:base'
  },
  {
    glob: 'packages/ui/src/{components,composables,utils}/**/*.d.ts',
    why: 'Declarations for runtime .js modules written by build-js-dts.mjs.',
    regenerate: 'pnpm --filter @aziontech/ui build:js-dts'
  }
]

const RATCHET_PATHS = [
  {
    glob: 'packages/ui/.size-limit.json',
    why: 'Size budgets: a branch adds the entries of the components it creates and changes no other entry.'
  },
  {
    glob: 'packages/ui/.size-limit-css.json',
    why: 'CSS size budgets of the fixture apps.'
  },
  {
    glob: 'packages/ui/scripts/check-assertions.mjs',
    why: 'MAX_ASSERTIONS is an exact count; lowering it is settled on the base.'
  },
  {
    glob: 'packages/ui/scripts/package-size-budget.json',
    why: 'Package size budget, raised or lowered on the base.'
  },
  {
    glob: 'apps/visual/*-baseline.json',
    why: 'Ratchet baselines of the visual suite; only the base can prune them.'
  }
]

const cache = new Map()

function globToRegExp(glob) {
  if (cache.has(glob)) return cache.get(glob)
  let source = ''
  for (let i = 0; i < glob.length; i++) {
    const char = glob[i]
    if (char === '*' && glob[i + 1] === '*') {
      const slash = glob[i + 2] === '/'
      source += slash ? '(?:.*/)?' : '.*'
      i += slash ? 2 : 1
    } else if (char === '*') source += '[^/]*'
    else if (char === '?') source += '[^/]'
    else if (char === '{') source += '(?:'
    else if (char === '}') source += ')'
    else if (char === ',') source += '|'
    else source += char.replace(/[.+^$()|[\]\\]/g, '\\$&')
  }
  const re = new RegExp(`^${source}$`)
  cache.set(glob, re)
  return re
}

const normalize = (path) => String(path).replace(/\\/g, '/').replace(/^\.\//, '')

function derivedEntry(path) {
  const p = normalize(path)
  return DERIVED_PATHS.find((entry) => globToRegExp(entry.glob).test(p)) ?? null
}

function ratchetEntry(path) {
  const p = normalize(path)
  return RATCHET_PATHS.find((entry) => globToRegExp(entry.glob).test(p)) ?? null
}

export function isDerived(path) {
  return derivedEntry(path) !== null
}

export function isRatchet(path) {
  return ratchetEntry(path) !== null
}

export function classifyPaths(paths) {
  const derived = []
  const ratchet = []
  const source = []
  for (const raw of paths) {
    const path = normalize(raw)
    const d = derivedEntry(path)
    if (d) {
      derived.push({ path, glob: d.glob, why: d.why, regenerate: d.regenerate })
      continue
    }
    const r = ratchetEntry(path)
    if (r) ratchet.push({ path, glob: r.glob, why: r.why })
    else source.push(path)
  }
  return { derived, ratchet, source }
}
