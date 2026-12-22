---
name: artifact-canvas
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 9
template: 2
created: 2026-11-11
last_updated: 2026-12-22
checksum: 75fc9ad5db793ab2e6f0dddaacfb2b05a92bcfa397a4bff4c5124bae4e67b98f
---

# ArtifactCanvas — Component Spec

## Purpose

The side panel that shows one generated artifact in full next to the conversation: a SQL file, a configuration, a table of results, a document. A header names it (title, meta, Close), a toolbar pages through its versions with `ResponseBranches` and offers Copy and Download (with one version they sit in the header beside Close and no toolbar row is drawn), and the body scrolls on its own. It is the full view behind `ArtifactPreview`'s Open: the preview sits in the message, the canvas beside the thread. The owner places it in a `Resizable` pane, so the reader can widen it, narrow it or collapse it from the keyboard; the canvas fills whatever the pane gives it. Benchmarks: the artifact or canvas panel of chat assistants (a document beside the thread with versions), Cloudscape's split panel (a resizable side region with its own header and close).

## When to use

- An assistant answer produced something longer than a message can show: a file, a long query, a table, a document the reader will copy or keep.
- The reader asks for changes to that thing and each answer makes a new version to compare with the earlier ones.
- The reader reads the artifact and keeps chatting at the same time.

## When NOT to use

- A short snippet that fits the message: `CodeBlock` or `ArtifactPreview` inside `ChatMessage`.
- A setting or a form the reader must fill: `Drawer` with the form.
- Help text about the page: `HelpPanel`.
- A narrow screen: show the same canvas in a full-height `Drawer` instead of a side pane (see Responsive).

## Related

- `artifact-preview`: the card in the message; its Open opens this canvas.
- `response-branches`: the version pager the toolbar reuses.
- `resizable`: the split the owner puts the canvas in (pane, handle, collapse).
- `chat-message`, `conversation`: the thread beside the canvas.
- `copy-button`: the Copy control.

## Best practices

- Open the canvas from `ArtifactPreview`'s Open, then call `focus()` so the reader lands on its title; on Close return focus to the Open that opened it.
- Put it in a `Resizable.Pane` with a `min` that keeps the toolbar on one row (about 320 px) and a handle named after the canvas (`Resize the artifact`). The handle is the seam between the thread and the canvas, so the canvas draws no edge rule of its own and never doubles the handle's line.
- Show the newest version when a new one finishes (set `v-model:version` to the last index); while it is generated set `streaming`, which locks the pager and marks the body busy.
- Keep Copy and Download about the version shown; `copyValue` and `downloadHref` change with `version`.
- One canvas at a time. Opening another artifact replaces the content and keeps the pane width.

## Usage

```vue
<script setup>
  import ArtifactCanvas from '@aziontech/ui/artifact-canvas'
  import CodeBlock from '@aziontech/ui/code-block'
  import Resizable from '@aziontech/ui/resizable'
  import { ref } from 'vue'

  const versions = ['SELECT * FROM orders;', 'SELECT id, total FROM orders;']
  const version = ref(1)
  const open = ref(true)
  const width = ref(480)
</script>

<template>
  <Resizable class="h-dvh">
    <Resizable.Pane>
      <p>The conversation.</p>
    </Resizable.Pane>
    <Resizable.Handle
      v-if="open"
      aria-label="Resize the artifact"
    />
    <Resizable.Pane
      v-if="open"
      v-model:basis="width"
      :min="320"
      :max="960"
    >
      <ArtifactCanvas
        v-model:version="version"
        title="top-orders.sql"
        meta="SQL"
        type="code"
        :versions="versions.length"
        :copy-value="versions[version]"
        @close="open = false"
      >
        <CodeBlock
          :code="versions[version]"
          language="sql"
        />
      </ArtifactCanvas>
    </Resizable.Pane>
  </Resizable>
</template>
```

## Sub-components

_none_: monolithic. The split and the handle are `Resizable`'s; the pager is `ResponseBranches`. Exposes `focus()`, which moves focus to the panel title (`tabindex="-1"`) for the owner to call after opening.

Extension points: the root `section` carries `data-slot="artifact-canvas"` and the `data-testid` fallback `artifact-canvas` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`. The typed surface is the exported `ArtifactCanvasProps` and `ArtifactCanvasType`. The Copy / Download group is a private part and is not exported.

## Props

| Prop           | Type                              | Default      | Required | JSDoc                                                                                                                                                 |
| -------------- | --------------------------------- | ------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`                          | —            | true     | File name or title of the artifact (`top-orders.sql`); names the panel.                                                                               |
| `meta`         | `string`                          | `''`         | false    | Facts that help recognize it, after the title: language, size, rows (`SQL, 12 lines`).                                                                |
| `type`         | `'code' \| 'table' \| 'document'` | `'document'` | false    | What the artifact is; sets `data-type` and the fallback icon, which a known file extension in `title` overrides. The body is always the owner's slot. |
| `versions`     | `number`                          | `1`          | false    | How many versions exist. With more than one, the toolbar shows the `ResponseBranches` pager.                                                          |
| `copyValue`    | `string`                          | `''`         | false    | Text the Copy control puts on the clipboard, of the version shown. Empty hides Copy.                                                                  |
| `downloadHref` | `string`                          | `''`         | false    | URL of the version shown, for Download (`download` takes the title). Empty hides Download.                                                            |
| `streaming`    | `boolean`                         | `false`      | false    | A new version is being generated: the pager locks, the body is `aria-busy` and a polite status says so.                                               |

## v-model

| Model             | Type     | Default | Emits            | Notes                                                                 |
| ----------------- | -------- | ------- | ---------------- | --------------------------------------------------------------------- |
| `v-model:version` | `number` | `0`     | `update:version` | Zero-based index of the version shown, clamped by `ResponseBranches`. |

## Events

| Event   | Payload                                | When                                                                         |
| ------- | -------------------------------------- | ---------------------------------------------------------------------------- |
| `close` | `(event: MouseEvent \| KeyboardEvent)` | Close was pressed, or Escape inside the panel that no inner control handled. |
| `copy`  | `(event: MouseEvent, value: string)`   | Copy put the text on the clipboard.                                          |

## Slots

| Slot      | Scope                 | Notes                                                                                                                   |
| --------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `default` | `{ version: number }` | The artifact of the version shown: a `CodeBlock`, a `TableRoot`, prose. Scrolls inside.                                 |
| `actions` | —                     | Extra icon actions before Copy and Download (Insert into editor, Run), in the toolbar or, with one version, the header. |

## States

- `data-type` on the root (`code`, `table`, `document`); `data-streaming` while a version is generated.
- Icon: `type` gives the icon of its kind (`code` → `az az-code`, `table` → `az az-table`, `document` → `az az-file`), and a known file extension at the end of `title` names the format more precisely, so the icon matches what the artifact is: `.sql` → `az az-sql`, `.json` → `az az-json`, `.md`, `.mdx` and `.markdown` → `az az-markdown`, `.html` and `.htm` → `az az-html`, `.sh` → `az az-terminal`, `.csv` and `.tsv` → `az az-table`, `.xlsx` → `az az-file-excel`, `.pdf` → `az az-file-pdf`, `.doc` and `.docx` → `az az-file-word`, and `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg` → `az az-image`. The map lives in the component's `lib/`; a title with no known extension keeps the icon of its `type`.
- One version: no pager and no toolbar row; Copy, Download and the `actions` slot sit in the header before Close (A7-100).
- `streaming`: the pager is disabled, the body has `aria-busy="true"`, the type icon pulses (`data-streaming`, `animate-status-pulse`) so sighted users see the version is on its way, and the status reads `Generating a new version`.
- No `copyValue` / `downloadHref`: that control is not drawn.
- Not applicable: `empty`, `error`, `disabled`, `readonly` and `invalid`. The canvas is filled by the owner's slot and holds no value, data or validation; `streaming` is its loading state, and a failed generation is the owner's to show in the slot or beside the canvas. Nothing in it opens or closes (the owner's pane or `Drawer` does), so it has no open or closed attribute.

## Motion & Animations

| Trigger                     | Animation / Transition                                       | Token                    | Reduced-motion fallback      |
| --------------------------- | ------------------------------------------------------------ | ------------------------ | ---------------------------- |
| `streaming` (the type icon) | `animate-status-pulse` for as long as a version is generated | `--animate-status-pulse` | `motion-reduce:animate-none` |
| opening, resizing           | none; they belong to the owner's pane or `Drawer`            | —                        | —                            |

## Tokens

| Region  | Token                                                                   |
| ------- | ----------------------------------------------------------------------- |
| root    | `var(--bg-surface)`, `var(--border-default)`                            |
| header  | `.text-label-md` title, `.text-body-xs` + `var(--text-muted)` meta      |
| icon    | `var(--bg-surface-raised)`, `var(--text-muted)`, `var(--shape-control)` |
| spacing | `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)`           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- The root is a `section` named by its title (`aria-labelledby`), so it is a region landmark (`top-orders.sql`). The title is an `h2` with `tabindex="-1"`, the target of `focus()`.
- Close is an `IconButton` named `Close <title>`; Copy `Copy <title>`; Download `Download <title>`. The pager is `ResponseBranches` (`Artifact versions`, `Previous version`, `Next version`, a polite `2 of 3`).
- The body is a focusable scroll region named `<title> content`, so keyboard readers can scroll a long artifact; it is `aria-busy` while streaming.
- Keyboard: `Tab` order is the header actions and Close, then the toolbar, then the body; `Escape` anywhere inside closes the panel unless an inner control already handled it (`defaultPrevented`), a tooltip, hover card or suggestion list is open (that `Escape` closes it, the next one the panel) or text is being composed. Resizing is `Resizable.Handle`'s (arrow keys, Home, End).
- The streaming status is announced once when generation starts, through the page's one polite live region (`useAnnouncer`).
- Contrast, documented pairs only (`rules/azion-ui-tokens.md` § Contrast): the title in `--text-default` and the meta in `--text-muted` on `--bg-surface` (the root); the icon in `--text-muted` on `--bg-surface-raised` (the tile); the streaming pulse changes opacity only and keeps the same pair. The dividers are `--border-default`.
- Focus: the title, the body region and every control draw the theme focus ring (`focus-ring`, `focus-ring-inset` on the scroll region).

## Internationalization

| Key                        | English source             | Override prop |
| -------------------------- | -------------------------- | ------------- |
| `artifactCanvas.close`     | `Close {title}`            | —             |
| `artifactCanvas.copy`      | `Copy {title}`             | —             |
| `artifactCanvas.download`  | `Download {title}`         | —             |
| `artifactCanvas.versions`  | `Artifact versions`        | —             |
| `artifactCanvas.content`   | `{title} content`          | —             |
| `artifactCanvas.streaming` | `Generating a new version` | —             |

- The title and the meta are the owner's text; the title sits in page direction and its text is wrapped in `bdi`, so it stays beside the icon in right-to-left while a left-to-right file name keeps its own order.

## Right-to-left

- Layout: logical utilities only; the panel's inner layout mirrors, Close sits at the inline end.
- Icons: the pager chevrons mirror through `ResponseBranches`; the other icons are not directional.
- Keyboard: none beyond the inner controls.
- User data: code bodies keep their own direction (`CodeBlock` is LTR); the title text is isolated in `bdi`; the heading itself follows the page direction.

## Responsive

- Container queries: none; the canvas fills its pane (`h-full w-full`), and the toolbar wraps.
- Narrow: under the `md` breakpoint the owner shows the canvas in a full-height `Drawer` instead of a pane; the component is the same.
- Touch: icon controls are `IconButton` small, drawn 28 px; on a coarse pointer its invisible touch-target span makes the hit area 44 × 44 px. The `Close`, `Copy` and `Download` controls and the pager inherit it. The header actions sit `--spacing-md` apart on a coarse pointer.
- Reflow: no horizontal page scroll at 320 px; wide content scrolls inside the body.

## Performance

- Bundle budget: 9.05 KB gzip (`entryOnly`) for the `./artifact-canvas` entry in `.size-limit.json`; `CopyButton`'s fallback stays an async chunk.
- Runtime budget: one slot render per version change.
- Heavy parts: none; the body is the owner's.

## Examples

- Default (`default.vue`): a SQL artifact (`top-orders.sql`, SQL icon in the canvas and in the message's `ArtifactPreview`) with three versions beside a conversation in a `Resizable` split; Close and Open return focus to each other.
- Table (`table.vue`): a CSV table artifact (table icon) with one version and Download in the header; Regenerate shows the streaming state.
- Document (`document.vue`): a Markdown report (`cache-migration-plan.md`, Markdown icon) with two versions drawn as prose by `StreamingResponse` through the scoped default slot, Copy and Download of the version shown, an Edit action in the `actions` slot, and a status line for the `copy` event and the action. Justified: `type="document"`, the `actions` slot, the slot's `version` scope and the `copy` event are not shown elsewhere.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
