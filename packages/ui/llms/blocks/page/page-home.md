# PageHome (`page/page-home`)

> The site home page as data: `SitePage` renders the page JSON `{ hero, sections }` in `sample.ts`, each entry `{ _id, props }` seeded from its section's site JSON. The opening is the centred screen hero with the client marquee; the column runs the platform grid, the solutions stack, the console showcase, the reach figures, the client quotes and the primary closing band. Compose it inside the `shell/shell-site` layout; the block takes the page JSON through `page`.

- Surface: site
- Source: `blocks/page/page-home/page-home.vue` in `@aziontech/ui`
- MCP: `get_block("page/page-home")`
- Components: `axurExtendedReversed`, `dafitiExtendedReversed`, `herosparkExtendedColor`, `magaluExtendedColor`, `placeholderImage`, `zoopExtendedColor`, [SitePage](../../components/site-page.md)
- Skills: `azion-ui-site-pages`

## Asked as

home page; site home; marketing home page; landing home; página inicial; home do site; azion.com home; homepage

The site's home page: what Azion is, the solutions, proof and the closing call to action. The whole page is data: one `SitePage` renders the page JSON the Azion site writes, `{ hero, sections }`, where each entry is `{ _id, props }` and `_id` is the section's name. Compose it as a route inside the `shell/shell-site` layout, which owns the bar, the footer and the single `<main>`.

## When to use

- The site's home page: what Azion is, the solutions, proof and the closing call to action.
- Starting the page for a new site or a demo: copy the block, then replace `sample.ts` with the page JSON from the content source.

## When not to use

- A page of another type: start from its own `page/*` block (the page → sections → example table is `contributing/docs/PATTERNS.md`).
- Product UI (console screens, sign-in, settings): rule `azion-ui-product-screens` and its blocks.
- A band that needs custom markup: no section covers it, so it becomes an Azion UI section first (SD-11); never hand-compose it in the page.

## Building blocks

### A. Page renderer — `SitePage` (required)

Takes the page JSON through the block's `page` prop and renders it: the opening entries full bleed in `hero`, the column entries in `sections`, a hatched gap before each column band (an entry's `gap` changes it) and the closing frame after the last. The page, in order:

1. `hero-section` `variant: 'center'` with the client marquee (`marqueeMarks`): Home and the product index are the only pages that open on the screen hero with the marquee (SD-06)
2. `capability-grid-section` — the platform in one grid
3. `media-split-stack-section` — the solutions, one band each
4. `console-showcase-section` — the console with its tabs
5. `stats-section` — the reach figures
6. `client-quotes-section` — the client quotes
7. `closing-call-to-action-section` `variant: 'primary'` — the closing band

Every entry was seeded verbatim from its section's `examples/<section>/site-*.json` (SD-02); the hero copy, where no example fits the page type, follows the action labels of SD-04.

## Do

- Keep the page as data: change an entry's `props`, add or remove entries; the renderer does the layout.
- Keep the section order of the page type (rule `azion-ui-site-pages`).
- Link a page the app does not serve to its absolute azion.com URL, as `sample.ts` does (`https://www.azion.com/en/...`, sign up `https://console.azion.com/signup/`); point a link at an in-app path only when the app serves that page.
- Import the logos and illustrations the data shows from `@aziontech/ui/assets/<file>`, as `sample.ts` does.

## Don't

- Don't wrap a section in your own padding, border or width, and don't put a `Spacer` between entries: `SitePage` lays the column.
- Don't place `SiteHeaderSection` or `SiteFooterSection` in the page JSON: `shell/shell-site` owns them.
- Don't copy root-relative `/marketing-components/…` or `/media/…` URLs from azion.com into the data.

## Copy

- Action labels come from the SD-04 list: Start for free, Docs, Talk to sales.
- Section copy is the marketing site's; it changes only when someone asks for a named band (SD-03).

## Accessibility

- The page has one `h1`, in the opening; every column band's headline is an `h2`.
- `SitePage` keeps one landmark per band; the layout owns the `<main>`.

## States

- Default: the sample page JSON, every section with content.
- A section entry whose content is missing renders nothing (each section renders nothing without its items), so the page closes up instead of drawing an empty band.

## Related

- `shell/shell-site` — the site layout this page renders inside.
- `page/page-home`, `page/page-pricing`, `page/page-product`, `page/page-blog`, `page/page-contact` — the other page compositions.
- Rule `azion-ui-site-pages` — the Web Design Guide (SD-01 to SD-25).

## Variants

- `Default` — primary (the files below)

Each variant is the same screen in another state: `get_block("page/page-home", { variant })`, or the file under `blocks/page/page-home/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add page/page-home`.

- `blocks/page/page-home/page-home.vue` (`Default`)
- `blocks/page/page-home/sample.ts`
