---
name: newsletter-section
category: section
structure: monolithic
status: implemented
spec_version: 11
created: 2026-11-05
last_updated: 2026-12-22
checksum: d454482112c68591c67423970532c682663132da9e5d420ac01e543de217f113
template: 2
---

# NewsletterSection — Component Spec

## Purpose

The closing band whose ask is a newsletter sign-up: the overline and a large headline on the lead side, a subscribe form labelled by the ask on the other, over a strip lit by the pixelated primary wave, then the hatched closing frame. It is a page section: the site places it from a `{ _id: 'newsletter-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `eyebrow`, `field`, `input`, `button` and `texture`. The block never sends: it validates the address locally (an empty field and a malformed address each show their message under the field) and on a valid submit emits `submit` with the event and `{ email }`; the site posts the address and reports the outcome back through `loading`, `submitted` and `failed`, which the band renders with the messages from `form`.

## When to use

- Use NewsletterSection when the closing ask is an email field.
- To close the Blog or the Resource Hub on a newsletter subscription.

## When NOT to use

- For a close on one or two link actions or a command: use `closing-call-to-action-section`.
- For a close that lists deployable templates: use `template-gallery-section` with `closing`.
- For a lead form with several fields: use `hero-form-section`.

## Related

- `closing-call-to-action-section`: the closing band whose ask is a link action.
- `alert`: renders the success and failure messages.

## Best practices

- Set `loading` while the address is sent, then `submitted` or `failed` with the outcome.
- Keep `description` to one sentence; it is set as the large headline.
- Write `form.invalidMessage` with an example address so the fix is obvious.
- Place it last on the page, right above `site-footer-section`, after a hatched `spacer`. It draws the hatched closing frame itself, so nothing follows it inside the page column: no trailing `Spacer` and no closing `RegistrationFrame` + `Texture` (the `shell/shell-site` close is for a page that ends on any other band). `azion-ui/no-gap-after-closing-section` flags the doubled close.

## Usage

```vue
<script setup>
  import NewsletterSection from '@aziontech/ui/newsletter-section'
  import { ref } from 'vue'

  const loading = ref(false)
  const submitted = ref(false)
  const failed = ref(false)

  const onSubmit = async (event, values) => {
    loading.value = true
    failed.value = false
    try {
      await fetch('/newsletter', { method: 'POST', body: JSON.stringify(values) })
      submitted.value = true
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }
</script>

<template>
  <NewsletterSection
    anchor="contact"
    eyebrow="Stay up to date"
    title="Subscribe to our newsletter"
    description="Product updates, event highlights, and industry insights, delivered to your inbox."
    :form="{
      placeholder: 'Your email',
      submitLabel: 'Subscribe',
      successMessage: 'Thanks for subscribing to the Azion newsletter',
      errorMessage: 'We could not subscribe you. Try again.',
      requiredMessage: 'Enter your email address.',
      invalidMessage: 'Enter an email address like name@example.com.'
    }"
    :loading="loading"
    :submitted="submitted"
    :failed="failed"
    @submit="onSubmit"
  />
</template>
```

## Props

| Prop          | Type                    | Default | Required | JSDoc                                                                                                                                   |
| ------------- | ----------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `form`        | `NewsletterSectionForm` | `—`     | true     | Copy of the subscribe form: `{ placeholder, submitLabel, successMessage, errorMessage, requiredMessage, invalidMessage }`.              |
| `anchor`      | `string`                | `''`    | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                          |
| `eyebrow`     | `string`                | `''`    | false    | Eyebrow on the lead side, closed by the blinking cursor.                                                                                |
| `title`       | `string`                | `''`    | false    | The ask, rendered as the label of the email field; it also names the band. Empty, the field keeps a visually hidden built-in label.     |
| `description` | `string`                | `''`    | false    | The pitch, rendered as the band's large `h2` on the lead side.                                                                          |
| `loading`     | `boolean`               | `false` | false    | The site is sending the address: the field is disabled, the button shows its loading state and a submit is ignored.                     |
| `submitted`   | `boolean`               | `false` | false    | The site sent the address: the form gives way to `form.successMessage`.                                                                 |
| `failed`      | `boolean`               | `false` | false    | The site could not send the address: `form.errorMessage` shows under the form.                                                          |
| `hatch`       | `boolean`               | `true`  | false    | Draws the hatched closing frame under the band; turn it off when another closing band stacks directly below and draws the shared frame. |

## Events

| Event    | Payload                                                | Notes                                                                                                                     |
| -------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `submit` | `(event: SubmitEvent, values: Record<string, string>)` | Fired on a valid submit, not while `loading`; `values` is `{ email }` with the trimmed address. The block never sends it. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `invalid`, `loading`, `submitted`, `failed`
- `invalid`: the field is `invalid` with `form.requiredMessage` when empty or `form.invalidMessage` when malformed, under the field; the field is `required` from the first render, so only a failed submit turns it red; focus returns to the field; typing clears it; nothing is emitted
- `loading` (prop): the field is disabled, the button shows its loading state and a submit emits nothing
- `submitted` (prop): the form is replaced by a success `Alert` with `form.successMessage`, which takes focus when focus was in the form at the submit, also when `loading` disabled the focused field
- `failed` (prop): a danger `Alert` with `form.errorMessage` shows under the form, which stays editable; the control the visitor submitted from gets its focus back when `loading` ends
- `hatch` off: the band renders without its closing frame, so the closing band stacked below draws the page's one close
- The eyebrow carries the `//` prefix that marks every marketing section header (decision EB-1).

## Motion & Animations

_none_

## Tokens

| Region        | Token (TOKENS.md)                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| form surface  | `var(--bg-surface)`                                                                                      |
| headline      | `.text-heading-lg`, `var(--text-default)`                                                                |
| ask           | `.text-heading-sm`, `var(--text-default)`                                                                |
| texture strip | `var(--bg-canvas)`, `var(--border-default)`                                                              |
| rhythm        | `var(--spacing-2xl)`, `var(--spacing-xl)`, `var(--spacing-lg)`, `var(--spacing-md)`, `var(--spacing-sm)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: owned by `input` and `button`.
- Keyboard map: `Tab` reaches the field then the button; `Enter` in the field or on the button submits.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the ask is a `<label for>` bound to the field with `useId`, and without a title a visually hidden label ("Email address") keeps the field named; the field is an `<input type="email">` with `autocomplete="email"` and `spellcheck="false"`; the validation message is the field's helper text, the field carries `aria-required` from the first render, and an empty or malformed submit sets `aria-invalid`. The success message is a `status` region and the failure message an `alert`. The texture strip is `aria-hidden`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): headline and ask `var(--text-default)`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the texture and the button carry their own fallback.
- Touch target: the field and the button are large.

## Internationalization

| Key                       | English source  | Override prop |
| ------------------------- | --------------- | ------------- |
| `newsletterSection.email` | `Email address` | `title`       |

The ask, the button label and every message are props from the page JSON (`title`, `form.*`); the built-in label names the field only when `title` is empty.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only; the lead side and the form mirror under `dir="rtl"`.
- Icons: the button glyph follows `button`; the texture and the mark are not mirrored.
- Keyboard: no arrow-key handling.
- User data: the email field is `type="email"` and renders the address as typed.

## Responsive

- Container queries: none; the lead side and the form stack below `lg`.
- Narrow (below `lg`): the headline sits over the form, the field and the button share the row and the message drops under them.
- Touch: the field and the button are large; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: 14.7 KB gzip, the `.size-limit.json` entry `newsletter-section`.
- Runtime budget: validation runs on submit only.
- Heavy parts: none.

## Examples

- Default
- Loading
- Submitted
- Error
- Stacked: justification: `hatch` off is a layout no other example shows (the band without its closing frame, as when another closing band follows).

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
