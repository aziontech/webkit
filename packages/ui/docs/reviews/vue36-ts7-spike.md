# Vue 3.6 RC and TypeScript 7: compatibility spike (2026-12-10)

Run "Phase 1-2", lane test-gates, decision F12-TG-6. Report only: nothing here is adopted, and the
spike changes stay out of the repository. Both spikes ran on scratch copies of
`fase12/test-gates` (Vitest 5.1.2, vue-tsc 3.4.1, TypeScript 6.0.3, Vite 8.4.2).

## Vue 3.6.0-rc.18

Set up: the workspace override `vue: "3.6.0-rc.18"`, `pnpm install`, nothing else changed.

| Check                                | Result on 3.6.0-rc.18                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------ |
| `pnpm typecheck:ui` (vue-tsc 3.4.1)  | 1 error (TS18048), 53 s                                                                    |
| `test:ssr` (`src/test/ssr.test.mjs`) | 5 of 7 tests pass; 528 of 1,743 blocks and examples fail to render                         |
| Browser sample (20 files, Chromium)  | 20 of 20 files, 772 of 772 tests pass (the same sample as the Vitest 5 memory measurement) |

### What breaks

1. **Cleanups now run on the server.** `@vue/server-renderer` 3.6 stops every component's
   effect scope when `renderToString` finishes (`cleanupContext` calls `EffectScope.stop`), so
   `onScopeDispose` and `onUnmounted` callbacks run in Node. Callbacks that touch the browser
   throw there: `cancelAnimationFrame` (144 SFCs through `use-data-table-width`, 57 through
   `CodeBlock`, and the flow diagram, prompt input, scene row clip, navigation menu, conversation
   history, chat message actions and prompt queue), `document.removeEventListener` in
   `use-listbox-content` (277 SFCs, every Select, Combobox and menu), and
   `globalThis.removeEventListener` in `use-inline-code-copy` and `SiteHeaderSection`. Twelve
   source sites in all (the first failure of each SFC; more may surface behind them). On 3.5 these
   cleanups never run during a server render. The fix is one guard per site (cancel only what was
   scheduled, or keep the cleanup behind the same `typeof window` check as the setup), not a
   change of design.
2. **`instance.vnode` is optional in the types.** `getCurrentInstance()` returns an instance whose
   `vnode` may be `undefined` (vapor components have none), so
   `src/composables/use-has-listener/use-has-listener.ts` fails the type-check
   (`'instance.vnode' is possibly 'undefined'`). The fix is an optional chain.

Nothing else failed in these checks: no template compile error, the other 1,215 SFCs render
(their HTML was not compared with 3.5), and `@vitejs/plugin-vue` already accepts `^3.6.0-rc.15` as
a peer.

### Before adopting 3.6

Wait for 3.6.0 final; then run the full browser suite, the SSR test and the visual suite on 3.6.
The `vue` peer range of `@aziontech/ui` (`^3.5.29`) already admits 3.6 once it is final. The
cleanup sites and `use-has-listener` are fixed (next section).

### Ready for 3.6, still on 3.5 (lane vue36-prep, 2026-12-10)

Decisions F12-V36-1 and F12-V36-2. The repository stays on Vue 3.5.47.

- **Cleanup guards.** Sixteen files: the twelve above, and four that failed behind them once
  those were fixed (`use-data-table-row-heights`, `use-flow-diagram-fit`,
  `use-flow-diagram-paths`, the console mockup's `code-scroll-fragment`). A frame cleanup
  cancels only a frame it scheduled (`if (frame) cancelAnimationFrame(frame)`); a listener
  cleanup removes only what it added (`use-inline-code-copy` returns early when it never
  bound, `use-listbox-content` and `SiteHeaderSection` call the remover through an optional
  chain). The `onBeforeUnmount` cleanups (the spinning globe) never run on the server, on 3.5
  or 3.6, and the other cleanups were already guarded.
- **The SSR test catches it on 3.5.** `src/test/ssr.test.mjs` collects every component's effect
  scope during the render and stops them afterwards, as the 3.6 server renderer does. Before the
  guards it failed the same 528 SFCs on 3.5 that the spike found on 3.6, so a new unguarded
  cleanup fails the gate now, not at the 3.6 upgrade.
- **`use-has-listener`** reads `instance?.vnode?.props`, which type-checks on both.

| Check (scratch worktree, override `vue: 3.6.0-rc.18`) | Before                         | After          |
| ----------------------------------------------------- | ------------------------------ | -------------- |
| `test:ssr` on 3.6.0-rc.18                             | 5 of 7; 528 of 1,743 SFCs fail | 7 of 7; 0 fail |
| `test:ssr` on 3.5.47 (with the scope stop)            | 5 of 7; the same 528 SFCs fail | 7 of 7; 0 fail |
| `pnpm typecheck:ui` on 3.6.0-rc.18                    | 1 error (TS18048)              | 0 errors       |

## TypeScript 7

TypeScript 7 (`typescript@7.0.2`, the npm `latest` tag, and `7.1.1-rc`, the `rc` tag) is the native
compiler. Its package no longer ships the JavaScript compiler API: `lib/` holds only `tsc.js`,
`getExePath.js` and `version.cjs`, and `exports` does not list `./lib/tsc`.

| Check                                            | Result                                                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `vue-tsc --noEmit` (3.4.1) with TypeScript 7.0.2 | fails at start: `ERR_PACKAGE_PATH_NOT_EXPORTED`, subpath `./lib/tsc` is not exported                     |
| `vue-tsc --noEmit` (3.4.1) with 7.1.1-rc         | the same; npm also refuses the install without `--legacy-peer-deps`                                      |
| `tsc --noEmit -p packages/ui` (7.0.2, no Vue)    | 880 errors in 1 s: 863 TS2307 (it cannot read a `.vue` import), the rest follow from those missing types |

So the repo cannot type-check with TypeScript 7 today: every `.vue` file needs vue-tsc, and
vue-tsc 3.4 needs the TypeScript 5 or 6 API (its peer `typescript >=5.0.0` does not exclude 7,
so a package manager installs the pair and it breaks at run time). Stay on TypeScript 6.0.3
(`TYPESCRIPT_RANGE` `^6.0.3` in `src/cli/toolchain.js`, which `azion-ui init` writes, so an app
does not get 7 from a bare `npm i -D typescript`). Revisit when Vue language tools ship a
TypeScript 7 (tsgo) integration.
