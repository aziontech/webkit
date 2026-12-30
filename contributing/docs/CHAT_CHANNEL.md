# The chat channel

How a content component joins the components a model may answer with, and what checks it. Read it when you
add or change an entry of `CHAT_COMPONENTS`. Part of [Build a component or a block](./BUILD_GUIDE.md).

## Add a component to the chat channel

1. Check the [`azion-ui-generative-ready`](../../rules/azion-ui-generative-ready.md) contract against the component's spec: its props carry JSON, its content goes
   in the default slot, and it has an empty and an error state.
2. Add its entry, and its parts' entries, to `CHAT_COMPONENTS` in
   `packages/ui/scripts/lib/content-channels.mjs`: the folder, a `description`, the props a model
   may set, its `children` and any tighter `caps`.
3. Run `pnpm --filter @aziontech/ui build:catalog`; it derives the schema from the spec and writes
   `catalog/generative.json`.
4. Run `pnpm --filter @aziontech/ui check:generative` and the browser test
   `src/test/generative-ready.test.ts`; both must pass before the component ships in the channel.

## What checks the chat channel

- `packages/ui/scripts/check-generative.mjs` (`check:generative`, the `generative` gate and the
  `toolkit` CI job) fails a chat component without a spec, a prop typed as a function or a
  component, a string or an array without its cap, an open object, an entry without a
  description, an actionable entry other than `Button` without a reason, a root that takes
  children with no default slot, and a component folder that builds markup from a string.
- `packages/ui/src/test/generative-ready.test.ts` (the browser suite) renders every catalog
  component from data with only its required props (and axe), with two streaming partial values,
  and with model-hostile strings, and fails on a throw, a console error, a Vue warning or an
  element built from a string.
- `packages/ui/test/generative/evals.test.mjs` (the `toolkit` tests) validates a set of model
  answers for the Azion console, valid and hostile, against the shipped catalog.

## Why the chat channel is strict

Generative UI (decision GU-15) lets a model answer with the same components the console
uses. That only holds if a component cannot be broken by what a model sends: a half-streamed
array, a missing prop or a string with markup in it must still draw a readable, accessible view,
and nothing a model writes may run code in the page.
