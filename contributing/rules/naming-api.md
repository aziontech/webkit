---
paths:
  - '.specs/**/*.md'
  - 'packages/ui/scripts/lib/naming-rules.mjs'
  - 'packages/theme/src/tokens/**'
---

# Rule: naming the API — props, values, events, slots, types, attributes, keys and tokens

Part of [`naming.md`](./naming.md), which holds the rule, how it is checked and the prohibitions. The
section numbers are those of the whole standard, so `§ 5` means the same section everywhere.
Read this file before you name a prop, a value, an event, a slot, a type, a `data-*` attribute, a test
id, an i18n key, a composable, a handler, a CSS variable or a token.

## 5. Props

The full dictionary (concept → canonical name, banned aliases, values) is
[`prop-vocabulary.md`](./prop-vocabulary.md), with its machine side
`contributing/hooks/lib/prop-vocabulary.mjs`. The decisions it encodes:

- **The look is `variant`** (N1). Where `kind` meant "which sort of part" (a table cell that is
  a checkbox, a page button that means "next", a chart axis), it is `type`.
- **Job and step status is `status`** (N5); colour meaning stays `severity`.
- **`active`** = the page or item you are on (renders `aria-current`); **`selected`** = a
  picked item (a boolean); **`open`** = anything that opens. An id is a **key**: one id is
  `v-model:selectedKey` / `v-model:activeKey`, a list is `v-model:selectedKeys` /
  `v-model:openKeys` (`string[]`). No `current`, `activated`, `expanded`, `visible`, `show`,
  `opened`, `*Id`, `rowSelection` (N6).
- **Two-way values are `defineModel`** with one shape per concept: the primary value is the
  default model (never `v-model:value`), `open` is a boolean seeded by `defaultOpen`, `page` is a
  1-based number with `pageSize`, and a seed is always `default<Model>` (never `initial<X>`). The
  table is in [`prop-vocabulary.md`](./prop-vocabulary.md) § Two-way models.
- **`<part>Position`** takes `leading | trailing` (`iconPosition`); sides and alignment take
  `start | end` (`align: 'start' | 'center' | 'end'`) (N7). No public prop union holds a
  physical side (`left`, `right`, `top-left`, `bottom-right`, …), whatever the prop is called.
- **Picture edges are the one exception.** A prop that names an edge of a picture keeps
  `left` / `right`, because the picture does not mirror in right-to-left: its left edge is still
  its left edge. The allowlist is closed: `NetworkMapFade` and `ConsoleMockupShellFade` (owner
  decision, 2026-11-16), plus the unions that describe the same pictures, `NetworkMapPosition`
  (where the map parks, paired with its fade) and `TextureFade` (the texture
  `ConsoleMockupShell` fades). A new type joins it only with an owner decision. The list is
  `PHYSICAL_EDGE_TYPES` in [`naming-rules.mjs`](../../packages/ui/scripts/lib/naming-rules.mjs).
- **`RegistrationFrame` sides are logical.** Its sides and corners render on logical sides, so
  they are `start` / `end` (`top-start`, `bottom-end`) since 6.0 and left the allowlist
  (decision F12-OD-8, 2026-12-12). The old `left` / `right` names stay accepted for 6.x as the one
  deprecated alias, typed `RegistrationFrameDeprecatedSide` / `RegistrationFrameDeprecatedCorner`
  and removed in 7.0 (see [`deprecation.md`](./deprecation.md)). The check accepts exactly those
  two types: `DEPRECATED_EDGE_ALIASES` in the same engine.
- **Booleans are positive and unprefixed**: no `is`/`has`, no `hide*` (→ `show<Part>`), no
  `enable*` (→ the `-able` adjective: `sortable`), no `disable*` except `disabled`.
- **camelCase** in `defineProps`; consumers write kebab attributes (`aria-label`, `icon-position`).

| ✅ | ❌ |
| --- | --- |
| `variant="outline"` | `kind="outlined"` |
| `<Pagination.Button type="next">` | `<Pagination.Button kind="next">` |
| `status="running"` | `state="running"` |
| `<NavigationMenu.Link active>` | `<NavigationMenu.Link current>` |
| `v-model:open` | `v-model:expanded` |
| `icon-position="trailing"` | `icon-position="right"` |
| `showOperations` | `hideOperations` |

> Supabase and shadcn both call the look `variant`; people and AI type it by habit, which is
> why our old check had to ban it. Material splits it four ways (element per look,
> `appearance`, `color`, `variant`), the drift we end.

## 6. Value sets

| Concept | Values |
| --- | --- |
| Look (`variant`) | `primary · secondary · outline · ghost · danger · link` (+ documented extras) |
| Size (`size`) | `small · medium · large`; `tiny` / `xlarge` only for a real 4th step |
| Severity | `neutral · info · success · warning · danger` |
| Status | `pending · running · success · error · canceled · skipped` (+ `streaming` for AI text) |
| Position | `leading · trailing` |
| Side, align | `start · center · end` |
| Orientation | `horizontal · vertical` |
| Priority | `urgent · high · medium · low · none` |
| Overlay side | `top · bottom · start · end` (+ `auto`); `start`/`end` follow the text direction |
| Selection mode | `none · single · multiple` |
| Logo treatment | `color · monochrome · knockout` |
| Scale steps | `2xs · xs · sm · md · lg · xl · 2xl · 3xl` (tokens and utilities only) |

Six axes are **closed**: a `variant`, `severity`, `status`, `orientation`, `priority` or `size` union holds
only shared values or extras the component documents in the vocabulary (see
[`prop-vocabulary.md`](./prop-vocabulary.md) § Closed value sets). A `variant` made only of
alignment words is `align`; an exported `*Severity` type derives from `Severity`.

| ✅ | ❌ |
| --- | --- |
| `'outline' \| 'ghost'` | `'outlined' \| 'transparent' \| 'text'` |
| `'danger'` | `'destructive'`, `'error'` as a look or severity |
| `'success'` | `'done' \| 'ok' \| 'complete' \| 'completed' \| 'succeeded'` |
| `'canceled'` | `'cancelled'` |
| `'small' \| 'medium' \| 'large'` | `'sm' \| 'md' \| 'lg'`, a reordered union |
| `'multiple'` | `'multi'` |

> `outline`, `ghost` and `link` are the shadcn and Supabase words. We keep `danger` over
> shadcn's `destructive`: it matches our colour names. We keep whole size words like
> Supabase (`tiny … xlarge`) instead of shadcn's `sm | lg`.

## 7. Events

- **kebab-case**, typed tuple `defineEmits` ([`emits.md`](./emits.md)); `update:<prop>` for a
  model; no `<x>-change` echo of `update:<x>`.
- **Present-tense words shared with the status values:** `complete` (never `finish`,
  `finished`, `done`), `error` (never `failed`, `fail`), `close` (never `dismiss`), `remove`
  (never `delete`), `double-click` (never `dblclick`).

| ✅ | ❌ |
| --- | --- |
| `item-click` | `itemClick` |
| `item-double-click` | `item-dblclick` |
| `row-remove` | `row-delete` |
| `complete` | `finished` |

## 8. Slots

kebab-case, typed `defineSlots` ([`slots.md`](./slots.md)). Adornments before and after the
content are **`leading` / `trailing`**; sides of a bar are **`start` / `end`**. Plural slots
for plural content (`actions`, `breadcrumbs`).

| ✅ | ❌ |
| --- | --- |
| `#leading`, `#trailing` | `#prefix`, `#suffix`, `#left`, `#right` |
| `#header-actions` | `#header-action` |
| `#breadcrumbs` | `#breadcrumb` |
| `#header-leading` | `#header-start` (an adornment, not a side) |

> Material uses leading/trailing for in-component positions and start/end for sides, and both
> flip correctly in right-to-left; `left`/`right` do not.

## 9. Types

- **`<Component>Variant`**, **`<Component>Type`**, **`<Component>Size`**,
  **`<Component>Props`**: every exported type starts with its component's PascalCase name.
- Never a `*Kind` type, never a bare exported `Props`.

| ✅ | ❌ |
| --- | --- |
| `ButtonVariant` | `ButtonKind` |
| `TableFilterField` | `FilterField` (from table) |
| `export interface FieldProps` | `export interface Props` |

## 10. Data attributes

kebab-case and mirror the prop (see [`styling.md`](./styling.md)): `data-variant`,
`data-type`, `data-size`, `data-status`, `data-severity`, `data-bordered`. Disclosure state is
one attribute, `data-state="open|closed"`. Part markers are `data-slot="<part>"`. Transient
states are past participles: `data-focused`, `data-hovered`, `data-highlighted`.

| ✅ | ❌ |
| --- | --- |
| `data-variant="outline"` | `data-kind="outlined"` |
| `data-state="open"` | `data-open`, `data-expanded`, `data-collapsed`, `data-shown`, `data-visible` |
| `data-active` | `data-current` |
| `data-bordered` | `data-border` |
| `data-leading` | `data-has-icon-left` |
| `data-slot="tree-row"` | `data-part="tree-row"` |

> shadcn v4 marks every part with `data-slot`; Supabase does the same (`page-header-title`).

## 11. Test ids

The `data-testid` fallback is **the component's own kebab name**, no category: `button`,
`dialog`, `dialog-header` (a part is its own component). Inner elements a test must reach are
`${testId}__<part>` (two underscores). The consumer's `data-testid` always wins
([`testid.md`](./testid.md)).

| ✅ | ❌ |
| --- | --- |
| `'button'` | `'actions-button'` (category prefix) |
| `'dialog-header'` | the parent's `'dialog'` reused on the part |
| `` `${testId}__label` `` | `` `${testId}-label` `` (single dash) |

Moving a component between category folders no longer changes its test id, for the same reason
imports are flat ([`imports.md`](./imports.md)).

## 13. i18n keys

The namespace is the **camelCase component name** (`feedbackReasonDialog` for
`feedback-reason-dialog`); keys are **camelCase**, and a part's keys carry the part as a prefix
(`promptInput.menuResults`, `copyButton.fallbackTitle`), because a key is always `group.key`.
Strings several components share live in the one shared namespace, **`common`** (`common.copy`,
`common.copied`, `common.newTab`, the autoplay pause and resume labels). One key per message: a
search or filter miss is `noMatch`, a no-data state is `emptyTitle` / `emptyDescription`, the
keys mirror the props they default (`emptyTitle`, `noMatch`). Locale catalogs live in
`src/locales/<bcp47>.ts`, the same path as the `./locales/<bcp47>` export.

| ✅ | ❌ |
| --- | --- |
| `kbd.arrowUp` | `kbd['arrow-up']` |
| `feedbackReasonDialog.title` | `feedbackReason.title` (not the component) |
| `articleBody.linkCopied` | `articleBody.copiedLink` next to `linkCopied` elsewhere (review) |

## 14. Internal code — composables, injection keys, handlers, refs, helpers

| Thing | Shape | ✅ | ❌ |
| --- | --- | --- | --- |
| Composable | file `use-x.ts` exporting `useX` | `use-toast-store.ts` → `useToastStore` | `useToastStore.ts`, `toast-store.ts` exporting `useToastStore` |
| Injection key | `<Component>[<Part>]InjectionKey = Symbol('<Component>[<Part>]')` | `SelectInjectionKey = Symbol('Select')` | `selectContextKey`, `Symbol('SelectContext')` |
| Event handler | `onX`, Vue's DOM casing | `onClick`, `onKeydown`, `onPointerdown` | `handleClick`, `onKeyDown`, `onPointerDown` |
| DOM template ref | `xEl` (one) / `xEls` (list) | `triggerEl`, `optionEls` | `triggerRef`, `trigger`, `options` |
| Private helper | a module in the component's `lib/` | `navigation-menu/lib/css-dimensions.ts` | `_lib/`, `utils/`, `helpers/` inside a component |

Composables live in the component's `composables/` (or `src/composables/use-x/` when shared);
see [`composables.md`](./composables.md).

## 15. CSS variables

A component's own custom property is **`--<component>-<part>-<property>`**, whole words.

| ✅ | ❌ |
| --- | --- |
| `--texture-row` | `--row` |
| `--card-grid-columns` | `--card-grid-cols` |
| `--trace-tick-at` | `--tick-at` |

## 16. Tokens and utilities

- Scale steps `2xs`, `2xl`, `3xl`, never `xxs`, `xxl`, `xxxl` (`--spacing-2xs`,
  `text-heading-2xs`).
- Every fill colour has a **`-foreground`** text pair: `--primary` / `--primary-foreground`.
  The `-contrast` suffix is gone.
- Correct English: `code-syntax`, never `code-sintax`.

| ✅ | ❌ |
| --- | --- |
| `--spacing-2xs` | `--spacing-xxs` |
| `--primary-foreground` | `--primary-contrast` |
| `--code-syntax-keyword` | `--code-sintax-keyword` |

> `X` / `X-foreground` is the shadcn and Supabase pair; Material writes the same idea as
> `primary` / `on-primary`. Tailwind writes `2xs` / `2xl`.
