---
surfaces: [app, site, docs]
---

# Rule: your own components — the construction standards

Read this once, before you write a component the design system does not ship. First check that it does
not exist: `suggest_component` on the `azion-ui` MCP, or `node_modules/@aziontech/ui/catalog.json`.
These are the standards Azion UI's own components follow, so your component reads and behaves like
the ones beside it. Lint (`azion-ui/require-authoring-standards` and the rules named below) blocks
what a machine can see; review holds the rest.

Three things have a rule of their own: classes and variants (`azion-ui-styling`, `azion-ui-tokens`),
states (`azion-ui-component-states`) and accessibility (`azion-ui-accessibility`). In short: utilities
inline on the root, variants through `data-*`, never a `variantClasses` map or a `<style>` block;
`Skeleton`, `ListState` and `EmptyState` for states; native elements, `focus-visible`, `useId()` for
ids and a `motion-reduce:` on every animation.

## The complete example

It type-checks and passes the lint as written. Copy its shape; keep the order of the script.

```ts composables/use-flash.ts
import { onScopeDispose, readonly, ref, toValue, type MaybeRefOrGetter, type Ref } from 'vue'

export interface UseFlashReturn {
  active: Readonly<Ref<boolean>>
  flash: () => void
}

export function useFlash(duration: MaybeRefOrGetter<number>): UseFlashReturn {
  const active = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const flash = () => {
    clearTimeout(timer)
    active.value = true
    timer = setTimeout(() => (active.value = false), toValue(duration))
  }
  onScopeDispose(() => clearTimeout(timer))
  return { active: readonly(active), flash }
}
```

```vue page-rating.vue
<script setup lang="ts">
  import { computed, useAttrs } from 'vue'
  import Button from '@aziontech/ui/button'
  import { cn } from '@aziontech/ui/utils/cn'
  import { useFlash } from './composables/use-flash'

  defineOptions({ name: 'PageRating', inheritAttrs: false })

  /** Space between the question and the answers. */
  export type PageRatingSize = 'small' | 'medium'
  export interface PageRatingOption {
    value: string
    label: string
  }
  export interface PageRatingProps {
    /** Answers to choose from. */
    options: PageRatingOption[]
    /** Text shown for a moment after an answer. */
    thanks?: string
    /** Space between the question and the answers. */
    size?: PageRatingSize
    /** Disables every answer. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<PageRatingProps>(), {
    thanks: '',
    size: 'medium',
    disabled: false
  })

  const emit = defineEmits<{
    /** An answer was chosen. */
    'option-click': [event: MouseEvent, option: PageRatingOption]
  }>()

  const model = defineModel<string>({ default: '' })

  defineSlots<{
    /** The question. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { active, flash } = useFlash(3000)

  const testId = computed(() => (attrs['data-testid'] as string) ?? 'page-rating')

  function onOptionClick(event: MouseEvent, option: PageRatingOption) {
    model.value = option.value
    flash()
    emit('option-click', event, option)
  }
</script>

<template>
  <section
    v-bind="$attrs"
    :data-testid="testId"
    :data-size="props.size"
    :class="
      cn(
        'flex flex-col data-[size=medium]:gap-(--spacing-md) data-[size=small]:gap-(--spacing-xs)',
        attrs.class as string
      )
    "
  >
    <p class="text-body-md"><slot>Was this page useful?</slot></p>
    <div class="flex flex-wrap gap-(--spacing-xs)">
      <Button
        v-for="option in props.options"
        :key="option.value"
        :label="option.label"
        :variant="model === option.value ? 'primary' : 'outline'"
        :aria-pressed="model === option.value"
        :disabled="props.disabled"
        :data-testid="`${testId}__${option.value}`"
        @click="onOptionClick($event, option)"
      />
    </div>
    <p
      role="status"
      class="text-body-sm"
    >
      {{ active ? props.thanks : '' }}
    </p>
  </section>
</template>
```

## Files and script order

- One component per `.vue` file, in a folder of the same kebab name: `page-rating/page-rating.vue`.
  Each public part has its own folder inside it (`page-rating-option/page-rating-option.vue`). A
  component made of parts adds `index.ts` (the compound root) and `injection-key.ts`. Never a
  `package.json` per component.
- What only this component uses stays in its folder: `composables/`, private helpers in `lib/`. Move
  it to `src/composables/` when a second component needs it, not before.
- Script order, leaving out what does not apply: imports, `defineOptions`, types, props, emits,
  models, slots, inject and composables, local state, computed, watchers and lifecycle, functions,
  `defineExpose`. `defineOptions({ name, inheritAttrs: false })` is always there.

## Names

- A component is whole English words with the modifier first: `invoice-card`, never `card-invoice` or
  `inv-card`; its `name` is the PascalCase of the file.
- A handler is `onX` in Vue's DOM casing (`onClick`, `onKeydown`), never `handleX` or `onKeyDown`. A
  template ref is `xEl`, a list `xEls`, never `xRef`. A composable is `use-x.ts` exporting `useX`.
- An injection key is `InvoiceCardInjectionKey = Symbol('InvoiceCard')`, a CSS variable
  `--invoice-card-header-gap`, a colour token pair `--primary` and `--primary-foreground`, scale
  steps `2xs` and `2xl`, a script `<verb>:<target>` (`build:docs`).

## Props

- Props are data and scalar settings. What goes inside is a slot or a part, never a prop holding a
  tree of UI.
- Declare a named, exported `interface <Component>Props` and read it with
  `withDefaults(defineProps<…>(), {…})`. Never the runtime form, `any`, `@ts-ignore`, `class` or `style`.
- Every prop has a one-line JSDoc with no angle brackets (they break the SFC parser). It does not
  repeat the values of the union.
- Name and export every union (`PageRatingSize`). Optional text defaults to `''`, a boolean to
  `false`; every default is in `withDefaults`, never a `??` in the template.
- An `ariaLabel` prop (`<part>AriaLabel` for a part) is optional with `''`: `vue-tsc` does not camelize `aria-*`, so a required one
  fails `aria-label="…"`. In a template always write `aria-label` or `:aria-label`.

### One name per idea

The same idea has the same name, type and values on every component. Never add a synonym, and rename
what you port (shadcn `destructive` is `danger`; Material `outlined` is `outline`, `text` is `ghost`).

| Idea | Write | Not |
| --- | --- | --- |
| The look | `variant`: `primary · secondary · outline · ghost · danger · link` | `kind`, `appearance`, `intent`, `look`; `outlined`, `transparent`, `text`, `destructive`, `error` |
| The sort of part | `type` | `kind` |
| Colour meaning | `severity`: `neutral · info · success · warning · danger` (derive from `Severity`) | `tone`; `error`, `destructive`, `default`, `secondary` |
| How a job goes | `status`: `pending · running · success · error · canceled · skipped` (+ `streaming`) | `state`, `phase`, `outcome`; `done`, `ok`, `completed`, `succeeded`, `failed`, `cancelled`, `queued` |
| Size | `size`: `small · medium · large`, in this order; a subset is fine, `tiny` / `xlarge` only as a 4th step. Default `large` on actions and links, else `medium` | `xs`, `sm`, `md`, `lg`, `xl` |
| Closes on outside click or `Esc` | `dismissible` | `dismissable`, `closeable` |
| Shows an X button | `closable` (`true` on `Dialog` and `Drawer`, which draw the X: never add `DialogClose` / `DrawerClose`) | |
| Heading text | `title`; `label` on a group part | `heading`, `header`, `headline` |
| Primary two-way value | `v-model` | `v-model:value`, `isToggled` |
| Anything that opens | `open` (`v-model:open`), seed `defaultOpen` | `expanded`, `visible`, `show`, `opened` |
| Open parts, by id | `openKeys` (`string[]`) | `expandedKeys`, `expandedIds` |
| The page or item you are on | `active` (renders `aria-current`); by id `activeKey` | `current`, `activated`; `activeId`, a string `active` |
| Picked items | `selectedKey`, `selectedKeys` (`string[]`); `selected` is a flag | `selectedIds`, `selectedValues`, `checkedKeys`, `rowSelection` |
| Current page | `page` (from 1) and `pageSize` | `pagination`, `pageIndex`, `currentPage` |
| Flags | `disabled`, `loading`, `invalid`, `readonly`, `bordered`, `copyable`, `animated`, `multiple`, `sortable` | `enabled`, `hasError`, `readOnly`, `border`, `showCopy`, `still`, `multi`, `enableSorting` |
| Where an overlay opens | `side`: `top · bottom · start · end` (+ `auto`), `align`: `start · center · end`, `sideOffset` | `placement`, `offset`, `left`, `right`, `top-start`, `centered` |
| Glyph | `icon`, `iconPosition`: `leading · trailing` | `iconName`, `leadingIcon`, `left`, `right`, `start`, `prefix` |
| Media that advances | `autoplay`, `autoplayInterval` (ms) | `autoPlay`, `interval` |
| Label above a heading | `eyebrow` | `overline`, `kicker`, `tagline` |
| Text of a link, of an action | `linkLabel`, `actionLabel` | `link`, `cta` |
| Calls to action | `primaryAction`, `secondaryAction` | `primaryCta`, `mainAction`, `primaryButton` |
| Grid columns | `columns`, `mobileColumns` | `cols`, `mobileCols` |
| Choices; a shown list; a table | `options`; `items`; `data` and `columns` | `model`, `choices` |
| Identity key | `itemKey` (list), `rowKey` (table) | `trackBy`, `dataKey`, `keyField` |
| Empty text | `emptyTitle`, `emptyDescription`, `emptyActionLabel` | `emptyText`, `emptyMessage`, `noResultsText`, `empty` |
| Heading level | `headingLevel` | `titleLevel`, `headingTag` |
| Where a link opens | `target` | `external`, `newTab`, `openInNewTab` |
| Anchor id | `anchor` | `anchorId`, `sectionId`, `hash` |
| Selection mode | `none · single · multiple` | `multi` |

- A boolean is positive with no `is` / `has`: `showHeader`, never `hideHeader`, `isActive`,
  `collapsed`, `hidden`, `closed` or `inactive`. `disabled` and `readonly` are the two exceptions.
- The values of look, severity, status, size and orientation (`horizontal · vertical`) are closed: add
  one only for what the component documents (an avatar's `circle · square`). A `variant` made of
  `start · center · split` is `align`.
- Never `left` / `right` for a position, side or alignment: it breaks right-to-left.
- Still fine: `type` for a native `<input type>`, `value` as identity or payload, `error` as a message
  string, `level` on a heading component.

## Two-way values

- `defineModel` for every two-way value: the default model for the main one, a named model for each
  other (`defineModel<boolean>('open', { default: false })`). Give it a type, and its default in its
  own options.
- Clean the value at the boundary with `get` / `set` (`set: (value) => value.trim()`).
- Never a `modelValue` prop with an `update:modelValue` emit (`azion-ui/prefer-define-model`), nor a
  prop copied into a `ref` by a `watch`.
- Renaming a model, changing its type or requiring a second one is a breaking change. Moving a manual
  pair to `defineModel` is not.

## Events

- `defineEmits<{ … }>()` with typed tuples; names in kebab-case, never camelCase or an `onX` prop.
- An activation sends the DOM event first, then what it acted on: `(event, item)`; a lone control
  sends `(event)`. The item is the smallest thing that says which one: the record, or its `value`.
  Never `(item, event)`, `{ value, event }` or the same datum twice.
- A value event (`sort`, `update:<name>`) sends only the new value. `update:<name>` is in `defineEmits`
  only as a one-way signal that is not a `v-model`.
- Never a `<x>-change` beside `update:<x>`. A separate commit (on blur) is a bare `change`.
- The words are `complete`, `error`, `close`, `remove`, `double-click`; not `finished`, `done`, `failed`,
  `dismiss`, `delete`, `dblclick`.

## Slots

- Every `<slot>` is in `defineSlots`, with a JSDoc line. Names are kebab-case: `leading` / `trailing`
  for adornments, `start` / `end` for sides (never `prefix`, `suffix`, `left`, `right`), a plural for
  plural content (`actions`).
- A scoped slot passes one object with named keys: `item(props: { item: Item; index: number }): unknown`.
- Fallback content goes inside the `<slot>`. A text prop may feed it, never replace the slot.
- Forward a slot always, never behind `v-if="$slots.x"`: that makes the slots dynamic, and every row
  of a `v-for` renders again with its parent. Tell the child with a boolean prop
  (`azion-ui/require-stable-slot-forwarding`).

## The root element

- The component owns its root: `v-bind="$attrs"` and the consumer's `class`, merged with `cn`, sit on
  the real root, never on a wrapper `<div>`. The base classes are one flat literal.
- An `href` prop switches link and button, never `as`, `is` or `asChild`
  (`azion-ui/no-polymorphic-as-prop`). Render `Button` with `href`: it picks the element, and no raw
  `<a>` or `<button>` is written (`azion-ui/no-unowned-element`).
- State is on the element as data that mirrors the prop: `data-variant`, `data-status`,
  `data-state="open|closed"` (not `data-open`), `data-slot="<part>"`.
- `defineExpose` holds a few named functions (`focus()`, `open()`), and only when a prop, event or
  model cannot do it. Never a ref or internal state.

## Test ids

- The root's `data-testid` is the component's kebab name with no category, and one passed on the tag
  wins, applied once. A part is `<testid>__<part>`, named for its job (`chip__remove`, no `-button`).
- Every control a test must reach has one, and no two elements share one.

## Composables

- One per `.ts` file, returning an object of refs, computed values and functions with an explicit,
  exported return type. State leaves as `readonly()` and changes through a function. Never return
  `reactive()` or a raw `ref()` (`azion-ui/require-readonly-composable-return`); an element ref the
  caller binds is the one exception.
- Arguments are `MaybeRefOrGetter<T>` read with `toValue()`, never a `reactive` object. No `any`.
- Stop every listener, timer, animation frame and observer in `onScopeDispose`, not only in
  `onUnmounted` (`azion-ui/require-composable-scope-cleanup`), or use a VueUse helper that does.
- Call it synchronously in `setup`, never after an `await`. Ids come from `useId()`, never a counter.
- State inside the function belongs to the instance; at module scope it is shared by the whole app:
  choose on purpose and say it in the name.
- Parts share state through a typed `InjectionKey` and a `useXContext()` that throws outside its root.
  Only the root provides.
- No fetching, HTTP client or store in a UI composable: data, `loading` and `error` come in as props.

## Comments

- The only comments are JSDoc on the public API (props, emits, slots, models, exposed members,
  exported types), JSDoc type tags in `.js`, tool directives (`eslint-*`, `@ts-*`, `prettier-ignore`,
  `@vite-ignore`, `#__PURE__`), `@deprecated`, and a file header your project requires (one JSDoc block
  first in the file, with a tag such as `@file`, then a blank line).
- No line explanation, banner, template note, commented-out code or JSDoc on a function: rename or
  restructure instead, and put the reason in the commit or a doc.

## Removing a public part

- Mark it `@deprecated since 4.2: use variant instead. Removed in 5.0.`: the replacement and the
  version are both required. Keep it working unchanged for at least one major, then remove it.
- Marking is a minor or a patch; removing or renaming a component, prop, event or slot is a major
  (`!` or `BREAKING CHANGE:`). Never do it silently.
