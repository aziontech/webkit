# ClientQuotesSection

The proof band of a solution page: one client quote at a time, picked from a row of client cards, and a link to every success story.

Each solution page leads the row with the client closest to its audience. All eight solution pages use it.

The band is the `ClientQuotesSection` component from `@aziontech/ui/client-quotes-section`; it composes `Module`, `RegistrationFrame`, `QuoteTabs` and `Button`.

## Examples

### Default

The Retail page's row, led by Dafiti. Magalu, HeroSpark and Zoop use their color logo files; Dafiti, Axur and Contabilizei use a registered `mark` drawn in the theme's ink.

Example: [`site-default.vue`](./site-default.vue)

##### Use it on the site

Add this entry to the `sections` array of the page JSON. `_id` picks the block and `props` are bound straight onto the component:

- `eyebrow` and `title` open the band on a section header; leave `title` out to open on the client cards.
- `items` lists the clients in row order, one card each; six fill the row.
- `items[].text`, `name` and `jobTitle` make the quote.
- `items[].logo` is a color logo file and wins over `mark`, a registered logo name drawn in the theme's ink.
- `clientName` names the card; it is required with a `logo` file.
- An item without `text`, or with nothing to draw on its card, is skipped.
- `primaryAction` is the button under the quote; it needs `label` and `href`, and `trailing` adds the chevron.
- The band advances every `autoplayInterval` ms (5000) as on azion.com; `autoplay: false` holds the first quote (or the one bound with `v-model`, the selected index).
- No site page uses this block yet, so this entry is built from the Retail story.

Example:

Site JSON: [`site-default.json`](./site-default.json)

### Still

`autoplay` off holds one quote, and `v-model` (the selected index) opens the band on the second client: for a page that must not move, or that leads with a given customer.

Example: [`still.vue`](./still.vue)
