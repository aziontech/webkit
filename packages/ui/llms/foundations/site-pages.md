# Site pages (Web Design Guide)

> The Web Design Guide, SD-01 to SD-25 (SD-07 headline lines, SD-04 action labels): sections, heroes, line budgets and assets of every Azion web page.

The design rules for every Azion web page: the marketing site, campaign landing pages and any page an app renders with `SitePage` and the page sections. They hold for web pages only; product UI (the console, sign-in screens, settings, create flows) follows the product screen guidance. Each rule has a stable ID, and a retired ID is never reused. How a section is found, imported and fed is in the sections guidance, how the column is measured in the page layout guidance; this page says what a page may put on that column, and why.

Each rule gives the rule, **Don't**, **Do**, **Why** and **Exceptions**. A rule with no **Exceptions** line has none.

## Where the content comes from

Azion UI owns the design: the sections, the hero, the frame, the assets, the action labels. Marketing owns the content, in its own toolkit, and Azion UI only points there. With no access, ask the person who requested the work; never invent a name, a price, a number or a claim:

| Content | Source (marketing) |
| --- | --- |
| Positioning, claims, metrics, use cases, personas, customers | the `azion-kb` knowledge base (`product-marketing/`, `gtm-definitions/`) |
| Voice, headline patterns, every label not listed in SD-04 | the `azion-brand-voice` skill |
| Product names | `azion-kb` `company-definitions/product-naming.md` |
| Required, forbidden and deprecated terms; editorial style | `azion-kb` `brand-guidelines/terminology.md`, `editorial-style.md` |
| Translation into pt-BR and es | the `translate-content` skill |

When another design document disagrees with this rule on design, this rule wins and that one is fixed.

Four parts are the marketing site's own decisions: the action labels (SD-04), the product and Solution page patterns (SD-22, SD-23), the line budgets (SD-24) and Photography and generated art. The site's documentation decides them; Azion UI keeps them here as the sample its examples, blocks and demos follow, and updates them when it changes.

## Index

- SD-01 Sections come only from the Azion UI page sections
- SD-02 A page starts from the section's own site JSON
- SD-03 Section copy is frozen until someone asks
- SD-04 Action labels come from the Azion UI list
- SD-05 A band hero is followed by no gap
- SD-06 The client marquee belongs to the screen hero
- SD-07 A hero headline holds two lines, never three
- SD-08 Retired
- SD-09 Every hero has an eyebrow with the `//` prefix
- SD-10 Section eyebrows are optional and plain
- SD-11 A band no section covers becomes a section first
- SD-12 Creative pages keep the content base
- SD-13 Assets come from the Azion UI asset bank
- SD-14 Brand marks in colour first
- SD-15 The page speaks the project language
- SD-16 Marketing facts come from the knowledge base
- SD-17 Product names and terms follow the knowledge base
- SD-18 Pick an illustration by what it draws, not by its name
- SD-19 A missing illustration is reported, not approximated
- SD-20 Illustrations side by side carry the same visual weight
- SD-21 A framed box checks its containers before drawing its edges
- SD-22 A product page follows the product pattern
- SD-23 A Solution page follows the Solution pattern
- SD-24 Copy fits its rendered line budget
- SD-25 A section prop holds plain text, never markdown

## Composition and frame

On its own page: [site-pages/composition-and-frame.md](site-pages/composition-and-frame.md). It covers: SD-01 · Sections come only from the Azion UI page sections; SD-02 · A page starts from the section's own site JSON; SD-11 · A band no section covers becomes a section first; SD-12 · Creative pages keep the content base; SD-15 · The page speaks the project language; SD-21 · A framed box checks its containers before drawing its edges.

## Heroes

A hero (`hero-section`) is one of two families. A **band hero** is a ruled strip at the top of the column: `variant` `title-band`, `center-band` and `compact-band`. A **screen hero** fills the first screen: `center`, `copy-beside-art` and `copy-on-top-art`. The matrix in `hero-section`'s When to use says which one each page type opens with. Every hero carries one primary action, then one outlined action (`primaryAction`, `secondaryAction`), labelled from SD-04.

### SD-05 · A band hero is followed by no gap

After a band hero, the first column section opens on the hero's bottom rule: its `SitePage` entry takes `gap: 'none'`.

- **Don't:** a `title-band` hero, a hatched `Spacer`, then the first section.
- **Do:** `{ _id: 'capability-grid-section', gap: 'none', props }` as the first entry of `sections`.

**Why:** a gap under the ruled strip cuts the opening off from the content it introduces.

**Exceptions:** the Blog: its `title-band` hero (`size: 'medium'`) is followed by a small gap (`gap: 'small'`). A screen hero may be followed by a gap.

### SD-06 · The client marquee belongs to the screen hero

The client marquee (`marqueeMarks`) appears only on the `center` screen hero, and only on Home and the product index page. No band hero carries one.

- **Don't:** a Support page's `center-band` hero with a strip of client logos; a product page on `center` with the marquee.
- **Do:** the Support page keeps `center-band` without the strip; the product page opens on `title-band` with `marqueeMarks` empty.

**Why:** the marquee needs the first screen to read as proof, not decoration.

### SD-07 · A hero headline holds two lines, never three

At 1280 and 1440 px every hero headline renders in one line (up to about 20 characters) or two balanced lines, never three. `titleLength` matches the copy: `short` (the default) for up to 45 characters, on a measure derived from the headline's length so it breaks into two even lines; `long` for 46 to 55 characters, on the whole copy column. A headline over its layout's budget is rewritten, never left to wrap. Count the string as it renders (the highlight, a space and the title), in each locale.

| Layout | Copy column | `short` | `long` |
| --- | --- | --- | --- |
| `center`, `center-band`, `compact-band` | 752 px (876 long) | ≤ 45 | 46 to 55 |
| `title-band` | 1024 px | ≤ 65 | ≤ 65 |
| `copy-on-top-art` (ignores the length) | 752 px | ≤ 45 | ≤ 45 |
| `copy-beside-art` (ignores the length) | 524 px | ≤ 28 | ≤ 28 |

The budgets were measured on about 13,000 headlines in `text-heading-3xl` (56 px) at both widths: none ran to three lines within its budget, and the first that did had 49 characters on the 752 px column, 58 on 876 px, 70 on 1024 px and 30 beside the art.

- **Don't:** a 65-character headline in a `center` hero, past both budgets, on three lines; a 30-character headline set `long`, on one line.
- **Do:** the headline is cut to its layout's budget and `titleLength` matches it; the description holds two lines (SD-24).

**Why:** two lines keep every opening on one rhythm; a third pushes the sentence and the actions below the fold on a laptop.

**Exceptions:** at phone widths the count is reported, never failed.

### SD-09 · Every hero has an eyebrow with the `//` prefix

Every hero carries an `eyebrow`, and the hero draws it with its `//` prefix. On a product page the eyebrow is the product's name as the site menu writes it.

- **Don't:** a hero with no eyebrow, or an eyebrow string that types its own `//`.
- **Do:** `eyebrow: 'Cache'`, which the hero renders as `// Cache`.

**Why:** the eyebrow places the page in the site before the headline is read, and the prefix is the site's typographic signature.

Section eyebrows are SD-10.

## Sections

### SD-10 · Section eyebrows are optional and plain

A section below the hero may carry an `eyebrow`, as plain text: the `//` prefix belongs to the hero and the pricing sections (`plan-comparison-section`) only.

- **Don't:** a review asks for an eyebrow on every band; a band types `// ` into its eyebrow.
- **Do:** a plain-text eyebrow when it helps the reader place the band, none otherwise.

**Why:** an eyebrow on every band stops reading as a signal; only the hero's (SD-09) is required.

### SD-22 · A product page follows the product pattern

A product page runs these bands in this order; a band without the content its count asks for is left out, with no gap for it:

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
- **Do:** the bands above, the same bands and counts in every language.

**Why:** a page that drifts from the one pattern reads as a different site and breaks the comparison between products.

**Exceptions:** Our Network is a platform resource, not a product, and keeps its own layout. A product that is not generally available, or has no published docs, swaps the hero actions for Talk to sales and no docs link (SD-04).

### SD-23 · A Solution page follows the Solution pattern

| # | By Need | By Industry |
| --- | --- | --- |
| 1 | `hero-section` `title-band` | the same |
| 2 | `capability-grid-section`, 6 items | `capability-grid-section`, 3 or 6 items |
| 3 | `media-split-stack-section`, 2 to 4 bands | `media-split-stack-section`, 4 bands |
| 4 | `template-gallery-section`, optional | the same |
| 5 | `client-quotes-section` | the same |
| 6 | `platform-directory-section` | `compliance-logos-section` |
| 7 | `network-section` | `platform-directory-section` |
| 8 | `recognition-marquee-section` | the same |
| 9 | `faq-section`, 6 to 11 questions | the same |
| 10 | `closing-call-to-action-section` | the same |

One `media-split-stack-section` band per catalog Use Case, each with one bank asset and a Docs action, never two bands on the same docs page; the template gallery, when present, holds an even number of at least 6 templates.

- **Don't:** a reference-architecture band, a resource grid, or a client marquee in the hero.
- **Do:** the bands above in order, the shared ones (quotes, directory, network, compliance, recognition, closing) identical to every other page's.

**Why:** the Solution pages are read side by side; one pattern makes them comparable and keeps the shared bands one source.

## Copy and labels

On its own page: [site-pages/copy-and-labels.md](site-pages/copy-and-labels.md). It covers: SD-03 · Section copy is frozen until someone asks; SD-04 · Action labels come from the Azion UI list; SD-16 · Marketing facts come from the knowledge base; SD-17 · Product names and terms follow the knowledge base; SD-24 · Copy fits its rendered line budget; SD-25 · A section prop holds plain text, never markdown.

## Assets

The bank is what Azion UI ships: the marks, badges and illustrations under `@aziontech/ui/assets/<file>`, the illustration and scene names the sections take (`llms/foundations/illustrations.md`, MCP `list_assets`) and the icons of `@aziontech/icons`.

On its own page: [site-pages/assets.md](site-pages/assets.md). It covers: SD-13 · Assets come from the Azion UI asset bank; SD-14 · Brand marks in colour first; SD-18 · Pick an illustration by what it draws, not by its name; SD-19 · A missing illustration is reported, not approximated; SD-20 · Illustrations side by side carry the same visual weight; Photography and generated art; Defects in the bank go to Azion UI.

## Verify

Render the page at 390, 768, 1280 and 1440 px in the light and the dark theme (`/azion-ui-verify`) and read the DOM, not a screenshot by eye:

- Hero: SD-04, SD-05, SD-06, SD-07, SD-09.
- Frame: SD-01, SD-11, SD-15, SD-21.
- Page pattern and copy: SD-03, SD-16, SD-17, SD-22, SD-23, SD-24, SD-25.
- Assets: SD-13, SD-14, SD-18, SD-19, SD-20.

Report findings by rule ID, with the width and theme. The person decides copy and label findings.
