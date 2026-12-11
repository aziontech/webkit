---
name: contact-hub-section
category: section
structure: monolithic
status: implemented
spec_version: 6
created: 2026-11-05
last_updated: 2026-12-11
checksum: fb621f5ffe8527e12628a43af4b176e9ddeb20de7b8d1dc0e9acad67c553046d
---

# ContactHubSection — Component Spec

## Purpose

The band under the Contact title band: the team lanes side by side (Sales and Support), each with its scope in one sentence and the action that reaches that team, over a row of self-serve channels. It is a page section — the site places it from a `{ _id: 'contact-hub-section', props }` entry and binds `props` straight onto it — and it composes `module`, `registration-frame`, `card-grid`, `feature-item`, `button` and `status-indicator`. Lanes and channels share one frame, the channels in the rows under the lanes. A lane can carry a second button and a link to the system status page, so a reader can check for an incident before opening a ticket.

## When to use

- On the Contact page, to route a reader to the team or channel that answers them.

## When NOT to use

- For a closing ask at the end of a page → use `closing-call-to-action-section`.
- For a grid of product use cases → use `customer-use-cases-section`.

## Related

- `feature-item` — each self-serve channel is a linked topic.
- `customer-use-cases-section` — the sibling band of icon-led topics.

## Best practices

- Give it as many lanes and channels as the page has: both rows balance themselves (`card-grid` `layout: 'balanced'`), so two channels split the row in halves, three in thirds, four into 2 × 2 and five into 3 + 2, with no empty cell; between `sm` and `lg`, where the channels run two across, an odd last channel spans the row.
- Don't pad `channels` to three or drop one to make the row fit.
- Put an emergency channel (an attack in progress) first and give it `severity: 'danger'`, so a reader under attack finds it at a glance; no other channel takes a severity.
- Keep each lane's description to one sentence that states what that team handles.
- Set `target: '_blank'` on a channel or status link that leaves the site.
- Lead each lane with its `action`; add a `secondaryAction` only for a second route to the same team (an outlined button after the first).
- Give the band an `anchor` when a page links to it with a `#hash`.

## Usage

```vue
<script setup>
  import ContactHubSection from '@aziontech/ui/contact-hub-section'
</script>

<template>
  <ContactHubSection
    anchor="contact"
    :lanes="[
      {
        icon: 'az az-briefcase',
        title: 'Sales',
        description: 'Discuss your requirements or get custom pricing.',
        action: { label: 'Talk to sales', href: '/contact/sales' },
        secondaryAction: { label: 'See pricing', href: '/pricing' }
      }
    ]"
    :channels="[
      {
        icon: 'az az-book',
        title: 'Read the docs',
        description: 'Guides and API reference for every Azion product.',
        href: 'https://www.azion.com/en/documentation/',
        target: '_blank'
      }
    ]"
  />
</template>
```

## Props

| Prop       | Type                         | Default | Required | JSDoc                                                                                                                                                                                                                                                                                                                  |
| ---------- | ---------------------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`   | `string`                     | `''`    | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                         |
| `lanes`    | `ContactHubSectionLane[]`    | `[]`    | false    | The team lanes side by side, in order; each is `{ icon, title, description, action?, secondaryAction?, statusLink? }` where `action` is the lane's leading button, `secondaryAction` an outlined button after it, and `statusLink` the system status link beside them (its optional `severity` draws the live status). |
| `channels` | `ContactHubSectionChannel[]` | `[]`    | false    | The self-serve channels in the rows under the lanes, in order; each is `{ icon, title, description, href, target?, severity? }`, rendered as a linked topic; `severity: 'danger'` draws the glyph in `var(--danger-mark)` for the emergency channel.                                                                   |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- Empty: with neither `lanes` nor `channels` the band renders nothing but its root
- Empty frame: with neither lanes nor channels the frame is left out; lanes alone or channels alone still draw one frame
- A lane's action, secondary action and status link render only when given, in that order
- Status link: `statusLink` is `{ label, href, target?, severity? }`. With a `severity` (the live status the site reads from its status page) the pill carries a `status-indicator` in that severity with the link's label; without one it shows a neutral `az-wave-pulse` glyph and the label, and claims no status, so the band never says "all systems up" during an incident. A `target: '_blank'` link adds the shared `common.newTab` text to its accessible name
- One frame: lanes fill rows of up to two and the channels the rows under them, up to three per row, each group balanced so every row is full
- Anchor: the root carries `id` = `anchor` when set, with a scroll margin so a `#hash` jump clears a sticky header

## Motion & Animations

| Trigger           | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| status link hover | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                | Token (TOKENS.md)                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------- |
| lane heading          | `.text-body-md`, `var(--text-muted)`                                                        |
| lane description      | `.text-heading-xs`, `.text-heading-sm` from `md`, `var(--text-default)`                     |
| lane glyph            | `var(--primary)`                                                                            |
| status link           | `var(--bg-surface)`, `var(--bg-surface-raised)`, `var(--border-default)`, `.text-button-lg` |
| anchor scroll offset  | `var(--spacing-2xl)`                                                                        |
| frame rules and marks | `var(--border-default)`                                                                     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the status link carries `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`; buttons and topics own theirs.
- Keyboard map: `Tab` reaches each lane action, its secondary action, the status link and each channel; `Enter` follows it.
- ARIA: the band is an unnamed `<section>`; each lane heading and each channel is an `h2`, so the outline reads one entry per route. Glyphs are `aria-hidden`; the status pill's dot belongs to `status-indicator`, which hides it and keeps the label as the link's name; a new-tab status link or lane button (`target: '_blank'` on `statusLink`, `action` or `secondaryAction`) is named by `aria-label`: its label followed by the shared `common.newTab` text. A link with `target: '_blank'` carries `rel="noopener noreferrer"`. A new-tab channel takes its `common.newTab` words from `FeatureItem`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): lane heading `var(--text-muted)`, description `var(--text-default)`.
- `motion-reduce:transition-none` on the status link's colour transition.
- Touch target ≥40×40 px — the status link is at least `h-10` (`min-h-10`), buttons are large, each channel's link covers its `FeatureItem` block (glyph, heading and sentence, decision A5-F07-4), well over 40px tall.
- Reflow: the status link has `min-h-10` and `max-w-full`, and the lane floor wraps its buttons and the status link onto new lines, so nothing overflows a narrow column or a 200% zoom.

## Examples

- Default
- Secondary action — a lane with a second, outlined button after its lead action, with an `anchor` on the band.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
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
