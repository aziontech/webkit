# Site pages (Web Design Guide): Composition and frame

> Part of [Site pages (Web Design Guide)](../site-pages.md).

## SD-01 · Sections come only from the Azion UI page sections

Every band on a page is an Azion UI page section (`list_components` with category `section`, or `llms/components/*-section.md`), in a `variant` its spec documents.

- **Don't:** a plan matrix drawn from `Table` and `Card` in the page file; a hero `variant` its spec does not list.
- **Do:** `plan-comparison-section`; a `variant` from `hero-section`'s Props table.

**Why:** a band outside this catalog has no reviewed layout, content shape or accessibility, and nobody else can find it. Hand-built pages are SD-11.

## SD-02 · A page starts from the section's own site JSON

A new page or band is seeded verbatim from the section's site JSON example (`examples/<name>/site-*.json`, printed in the component's docs page and its `llms` page), so it opens on reviewed copy and bank assets. A whole Home, pricing, product, blog list or contact page starts from its page block (`page/page-home`, `page/page-pricing`, `page/page-product`, `page/page-blog`, `page/page-contact`), whose `sample.ts` holds those entries in the page type's order.

- **Don't:** a new band opens with "Your headline here" and a stock photo.
- **Do:** the band opens with the title, description, actions and assets of the picked layout's site JSON example; copy changes afterwards only on request (SD-03).

**Why:** the example is already reviewed for voice, facts and assets; placeholder copy reaches production.

## SD-11 · A band no section covers becomes a section first

A page is `SitePage` (or the sections in the site column) and nothing else. A band no section covers is added to Azion UI as a section first (`/azion-ui-adoption`, "file the gap upstream"), then placed like any other.

- **Don't:** a page renders `SitePage` and hand-builds one more band below it.
- **Do:** the band is built and released as an Azion UI section, then listed in the page JSON.

**Why:** a hand-built band skips the review, drifts from the system and cannot be reused.

**Exceptions:** pages that are tools, not landing pages, stay hand-built: the careers page, the success-case library and the hero gallery.

## SD-12 · Creative pages keep the content base

A campaign or other creative page may arrange sections in its own order, but keeps the sources: facts from the knowledge base (SD-16), labels from SD-04, assets from the bank (SD-13).

- **Don't:** stock photography, a claim with no source, a label invented for the campaign.
- **Do:** sections in the campaign's own order with bank assets, sourced claims and listed labels; art the bank lacks is reported (SD-19), not drawn.

**Why:** a creative page is free in its composition, not in its sources.

## SD-15 · The page speaks the project language

Colours, type, spacing and motion come from `@aziontech/theme` tokens (rule `azion-ui-tokens`). Each edge of the frame has one owner, the page has one `h1` (the hero's), the hero and the first band sit on one vertical, and no rule sits on the window edge.

- **Don't:** a band's top rule under the bottom rule of the band above; a second `h1`; a hex colour.
- **Do:** each edge drawn once by the band that owns it, the only `h1` in the hero, every value a token.

**Why:** the framed column makes the site read as one system; a doubled rule or a raw colour shows on every screen.

## SD-21 · A framed box checks its containers before drawing its edges

`RegistrationFrame` draws, by default, a rule on each edge (`borders="all"`) and a registration mark in each corner (`marks="all"`). Before placing one, check the section, the grid cell, the card and any frame it sits in or against, and leave every edge one of them draws to it (`flush`, or `borders` without that side). Only the rules are deduplicated; the four corner marks stay.

- **Don't:** a frame with every edge on inside a section that draws its own frame, so the rules show twice; two frames side by side each drawing the shared edge.
- **Do:** `flush` on the inner frame for the sides its section draws; in a row, the shared edge goes to one neighbour (`flush="start"`).

**Why:** the frame cannot see its containers; at its default inside another frame it doubles the hairline, which reads as a rendering bug.

Turning a corner mark off is a design decision for the section, not a fix for a doubled rule.
