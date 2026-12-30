---
paths:
  - 'packages/ui/src/components/**/*.vue'
  - 'packages/ui/blocks/**/*.vue'
  - 'packages/ui/examples/**/*.vue'
  - 'apps/docs/src/**/*.vue'
  - 'apps/demos/src/**/*.vue'
  - 'packages/theme/src/**'
  - 'packages/ui/src/eslint-plugin/lib/token-checks.js'
---

# Rule: styling — classes on the root, never as JS presets

Styles live on the **template root element's `class` attribute**, not in class maps, not in `<style>` blocks, not in component-local CSS files. Variants are driven by `data-*` attributes on the same root, consumed by Tailwind's `data-[attr=value]:` variants.

## The rule

> **Do not create CSS class presets** (`variantClasses` / `sizeClasses` / `sharedClasses` objects in the script). **Do not create classes inside the component** (no `<style>` block, no local CSS, no custom utility). Variants switch through `data-*`. A class string up to 200 characters is inline on the element; a longer one is **one flat string constant** in the script (`ROOT_CLASS`, `ICON_CLASS`) bound with `cn` ([`CODE_QUALITY.md`](../docs/CODE_QUALITY.md) § 3.3).

## The rest of the styling standard

This file holds the class pattern, the token syntax and every hard prohibition. Three rules hold the
detail; each one names the check that enforces it.

| Before you | Read |
| --- | --- |
| Animate a part, query a container, read `:has()`, space siblings, mirror an icon, truncate code or scroll a menu | [`styling-utilities.md`](./styling-utilities.md) (§ Transitions and the malformed shorthand included) |
| Draw a border or a divider, or set the height of a control, a row or a bar | [`styling-boxes.md`](./styling-boxes.md) |
| Lay out a page, a band or a card, place text near a line, use a texture or the brand orange | [`styling-page.md`](./styling-page.md) |

## What this means in practice

### ❌ Forbidden — JS class presets

```vue
<!-- DO NOT DO THIS -->
<script setup lang="ts">
  const sharedClasses = ['flex', 'items-center', 'transition-colors' /* ... */]
  const variantClasses: Record<Kind, string> = {
    primary: 'bg-(--primary) text-(--primary-foreground)',
    secondary: 'bg-(--secondary) text-(--secondary-foreground)',
    outlined: 'border border-(--border-default)',
    text: 'bg-transparent'
  }
  const sizeClasses: Record<Size, string> = {
    small: 'h-(--height-control-sm) px-(--spacing-xs) text-button-md',
    medium: 'h-(--height-control-md) px-(--spacing-sm) text-button-md',
    large: 'h-(--height-control-lg) px-(--spacing-md) text-button-lg'
  }
  const rootClasses = computed(() => [
    sharedClasses,
    variantClasses[props.variant],
    sizeClasses[props.size],
    attrs.class
  ])
</script>

<template>
  <button :class="rootClasses" />
</template>
```

### ❌ Forbidden — CSS declared inside the component

```vue
<style scoped>
  .button {
    /* never */
  }
  .button--primary {
    /* never */
  }
</style>
```

```ts
// Also forbidden — no inline CSS-in-JS, no styled() helpers, no css\`\` tagged templates.
```

### ✅ Correct — one flat class string on the root, variants via `data-*`

```vue
<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { cn } from '@aziontech/ui/utils/cn'

  defineOptions({ name: 'Button', inheritAttrs: false })

  export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
  export type ButtonSize = 'small' | 'medium' | 'large'

  export interface ButtonProps {
    /** Visual variant. */
    variant?: ButtonVariant
    /** Size token. */
    size?: ButtonSize
    /** Disables interaction. */
    disabled?: boolean
  }

  withDefaults(defineProps<ButtonProps>(), {
    variant: 'primary',
    size: 'large',
    disabled: false
  })

  const attrs = useAttrs()
  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'button'
  })

  const ROOT_CLASS =
    'relative inline-flex items-center justify-center whitespace-nowrap rounded-(--shape-button) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    'focus-ring-offset ' +
    'data-[variant=primary]:bg-(--primary) data-[variant=primary]:text-(--primary-foreground) ' +
    'data-[variant=secondary]:bg-(--secondary) data-[variant=secondary]:text-(--secondary-foreground) ' +
    'data-[variant=outline]:border data-[variant=outline]:border-(--border-default) data-[variant=outline]:bg-transparent ' +
    'data-[variant=ghost]:bg-transparent ' +
    'data-[size=small]:h-(--height-control-sm) data-[size=small]:px-(--spacing-xs) data-[size=small]:text-button-md ' +
    'data-[size=medium]:h-(--height-control-md) data-[size=medium]:px-(--spacing-sm) data-[size=medium]:text-button-md ' +
    'data-[size=large]:h-(--height-control-lg) data-[size=large]:px-(--spacing-md) data-[size=large]:text-button-lg ' +
    'data-[disabled]:bg-(--bg-disabled) data-[disabled]:text-(--text-disabled) data-[disabled]:cursor-not-allowed'
</script>

<template>
  <button
    type="button"
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="button"
    :data-variant="variant"
    :data-size="size"
    :data-disabled="disabled || null"
    :disabled="disabled"
    :class="cn(ROOT_CLASS, attrs.class as string)"
  >
    <slot />
  </button>
</template>
```

Key choices:

- **One class string on the root.** All utilities live there, or in the one `ROOT_CLASS` it binds: string literals joined with `+`, one group per line (layout, states and focus, one line per variant, one line per size). Never a multi-line `class` in the template: the formatter joins it into one line past the 200-character limit.
- **`data-*` attributes mirror props**: `data-variant`, `data-size`, `data-disabled`, `data-state`, `data-orientation`.
- **Tailwind variants do the switching.** `data-[variant=primary]:bg-(--primary)` is one utility, not a JS branch.
- **`v-bind="$attrs"`** flows the consumer's attributes onto the root, and `cn(ROOT_CLASS, attrs.class)` lets the consumer's class win. A small component with no class a consumer overrides may skip `cn` and let Vue merge `class` ([`root-element.md`](./root-element.md)).
- **No `computed` returning class arrays.** Computed values are reserved for derived state (e.g. `isAnchor`, `testId`), not for styles.

### When consumer classes must take precedence

Some components let the consumer override internal token choices (e.g. `<Card class="bg-(--bg-canvas)" />`). Tailwind class merging via `cn` solves this:

```vue
<script setup lang="ts">
  import { cn } from '@aziontech/ui/utils/cn'
  const attrs = useAttrs()
</script>

<template>
  <div
    :data-testid="testId"
    :class="cn('rounded-(--shape-card) bg-(--bg-surface) p-(--spacing-md)', attrs.class as string)"
  />
</template>
```

`cn` (clsx + tailwind-merge) is the **only** acceptable helper for class composition. The string passed to `cn` is a flat literal or one flat constant such as `ROOT_CLASS`, never a class map or an array.

### Sub-components (Composition Pattern)

The same rule applies to each sub-component. Each renders its own root with its own inline `class`. No shared `*Classes` import between siblings.

## Token values: the canonical `prop-(--token)` syntax

A design-token value on a utility is written with Tailwind v4's **paren shorthand**: `bg-(--primary)`, not `bg-[var(--primary)]`. This is the **single canonical form** (ENG-47001, decision A): it is what upstream v4 canonicalizes to, so Tailwind IntelliSense no longer flags every styled line with `suggestCanonicalClasses`, and it is what every rule, spec, example, component-scaffolder output and consumer skill or rule (`skills/`, `rules/`) now teaches. The two spellings compile to byte-identical CSS; we standardize on one so the codebase reads one way.

```html
<!-- ✅ canonical — paren shorthand -->
<div
  class="bg-(--bg-surface) text-(--text-default) rounded-(--shape-card) border-(--border-default)"
>
  <!-- ❌ legacy bracket form — do not author -->
  <div class="bg-[var(--bg-surface)] text-[var(--text-default)] rounded-[var(--shape-card)]"></div>
</div>
```

Three shapes:

| Concern | Canonical | Notes |
| --- | --- | --- |
| **Whole-value var** | `prop-(--token)` | `bg-(--primary)`, `max-w-(--container-2xl)`, `focus-visible:ring-offset-(--bg-canvas)`. Variants compose (`data-[disabled]:bg-(--bg-disabled)`). |
| **Typed value** | `prop-(type:--token)` | `text-(length:--text-body-md)`, `border-(color:--border-default)`, `font-(family-name:--font-sans)`. |
| **Numeric arbitrary** | `z-1` | The bare-number utility, not `z-[1]`. |

**Two cases stay bracketed, because the paren form emits _no CSS_ for them, silently:**

- **Custom-property declarations**: `[--table-row-bg:var(--bg-surface)]`, `data-[state=selected]:[--table-row-bg:var(--bg-selected)]`. There is no paren shorthand for _declaring_ a custom property; `(--x:--y)` compiles to nothing.
- **Expression values**: anything whose arbitrary value is more than a lone `var(--x)`, such as `w-[calc(var(--a)*2)]`, gradients (`bg-[linear-gradient(...var(--x)...)]`), box-shadows, and a **var with a fallback** (`bg-[var(--x,var(--y))]`, `text-[length:var(--w,1px)]`). These must remain in brackets; converting them drops the style with **no build or lint error**.

## The weight comes from the typography class

Every `text-*` typography class sets its own weight: the roles are regular (400), `text-title-*` is medium (500) and `text-title-nested` is 600. A weight utility next to it (`font-medium`, `font-semibold`, `font-normal`, a `font-[600]` or `[font-weight:500]` value) overrides the role, so two labels with the same class stop matching. When the text needs another weight, it needs another class.

```html
<!-- ❌ the weight is added beside the role -->
<span class="text-label-sm font-medium text-(--text-muted)">Region</span>
<strong class="font-medium text-(--text-default)">Changed elsewhere.</strong>

<!-- ✅ the class carries the weight; emphasis in a sentence is colour -->
<span class="text-label-sm text-(--text-muted)">Region</span>
<strong class="text-title-sm">Changed elsewhere.</strong>
<strong class="[font-weight:inherit] text-(--text-default)">Cache</strong> keeps responses at the edge.
```

- **A browser bold is reset, not restyled.** A `th`, `strong` or `b` comes bold from the browser. Give it a typography class (its weight wins), or `[font-weight:inherit]` so it takes the weight of the text around it. `inherit` is the one weight value allowed.
- **A lead-in inside a sentence** (a bold name before its description) marks itself with `--text-default` against the sentence's `--text-muted`, never with weight.
- **A search match** in a list row is underlined in `--text-default`, never bolded.

## A zero length carries no unit

A zero is the one value that is identical in every unit, so the unit is pure noise, and it makes the same zero read three different ways across the codebase (`0px` here, `0rem` there, `0em` in a token). **Write `0`.**

```js
// ❌ tokens, arbitrary values, inline styles — the unit says nothing
const tracking = { normal: '0em' }
node.style.height = '0px'
class="p-[0rem] translate-y-[0px]"

// ✅
const tracking = { normal: '0' }
node.style.height = '0'
class="p-0 translate-y-0"
```

The rule covers **length** units only: `px`, `rem`, `em`, `ch`, `vw`/`vh`, `cqw`, `cm`/`in`/`pt`, and the rest of the CSS length set. Units that carry meaning (or are required) at zero are untouched: `0%`, `0s` / `0ms`, `0deg`, `0fr`.

### The one place a zero keeps a unit: math functions

Inside `calc()` / `min()` / `max()` / `clamp()` a bare `0` is a **number**, not a length, so the whole expression is invalid; CSS requires the unit there. When the unit is unavoidable it is **`rem`**, the one length unit this system scales in; never `px` / `em`.

```css
/* ✅ the unit is required here, and it is rem */
width: calc(100% - 0rem);
height: max(0rem, var(--content-height));

/* ❌ same requirement, wrong unit */
width: calc(100% - 0px);
height: max(0em, var(--content-height));

/* ✅ outside a math function the zero stays bare */
margin: 0;
padding: 0 var(--spacing-md);
```

## Hard prohibitions

- Never frame a box in anything but `--border-default` at 1px (a selected, invalid or hovered state aside): `--border-muted` is for dividers, `--border-mark` for an empty checkbox, radio or switch.
- Never write the height of a control, a row or a bar by hand (`h-8`, `min-h-12`, `pointer-coarse:min-h-11`): take the step of its kind from the height scale. Controls side by side take the same `size`.
- Never size a field's text by hand: [`text-field`](../docs/TYPOGRAPHY.md#one-text-size-per-kind-of-element) is 12px on a mouse and 16px on touch.
- Never double a line: no two visible borders flush side by side or 1px apart. The container draws the outer frame; the parts inside draw only the dividers between themselves.
- Never let the fills of two neighbouring list rows touch: inset the fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`, keeping the row height.
- Never build a navigation or menu list row other than the menu row (32px, 44px on touch, the inset fill, no list gap), and never give some of its rows another height.
- Never stack two page regions (a banner, a card, a framed table, a section heading) closer than `--layout-group-gap`; the stack that holds them carries the gap.
- Never start a visible box 2 to 15px off the line the page content starts on: no negative start margin on a row whose picked item is drawn as a box, no second page inset inside a padded page, no second inset step in one pane.
- Never let text sit on a border or divider: outside its own control, text keeps at least `--spacing-2xs` from any line, and a block above or below a rule pads both block sides.
- Never give a sibling variant a universal subject (`[&+*]:`, `[&~*]:`, `[&>*+*]:`); use `gap-*`, `not-first:` / `not-last:`, or name the sibling.
- Never draw anything but text on a `Texture`: no chart, diagram, map or stat, and no page-JSON content scene. Use `ConsoleShowcaseSection variant="diagram"`, `texture="none"`, or a band without a texture.
- No weight utility beside a typography class (`font-medium`, `font-semibold`, `font-normal`, `font-[600]`, `[font-weight:500]`): the class owns the weight. Reset a browser bold with a typography class or `[font-weight:inherit]`.
- No zero with a length unit: `0`, never `0px` / `0rem` / `0em` (in tokens, arbitrary Tailwind values, inline `style`, or authored CSS). The single exception is inside `calc()`/`min()`/`max()`/`clamp()`, where CSS requires a unit and that unit is **`rem`**.
- No malformed token shorthand: no whitespace inside the parens (`bg-(--token )`, `bg-( --token)`) and never the inverted `[--(token)]`. The style silently never applies; blocked by `dead-token-shorthand`.
- No arbitrary transition list (`transition-[…]`): use `transition-transform`, `transition-opacity`, `transition-colors`, `transition-shadow`, `transition` or `transition-all` ([`styling-utilities.md`](./styling-utilities.md#transitions-the-named-utilities-never-a-property-list)).
- No `const sharedClasses = [...]`, `const variantClasses = {...}`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`. The whole "class map" pattern goes away.
- No `<style>` blocks (scoped or unscoped).
- No `.css` / `.scss` files inside a component directory.
- No CSS-in-JS, no `styled()`, no `css\`\`` tagged templates.
- No utility classes declared in a `tailwind.config.*` plugin specifically for one component. Component utilities live in [`@aziontech/theme`](../../packages/theme/) (`semantic/*` if reusable across components), or as inline composition on the root.
- No `:class="[a, b, c]"` arrays when a flat string + `data-*` would do.

## Vue SFC pitfall — no backticks inside `<template>` `:class`

The Vue HTML parser runs **before** JavaScript. **Do not** pass multiline template literals from the template:

```vue
<!-- ❌ Breaks Vite: vite:vue "Element is missing end tag" (often last line, high column) -->
<button
  :class="
    cn(
      `
      data-[variant=primary]:bg-(--primary)
      `,
      attrs.class
    )
  "
/>
```

**Symptoms**

| Signal | Meaning |
| --- | --- |
| `Plugin: vite:vue` | SFC compile failed (not runtime) |
| `Element is missing end tag` | HTML tokenizer lost sync inside a bound attribute |
| Line = last line of file, column ≫ 80 | Error position is end-of-template, not the real mistake |

**Fix:** a single-quoted `ROOT_CLASS` in `<script setup>` bound with `:class="cn(ROOT_CLASS, attrs.class as string)"`: one flat string, not a `variantClasses` / `sizeClasses` map. A string up to 200 characters stays in a plain one-line `class`.

`pnpm lint:ui` and `vue-tsc` may still pass; only the SFC template compiler (`pnpm dev:docs`, `pnpm build:docs`) catches this.

## Vue SFC pitfall — no HTML-like tags in `<script>` comments

A tool that runs `@vitejs/plugin-vue` twice (as some consumer setups do) may call `compiler-sfc` `parse()` on **already-compiled** module code. Any substring that looks like HTML in that output breaks the parse, so the rule stays for every consumer build.

```ts
// ❌ Survives compileScript and breaks the second vite:vue pass
/** When set, renders as a link (`<a>`). */

// ✅ Plain language — no angle brackets in script comments
/** When set, renders as an anchor link. */
```

**Symptoms:** same as above (`vite:vue` / `Element is missing end tag` on the `.vue` path, often line past EOF). `compiler-sfc` `parse()` on the raw `.vue` file succeeds; `parse(compiledJs)` fails.

**Debug checklist**

| Step | Command / action |
| --- | --- |
| 1 | Read the Vite terminal: `Plugin: vite:vue` + `Element is missing end tag` |
| 2 | Confirm raw SFC parses: `node -e "require('vue/compiler-sfc').parse(fs.readFileSync('…vue','utf8'),{filename:'…'})"` → `errors: []` |
| 3 | Grep script for `` `<…>` ``, `<template`, `</…>` in comments and JSDoc |
| 4 | Remove backtick multiline literals from `<template> :class="cn(\`…\`)"`(move class string to script`ROOT_CLASS`) |
| 5 | Restart `pnpm dev:docs` after fixing (clear stale HMR descriptor if needed) |

## When you legitimately need conditional styling

Use a `data-*` attribute + a Tailwind variant. The decision lives in HTML, not in JS:

```vue
<!-- ✅ Loading state -->
<button
  :data-loading="loading || null"
  class="data-[loading]:cursor-wait data-[loading]:opacity-80"
/>

<!-- ✅ Open/closed (overlays) -->
<div
  :data-state="open ? 'open' : 'closed'"
  class="data-[state=open]:animate-popup-scale-in data-[state=closed]:animate-popup-scale-out"
/>

<!-- ❌ Don't do this -->
<button :class="loading ? 'cursor-wait opacity-80' : ''" />
```

## Enforcement

Each token check below runs on the shared token-checks engine, in the write-time hook
(`validate-tokens.mjs`) and in the `check-authoring` CI ratchet, and is pinned both ways in
[`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
A check marked **wide** runs over components, blocks, examples and the docs and demos apps; the others
run over components.

- `component-scaffolder` (agent) refuses to emit the `variantClasses`/`sizeClasses`/`sharedClasses`/`rootClasses` pattern. The skeleton in [`contributing/skills/component-scaffold/SKILL.md`](../skills/component-scaffold/SKILL.md) uses inline classes + `data-*` variants.
- `validate-tokens.mjs` (PreToolUse hook) already blocks HEX/palette/raw typography regardless of where they appear.
- **`font-weight-raw`** (wide) blocks a named weight utility (`font-thin` … `font-black`, under any variant), a `font-[<number>]`, `font-[weight:…]` or `font-(weight:…)` value and a `[font-weight:…]` declaration other than `inherit`.
- **Zero-unit** is gated on four surfaces, so no authoring path escapes it: the `zero-with-unit` check in the shared token-checks engine (write-time hook **and** the `check-authoring` CI ratchet, over component sources); `length-zero-no-unit` in [`.stylelintrc.json`](../../.stylelintrc.json) for authored CSS/SCSS/Vue `<style>`, set to plain `true` so the preset's `ignore: ['custom-properties']` does **not** apply, since a design system is authored almost entirely as custom properties; the same rule in the shipped [`stylelint-config.js`](../../packages/ui/src/stylelint-config.js) so consumers inherit it; and a build-time assertion in the theme's `build:tokens`, which is the only gate that sees token values (they are authored in JS and compiled, so no linter reads them). A `length-zero-no-unit` canary fixture keeps the stylelint side from being relaxed.
- **The `rem`-in-math-function carve-out** is gated by the two engines we own: the `zero-unit-in-calc` token check and the same assertion in `build:tokens`. Stylelint's `length-zero-no-unit` deliberately skips math functions (a unit is required there), so it accepts `calc(100% - 0px)`; the token check is what makes that `0rem`.
- A future PostToolUse hook may grep `.vue` files for `const \w+Classes\s*=\s*[\{[]` and emit `BLOCKED: forbidden class preset`; until then, `echo-reporter` flags the pattern.
- **The data-attribute approach is the canonical pattern for new components** ([`BUILD_GUIDE.md`](../docs/BUILD_GUIDE.md), step 5).

## Why this rule exists

The old `variantClasses` Record pattern looks clean but rots over time:

- Every new variant adds a JS branch AND a Tailwind class: duplicated edits.
- Tailwind's `data-[attr=value]` variant compiles to the same CSS but reads in one place.
- Designers can scan a `.vue` and see all states without crossing the script/template boundary.
- Code Connect can map Figma variants to `data-*` attributes more naturally than to JS dictionaries.
- Removes the need for `computed` arrays whose only purpose is class composition.

No component is exempt.
