---
name: app-header
category: layout
structure: composition
status: implemented
spec_version: 16
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4310-19617
  node_id: 4310:19617
checksum: 5189b751713c3f2a4a98d4dc1115e580e4825278a3fe7553a90210cb9025c835
created: 2026-05-23
last_updated: 2026-12-27
---

# AppHeader — Component Spec

## Purpose

Application chrome for the top menubar: a fixed-height horizontal bar with three composable regions (start, center, end) and a dedicated brand slot for Azion logo variants. It has symmetric horizontal padding, a hairline bottom border, the menu trigger and brand grouped at the start, a growing nav region in the center, and trailing actions (Create, Copilot, Feedback, help, avatar) at the end. Consumers reorder or omit regions; logo and actions are not baked in.

The bar has two placements, chosen with `variant`, and the only difference is where the inset is measured from. `content` is the default and the one every app shell wants: the bar runs full bleed across whatever zone holds it (a content zone beside a rail, or the whole window when nothing sits beside it) insetting its regions by the page boundary (`--layout-boundary-inline`) so the first region opens on the same vertical as the page content. It reads the token the page reads, so retuning the boundary moves both.

A third placement, `app`, was removed in favour of that default. It insetted by a flat `--spacing-md` (16 at every width) on the theory that window-wide chrome above a navigation rail has no page column to answer to. Every shell that was placed deliberately chose `content` instead (including the bars that do span the whole window with no zone beside them) because a flat 16 disagrees with the page's 16-then-24 boundary at exactly the widths where nothing sits between the bar and the page, putting the brand on a different vertical from the title under it. Nothing selected `app` on purpose; the only bars on it had inherited it as the default.

`site` is the marketing placement, for a page that is a FRAMED column rather than an app zone: the surface stays full bleed (the hairline and the fill run to the window edges, because a bar is chrome) while the regions are capped and centred, so the bar answers to the page under it at every width. It is one declaration, not a sub-component: `padding-inline: max(boundary, (100% - measure) / 2 + boundary)`, the cap and the boundary hand off to each other, so below the measure the boundary is the whole inset and the placement collapses to `content`. An uncapped bar over a capped page comes apart above the measure: the column stops growing and the bar does not, which on a 2560px window put the logo 684px to the left of the headline under it.

The cap is the bar's OWN measure: `--layout-measure-site-header` (1620px), one rung wider than the page frame (`--layout-measure-site`, 1388px) that the hero, the sections and the footer share. A bar carries the brand at one end of the window and the account actions at the other, held apart by a navigation region in the middle: it wants the room a reading frame refuses, and held to the page's measure that middle region ran out of room on a laptop long before the page did. The two share one inset up to 1280 and part company only above the caps, by a fixed 92px from 1668: half the 232px between the measures, less the boundary the bar keeps. It is the one band deliberately outside the frame, and the separate token is what keeps that exception reviewable in both directions.

## When to use

- Use AppHeader for the console's top bar; inside ConsoleLayout it is already rendered.
- The top bar of a console-style app: menu trigger and brand at the start, an optional nav or breadcrumb region, and trailing actions (create, help, account) at the end.
- A bar above a content zone that sits beside a navigation rail: `variant="content"` insets its regions by the page boundary so they line up with the page below.
- The bar of a framed marketing page: `variant="site"` keeps the surface full bleed but caps and centres the regions.

## When NOT to use

- The marketing site's complete navigation bar with mega-menus and a mobile sheet: use `site-header-section`, which composes this header.
- The navigation column at the side of the app: use `sidebar`.
- An action row above a list of records: use the `toolbar` slot of `table`.

## Related

- `site-header-section`: the marketing navigation band built on `app-header`, `brand` and `navigation-menu`.
- `navigation-menu`: the dropdown navigation that usually goes in `AppHeader.Center`.
- `brand`: the Azion lockup to place inside `AppHeader.Brand`.
- `console-layout`: the console layout template that composes the header with the sidebar and the page.

## Best practices

- Keep the default `variant="content"` for app shells; use `variant="site"` only on framed marketing pages.
- Group the menu trigger and the brand in `AppHeader.Container` so they stay together and never shrink.
- Make the logo the home link with `href` on `AppHeader.Brand` (`<AppHeader.Brand href="/" aria-label="Azion home">`) instead of wrapping it in a hand-made anchor: the brand owns the focus ring, the hover affordance and the hit area. Empty `aria-label` names the link from the locale catalog (`Azion home`).
- Put the signed-in account at the end with `AppHeaderAccount` (`import AppHeaderAccount from '@aziontech/ui/app-header-account'`, then `<AppHeaderAccount :name="account.name" :src="account.src" />`) instead of a hand-made button around an `Avatar`: the part owns the focus ring, the hover affordance and the accessible name. To open the account menu, place it in `DropdownMenu.Trigger`, which forwards the menu state onto it.
- Name the product beside the mark with `label` on `AppHeader.Brand` (`label="Docs"`, `label="Console"`) instead of a `Tag` or a hand-made span: the brand draws the one product lockup every Azion header shares.
- Set `aria-label` on the root (default `'Global header'`) when the page has more than one banner-style bar.
- Keep the regions free of layout overrides: the bar owns height, padding and the bottom hairline; put only controls in each region.
- Every header that navigates (console, demo, docs, site) carries `SearchTrigger` first in `AppHeader.End`, wired to a `Command` palette; wrap the header in an `@container` so it unfolds into the `Search … ⌘K` field. Never hand-roll the field or use a bare magnifier `IconButton` (lint `azion-ui/require-header-search`).

## Usage

```vue
<script setup>
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import AppHeader from '@aziontech/ui/app-header'
  import IconButton from '@aziontech/ui/icon-button'
</script>

<template>
  <AppHeader aria-label="Console header">
    <AppHeader.Container>
      <AppHeader.Start>
        <IconButton
          icon="az az-menu"
          aria-label="Open navigation"
          variant="ghost"
        />
      </AppHeader.Start>
      <AppHeader.Brand
        href="/"
        aria-label="Azion home"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
    </AppHeader.Container>
    <AppHeader.Center />
    <AppHeader.End>
      <Button
        label="Create"
        variant="secondary"
        size="medium"
        icon="az az-circle-plus"
      />
    </AppHeader.End>
  </AppHeader>
</template>
```

## Sub-components

- `app-header-container.vue`: Start cluster wrapper; groups the menu trigger (`Start`) and `Brand` into one `shrink-0` flex unit, mirroring the Figma `Container` region. Optional: consumers may still place `Start`/`Brand` directly in the root.
- `app-header-start.vue`: `AppHeader.Start`. Start region; flex row for the menu trigger and leading actions. Logical name: it sits on the right under `dir="rtl"`.
- `app-header-center.vue`: `AppHeader.Center`. Center region; grows to fill the space between start and end.
- `app-header-end.vue`: `AppHeader.End`. End region; trailing actions aligned to the end.

The regions are named start / center / end, not left / right, because the bar mirrors under
right-to-left: the start region is on the right there. 6.0 removed the physical names (`Left`,
`Middle`, `Nav`, `Right`). Each part falls back to its own name as test id (`app-header-start`, `app-header-center`,
`app-header-end`, `app-header-container`, `app-header-brand`).

- `app-header-brand.vue`: `AppHeader.Brand`. Brand slot wrapper sized for Azion logo SVGs (default / min). Props `href?: string` (default `''`; when set the brand renders as an anchor to it, and `data-link` on the root carries the link styling: a 40px minimum height (44px high and at least 44px wide on `pointer: coarse`, so the `reduced` symbol alone still answers a tap), the `--ring-color` focus ring offset against `--bg-surface`, and an opacity hover with a `motion-reduce` fallback; empty renders the plain `div`, unchanged), `ariaLabel?: string` (default `''`; the link's accessible name, written `aria-label="…"` by the consumer; empty with `href` set uses the locale catalog `appHeader.home`, `Azion home` in English) and `label?: string` (default `''`; the product name drawn after the slotted mark as an uppercase label in `.text-overline-sm`, `--text-muted`, inside a `--border-muted` hairline box with `--shape-control` corners and `--spacing-2xs` inline padding, `--spacing-xs` from the mark; `data-label` on the root and `${testId}__label` on the label; empty draws nothing and leaves the part unchanged). With `href` set and no `ariaLabel`, a label names the link from the locale catalog `appHeader.productHome` (`Azion {product} home`, e.g. `Azion Docs home`) instead of `appHeader.home`. No events.

- `app-header-account.vue`: `AppHeaderAccount`, a **companion part**: exported on its own as `@aziontech/ui/app-header-account` and not attached to the compound, because it composes `Avatar` (and its class merging), which would add about 12 KB to every `AppHeader` import. The account control at the end of the bar: a native `button` that draws the signed-in account as a medium square `Avatar` (initials from `name`, or the photo from `src`). Props `name?: string` (default `''`; the avatar's initials, the first letters of its first and last words), `src?: string` (default `''`; the photo URL, replacing the initials) and `ariaLabel?: string` (default `''`; the control's accessible name, written `aria-label="…"`; empty uses the locale catalog `appHeader.account`, `Account menu` in English). While the avatar draws initials (no `src`), the accessible name starts with them and the account name, `JD, Jane Doe, Account menu`, so it holds the visible label (WCAG 2.5.3, axe `label-content-name-mismatch`). Event `click: [event: MouseEvent]` when it is activated. It owns the `--ring-color` focus ring offset against `--bg-surface`, corners on `--shape-button` (the square avatar's corner, so the ring follows the avatar) and an opacity hover with a `motion-reduce` fallback. Inside `DropdownMenu.Trigger` it receives the trigger's `aria-haspopup`, `aria-expanded` and `aria-controls` and opens the menu, as shadcn's and Supabase's account menus put the avatar in the menu trigger.

`./app-header` also exports `useAppHeaderContext` and the `AppHeaderContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own part that reads the header's context; the composable throws outside `<AppHeader>`.

## Props

| Prop        | Type                  | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------- | --------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ariaLabel` | `string`              | `''`        | false    | Accessible name for the header landmark. Empty uses the locale catalog (`Global header`).                                                                                                                                                                                                                                                                                                                                                       |
| `variant`   | `'content' \| 'site'` | `'content'` | false    | Where the bar sits: `content` is the default — full bleed across whatever zone holds it, insetting its regions by the page boundary so the first region opens on the same vertical as the page content under or beside it; `site` keeps that full-bleed surface on a framed marketing page but caps the regions at the site header measure and centres them, so they land on the bar's own column, one rung wider than the page frame under it. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                 |
| --------- | ----- | ------------------------------------------------------------------------------------- |
| `default` | —     | Root: compose `Container` (or `Start` + `Brand`), `Center`, and `End` sub-components. |
| `default` | —     | Each sub-component (incl. `Container`) exposes `default` for region content.          |
| `default` | —     | `app-header-brand` exposes `default` for logo markup.                                 |

> `AppHeaderAccount` has no slots: it draws its own `Avatar`.

## States

- Visual states: `default`
- Placement: `data-variant="content" | "site"` on the root (from `variant`).
- No interactive states on the shell; children own focus/hover/disabled.
- `AppHeader.Brand` with `href`: `data-link` on its anchor; hover (opacity) and `focus-visible` (ring) are its only states.
- `AppHeader.Brand` with `label`: `data-label` on its root; the label is static (no states of its own).
- `AppHeaderAccount`: hover (opacity) and `focus-visible` (ring); inside `DropdownMenu.Trigger` the trigger adds `aria-expanded`.

## Motion & Animations

| Trigger                       | Animation / Transition                                                               | Token                                                               | Reduced-motion fallback         |
| ----------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------- |
| brand link hover (`href` set) | `transition-opacity duration-fast-02 ease-productive-entrance` to `hover:opacity-80` | `duration['fast-02']` · `curve['productive-entrance']` (animate.js) | `motion-reduce:transition-none` |
| account control hover         | `transition-opacity duration-fast-02 ease-productive-entrance` to `hover:opacity-80` | `duration['fast-02']` · `curve['productive-entrance']` (animate.js) | `motion-reduce:transition-none` |

## Tokens

| Region                                | Token (TOKENS.md)                                                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| shell height                          | `h-(--layout-header-height)` (56px, the token `SiteHeaderSection`, `HeroSection` and the sticky bands offset by)           |
| shell padding-x (`variant="content"`) | `var(--layout-boundary-inline)`                                                                                            |
| shell padding-x (`variant="site"`)    | `max(var(--layout-boundary-inline), calc((100% - var(--layout-measure-site-header)) / 2 + var(--layout-boundary-inline)))` |
| shell region gap                      | `var(--spacing-md)`, `--spacing-sm` below `sm`                                                                             |
| start cluster (container) gap         | `var(--spacing-md)`                                                                                                        |
| start region gap                      | `var(--spacing-xs)`                                                                                                        |
| end region gap                        | `var(--spacing-sm)`                                                                                                        |
| brand logo height                     | `18px`                                                                                                                     |
| surface                               | `var(--bg-surface)`                                                                                                        |
| border (bottom)                       | `var(--border-default)`                                                                                                    |
| ring (focus on children)              | `var(--ring-color)`                                                                                                        |
| brand link focus ring offset          | `var(--bg-surface)`                                                                                                        |
| brand link corner                     | `var(--shape-control)`                                                                                                     |
| brand label type                      | `.text-overline-sm`                                                                                                        |
| brand label text                      | `var(--text-muted)`                                                                                                        |
| brand label border                    | `var(--border-default)`                                                                                                    |
| brand label corner                    | `var(--shape-control)`                                                                                                     |
| brand label padding-inline            | `var(--spacing-2xs)`                                                                                                       |
| brand mark-to-label gap               | `var(--spacing-xs)`                                                                                                        |
| account control focus ring offset     | `var(--bg-surface)`                                                                                                        |
| account control corner                | `var(--shape-button)`                                                                                                      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Root renders as `<header>`, which is the page banner when it is not nested in `<main>` or a sectioning element; `aria-label` comes from `ariaLabel`.
- Keyboard map: none on the shell; interactive children supply Tab order.
- ARIA: landmark only on root. `AppHeader.Brand` with `href` is a native anchor named by `ariaLabel` (locale fallback `appHeader.home`), so the logo link always has an accessible name; without `href` it stays a non-interactive `div`.
- Brand label: with `href` the visible `label` is `aria-hidden` and the link name says where it goes, product included (`appHeader.productHome`, `Azion Docs home`), so the product is read once and the visible word is inside the name (WCAG 2.5.3); a consumer `aria-label` should keep the product word. Without `href` the label stays readable text after the mark. Spacing is logical (`gap`, `px`), so the label follows the mark in the inline direction under `dir="rtl"`.
- Keyboard (brand link): Tab reaches it, Enter follows it; the `focus-visible` ring uses `--ring-color`.
- `AppHeaderAccount` is a native `button` named by `ariaLabel` (locale fallback `appHeader.account`), led by the initials the avatar draws and the account name (`JD, Jane Doe, Account menu`); with a photo the name is the label alone. Tab reaches it, Enter and Space activate it; in `DropdownMenu.Trigger`, Arrow Down opens the menu as well.
- Contrast ≥4.5:1 for text and icons in slotted content.
- `motion-reduce:*` on any animated slotted controls (owned by children).
- Touch target: owned by the slotted buttons.

## Examples

- Default: the bar's anatomy: brand cluster, centre region, trailing actions.
- WithLabel: the brand link with a product label (`label="Console"`), the lockup every Azion product header shares; shown because `label` is a prop the anatomy example does not cover.
- ContentZone: the default placement shown against a mock page, for the one claim the anatomy cannot show: the first region and the page heading on one vertical.
- SitePlacement: the `variant="site"` bar over a framed marketing column, its regions on the bar's own measure, one rung wider than the page frame.
- WithAccount: `AppHeaderAccount` at the end of the bar inside `DropdownMenu.Trigger`, opening the account menu; shown because the part is not in the anatomy example.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
