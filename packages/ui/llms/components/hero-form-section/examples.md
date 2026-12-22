# Hero Form Section examples

> Every example of [Hero Form Section](../hero-form-section.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [States](#states) · [Content](#content) · [Compositions](#compositions)

## Default

Use it for a page whose job is a form, such as the Contact page. Submit with a required field empty or a malformed email to see the field messages; a valid form fires the `submit` action with the values and nothing is sent.

File: `examples/hero-form-section/default.vue`

## States

### Loading

Set `loading` while the site sends the values: the button spins and a submit is ignored.

File: `examples/hero-form-section/loading.vue`

### Submitted

Set `submitted` when the site reported the values as sent: the form gives way to a bordered confirmation of `messages.success` and `messages.successDescription` in the form's footprint.

File: `examples/hero-form-section/submitted.vue`

### Error

Set `failed` when the site could not send the values: `messages.error` shows under the button and the form stays editable.

File: `examples/hero-form-section/error.vue`

## Content

### Contact line

Use `descriptionLink` and `descriptionAfter` to carry a phone line inline in the copy, with two actions under it, then two `paragraphs` (the first opening on a bold lead); `messages.formTitle` heads the form.

File: `examples/hero-form-section/contact-line.vue`

## Compositions

### Under attack

Use the incident `fields` and `items` for an under-attack page: the same block with no role and no message, a website instead.

File: `examples/hero-form-section/under-attack.vue`

### Scale up

Leave out the highlights and the client strip for a short page, as the Scale Up page does: no highlights and no client strip, a short headline that breaks over two lines, and a phone field that keeps its visible "Phone" label like every other field.

File: `examples/hero-form-section/scale-up.vue`
