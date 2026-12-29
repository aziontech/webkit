---
surfaces: [site]
---

# Rule: site pages — the Web Design Guide (SD-01 to SD-25)

The design rules for every Azion web page: the marketing site, campaign landing pages and any
page an app renders with `SitePage` and the page sections. They hold for web pages only;
product UI (the console, sign-in screens, settings, create flows) follows the product screen
guidance. Each rule has a stable ID, and a retired ID is never reused. How a section is found,
imported and fed is in the sections guidance, how the column is measured in the page layout
guidance; this page says what a page may put on that column, and why.

Each rule gives the rule, **Don't**, **Do**, **Why** and **Exceptions**. A rule with no
**Exceptions** line has none.

## Where the content comes from

Azion UI owns the design: the sections, the hero, the frame, the assets, the action labels.
Marketing owns the content, in its own toolkit, and Azion UI only points there. With no access,
ask the person who requested the work; never invent a name, a price, a number or a claim:

| Content | Source (marketing) |
| --- | --- |
| Positioning, claims, metrics, use cases, personas, customers | the `azion-kb` knowledge base (`product-marketing/`, `gtm-definitions/`) |
| Voice, headline patterns, every label not listed in SD-04 | the `azion-brand-voice` skill |
| Product names | `azion-kb` `company-definitions/product-naming.md` |
| Required, forbidden and deprecated terms; editorial style | `azion-kb` `brand-guidelines/terminology.md`, `editorial-style.md` |
| Translation into pt-BR and es | the `translate-content` skill |

When another design document disagrees with this rule on design, this rule wins and that one is fixed.

Four parts are the marketing site's own decisions: the action labels (SD-04), the product and
Solution page patterns (SD-22, SD-23), the line budgets (SD-24) and Photography and generated
art. The site's documentation decides them; Azion UI keeps them here as the sample its examples,
blocks and demos follow, and updates them when it changes.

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

### SD-01 · Sections come only from the Azion UI page sections

Every band on a page is an Azion UI page section (`list_components` with category `section`, or
`llms/components/*-section.md`), in a `variant` its spec documents.

- **Don't:** a plan matrix drawn from `Table` and `Card` in the page file; a hero `variant` its spec
  does not list.
- **Do:** `plan-comparison-section`; a `variant` from `hero-section`'s Props table.

**Why:** a band outside this catalog has no reviewed layout, content shape or accessibility, and
nobody else can find it. Hand-built pages are SD-11.

### SD-02 · A page starts from the section's own site JSON

A new page or band is seeded verbatim from the section's site JSON example
(`examples/<name>/site-*.json`, printed in the component's docs page and its `llms` page), so it
opens on reviewed copy and bank assets. A whole Home, pricing, product, blog list or contact
page starts from its page block (`page/page-home`, `page/page-pricing`, `page/page-product`,
`page/page-blog`, `page/page-contact`), whose `sample.ts` holds those entries in the page type's
order.

- **Don't:** a new band opens with "Your headline here" and a stock photo.
- **Do:** the band opens with the title, description, actions and assets of the picked layout's site
  JSON example; copy changes afterwards only on request (SD-03).

**Why:** the example is already reviewed for voice, facts and assets; placeholder copy reaches
production.

### SD-11 · A band no section covers becomes a section first

A page is `SitePage` (or the sections in the site column) and nothing else. A band no section
covers is added to Azion UI as a section first (`/azion-ui-adoption`, "file the gap upstream"), then
placed like any other.

- **Don't:** a page renders `SitePage` and hand-builds one more band below it.
- **Do:** the band is built and released as an Azion UI section, then listed in the page JSON.

**Why:** a hand-built band skips the review, drifts from the system and cannot be reused.

**Exceptions:** pages that are tools, not landing pages, stay hand-built: the careers page, the
success-case library and the hero gallery.

### SD-12 · Creative pages keep the content base

A campaign or other creative page may arrange sections in its own order, but keeps the sources:
facts from the knowledge base (SD-16), labels from SD-04, assets from the bank (SD-13).

- **Don't:** stock photography, a claim with no source, a label invented for the campaign.
- **Do:** sections in the campaign's own order with bank assets, sourced claims and listed labels;
  art the bank lacks is reported (SD-19), not drawn.

**Why:** a creative page is free in its composition, not in its sources.

### SD-15 · The page speaks the project language

Colours, type, spacing and motion come from `@aziontech/theme` tokens (rule `azion-ui-tokens`). Each
edge of the frame has one owner, the page has one `h1` (the hero's), the hero and the first band
sit on one vertical, and no rule sits on the window edge.

- **Don't:** a band's top rule under the bottom rule of the band above; a second `h1`; a hex colour.
- **Do:** each edge drawn once by the band that owns it, the only `h1` in the hero, every value a
  token.

**Why:** the framed column makes the site read as one system; a doubled rule or a raw colour shows
on every screen.

### SD-21 · A framed box checks its containers before drawing its edges

`RegistrationFrame` draws, by default, a rule on each edge (`borders="all"`) and a registration
mark in each corner (`marks="all"`). Before placing one, check the section, the grid cell, the card
and any frame it sits in or against, and leave every edge one of them draws to it (`flush`, or
`borders` without that side). Only the rules are deduplicated; the four corner marks stay.

- **Don't:** a frame with every edge on inside a section that draws its own frame, so the rules show
  twice; two frames side by side each drawing the shared edge.
- **Do:** `flush` on the inner frame for the sides its section draws; in a row, the shared edge goes to
  one neighbour (`flush="start"`).

**Why:** the frame cannot see its containers; at its default inside another frame it doubles the
hairline, which reads as a rendering bug.

Turning a corner mark off is a design decision for the section, not a fix for a doubled rule.

## Heroes

A hero (`hero-section`) is one of two families. A **band hero** is a ruled strip at the top of the
column: `variant` `title-band`, `center-band` and `compact-band`. A **screen hero** fills the first
screen: `center`, `copy-beside-art` and `copy-on-top-art`. The matrix in `hero-section`'s When to use
says which one each page type opens with. Every hero carries one primary action, then one outlined
action (`primaryAction`, `secondaryAction`), labelled from SD-04.

### SD-05 · A band hero is followed by no gap

After a band hero, the first column section opens on the hero's bottom rule: its `SitePage` entry
takes `gap: 'none'`.

- **Don't:** a `title-band` hero, a hatched `Spacer`, then the first section.
- **Do:** `{ _id: 'capability-grid-section', gap: 'none', props }` as the first entry of `sections`.

**Why:** a gap under the ruled strip cuts the opening off from the content it introduces.

**Exceptions:** the Blog: its `title-band` hero (`size: 'medium'`) is followed by a small gap
(`gap: 'small'`). A screen hero may be followed by a gap.

### SD-06 · The client marquee belongs to the screen hero

The client marquee (`marqueeMarks`) appears only on the `center` screen hero, and only on Home and
the product index page. No band hero carries one.

- **Don't:** a Support page's `center-band` hero with a strip of client logos; a product page on
  `center` with the marquee.
- **Do:** the Support page keeps `center-band` without the strip; the product page opens on
  `title-band` with `marqueeMarks` empty.

**Why:** the marquee needs the first screen to read as proof, not decoration.

### SD-07 · A hero headline holds two lines, never three

At 1280 and 1440 px every hero headline renders in one line (up to about 20 characters) or two
balanced lines, never three. `titleLength` matches the copy: `short` (the default) for up to 45
characters, on a measure derived from the headline's length so it breaks into two even lines;
`long` for 46 to 55 characters, on the whole copy column. A headline over its layout's budget is
rewritten, never left to wrap. Count the string as it renders (the highlight, a space and the
title), in each locale.

| Layout | Copy column | `short` | `long` |
| --- | --- | --- | --- |
| `center`, `center-band`, `compact-band` | 752 px (876 long) | ≤ 45 | 46 to 55 |
| `title-band` | 1024 px | ≤ 65 | ≤ 65 |
| `copy-on-top-art` (ignores the length) | 752 px | ≤ 45 | ≤ 45 |
| `copy-beside-art` (ignores the length) | 524 px | ≤ 28 | ≤ 28 |

The budgets were measured on about 13,000 headlines in `text-heading-3xl` (56 px) at both widths:
none ran to three lines within its budget, and the first that did had 49 characters on the 752 px
column, 58 on 876 px, 70 on 1024 px and 30 beside the art.

- **Don't:** a 65-character headline in a `center` hero, past both budgets, on three lines; a
  30-character headline set `long`, on one line.
- **Do:** the headline is cut to its layout's budget and `titleLength` matches it; the description
  holds two lines (SD-24).

**Why:** two lines keep every opening on one rhythm; a third pushes the sentence and the actions
below the fold on a laptop.

**Exceptions:** at phone widths the count is reported, never failed.

### SD-09 · Every hero has an eyebrow with the `//` prefix

Every hero carries an `eyebrow`, and the hero draws it with its `//` prefix. On a product page the
eyebrow is the product's name as the site menu writes it.

- **Don't:** a hero with no eyebrow, or an eyebrow string that types its own `//`.
- **Do:** `eyebrow: 'Cache'`, which the hero renders as `// Cache`.

**Why:** the eyebrow places the page in the site before the headline is read, and the prefix is the
site's typographic signature.

Section eyebrows are SD-10.

## Sections

### SD-10 · Section eyebrows are optional and plain

A section below the hero may carry an `eyebrow`, as plain text: the `//` prefix belongs to the hero
and the pricing sections (`plan-comparison-section`) only.

- **Don't:** a review asks for an eyebrow on every band; a band types `// ` into its eyebrow.
- **Do:** a plain-text eyebrow when it helps the reader place the band, none otherwise.

**Why:** an eyebrow on every band stops reading as a signal; only the hero's (SD-09) is required.

### SD-22 · A product page follows the product pattern

A product page runs these bands in this order; a band without the content its count asks for is left
out, with no gap for it:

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

- **Don't:** a product page with a `platform-directory-section`, a `recognition-marquee-section`,
  a `compliance-logos-section`, a `network-section`, a `stats-section`, a mid-page
  `template-gallery-section`, a second closing band, a `media-split-section` with `codeTabs`, the
  linked use-case grid of `capability-grid-section`, or a client marquee in the hero.
- **Do:** the bands above, the same bands and counts in every language.

**Why:** a page that drifts from the one pattern reads as a different site and breaks the comparison
between products.

**Exceptions:** Our Network is a platform resource, not a product, and keeps its own layout. A
product that is not generally available, or has no published docs, swaps the hero actions for
Talk to sales and no docs link (SD-04).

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

One `media-split-stack-section` band per catalog Use Case, each with one bank asset and a Docs
action, never two bands on the same docs page; the template gallery, when present, holds an even
number of at least 6 templates.

- **Don't:** a reference-architecture band, a resource grid, or a client marquee in the hero.
- **Do:** the bands above in order, the shared ones (quotes, directory, network, compliance,
  recognition, closing) identical to every other page's.

**Why:** the Solution pages are read side by side; one pattern makes them comparable and keeps the
shared bands one source.

## Copy and labels

### SD-03 · Section copy is frozen until someone asks

No title, description, eyebrow, label or quote changes unless the person asked for that change to
that section, in this session.

- **Don't:** asked for another layout of the Cache hero, the agent also rewrites its description.
- **Do:** the layout changes and the description stays; if it no longer fits, the agent says so and
  waits.

**Why:** copy carries reviewed facts, voice and translations in three languages; a silent edit
breaks all three.

### SD-04 · Action labels come from the Azion UI list

The page actions use these labels, exactly as written (the sections ship no label of their own):

| Action | Label | Goes to |
| --- | --- | --- |
| Hero primary | `Start for free` | the console sign-up |
| Hero secondary, and any band's single link to the docs | `Docs` | the docs page of that product or Use Case |
| Hero secondary on a Solution page; the closing band's contact | `Talk to sales` | the contact page of that language |
| Hero primary of a product not generally available, or without docs | `Talk to sales` | the contact page; no docs link on the page |

`Docs` stays `Docs` in every language; the other labels are translated with `translate-content`.
Any other label (a card's link, a band's secondary action) comes from `azion-brand-voice`. No phone
numbers.

- **Don't:** `Start free`, `Start for Free`, `Talk to a specialist`, or two primary actions in
  one hero.
- **Do:** `primaryAction: { label: 'Start for free', href }`, `secondaryAction: { label: 'Docs', href }`.

**Why:** the same action has the same name everywhere, and conversion data stays comparable.

**Exceptions:** navigation labels in the site header and footer.

### SD-16 · Marketing facts come from the knowledge base

Positioning, claims, metrics, use cases, personas and proof are read from `azion-kb` before any
copy is drafted.

- **Don't:** a performance figure no knowledge-base file holds; a quote from a customer with no case
  study.
- **Do:** every claim in the brief carries its knowledge-base path; a slot with no source is left
  out and listed.

**Why:** a page is a public claim, and the knowledge base holds the claims marketing stands behind.
A product with no messaging there gets it written by marketing before the page is built.

### SD-17 · Product names and terms follow the knowledge base

Both follow the two `azion-kb` files listed under Where the content comes from.
No deprecated name, no forbidden term.

- **Don't:** "edge application", "edge firewall", "edge location".
- **Do:** "Applications", "Firewall", "data center".

**Why:** a deprecated product name on the site contradicts the console and the docs.

### SD-24 · Copy fits its rendered line budget

Copy is measured in rendered lines at 1280 × 800 on the English page:

| Page | Field | Lines |
| --- | --- | --- |
| Every | hero headline / subheadline | 1–2 / 1–2 |
| Product | highlight title / description | 1–2 / 2–4 |
| Product | feature and integration description | 1–4 |
| Solution | capability title / description | ≤ 2 / 2–5 |
| Solution | band title / description | ≤ 2 / 2–3 |
| Solution | template description (at 1024) | ≤ 2 |

The hero subheadline (the `description` under the headline) never holds three lines at 1280 and
1440 px: up to 160 characters on the 752 px copy column (`center`, `center-band`, `compact-band`,
`copy-on-top-art`), 190 on 876 px (`titleLength: 'long'`), 220 in `title-band` and 110 in
`copy-beside-art`, measured in `text-body-lg` the same way as SD-07.

- **Don't:** a highlight description of six lines, or of one that leaves the card half empty; a hero
  subheadline of 200 characters on three lines.
- **Do:** copy cut or extended to its budget; the report lists any field the person keeps outside it.

**Why:** equal line counts keep cards in a row the same height.

**Exceptions:** pt-BR and es may run one line longer, except the hero headline and subheadline; phone
widths are reported, never failed.

### SD-25 · A section prop holds plain text, never markdown

A section renders its props as text. Emphasis is the hero's `titleHighlight`; a link is an action.

- **Don't:** `description: 'Run **anywhere** with [Functions](https://example.com)'`.
- **Do:** `description: 'Run anywhere with Functions'`, and the link as the band's
  `primaryAction`.

**Why:** the asterisks and brackets render literally on the page and in its translations.

## Assets

The bank is what Azion UI ships: the marks, badges and illustrations under
`@aziontech/ui/assets/<file>`, the illustration and scene names the sections take
(`llms/foundations/illustrations.md`, MCP `list_assets`) and the icons of `@aziontech/icons`.

### SD-13 · Assets come from the Azion UI asset bank

Logos, icons, illustrations and diagrams come from the bank in their approved variants. No remote
image URL and no local copy.

- **Don't:** a logo from an azion.com URL, or an SVG pasted into the page's folder.
- **Do:** `import zoop from '@aziontech/ui/assets/zoop-extended-color.svg'` as the item's `logo`; an
  illustration named from the registry.

**Why:** the bank holds each approved asset with its light and dark variants; a copied or remote
file goes stale and breaks the dark theme.

**Exceptions:** blog and case-study covers are CMS content, not design assets: the site serves
them (rule `azion-ui-sections`).

### SD-14 · Brand marks in colour first

A brand mark uses its colour version (`ThirdPartyLogo` `variant="color"`). Without one, a marquee or
logo wall takes the muted text tone (`variant="current"` under muted text), anywhere else the default
text tone (`current`), then `monochrome`.

- **Don't:** a black mark where a colour version exists; a muted mark outside a marquee.
- **Do:** the colour version; the muted tone only in a strip.

**Why:** a brand is recognised by its own colour; a strip mutes its marks so many logos read as one
line of proof. Every fallback is checked for contrast in both themes.

### SD-18 · Pick an illustration by what it draws, not by its name

Render the candidates (the docs site's illustration foundation, or the section's example) and
look before assigning one.

- **Don't:** an e-commerce band gets the scene named after retail, unrendered; it draws customer
  stacks.
- **Do:** it gets the scene that draws a store, a cart and a product grid, and the report says it
  was checked by render.

**Why:** some names describe the use an asset was first made for, not what it draws, and no lint or
type check catches the wrong art.

### SD-19 · A missing illustration is reported, not approximated

When no bank illustration shows the band's subject, the work stops and the gap is reported with
the closest candidates. A stand-in goes on the page only when the person picks it, and stays
listed as one until the bank has the right art. New art enters the bank first, then a page.

- **Don't:** the closest scene placed without a word, or a local file from another page.
- **Do:** "the bank has no multi-tenant SaaS scene; closest: …", the person picks one, the report
  lists it.

**Why:** a silent stand-in hides a gap nobody files.

### SD-20 · Illustrations side by side carry the same visual weight

Illustrations in one row or stack fill a similar share of their canvas, measured on the content
drawn in the rendered page.

- **Don't:** three stacked bands, one drawing filling half its canvas, another most of it.
- **Do:** drawings with a similar share; when no fitting set matches, the report lists each share
  and the person decides.

**Why:** uneven fill between neighbours reads as uneven importance or a layout bug.

### Photography and generated art

A photo the site serves is warm, high-contrast and accented with the brand primary, with blue, cyan,
green and magenta reduced or removed, or it is black and white. Generated art has the same bias: the
brand primary and accent scales and the neutrals, on the neutral background and surface tokens, never
a background that lowers the logo's contrast. It enters the bank (SD-19) before any page uses it.

### Defects in the bank go to Azion UI

Report a misleading asset name, a typo inside an artwork or a missing scene on the Azion UI repo;
never work around it with a local copy or an edited file. Until the fix ships, SD-18 and SD-19 cover
the page.

## Verify

Render the page at 390, 768, 1280 and 1440 px in the light and the dark theme (`/azion-ui-verify`)
and read the DOM, not a screenshot by eye:

- Hero: SD-04, SD-05, SD-06, SD-07, SD-09.
- Frame: SD-01, SD-11, SD-15, SD-21.
- Page pattern and copy: SD-03, SD-16, SD-17, SD-22, SD-23, SD-24, SD-25.
- Assets: SD-13, SD-14, SD-18, SD-19, SD-20.

Report findings by rule ID, with the width and theme. The person decides copy and label findings.
