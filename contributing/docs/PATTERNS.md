# Site page patterns — page → sections → example

A marketing page is data: `SitePage` renders `{ hero, sections }`, one `{ _id, props }` entry per
band. Each page type with a ready-made composition has a block in `packages/ui/blocks/page/`
(surface `site`), and each block's `sample.ts` is built from the sections' own site JSON examples
(rule `azion-ui-site-pages`, SD-02). The demos render every block under `/site/...`
(`apps/demos/src/routes/site.ts`), and `apps/visual/tests/site-demos.spec.ts` tests each route.

Which hero each page type opens with and what it never takes is the table in
[`SECTIONS.md`](./SECTIONS.md) § Pages and their sections; the product pattern is SD-22. This file
is the map from a page to the bands it runs and the example each band is seeded from.

## Pages with a block

| Page (block, demo route)                                            | Band       | Section (`_id`)                                       | Seeded from (`packages/ui/examples/…`)             |
| ------------------------------------------------------------------- | ---------- | ----------------------------------------------------- | -------------------------------------------------- |
| Home (`page/page-home`, `/site`)                                    | opening    | `hero-section` `center` with the client marquee       | `hero-section/site-centered-carousel.json`         |
|                                                                     | 1          | `capability-grid-section`                             | `capability-grid-section/site-default.json`        |
|                                                                     | 2          | `media-split-stack-section`                           | `media-split-stack-section/site-solutions.json`    |
|                                                                     | 3          | `console-showcase-section`                            | `console-showcase-section/site-default.json`       |
|                                                                     | 4          | `stats-section`                                       | `stats-section/site-reach.json`                    |
|                                                                     | 5          | `client-quotes-section`                               | `client-quotes-section/site-default.json`          |
|                                                                     | closing    | `closing-call-to-action-section` `primary`            | `closing-call-to-action-section/site-primary.json` |
| Pricing (`page/page-pricing`, `/site/pricing`)                      | opening    | `hero-section` `title-band` (page copy, SD-04 labels) | —                                                  |
|                                                                     | 1          | `pricing-plans-section`, `gap: 'none'` (SD-05)        | `pricing-plans-section/site-plans.json`            |
|                                                                     | 2          | `plan-comparison-section`                             | `plan-comparison-section/site-plan-matrix.json`    |
|                                                                     | 3          | `faq-section`                                         | `faq-section/site-plain.json`                      |
|                                                                     | closing    | `closing-call-to-action-section` `primary`            | `closing-call-to-action-section/site-primary.json` |
| Product (`page/page-product`, `/site/products/sql-database`), SD-22 | opening    | `hero-section` `title-band` `large`                   | the hero of `site-page/default.vue` (SQL Database) |
|                                                                     | highlights | `capability-grid-section`, `gap: 'none'`              | `capability-grid-section/site-default.json`        |
|                                                                     | features   | `feature-widgets-section`                             | `feature-widgets-section/site-default.json`        |
|                                                                     | use cases  | `customer-use-cases-section`                          | `customer-use-cases-section/site-default.json`     |
|                                                                     | code       | `feature-scroll-section`                              | `feature-scroll-section/site-code.json`            |
|                                                                     | quotes     | `client-quotes-section`                               | `client-quotes-section/site-default.json`          |
|                                                                     | FAQ        | `faq-section`                                         | `faq-section/site-plain.json`                      |
|                                                                     | closing    | `closing-call-to-action-section` `primary`            | `closing-call-to-action-section/site-primary.json` |
| Blog list (`page/page-blog`, `/site/blog`)                          | opening    | `hero-section` `title-band` `medium`                  | —                                                  |
|                                                                     | 1          | `article-highlight-section`, `gap: 'small'`           | `article-highlight-section/site-featured.json`     |
|                                                                     | 2          | `article-index-section` (category filter, Load more)  | `article-index-section/site-all-articles.json`     |
|                                                                     | closing    | `newsletter-section` (closes on its own frame)        | `newsletter-section/site-default.json`             |
| Contact (`page/page-contact`, `/site/contact`)                      | opening    | `hero-form-section` (emits `submit`)                  | `hero-form-section/site-contact-split.json`        |
|                                                                     | 1          | `contact-hub-section`                                 | `contact-hub-section/site-default.json`            |
|                                                                     | 2          | `faq-section`                                         | `faq-section/site-with-link.json`                  |

Root-relative site URLs in an example (`/marketing-components/…`, `/media/…`) become imports in
`sample.ts`: a bank file from `src/assets/site-assets.json` when it maps one, otherwise
`@aziontech/ui/assets/placeholder-image.svg` (photos and covers are the site's content).

## Page types without a block

Compose these from the sections in the `SECTIONS.md` table; a band with no section becomes a
section first (SD-11).

| Page type                                                | Opening                      | Bands it is known for                                             |
| -------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| Product index                                            | `hero-section` `center`      | `platform-directory-section`                                      |
| Solution hubs and landing pages (SD-23)                  | `hero-section` `title-band`  | `capability-grid-section` with an `href` per item                 |
| Compliance, Recognitions, Support, Careers, Resource Hub | `hero-section` `center-band` | Support: `plan-comparison-section`; Careers: `steps-list-section` |
| Campaign landing                                         | `hero-form-section`          | `stats-section`, `client-quotes-section`                          |
| Customer story, article                                  | `hero-section` `title-band`  | `article-body-section`, `article-cards-section`                   |

## Changing a page block

A page block is the page JSON plus one `SitePage`; change it like any block (`block.json`,
`guidelines.md`, `pnpm --filter @aziontech/ui build:catalog`), then copy it again into the demos
with `node ../../packages/ui/src/cli/cli.js add page/page-<type> --dest src/blocks` from
`apps/demos`, and keep this table and the visual test in step.
