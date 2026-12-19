# Site pages (Web Design Guide): Composition and frame

> Part of [Site pages (Web Design Guide)](../site-pages.md).

## SD-01 · Sections come only from the Azion UI page sections

Every band on a page is an Azion UI page section (`list_components` with category `sections`, or `llms/components/*-section.md`), in a `variant` its spec documents.

- **Don't:** a pricing page draws a plan matrix from `Table` and `Card` in the page file; a hero uses a `variant` value its spec does not list.
- **Do:** the matrix is `plan-comparison-section`; the hero's `variant` is one of the values in `hero-section`'s Props table.

**Why:** the sections are the reviewed catalog of the design. A band outside it has no reviewed layout, content shape or accessibility, and nobody else can find it.

**Exceptions:** none. Hand-built pages are covered by SD-11.

## SD-02 · A page starts from the section's own site JSON

A new page or band is seeded verbatim from the section's site JSON example (`examples/<name>/site-*.json`, printed in the component's docs page and its `llms` page), so it opens on reviewed Azion copy and bank assets, never on placeholder copy. A whole Home, pricing, product, blog list or contact page starts from its page block (`page/page-home`, `page/page-pricing`, `page/page-product`, `page/page-blog`, `page/page-contact`), whose `sample.ts` is those site JSON entries already in the page type's order.

- **Don't:** a new band opens with "Your headline here" and a stock photo, to fill in later.
- **Do:** the band opens with the title, description, actions and assets of the site JSON example of the layout picked; copy changes afterwards only on request (SD-03).

**Why:** the example is already reviewed for voice, facts and assets. Placeholder copy reaches production more often than anyone plans.

**Exceptions:** none.

## SD-11 · A band no section covers becomes a section first

A page is `SitePage` (or the sections in the site column) and nothing else. A band no section covers is added to Azion UI as a section first (`/azion-ui-adoption`, "file the gap upstream"), then placed like any other.

- **Don't:** a page renders `SitePage` and hand-builds one more band in its own markup below.
- **Do:** the band is specified and built as an Azion UI section, released, and listed in the page JSON.

**Why:** a hand-built band skips the review, drifts from the system and cannot be reused on the next page.

**Exceptions:** pages that are tools rather than landing pages stay hand-built on purpose: the careers page, the success-case library and the hero gallery.

## SD-12 · Creative pages keep the content base

A campaign or other creative page may arrange sections in its own order, but keeps the sources: facts from the knowledge base (SD-16), labels from SD-04, assets from the bank (SD-13).

- **Don't:** a campaign page uses stock photography, a claim with no source and a label invented for the campaign.
- **Do:** the campaign arranges sections in its own order with bank assets, sourced claims and listed labels; art the bank lacks is reported (SD-19), not drawn.

**Why:** a creative page is still an Azion page. Its freedom is in the composition, not in the sources.

**Exceptions:** none.

## SD-15 · The page speaks the project language

Colours, type, spacing and motion come from `@aziontech/theme` tokens (rule `azion-ui-tokens`). Each edge of the frame has one owner, the page has one `h1` (the hero's), the hero and the first band sit on one vertical, and no rule sits on the window edge.

- **Don't:** a band draws its own top rule under the bottom rule of the band above it; a section adds a second `h1`; a colour is typed as a hex value.
- **Do:** each edge is drawn once by the band that owns it, the hero carries the only `h1`, every value is a token.

**Why:** the framed column is what makes the site read as one system. A doubled rule or a raw colour shows on every screen it reaches.

**Exceptions:** none.

## SD-21 · A framed box checks its containers before drawing its edges

`RegistrationFrame` draws, by default, a rule on each edge (`borders="all"`) and a registration mark in each corner (`marks="all"`). Before placing one, check the section, the grid cell, the card and any frame it sits in or against, and hand every edge one of them already draws to that owner (`flush`, or `borders` without that side). Only the rules are deduplicated; the four corner marks stay.

- **Don't:** a frame inside a section that already draws its frame, every edge left on, so the left, right and bottom rules show twice; two frames side by side each drawing the shared edge.
- **Do:** the inner frame takes `flush` for the sides its section draws; frames in a row hand the shared edge to one neighbour (`flush="start"`); every frame keeps its corner marks.

**Why:** the frame cannot see its containers. Left at its default inside another frame it doubles the hairline, which reads as a rendering bug at every width.

**Exceptions:** none. Turning a corner mark off is a design decision for the section, not a fix for a doubled rule.
