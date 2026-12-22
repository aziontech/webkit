---
name: console-showcase-section
category: section
structure: monolithic
status: implemented
spec_version: 16
template: 2
checksum: db91f1d791d7abc8e43251adb083db7d4d07687d3059eab05f5bf18f11d42313
created: 2026-11-11
last_updated: 2026-12-22
---

# ConsoleShowcaseSection — Component Spec

## Purpose

A full-width framed panel that presents a product scene (a console mock or a diagram) under a section title, on a texture, with optional tabs that each play one beat of the scene. The scene is a slot: the page passes a `ConsoleMockup` or a diagram and reads the selected tab from the slot scope. In `console` variant the scene keeps a 1.9:1 aspect and can be cropped and faded at the bottom. From the design sample's site `ConsoleShowcaseSection`.

## When to use

- Use ConsoleShowcaseSection for a marketing band that plays a product scene under a section title.
- Showing the product itself on a landing page.
- A tour of three or four views of one screen.

## When NOT to use

- For a screenshot with copy beside it: use `MediaSplitSection`.
- For code: use `FeatureScrollSection` (a step with `code`) or `CliTerminalSection`.

## Related

- `ConsoleMockup`: the console scenes it frames.
- `ToggleGroup`: the tab control.
- `Texture`, `RegistrationFrame`, `ModuleHeader`.

## Best practices

- Two to four tabs, each a different view, labelled with one word.
- Crop the scene only to remove empty space at its bottom (0.1–0.3).

## Usage

```vue
<script setup>
  import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'
  import ConsoleMockup from '@aziontech/ui/console-mockup'
</script>

<template>
  <ConsoleShowcaseSection
    title="One console for every workload"
    :tabs="[
      { value: 'apps', title: 'Applications' },
      { value: 'logs', title: 'Logs' }
    ]"
  >
    <template #scene="{ tab }">
      <ConsoleMockup :name="tab === 'logs' ? 'workload-deploy-logs' : 'workloads-list'" />
    </template>
  </ConsoleShowcaseSection>
</template>
```

## Props

| Prop              | Type                           | Default      | Required | JSDoc                                                                                                                          |
| ----------------- | ------------------------------ | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `variant`         | `'console' \| 'diagram'`       | `'console'`  | false    | What the panel frames: `console` crops and fades a console mock at a fixed aspect, `diagram` lets a scene keep its own height. |
| `titleAlign`      | `ModuleHeaderAlign`            | `'center'`   | false    | Layout of the headline block.                                                                                                  |
| `titlePadding`    | `ModuleHeaderPadding`          | `'medium'`   | false    | Vertical padding of the headline block.                                                                                        |
| `size`            | `ModuleHeaderSize`             | `'medium'`   | false    | Step of the headline on the heading scale.                                                                                     |
| `anchor`          | `string`                       | `''`         | false    | In-page id set on the band so a hash link can target it.                                                                       |
| `eyebrow`         | `string`                       | `''`         | false    | Eyebrow above the title.                                                                                                       |
| `title`           | `string`                       | `''`         | false    | Headline of the band, rendered as its `h2`.                                                                                    |
| `description`     | `string`                       | `''`         | false    | One or two sentences under the headline.                                                                                       |
| `texture`         | `TextureVariant`               | `'pixelate'` | false    | Texture the panel is grounded with.                                                                                            |
| `textureFade`     | `TextureFade`                  | `'top'`      | false    | Axis the texture fades out along.                                                                                              |
| `tabs`            | `ConsoleShowcaseSectionTab[]`  | `[]`         | false    | Tabs over the frame, each `{ value, title }`; each plays its own beat of the scene.                                            |
| `tabsAriaLabel`   | `string`                       | `''`         | false    | Accessible name of the tab control; empty uses the built-in "Console views".                                                   |
| `crop`            | `number`                       | `0`          | false    | Share of the scene height clipped off its bottom, from 0 to 0.5, from the medium breakpoint up.                                |
| `primaryAction`   | `ConsoleShowcaseSectionAction` | `undefined`  | false    | First button under the headline, `secondary`; `{ label, href, trailing?, target? }`. Shown only with a label and a link.       |
| `secondaryAction` | `ConsoleShowcaseSectionAction` | `undefined`  | false    | Second button under the headline, `outline`; same shape. Shown only with a label and a link.                                   |

## Events

| _none_ | — | — |

## Slots

| Slot    | Scope                          | Notes                                                                                  |
| ------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `scene` | `{ tab: string \| undefined }` | The scene the band presents; `tab` is the selected tab value (undefined without tabs). |

## States

- `data-variant` mirrors `variant`.
- The first tab is selected on render, and again when the selected one leaves `tabs`.
- `--console-mockup-fade-start` / `--console-mockup-fade-end` are set for a `ConsoleMockup` scene when cropped.

- Only the `console` panel paints the texture (RV-T2-1): `variant="diagram"` draws its scene on the plain canvas and keeps its bottom padding at every width, so a chart, diagram or any page-JSON content scene never sits on the dots or on the band edge. A scene that is not a console window takes `variant="diagram"`.

## Motion & Animations

None of its own; `Texture` stops under reduced motion.

## Tokens

| Region              | Token (TOKENS.md)                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| frame               | From `RegistrationFrame`                                                                                                                                                  |
| texture             | From `Texture`                                                                                                                                                            |
| spacing             | `var(--spacing-xl)`, `var(--spacing-md)`                                                                                                                                  |
| diagram height      | `var(--size-96)`                                                                                                                                                          |
| diagram scene width | at least `min(100%, var(--container-3xl))` (RV-C2-1: a chart or a stat strip that sizes to its container gets a readable width; a scene that fills the cell is unchanged) |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- A `section` named by its title.
- A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Tabs are a `ToggleGroup` (radio group) named by `tabsAriaLabel` or "Console views"; arrow keys move between them. On a coarse pointer each tab's hit area is at least 44 × 44 px.
- The scene supplies its own accessible content (a mock is usually `aria-hidden` with a description in the copy).

## Internationalization

| Key                            | English source  | Override prop   |
| ------------------------------ | --------------- | --------------- |
| `consoleShowcaseSection.views` | `Console views` | `tabsAriaLabel` |

- Every other string is marketing copy passed through props.

## Right-to-left

- Layout: logical utilities only (`ps-*`, `border-e`, `ms-*`).
- Icons: none mirrored.
- Keyboard: unchanged.

## Responsive

- Below medium the console scene is square and uncropped; from medium it is 1.9:1 with the crop applied. Below medium a diagram scene takes its own height; from medium its frame is at least `--size-96` tall.
- No horizontal scroll at 320 px.
- The tab control is the large `ToggleGroup` from 25rem and the medium one below it (a 390 px phone); every option keeps its 44 px touch hit area. Below 40rem it spans the full width as a grid instead of a wrapping row: up to three views sit in one row whose columns size to their labels and share the free space, four or more in two equal columns (an odd last view spans both), so no view is ever left alone on a stretched row. A label too long for its column wraps between words, never inside one.

## Performance

- Bundle budget: 22.55 KB for `./console-showcase-section` gzip in `.size-limit.json` The scene is the page's and is not counted.

## Examples

- Default: a console scene with two tabs.
- Diagram: `variant="diagram"` with a diagram at its own height.
- Sizes: the whole `size` scale side by side, to pick the step of the headline above the console: `small` for a band deep in a page, `medium` (the default) for most bands, and `large` for the band that opens a page.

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
