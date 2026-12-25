---
name: hero-form-section
category: section
structure: monolithic
status: implemented
spec_version: 16
created: 2026-11-05
last_updated: 2026-12-22
checksum: cce16819f82b6610d5e6aa14ec9bdf483596f8829d7e4ecdf65a3db448cb21cb
template: 2
---

# HeroFormSection — Component Spec

## Purpose

The opening band of a lead-capture page, where the form is the reason for the page: the hero copy and a list of highlights on one side, the form on the other, above the fold, with the client strip on the floor. It is a page section: the site places it from a `{ _id: 'hero-form-section', props }` entry and binds `props` straight onto it, and it composes `hero`, `hero-title`, `feature-item`, `field`, `input`, `select`, `phone-input`, `textarea`, `button` and `alert`. The fields are data: each entry of `fields` picks its control by `type`, so the Contact page and the Under attack page are the same block with different `fields`. The block never sends: it validates the fields locally (required fields and the email format, with the messages from `messages`) and on a valid submit emits `submit` with the event and the values keyed by field `name`; the site posts them and reports the outcome back through `loading`, `submitted` and `failed`.

## When to use

- Use HeroFormSection when the page exists to capture a lead and the form sits above the fold.
- To open a page whose purpose is a lead form, such as Contact sales or Under attack.

## When NOT to use

- For a newsletter sign-up with one email field: use `newsletter-section`.
- For an opening band with calls to action and no form: use `hero-section`, which takes every other marketing page opening.

## Related

- `newsletter-section`: the other form section; same `submit` and state contract.
- `alert`: renders the failure message.
- `empty-state`: renders the confirmation that replaces the form once the values are sent.

## Best practices

- Give every field a unique `name`; it is the key of the submitted value.
- Mark half-width fields in pairs so each row stays full.
- Set `visuallyHiddenLabel` on a field the page labels by its placeholder alone (azion.com's phone field): the label stays the control's accessible name for assistive tech but is not drawn, so give that field a `placeholder` that says what to type.
- Keep the headline to a short phrase; the band sets it on a narrower measure than the description (`--container-md`), so "Grow as an Azion Partner" breaks over two lines as on the site. There is no width prop to tune.
- Set `loading` while the values are sent, then `submitted` or `failed` with the outcome.

## Usage

```vue
<script setup>
  import HeroFormSection from '@aziontech/ui/hero-form-section'
  import { ref } from 'vue'

  const loading = ref(false)
  const submitted = ref(false)
  const failed = ref(false)

  const onSubmit = async (event, values) => {
    loading.value = true
    failed.value = false
    try {
      const response = await fetch('/contact', { method: 'POST', body: JSON.stringify(values) })
      submitted.value = response.ok
      failed.value = !response.ok
    } finally {
      loading.value = false
    }
  }
</script>

<template>
  <HeroFormSection
    eyebrow="Sales"
    title="Talk to our sales team"
    description="Get a custom demo, plan your migration, and explore plans and pricing built for your company."
    :items="[
      {
        icon: 'az az-ai-inference',
        title: 'Build AI applications',
        description: 'Run AI agents and inference close to your users.'
      }
    ]"
    form-aria-label="Contact sales"
    :fields="[
      { name: 'firstname', type: 'text', label: 'First name', half: true, required: true },
      { name: 'email', type: 'email', label: 'Work email', required: true }
    ]"
    submit-label="Contact sales"
    :messages="{
      missing: 'This field is required.',
      invalidEmail: 'Enter a valid email address.',
      success: 'Thanks, we received your request.',
      successDescription: 'A specialist will reply by email within one business day.',
      error: 'We could not send your message. Try again.'
    }"
    :loading="loading"
    :submitted="submitted"
    :failed="failed"
    @submit="onSubmit"
  />
</template>
```

## Props

| Prop               | Type                         | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                         |
| ------------------ | ---------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `messages`         | `HeroFormSectionMessages`    | `—`         | true     | Copy of the form: `{ missing, invalidEmail, success, successDescription?, error, formTitle? }`; `formTitle` is the visible `h2` over the form.                                                                                                                                                |
| `eyebrow`          | `string`                     | `''`        | false    | Short overline above the headline.                                                                                                                                                                                                                                                            |
| `titleHighlight`   | `string`                     | `''`        | false    | Opening words of the headline, painted in the brand accent.                                                                                                                                                                                                                                   |
| `title`            | `string`                     | `''`        | false    | Page headline, rendered as the page `h1`; the band renders nothing when empty.                                                                                                                                                                                                                |
| `description`      | `string`                     | `''`        | false    | Sentence under the headline.                                                                                                                                                                                                                                                                  |
| `descriptionLink`  | `HeroFormSectionLink`        | `undefined` | false    | A link continuing the description inline, such as a phone line; `{ label, href }`. Omitted when absent.                                                                                                                                                                                       |
| `descriptionAfter` | `string`                     | `''`        | false    | Copy after the inline link, closing the description's sentence.                                                                                                                                                                                                                               |
| `primaryAction`    | `ModuleHeaderAction`         | `undefined` | false    | First button under the copy; `{ label, href, trailing?, target? }`. Shown only with a label and a link.                                                                                                                                                                                       |
| `secondaryAction`  | `ModuleHeaderAction`         | `undefined` | false    | Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a label and a link.                                                                                                                                                                          |
| `anchor`           | `string`                     | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                |
| `items`            | `HeroFormSectionItem[]`      | `[]`        | false    | The highlights under the description, in order; each is `{ icon, title, description }`. The list renders only when there are items.                                                                                                                                                           |
| `paragraphs`       | `HeroFormSectionParagraph[]` | `[]`        | false    | Paragraphs under the description, each on its own line; each is `{ lead?, text }` where `lead` opens it in bold.                                                                                                                                                                              |
| `formAriaLabel`    | `string`                     | `''`        | false    | Accessible name of the field group, read as its legend.                                                                                                                                                                                                                                       |
| `fields`           | `HeroFormSectionField[]`     | `[]`        | false    | The form fields in order; each is `{ name, type, label, placeholder?, required?, half?, options?, country?, visuallyHiddenLabel?, autocomplete? }`; `visuallyHiddenLabel` keeps the label as the accessible name but does not draw it, `autocomplete` is the autofill hint of a text control. |
| `submitLabel`      | `string`                     | `''`        | false    | Label of the submit button.                                                                                                                                                                                                                                                                   |
| `marqueeLabel`     | `string`                     | `''`        | false    | Eyebrow above the client marquee.                                                                                                                                                                                                                                                             |
| `marqueeMarks`     | `string[]`                   | `[]`        | false    | Registry names of the client marks, in order; the marquee renders only when there are marks.                                                                                                                                                                                                  |
| `loading`          | `boolean`                    | `false`     | false    | The site is sending the values: the button shows its loading state and a submit is ignored.                                                                                                                                                                                                   |
| `submitted`        | `boolean`                    | `false`     | false    | The site sent the values: the form gives way to a confirmation of `messages.success`, in the form's footprint.                                                                                                                                                                                |
| `failed`           | `boolean`                    | `false`     | false    | The site could not send the values: `messages.error` shows under the form.                                                                                                                                                                                                                    |

## Events

| Event    | Payload                                                | Notes                                                                                                                                                                 |
| -------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `submit` | `(event: SubmitEvent, values: Record<string, string>)` | Fired on a valid submit, not while `loading`; `values` holds every field by `name`, trimmed, with a phone number prefixed by its dial code. The block never sends it. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `invalid`, `loading`, `submitted`, `failed`
- A field with no known `type` (missing, or written as `variant`) renders as a text field and, in development, logs a console warning naming it
- `invalid`: on submit, an empty required field shows `messages.missing` and a malformed email `messages.invalidEmail` under the field; focus moves to the first field in error; editing the field clears it; nothing is emitted
- `loading` (prop): the button shows its loading state, every field is disabled (the scope locks off the one flag) and a submit emits nothing; `data-loading` on the root
- `submitted` (prop): the form is replaced by a bordered `EmptyState` (success icon, `messages.success` as its title, `messages.successDescription` under it) that keeps at least the height the form had, so the band does not collapse; it takes focus when focus was in the form at the submit, also when `loading` disabled the focused field; `data-submitted` on the root
- `failed` (prop): a danger `Alert` with `messages.error` shows under the button; the form stays editable and the field the visitor submitted from gets its focus back when `loading` ends; `data-failed` on the root
- A field with `visuallyHiddenLabel` renders its `Field.Label` visually hidden (`sr-only`), so the control keeps its accessible name and the page shows only the placeholder
- The headline caps at `--container-md` while the description and highlights keep the `lg` column
- `descriptionLink` renders inline after `description`, underlined, followed by `descriptionAfter`, so the copy reads as one sentence
- `paragraphs` render inside the description, after it and before the actions, each on its own line at body size, opening on its `lead` in the default text colour when set; they come before the form in the reading order at every width
- `messages.formTitle` renders as an `h2` above the fields, names the field group (`aria-labelledby`, replacing the `formAriaLabel` legend) and goes away with the form when `submitted` replaces it
- Without `items` or `paragraphs`, the copy block is sticky from `lg` (it stays in view while the taller form scrolls past); with either it scrolls with them, and the form's column pins below the banner instead (`data-sticky` on the form column) while the reader scrolls past the highlights, so only one column is ever pinned
- The highlights list caps at `var(--container-md)`
- `loading` also sets `disabled` on the `fieldset`, so the browser locks every control in it
- Empty: when `title` is empty the band renders nothing but its root; when `items` is empty the list is omitted; when `marqueeMarks` is empty the strip is omitted

## Motion & Animations

| Trigger                       | Animation / Transition                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| inline description link hover | `transition-colors duration-fast-02 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                 | Token (TOKENS.md)                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------- |
| rhythm                 | `var(--spacing-2xl)`, `var(--spacing-xl)`, `var(--spacing-lg)`, `var(--spacing-md)` |
| inline link hover      | `var(--text-default)`                                                               |
| inline link focus ring | `var(--ring-color)`, shape `var(--shape-flat)`                                      |
| anchor scroll offset   | `var(--spacing-2xl)`                                                                |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: owned by the field controls and `button`.
- Keyboard map: `Tab` reaches the inline description link and the actions under the copy, then walks the fields in order and the button; `Enter` in a text field or on the button submits.
- ARIA: the band is the `hero` `<section>` named by the title (`aria-label`); the root is a plain `div`. The fields sit in a `fieldset` whose visually hidden `legend` is `formAriaLabel`; each control is labelled through its own `Field.Label` with an id from `useId`; each label is a `Field.Label` rendered by the band, carrying the persistent Required tag of a `required` field from first render. An `email` field is an `<input type="email">` with `autocomplete="email"` and `spellcheck="false"`; a text field takes its `autocomplete` hint (`given-name`, `family-name`, `organization`, `url`) so phone autofill fills the form. Validation runs on submit only: a required field carries `required` and `aria-required` from the first render, and a submit that finds it empty or malformed sets the red `invalid` state (`aria-invalid`); the message is the field's helper text, and editing the field clears it. The success message is a `status` region and the failure message an `alert`. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by the composed components.
- `motion-reduce:transition-none` on the inline description link's colour transition; the composed components carry their own fallback.
- Touch target: the text fields and the button are large.

## Internationalization

| Key                       | English source      | Override prop |
| ------------------------- | ------------------- | ------------- |
| `heroFormSection.search`  | `Search`            | —             |
| `heroFormSection.noMatch` | `No results found.` | —             |

- Both keys belong to the option search of a select field. Every other label, placeholder, message and action is a prop from the page JSON (`fields`, `messages`, `submitLabel`, `formAriaLabel`).

- Formatting: none of its own; the phone field formats the number for its country (owned by `phone-input`).

## Right-to-left

- Layout: logical utilities only; the copy and the form swap sides under `dir="rtl"`.
- Icons: the action chevrons mirror with `button`; highlight icons are not mirrored.
- Keyboard: no arrow-key handling beyond the select's own.
- User data: email and phone values render as typed.

## Responsive

- Container queries: none; the copy and the form sit side by side from `lg` and stack below it.
- Narrow (below `lg`): the copy, the form and then the highlights stack, so the form starts right under the headline on a phone and the highlights read as proof under the submit button; below `sm` every field takes the full row (`half` fields stop pairing).
- Touch: the fields and the buttons are large; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: 59.6 KB gzip, the `.size-limit.json` entry `hero-form-section` (entry chunk only).
- Runtime budget: validation runs on submit only.
- Heavy parts: the client strip loads its marks on demand.

## Examples

- Default
- Loading
- Submitted
- Error
- ContactLine: justification: `descriptionLink`, `descriptionAfter` and the two actions are parts no other example shows (a phone line inline in the description, actions under the copy, no highlights so the copy stays sticky); it also carries `paragraphs` and `messages.formTitle`, the sample's contact-landing copy.
- UnderAttack: the same block with the incident `fields` and `items`
- ScaleUp (site): no highlights or client strip, a two-line headline and a phone field that keeps its visible label like every other field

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
