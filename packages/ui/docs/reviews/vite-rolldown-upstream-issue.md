# Rolldown keeps a finished build's plugins alive: issue text, not filed

ROADMAP 2.25 (R1-JMEM). The docs build held about 7 GB after its client and server builds
because every Tailwind compiler stayed reachable after the build finished (R1-JMEM-1). This page
holds the issue text the roadmap asked for, the repro behind it, and why it was not filed.

## Status (checked 2026-12-05, run R4 lane bugs-b)

Not filed: rolldown already fixed it. The repro below leaks on rolldown 1.2.14 (what Vite 8.3.4,
our lockfile, installs) through 1.3.2 and is clean on 1.3.3, 1.3.4 and 1.4.0. Vite 8.4.1
depends on `rolldown ~1.3.4`, and the same Vite repro is clean there (13 MB after the build
against 214 MB on 8.3.4).

| rolldown | `buildStart` hook, three builds | `transform` hook or `onLog`, three builds |
| -------- | ------------------------------- | ----------------------------------------- |
| 1.2.14   | 6 → 106 → 206 → 306 MB          | 6 → 106 → 106 → 106 MB                    |
| 1.2.19   | 6 → 106 → 206 → 306 MB          | not measured                              |
| 1.3.0    | 6 → 106 → 206 → 306 MB          | not measured                              |
| 1.3.1    | 6 → 106 → 206 → 306 MB          | 6 → 106 → 106 → 106 MB                    |
| 1.3.2    | 6 → 106 → 106 → 106 MB          | 6 → 106 → 106 → 106 MB                    |
| 1.3.3    | 6 → 6 → 6 → 6 MB                | 6 → 6 → 6 → 6 MB                          |
| 1.4.0    | 6 → 6 → 6 → 6 MB                | 6 → 6 → 6 → 6 MB                          |

What is left for us: bump `vite` in `apps/docs` and `apps/demos` to `^8.4.1` (one lockfile
change, so it belongs to the integration lane, which runs `build:docs` and reads the heap
report), then try the stock `@tailwindcss/vite` plugin again in `apps/docs/vite.config.ts`. Keep
`plugins/tailwind-per-sheet.ts` if the peak live heap does not fall back under the
`HEAP_BUDGET_MB` guard with the stock plugin: the stock build plugin still holds every sheet's
compiler until the plugin itself is dropped, so the bump frees it after the build, not during it.

`apps/demos` has no per-stylesheet pattern to fix: one Tailwind entry (`src/azion-ui.css`, which
imports the generated `azion-ui.sources.css`), a plain `main.css`, and no `<style>` block in any
`.vue` file.

## The issue text (for the record; do not file)

**Title:** A finished build keeps its JS plugin hooks (and everything they close over) reachable
after `bundle.close()`

**Version:** rolldown 1.2.14 (via vite 8.3.4), Node 24.23.0, Linux x64

**What happens.** After `await bundle.close()`, the JavaScript functions passed as plugin hooks and
as `onLog` stay reachable from the native binding. Whatever they close over cannot be collected. A
`buildStart` hook leaks once per build; `transform` and `onLog` keep the most recent build's
closures. Vite passes `onLog(level, log) { onRollupLog(level, log, environment) }` and wraps every
plugin hook, so a Vite production build keeps its whole `environment` (all plugins and their state)
alive after `build()` resolves.

**Impact.** A static-site build that runs a client build and then a server build, then
prerenders, carries both finished builds on the heap. In our docs site, `@tailwindcss/vite`
keeps one compiler per stylesheet (about 900 sheets): the client and server builds left 3.5 GB
and 3.7 GB behind and the process hit an 8 GB heap limit. Compiling each sheet with a fresh
plugin instance worked around it (peak 2.95 GB).

**Repro.** `src/main.js` contains `console.log(1)`. Run with `node --expose-gc repro.mjs buildStart`.

```js
import { rolldown } from 'rolldown'

const MB = 1024 * 1024
const heap = () => {
  globalThis.gc()
  globalThis.gc()
  return Math.round(process.memoryUsage().heapUsed / MB)
}
const mode = process.argv[2]

async function run() {
  const state = new Array(12.5 * MB).fill(1)
  const plugin = { name: 'heavy' }
  if (mode === 'transform') plugin.transform = () => (state.length, null)
  if (mode === 'buildStart') plugin.buildStart = () => void state.length
  const options = { input: './src/main.js', plugins: [plugin] }
  if (mode === 'onlog') options.onLog = () => void state.length
  const bundle = await rolldown(options)
  await bundle.generate({})
  await bundle.close()
}

const out = [heap()]
for (let i = 0; i < 3; i++) {
  await run()
  await new Promise((resolve) => setTimeout(resolve, 100))
  out.push(heap())
}
console.log(mode, out.join(' -> '), 'MB')
```

**Expected.** The heap returns to its starting size after each build (6 MB), as it does with no
hooks (`mode` unset).

**Actual.** `buildStart`: 6 → 106 → 206 → 306 MB. `transform` and `onlog`: 6 → 106 → 106 → 106 MB.

**Through Vite.** The same with `build({ plugins: [heavy()], build: { write: false } })` from
`vite` 8.3.4, where `heavy()` returns `{ name: 'heavy', transform() { return null } }` holding a
200 MB array: 12 MB before, 214 MB after `build()` resolves and a forced GC.
