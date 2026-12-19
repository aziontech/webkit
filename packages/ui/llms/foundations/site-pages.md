# Site pages (Web Design Guide)

> The Web Design Guide, SD-01 to SD-25 (SD-07 headline lines, SD-04 action labels): sections, heroes, line budgets and assets of every Azion web page.

The design rules for every Azion web page: the marketing site, campaign landing pages and any page an app renders with `SitePage` and the page sections. These rules hold for web pages only; product UI (the console, sign-in screens, settings, create flows) follows the product screen guidance instead. Each rule has a stable ID (SD-01 to SD-25), and a retired ID is never reused.

How a section is found, imported and fed is covered by the sections guidance; how the column is measured by the page layout guidance. This page says what a page may put on that column, and why.

Each rule is written the same way: the rule, **Don't**, **Do**, **Why** and **Exceptions** (`none` when there are none).

## Where the content comes from

Azion UI owns the design: which sections a page uses, the hero, the frame, the assets, the action labels. Marketing owns the content, in its own toolkit, and Azion UI only points there:

| Content | Source (marketing) |
| --- | --- |
| Positioning, claims, metrics, use cases, personas, customers | the `azion-kb` knowledge base (`product-marketing/`, `gtm-definitions/`) |
| Voice, headline patterns, every label not listed in SD-04 | the `azion-brand-voice` skill |
| Product names | `azion-kb` `company-definitions/product-naming.md` |
| Required, forbidden and deprecated terms; editorial style | `azion-kb` `brand-guidelines/terminology.md`, `editorial-style.md` |
| Translation into pt-BR and es | the `translate-content` skill |

When this rule and any other design document disagree about a design decision, this rule wins and the other document is fixed.

Four parts are the marketing site's own decisions: the action labels (SD-04), the product and Solution page patterns (SD-22, SD-23), the line budgets (SD-24) and Photography and generated art. The site's documentation decides them. Azion UI keeps them here as the sample its examples, blocks and demos follow, and updates them when the site's documentation changes; for the site, its documentation wins.

## Index

| ID | Rule |
| --- | --- |
| SD-01 | Sections come only from the Azion UI page sections |
| SD-02 | A page starts from the section's own site JSON |
| SD-03 | Section copy is frozen until someone asks |
| SD-04 | Action labels come from the Azion UI list |
| SD-05 | A band hero is followed by no gap |
| SD-06 | The client marquee belongs to the screen hero |
| SD-07 | A hero headline holds two lines, never three |
| SD-08 | Retired; the ID is not reused |
| SD-09 | Every hero has an eyebrow with the `//` prefix |
| SD-10 | Section eyebrows are optional and plain |
| SD-11 | A band no section covers becomes a section first |
| SD-12 | Creative pages keep the content base |
| SD-13 | Assets come from the Azion UI asset bank |
| SD-14 | Brand marks in colour first |
| SD-15 | The page speaks the project language |
| SD-16 | Marketing facts come from the knowledge base |
| SD-17 | Product names and terms follow the knowledge base |
| SD-18 | Pick an illustration by what it draws, not by its name |
| SD-19 | A missing illustration is reported, not approximated |
| SD-20 | Illustrations side by side carry the same visual weight |
| SD-21 | A framed box checks its containers before drawing its edges |
| SD-22 | A product page follows the product pattern |
| SD-23 | A Solution page follows the Solution pattern |
| SD-24 | Copy fits its rendered line budget |
| SD-25 | A section prop holds plain text, never markdown |

## Composition and frame

On its own page: [site-pages/composition-and-frame.md](site-pages/composition-and-frame.md). It covers: SD-01 · Sections come only from the Azion UI page sections; SD-02 · A page starts from the section's own site JSON; SD-11 · A band no section covers becomes a section first; SD-12 · Creative pages keep the content base; SD-15 · The page speaks the project language; SD-21 · A framed box checks its containers before drawing its edges.

## Heroes

A hero is one of two families. A **band hero** is a ruled strip at the top of the column: `hero-section` `variant` `title-band`, `center-band` and `compact-band`. A **screen hero** fills the first screen: `center`, `copy-beside-art`, `copy-on-top-art` and `pixel-floor`. Which variant each page type opens with is the matrix in `hero-section`'s When to use. Every hero carries one primary action followed by one outlined action (`primaryAction`, `secondaryAction`), labelled from SD-04.

On its own page: [site-pages/heroes.md](site-pages/heroes.md). It covers: SD-05 · A band hero is followed by no gap; SD-06 · The client marquee belongs to the screen hero; SD-07 · A hero headline holds two lines, never three; SD-09 · Every hero has an eyebrow with the `//` prefix.

## Sections

On its own page: [site-pages/sections.md](site-pages/sections.md). It covers: SD-10 · Section eyebrows are optional and plain; SD-22 · A product page follows the product pattern; SD-23 · A Solution page follows the Solution pattern.

## Copy and labels

On its own page: [site-pages/copy-and-labels.md](site-pages/copy-and-labels.md). It covers: SD-03 · Section copy is frozen until someone asks; SD-04 · Action labels come from the Azion UI list; SD-16 · Marketing facts come from the knowledge base; SD-17 · Product names and terms follow the knowledge base; SD-24 · Copy fits its rendered line budget; SD-25 · A section prop holds plain text, never markdown.

## Assets

The bank is what Azion UI ships: the client and partner marks, badges and illustrations under `@aziontech/ui/assets/<file>`, the illustration and scene names the sections take (`llms/foundations/illustrations.md`, MCP `list_assets`), and the icon classes of `@aziontech/icons`.

### SD-13 · Assets come from the Azion UI asset bank

Logos, icons, illustrations and diagrams come from the bank in their approved variants. No remote image URL and no local copy.

- **Don't:** a logo loaded from an azion.com URL, or an SVG pasted into the page's folder.
- **Do:** `import zoop from '@aziontech/ui/assets/zoop-extended-color.svg'` passed as the item's `logo`; an illustration named from the registry.

**Why:** the bank holds the approved version of each asset with its light and dark variants. A copied or remote file goes stale and breaks the dark theme.

**Exceptions:** blog and case-study covers are CMS content, not design assets: the site serves them (rule `azion-ui-sections`).

### SD-14 · Brand marks in colour first

A brand mark uses its colour version (`ThirdPartyLogo` `variant="color"`). Without one: in a marquee or logo wall, the muted text tone (`variant="current"` under muted text); elsewhere the default text tone (`current`), then `monochrome`.

- **Don't:** a black mark where a colour version exists; a muted mark outside a marquee.
- **Do:** the colour version wherever it exists; the muted tone only in a strip of many marks.

**Why:** a mark in its own colour is how a brand is recognised; a strip mutes its marks so many logos read as one line of proof.

**Exceptions:** none. Every fallback is checked for contrast in both themes.

### SD-18 · Pick an illustration by what it draws, not by its name

Render the candidates (the docs site's illustration foundation, or the section's example) and look before assigning one. A name is not evidence of what an asset draws.

- **Don't:** an e-commerce band gets the scene whose name mentions retail, unrendered; it draws customer stacks.
- **Do:** the band gets the scene whose drawing shows a store, a cart and a product grid, and the report says it was checked by render.

**Why:** some names describe the use an asset was first made for, not what it shows; no lint or type check catches the wrong art.

**Exceptions:** none.

### SD-19 · A missing illustration is reported, not approximated

When no bank illustration shows the band's subject, the work stops and the gap is reported with the closest candidates. A stand-in goes on the page only when the person picks it, and stays listed as a stand-in until the bank has the right art. New art is added to the bank first, then used.

- **Don't:** the closest scene placed without a word, or a local file another page carries.
- **Do:** "the bank has no multi-tenant SaaS scene; closest: …", the person picks one, the report lists it as a stand-in.

**Why:** a silent stand-in hides a gap nobody files; a local copy breaks SD-13 and goes stale.

**Exceptions:** none.

### SD-20 · Illustrations side by side carry the same visual weight

Illustrations in one row or stack fill a similar share of their canvas, measured on the drawn content in the rendered page, not on the canvas size.

- **Don't:** three stacked bands, one drawing filling half its canvas, another most of it.
- **Do:** scenes whose drawings fill a similar share; when no fitting set matches, the report lists each share and the person decides.

**Why:** the eye compares neighbours; uneven fill reads as uneven importance or a layout bug.

**Exceptions:** none.

### Photography and generated art

A photo the site serves is warm, high-contrast and accented with the brand primary; blue, cyan, green and magenta are reduced or removed, or the photo is black and white. Art generated for the bank follows the same bias: the brand primary and accent scales and the neutrals, on the neutral background and surface tokens, never a background that lowers the logo's contrast. Generated art enters the bank (SD-19) before any page uses it.

### Defects in the bank go to Azion UI

A misleading asset name, a typo inside an artwork or a missing scene is an Azion UI defect: report it on the Azion UI repo, never work around it with a local copy or an edited file. Until the fix ships, SD-18 and SD-19 cover the page.

## Verify

Render the page at 390, 768, 1280 and 1440 px in the light and the dark theme (`/azion-ui-verify`) and read the DOM, not a screenshot by eye:

- Hero: SD-04, SD-05, SD-06, SD-07, SD-09.
- Frame: SD-01, SD-11, SD-15, SD-21.
- Page pattern and copy: SD-03, SD-16, SD-17, SD-22, SD-23, SD-24, SD-25.
- Assets: SD-13, SD-14, SD-18, SD-19, SD-20.

Report findings by rule ID, each with the width and theme where it shows. Copy and label findings go to the person to decide.
