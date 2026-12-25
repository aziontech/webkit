# Site pages (Web Design Guide): Sections

> Part of [Site pages (Web Design Guide)](../site-pages.md).

## SD-10 · Section eyebrows are optional and plain

A section below the hero may carry an `eyebrow` or not. When it does, the eyebrow is plain text: the `//` prefix belongs to the hero and the pricing sections (`plan-comparison-section`) only.

- **Don't:** a review asks for an eyebrow on every band; a band types `// ` into its eyebrow.
- **Do:** a band carries an eyebrow when it helps the reader place it, as plain text, and goes without one otherwise.

**Why:** an eyebrow on every band stops reading as a signal; the hero's (SD-09) is the one that is required.

**Exceptions:** none.

## SD-22 · A product page follows the product pattern

A product page runs these bands in this order, and a band without the content its count asks for is left out (no empty band, no gap for it):

| # | Band | Section | Content |
| --- | --- | --- | --- |
| 1 | Hero | `hero-section` `title-band`, `size: 'large'` | eyebrow = the product's menu name, `titleLength: 'short'`, Start for free + Docs, no marquee |
| 2 | Highlights | `capability-grid-section` | 3 or 6 items, each with an icon; opens on the hero's rule (SD-05) |
| 3 | Features | `feature-widgets-section` | exactly 3, each with its own bank illustration, none repeated |
| 4 | Use cases | `customer-use-cases-section` | exactly 4 Use Cases of the catalog; left out with fewer |
| 5 | Integrations | `feature-scroll-section` | 4 to 7 integrations with a docs code sample; left out with fewer than 4; the only code slot |
| 6 | Customer quotes | `client-quotes-section` | the product category's shared quotes |
| 7 | FAQ | `faq-section` | 6 to 12 questions, the first "What is <product>?" |
| 8 | Closing | `closing-call-to-action-section` | the category's shared closing band, `variant: 'primary'` |

- **Don't:** a product page with a `platform-directory-section`, a `recognition-marquee-section`, a `compliance-logos-section`, a `network-section`, a `stats-section`, a mid-page `template-gallery-section`, a second closing band, a `media-split-section` with `codeTabs`, the linked use-case grid of `capability-grid-section`, or a client marquee in the hero.
- **Do:** the eight bands above, the ones without content left out, the same bands and counts in every language.

**Why:** the pattern was decided once for every product (2026-10-20); a page that drifts from it reads as a different site and breaks the comparison between products.

**Exceptions:** Our Network is a platform resource, not a product, and keeps its own layout. A product that is not generally available, or has no published docs, swaps the hero actions for Talk to sales and no docs link (SD-04).

## SD-23 · A Solution page follows the Solution pattern

| # | By Need | By Industry |
| --- | --- | --- |
| 1 | `hero-section` `title-band` | `hero-section` `title-band` |
| 2 | `capability-grid-section`, 6 items | `capability-grid-section`, 3 or 6 items |
| 3 | `media-split-stack-section`, 2 to 4 bands | `media-split-stack-section`, 4 bands |
| 4 | `template-gallery-section`, optional | `template-gallery-section`, optional |
| 5 | `client-quotes-section` | `client-quotes-section` |
| 6 | `platform-directory-section` | `compliance-logos-section` |
| 7 | `network-section` | `platform-directory-section` |
| 8 | `recognition-marquee-section` | `recognition-marquee-section` |
| 9 | `faq-section`, 6 to 11 questions | `faq-section`, 6 to 11 questions |
| 10 | `closing-call-to-action-section` | `closing-call-to-action-section` |

One `media-split-stack-section` band per catalog Use Case, each with one bank asset and a Docs action, never two bands on the same docs page; the template gallery, when present, holds an even number of at least 6 templates.

- **Don't:** a Solution page with a reference-architecture band, a resource grid, or a client marquee in the hero.
- **Do:** the bands above in order, the shared bands (quotes, directory, network, compliance, recognition, closing) identical to the ones every other page shows.

**Why:** the Solution pages are read side by side; one pattern makes them comparable and lets the shared bands stay one source.

**Exceptions:** none.
