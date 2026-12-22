---
title: "Newsletter Section"
description: "The closing band whose ask is a newsletter sign-up: the overline and a large headline on the lead side, a subscribe form labelled by the ask on the other, over a strip lit by the pixelated primary wave, then the hatch…"
import: "@aziontech/ui/newsletter-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/newsletter-section
md_url: https://design.azion.run/components/newsletter-section.md
json_url: https://design.azion.run/components/newsletter-section.json
---

# Newsletter Section

> The closing band whose ask is a newsletter sign-up: the overline and a large headline on the lead side, a subscribe form labelled by the ask on the other, over a strip lit by the pixelated primary wave, then the hatched closing frame. It is a page section: the site places it from a `{ _id: 'newsletter-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `eyebrow`, `field`, `input`, `button` and `texture`. The block never sends: it validates the address locally (an empty field and a malformed address each show their message under the field) and on a valid submit emits `submit` with the event and `{ email }`; the site posts the address and reports the outcome back through `loading`, `submitted` and `failed`, which the band renders with the messages from `form`.

- Import: `import NewsletterSection from '@aziontech/ui/newsletter-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [newsletter-section.json](newsletter-section.json)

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

## When to use

- Use NewsletterSection when the closing ask is an email field.
- To close the Blog or the Resource Hub on a newsletter subscription.

## When not to use

- For a close on one or two link actions or a command: use `closing-call-to-action-section`.
- For a close that lists deployable templates: use `template-gallery-section` with `closing`.
- For a lead form with several fields: use `hero-form-section`.

## Do

- Set `loading` while the address is sent, then `submitted` or `failed` with the outcome.
- Keep `description` to one sentence; it is set as the large headline.
- Write `form.invalidMessage` with an example address so the fix is obvious.
- Place it last on the page, right above `site-footer-section`, after a hatched `spacer`. It draws the hatched closing frame itself, so nothing follows it inside the page column: no trailing `Spacer` and no closing `RegistrationFrame` + `Texture` (the `shell/shell-site` close is for a page that ends on any other band). `azion-ui/no-gap-after-closing-section` flags the doubled close.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `error` is now `failed`.

## Related

- [closing-call-to-action-section](closing-call-to-action-section.md): the closing band whose ask is a link action.
- [alert](alert.md): renders the success and failure messages.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `form` | `NewsletterSectionForm` |  | **Required.** Copy of the subscribe form: `{ placeholder, submitLabel, successMessage, errorMessage, requiredMessage, invalidMessage }`. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow on the lead side, closed by the blinking cursor. |
| `title` | `string` | `''` | The ask, rendered as the label of the email field; it also names the band. Empty, the field keeps a visually hidden built-in label. |
| `description` | `string` | `''` | The pitch, rendered as the band's large `h2` on the lead side. |
| `loading` | `boolean` | `false` | The site is sending the address: the field is disabled, the button shows its loading state and a submit is ignored. |
| `submitted` | `boolean` | `false` | The site sent the address: the form gives way to `form.successMessage`. |
| `failed` | `boolean` | `false` | The site could not send the address: `form.errorMessage` shows under the form. |
| `hatch` | `boolean` | `true` | Draws the hatched closing frame under the band; turn it off when another closing band stacks directly below and draws the shared frame. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `submit` | `(event: SubmitEvent, values: Record<string, string>)` | Fired on a valid submit, not while `loading`; `values` is `{ email }` with the trimmed address. The block never sends it. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`, `invalid`, `loading`, `submitted`, `failed`
- `invalid`: the field is `invalid` with `form.requiredMessage` when empty or `form.invalidMessage` when malformed, under the field; the field is `required` from the first render, so only a failed submit turns it red; focus returns to the field; typing clears it; nothing is emitted
- `loading` (prop): the field is disabled, the button shows its loading state and a submit emits nothing
- `submitted` (prop): the form is replaced by a success `Alert` with `form.successMessage`, which takes focus when focus was in the form at the submit, also when `loading` disabled the focused field
- `failed` (prop): a danger `Alert` with `form.errorMessage` shows under the form, which stays editable; the control the visitor submitted from gets its focus back when `loading` ends
- `hatch` off: the band renders without its closing frame, so the closing band stacked below draws the page's one close
- The eyebrow carries the `//` prefix that marks every marketing section header.

## Accessibility

- Keyboard map: `Tab` reaches the field then the button; `Enter` in the field or on the button submits.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the ask is a `<label for>` bound to the field with `useId`, and without a title a visually hidden label ("Email address") keeps the field named; the field is an `<input type="email">` with `autocomplete="email"` and `spellcheck="false"`; the validation message is the field's helper text, the field carries `aria-required` from the first render, and an empty or malformed submit sets `aria-invalid`. The success message is a `status` region and the failure message an `alert`. The texture strip is `aria-hidden`.

## Right-to-left

- Icons: the button glyph follows `button`; the texture and the mark are not mirrored.
- User data: the email field is `type="email"` and renders the address as typed.

## Responsive

- Container queries: none; the lead side and the form stack below `lg`.
- Narrow (below `lg`): the headline sits over the form, the field and the button share the row and the message drops under them.
- Touch: the field and the button are large; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `newsletterSection.email` | `Email address` | `title` |

The ask, the button label and every message are props from the page JSON (`title`, `form.*`); the built-in label names the field only when `title` is empty.

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to close a page with a newsletter signup, like the Blog close. Submit the field empty or with a malformed address to see its message; a valid address fires `submit` with `{ email }`, and the handler marks it sent so the form gives way to `form.successMessage`. Post the address to your mailing list in that handler.

File: `examples/newsletter-section/default.vue`

### States

#### Loading

Set `loading` while the site sends the address: the field is disabled and the button spins.

File: `examples/newsletter-section/loading.vue`

#### Submitted

Set `submitted` once the site reports the address as sent: the form gives way to `form.successMessage`.

File: `examples/newsletter-section/submitted.vue`

#### Error

Set `failed` when the site could not send the address: `form.errorMessage` shows under the form, which stays editable.

File: `examples/newsletter-section/error.vue`

### Compositions

#### Stacked

Turn `hatch` off when another closing band stacks under the newsletter close, so that band draws the page's one closing frame.

File: `examples/newsletter-section/stacked.vue`
