# HeroFormSection

The opening band of a lead-capture page, where the form is the reason for the page. The hero copy sits on one side and the form on the other, above the fold. The Contact page opens this way.

The band is the `HeroFormSection` component from `@aziontech/ui/hero-form-section`; it composes `Hero`, `Hero.Title`, `FeatureItem`, the `Field*` controls, `Button` and `Alert`. The fields are data, so the Contact and Under attack pages are the same block with different `fields`. The block validates the fields itself and never sends them: a valid submit fires `submit` with the values, and the page posts them and sets the outcome back.

## Examples

### Contact split

The Contact page. Four benefits sit under the description, each an icon, a title and one sentence, and the client strip sits on the floor. Below `lg` they come before the form, so the case is read before the fields. The canvas draws an empty bar where the site nav would be, so the headline lines up with the first row of the form.

Example: [`site-contact-split.vue`](./site-contact-split.vue)

##### Use it on the site

Add this entry to the `hero` array of the page JSON. `_id` picks the block and `props` fill it:

- `title` is the page h1, and `titleHighlight` paints its opening words in the brand accent. The block renders nothing without a title.
- `eyebrow` is the overline above the headline, and `description` the sentence under it.
- `items` are the highlights under the description, each an `icon`, a `title` and a `description`. The list shows only when it has items.
- `fields` are the form fields in order. Each takes a `name`, the key its value is sent under, a `type` (`text`, `email`, `select`, `phone` or `textarea`; any other value, or none, warns in development and renders a text field) and a `label`, plus an optional `placeholder`, `required`, and `half` to share the row with the next half field. A `select` lists its choices in `options`; a `phone` starts on the `country` code, `US` by default, and its value is sent with the dial code.
- `formAriaLabel` names the field group for assistive tech, and `submitLabel` is the send button.
- `messages` holds the texts the block shows: `missing` under an empty required field, `invalidEmail` under a malformed email, `success` in place of the form once it is sent, and `error` under the form when it is not.
- `marqueeLabel` is the overline above the client strip, and `marqueeMarks` lists the client marks in order. The strip shows only when it has marks.
- `submission` sits beside `props`, not inside it, and is never bound to the block: it is where the site sends the form. `endpoint` is the form service URL, and `pageName` and `hiddenFields` go with each submission.
- The block emits `submit` with the event and the values by field `name`, and never posts them. The site posts them to `submission.endpoint` with the hidden fields and the page name, sets `loading` while it waits, then `submitted` on success or `failed` on failure. `loading`, `submitted` and `failed` are not in the JSON; the site owns them.

Example:

Site JSON: [`site-contact-split.json`](./site-contact-split.json)

<hr
  style={{
    margin: 'var(--spacing-2xl) 0 var(--spacing-lg)',
    border: 0,
    borderTop: '1px solid var(--border-default)'
  }}
/>

### Under attack

The Under attack page, for a team in the middle of an attack. The same block with other `fields`: no role and no message, a website instead, and highlights that carry the attack figures.

Example: [`site-under-attack.vue`](./site-under-attack.vue)

##### Use it on the site

The entry takes the same `props` as the Contact page; only the copy, the `items` and the `fields` change. Give it its own `submission` for the incident form.

Example:

Site JSON: [`site-under-attack.json`](./site-under-attack.json)
