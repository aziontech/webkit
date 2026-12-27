---
name: pricing-card
category: content
structure: monolithic
status: implemented
spec_version: 11
checksum: 7736464dbeef33352f626a3f502a1691bf95b09c7493046b6be032b98f03d617
created: 2026-05-22
last_updated: 2026-12-27
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3605-2260
  node_id: 3605:2260
---

# PricingCard — Component Spec

## Purpose

One tier of a pricing table: what it is called, what it costs, what that price includes, and the one action that moves the account onto it. The card owns the typographic hierarchy of a price (an overline plan name, the amount as the headline figure, and the billing caveat under it in muted body copy) so a row of tiers reads as a comparison rather than as three differently-typeset cards.

`actionsPosition` is the axis that decides which of the two compositions the card is. **`bottom`** is the compact tier: the name, a `medium` amount and the caveat stack at the top, the action follows, and the slot sits under it, a card sized by its own content, for a row of tiers a reader scans. With nothing in the default slot the `bottom` card renders no slot region at all, so it ends at its action instead of under an empty band. **`middle`** is the full tier: the amount becomes the `large` headline figure, the caveat moves up to `body-md`, the slot grows to fill the card, and the action is pinned to the bottom edge so a row of `middle` cards has its buttons on one line whatever each tier's feature list holds. The `middle` slot reserves a 160px band (`min-h-40`) only with `equalHeight`; a lone card is sized by what it holds.

The built-in action is `outline` (`bottom`) or `secondary` (`middle`); on the card that shows its tag (`showTag`, the tier the row singles out, such as Popular) it is `primary`, so the recommended plan carries the one filled button in the row. The default period is `/ month`: `/ mon` read as Monday. The three built-in strings (tag `Popular`, period `/ month`, action `Label`) come from the shared locale catalog (`pricingCard.tag`, `pricingCard.perMonth`, `pricingCard.action` in `en`, `es` and `pt-BR`), so a Spanish or Portuguese app shows its own words; a prop that is set always wins.

`variant` decides only whether the card draws its own surface (`contained`) or sits on the one behind it (`ghost`); it never changes the composition.

The name, the amount and the caveat are **one column**, capped at `--container-xs` (348px) rather than at the card's full width: the caveat is a sentence about the price directly above it, so it wraps on the price's measure. The cap shipped as `--container-3xs` (256px): two rungs down the ladder, and too narrow for the copy it holds. 256px sets `body-md` at roughly 33 characters, under the 45–75 a prose measure wants, and all three billing caveats on the sample pricing page (66, 69 and 84 characters) ran to three lines there. At 348px the measure is ~46 characters and the same three set in two, while the card's own content box at 1440 is 413px, so the caveat is still held to the price's column instead of the card's.

The card carries **one** prose region: the pricing caveat, below the amount. It used to carry a second paragraph above the amount as well, and with `equalHeight` reserving a band for each, a row of tiers showed two two-line muted blocks around every price doing the same visual job. The design has a single prose region, below the amount, so that is the one the card keeps; a tier's positioning sentence belongs to whatever the consumer puts in the slot.

`equalHeight` makes a ROW of cards read as one comparison. Every region is content-sized by default, which is right for a single card and wrong for three side by side: a tier with a two-line caveat and a tier with none put their feature lists on different lines, and the reader has to re-find the row in every column. It reserves **three** lines for the caveat, in `lh` so the reservation follows the type token rather than a hard-coded height. Three is the design's 64px band expressed in whole lines of the region's own token (`body-md` is a 22px line box, so `3lh` is 66px; `2lh` is 44px and twenty short): it shipped as `2lh`, and the shortfall stayed invisible until a tier's caveat ran to three lines at the region's then-256px measure, overflowed the band, and pushed that column's feature list 22px below the other two. Opt-in, because reserving empty lines is wrong for a lone card; set it on every card in the row. The reservation (the caveat's three lines and the `middle` slot's 160px band) holds from the `md` breakpoint up, where the cards sit side by side; below it the cards stack in one column and nothing is reserved. A caveat past three lines still pushes the row down, like any overflow.

The plan title is an **overline** (`.text-overline-md` on an `<h3>`): the token carries the display face, the uppercase transform and the widest tracking step, so the tier reads as a label on the card rather than as a title competing with the price beneath it. It stays an `<h3>` for the document outline (the tier is the section heading) while looking like an overline. There is no built-in plan name: set `title` on every card. When the price already names the plan (`value` equals `title`, ignoring case and spaces, as `Free` over `Free`), the overline is visually hidden (`data-in-price`, `sr-only`): the heading stays in the outline for a screen reader, and the card stops printing the plan name twice.

## When to use

- One tier in a row of plans: plan name, price, billing caveat, one action and the tier's feature list.
- A compact tier sized by its content (`actions-position="bottom"`), or a full tier whose action is pinned to the bottom so a row's buttons line up (`actions-position="middle"`).
- A tier set on the surface behind it (`variant="ghost"`) inside a section that already draws the frame.

## When NOT to use

- You need the whole plans band of a pricing page, with the billing-period toggle and the framed row: use `pricing-plans-section`.
- You need a feature-by-feature comparison across plans: use `plan-comparison-section`.
- You only need to show an amount, in a table cell or a summary: use `currency-amount`.
- The card holds general content rather than a price: use `card`.

## Related

- `currency-amount`: typesets the amount inside the card; use it directly for prices outside a tier card.
- `pricing-plans-section`: the page section that lays out a row of plan cards with the billing toggle.
- `plan-comparison-section`: the matrix that sits under the plan cards.
- `card`: generic bordered card with header, content and footer regions.

## Best practices

- In a row of tiers, set `equalHeight` on every card so each caveat reserves the same band and the feature lists start on one line.
- Keep `pricing-details` to the billing caveat. A tier's positioning sentence goes in the default slot with the feature list.
- The card emits no events, and the built-in button has no handler. To act on the click, fill the `actions` slot with your own `Button`.
- Hide the symbol or the period with `:show-prefix="false"` / `:show-suffix="false"` (for example on a custom-quote tier) instead of clearing `prefix` / `suffix`.
- Mark at most one card in a row with `show-tag` and `tag-label`.

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import PricingCard from '@aziontech/ui/pricing-card'

  const upgrade = () => {}
</script>

<template>
  <PricingCard
    title="Pro"
    value="20"
    prefix="$"
    suffix="/ month"
    pricing-details="Billed annually or $25/mo billed monthly."
    actions-position="middle"
    variant="contained"
    tag-label="Popular"
    show-tag
    equal-height
  >
    <ul>
      <li>Unlimited applications</li>
      <li>Real-time metrics</li>
    </ul>
    <template #actions>
      <Button
        label="Upgrade to Pro"
        variant="secondary"
        size="large"
        @click="upgrade"
      />
    </template>
  </PricingCard>
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<PricingCard>` tag `DocMarkdown` mounts (braced attribute values are JSON). The site places it through `pricing-plans-section`; the slots stay Vue.

## Props

| Prop                 | Type                     | Default       | Required | JSDoc                                                                                                                                                                                                              |
| -------------------- | ------------------------ | ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`              | `string`                 | `''`          | false    | Plan name shown as the card heading.                                                                                                                                                                               |
| `pricingDetails`     | `string`                 | `''`          | false    | Caveat under the price, such as the billing terms.                                                                                                                                                                 |
| `showPricingDetails` | `boolean`                | `true`        | false    | Shows the pricing details line.                                                                                                                                                                                    |
| `showTag`            | `boolean`                | `false`       | false    | Shows the tag beside the plan name.                                                                                                                                                                                |
| `tagLabel`           | `string`                 | `undefined`   | false    | Text of the tag beside the plan name. Absent uses the locale catalog (`pricingCard.tag`, `Popular`).                                                                                                               |
| `equalHeight`        | `boolean`                | `false`       | false    | Reserves the caveat's band so a row of cards aligns row-for-row from the medium breakpoint, where cards sit side by side. Set it on every card in the row.                                                         |
| `actionsPosition`    | `'bottom' \| 'middle'`   | `'bottom'`    | false    | Composition of the card: `bottom` puts the actions right under the price, with the default slot after them; `middle` puts the default slot between the price and the actions, which are pinned to the bottom edge. |
| `variant`            | `'contained' \| 'ghost'` | `'contained'` | false    | Whether the card draws its own surface: `contained` has a border and a surface, `ghost` sits on the page.                                                                                                          |
| `value`              | `string`                 | `'20'`        | false    | Price amount, already formatted, without the currency symbol.                                                                                                                                                      |
| `prefix`             | `string`                 | `'$'`         | false    | Text before the amount, usually the currency symbol.                                                                                                                                                               |
| `suffix`             | `string`                 | `undefined`   | false    | Text after the amount, usually the billing period. Absent uses the locale catalog (`pricingCard.perMonth`, `/ month`).                                                                                             |
| `showPrefix`         | `boolean`                | `true`        | false    | Shows the prefix.                                                                                                                                                                                                  |
| `showSuffix`         | `boolean`                | `true`        | false    | Shows the suffix.                                                                                                                                                                                                  |
| `actionLabel`        | `string`                 | `undefined`   | false    | Label of the default action button. Absent uses the locale catalog (`pricingCard.action`, `Label`); an empty string renders no button.                                                                             |
| `animated`           | `boolean`                | `false`       | false    | Fades the old price out and the new one in when the price changes, such as on a billing-period switch.                                                                                                             |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes         |
| --------- | ----- | ------------- |
| `actions` | —     | Named slot.   |
| `default` | —     | Main content. |

## States

- Visual states: `default` only; the card itself is static. The action keeps the states of `Button`.
- Title in the price: `data-in-price` on the title when `value` equals `title` (ignoring case and spaces); the title is visually hidden and stays the card's heading.
- Animated: with `animated`, a change of `value`, `prefix` or `suffix` fades the old price out and the new one in (`data-animated` on the root); without it the price swaps in place

## Motion & Animations

| Trigger                        | Animation / Transition | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback      |
| ------------------------------ | ---------------------- | ------------------------------------------------------ | ---------------------------- |
| price leaves (with `animated`) | `animate-fade-out`     | `animate-fade-out`                                     | `motion-reduce:animate-none` |
| price enters (with `animated`) | `animate-fade-in`      | `animate-fade-in`                                      | `motion-reduce:animate-none` |

## Tokens

| Region                      | Token (TOKENS.md)                                                                   |
| --------------------------- | ----------------------------------------------------------------------------------- |
| plan title typography       | `.text-overline-md` (carries the display face, `uppercase` and `tracking-widest`)   |
| caveat band (`equalHeight`) | `3lh` of the region's own line box — 66px, the whole-line form of the design's 64px |
| amount                      | `CurrencyAmount` at `medium` (`bottom`) / `large` (`middle`)                        |
| pricing details typography  | `.text-body-sm` (`bottom`) / `.text-body-md` (`middle`)                             |
| surface (`contained`)       | `var(--bg-surface)`                                                                 |
| border (`contained`)        | `var(--border-default)` @ `var(--border-width-default)`                             |
| shape                       | `var(--shape-card)`                                                                 |
| inset                       | `var(--spacing-lg)`                                                                 |
| stack gap                   | `var(--spacing-lg)`                                                                 |
| header gap                  | `var(--spacing-xs)` (`bottom`) / `var(--spacing-md)` (`middle`)                     |
| title↔tag gap               | `var(--spacing-xs)`                                                                 |
| action row gap              | `var(--spacing-md)`                                                                 |
| text                        | `var(--text-default)`                                                               |
| muted text                  | `var(--text-muted)`                                                                 |

## Theme gaps

_none_

## Accessibility (WCAG 2.1 AA)

- Visible focus: not applicable to the card; the composed buttons keep their own focus ring.
- Keyboard map: the card is not focusable; `Tab` reaches the action (and anything in the slots), and `Enter` or `Space` presses it.
- ARIA: the root is an `article` and its title is an `h3`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states; the `animated` price fade pairs each class with `motion-reduce:animate-none`, so the price swaps in place under reduced motion.
- Touch target: not applicable to the card; the composed buttons are at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer.

## Examples

- Default: `variant="contained"`, `actionsPosition="bottom"`.
- Ghost: `variant="ghost"` (`ghost.vue`).
- ActionsMiddle: `actionsPosition="middle"` (`actions-middle.vue`).
- Aligned (a row of three tiers with uneven copy)
- WithTag
- Slots
- Animated: a billing-period toggle switches the prices of a card with `animated`, the old price fading out and the new one in.
- Markdown: a plan as a `<PricingCard />` tag rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.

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
