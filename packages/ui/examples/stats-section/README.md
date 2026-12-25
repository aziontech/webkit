# StatsSection

A row of big figures that proves the claims around it are measured. Each figure is a number with an optional qualifier and unit, and a one-line caption. Products places it after the platform guarantees; Partners opens with it under the hero form.

The band is the `StatsSection` component from `@aziontech/ui/stats-section`; it composes `Module`, `RegistrationFrame` and `Stats`, which picks its column count from the number of figures.

## Examples

### Reach

The Products page's figures: each value has a unit beside it (`ms`, `/7`, `%`) and no qualifier.

Example: [`site-reach.vue`](./site-reach.vue)

##### Use it on the site

Add this entry to the `sections` array of the page JSON. `_id` picks the block and `props` are bound straight onto the component:

- `eyebrow` and `title` open the band on a section header; leave `title` out for a bare figure row.
- `primaryAction` (and `secondaryAction`) are buttons at the end of the header, shown only with a `title`.
- `items[].value` is the figure itself.
- `items[].suffix` is the unit after the figure.
- `items[].label` says what the figure measures.
- Three figures fill the row.

Example:

Site JSON: [`site-reach.json`](./site-reach.json)

<hr
  style={{
    margin: 'var(--spacing-2xl) 0 var(--spacing-lg)',
    border: 0,
    borderTop: '1px solid var(--border-default)'
  }}
/>

### Partners

The Partners page's figures: two values open with a `+` qualifier and the third ends with a `%` unit.

Example: [`site-partners.vue`](./site-partners.vue)

##### Use it on the site

Add this entry to the `sections` array of the page JSON. `_id` picks the block and `props` are bound straight onto the component:

- `items[].prefix` is the qualifier before the figure, in the accent color.
- `items[].value` is the figure itself.
- `items[].suffix` is the unit after the figure.
- `items[].label` says what the figure measures.

Example:

Site JSON: [`site-partners.json`](./site-partners.json)

<hr
  style={{
    margin: 'var(--spacing-2xl) 0 var(--spacing-lg)',
    border: 0,
    borderTop: '1px solid var(--border-default)'
  }}
/>

### Marketplace

The Marketplace page's figures, opened by a header that states the claim the figures back up.

Example: [`site-marketplace.vue`](./site-marketplace.vue)

##### Use it on the site

Add this entry to the `sections` array of the page JSON. `_id` picks the block and `props` are bound straight onto the component:

- `title` and `description` open the band on a section header.
- `titleAlign: "split"` sets the headline and its description in two columns; `size: "large"` steps the headline up.
- `primaryAction` is the button under the header; `target: "_blank"` opens it in a new tab.
- `items[].prefix` is the qualifier before the figure.

Example:

Site JSON: [`site-marketplace.json`](./site-marketplace.json)
