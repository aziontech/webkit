# Rule: generative ready — a component a model draws holds up to anything the model sends

A component in the `chat` channel is drawn from a tree a model writes while it streams
(`catalog/generative.json`, skill `azion-ui-generative-ui`). The model is not a developer: its
props arrive late, cut off, out of range or hostile, and nobody reviews them before the reader sees
the result. So every component in the generative catalog meets one contract, and a check holds it
to that contract.

## The contract

- **Props a JSON can carry.** Every prop a model may set is a string, a number, a boolean, `null`,
  an array or an object of those. No function, no component, no render callback, no `Date` object,
  and no anatomy that only a named slot can fill: the parts a model writes are `children` (the
  default slot) or props.
- **Renders with only its required props.** A node with nothing but its required props draws
  something sensible: an empty state, a placeholder, a bare frame. It never throws, never logs an
  error and passes axe.
- **Renders while streaming.** While the answer streams, a node holds a partial value: an array cut
  to one item or empty, a string cut mid-word, optional props missing, a required prop not there
  yet. The component renders each of these without throwing.
- **Owns its empty and error state.** No data is the component's own empty state (`emptyTitle`,
  `emptyDescription`), and a failure is its own `error` text, never a crash and never a blank box.
- **Every string is untrusted text.** A label, a title, a cell or a code sample renders as text:
  no `v-html`, no `innerHTML`, no Markdown turned into markup, no URL from a prop. Markup in a
  string (`<img src=x onerror=…>`) shows as the characters it is.
- **Keeps its schema caps.** Every string in the schema has a `maxLength` and every array a
  `maxItems`; every object lists its properties and closes with `additionalProperties: false`.
  A chart takes at most 8 series, a list at most a few dozen rows: a model summarizes before it
  draws.
- **Media from https or the app only.** A media URL (`src`, `poster`, a caption's `src`) is an
  `https://` URL or a path on the app (`/media/clip.mp4`), held by one schema pattern; `http:`,
  `data:`, `blob:`, `javascript:` and `//host` fail. Which hosts may serve media is the app's
  Content-Security-Policy (`img-src`, `media-src`), the way MCP Apps and the OpenAI Apps SDK
  declare resource domains. Media never autoplays, and `GenerativeView` holds every node with a
  media source behind a block that names its hosts until the reader loads it, since a source is
  fetched on render and could carry what the model read to another site.
- **Icons by name only.** An `icon` (or `*Icon`) prop is bound as a class, so its schema takes only
  an Azion icon name (`az az-check`, pattern `^$|^az az-[a-z0-9-]+$`) and never free text a model
  could fill with layout utilities. `check:generative` fails an icon field without that pattern,
  and `GenerativeView` refuses one at any depth whatever the catalog says.
- **Three controls.** `Button`, `Link` and `IntegrationCard` are the only actionable entries. None
  runs anything itself: it asks the app, and the app checks the action against its allow-list.

## Do

- Give each catalog entry a one-sentence `description` that says when a model uses it.
- Leave out of the channel what a model should not set: handlers, links (`href`, `to`,
  `target`), v-model state, loading flags and interactive toggles. The app owns them.
- Draw a missing value as the component's empty state, a `null` figure as a dash, a short array as
  a shorter chart.
- Validate the tree with `validateGenerativeTree` (with `{ partial: true }` while it streams)
  before it reaches the page.

## Don't

- Don't add a prop, a slot or a component to the channel for one answer.
- Don't make a prop required to work around a crash: a node that streams in arrives without it.
- Don't add another actionable component without a written reason in the channel registry
  (`actionableReason`), reviewed like any API change.
- Don't render a prop with `v-html`, even after sanitizing it.

## Add a component to the channel

1. Check the contract above against the component's spec: its props carry JSON, its content goes
   in the default slot, and it has an empty and an error state.
2. Add its entry, and its parts' entries, to `CHAT_COMPONENTS` in
   `packages/ui/scripts/lib/content-channels.mjs`: the folder, a `description`, the props a model
   may set, its `children` and any tighter `caps`.
3. Run `pnpm --filter @aziontech/ui build:catalog`; it derives the schema from the spec and writes
   `catalog/generative.json`.
4. Run `pnpm --filter @aziontech/ui check:generative` and the browser test
   `src/test/generative-ready.test.ts`; both must pass before the component ships in the channel.

## Enforcement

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

## Why

Generative UI (owner decision GU-15) lets a model answer with the same components the console
uses. That only holds if a component cannot be broken by what a model sends: a half-streamed
array, a missing prop or a string with markup in it must still draw a readable, accessible view,
and nothing a model writes may run code in the page.
