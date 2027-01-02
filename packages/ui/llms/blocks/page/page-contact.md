# PageContact (`page/page-contact`)

> The contact page of a site: the sales form first, then the other ways to reach the company and the questions people ask before they do. The page is data, passed in `page`, and the app sends the form. Use it inside `shell/shell-site`; for a support ticket in the console use `create/create-ticket`.

- Surface: site
- Source: `blocks/page/page-contact/page-contact.vue` in `@aziontech/ui`
- MCP: `get_block("page/page-contact")`
- Components: [SitePage](../../components/site-page.md)
- Skills: `azion-ui-site-pages`

## Asked as

contact page; contact sales page; talk to sales page; página de contato; fale conosco; lead form page; contact us

The contact page: the sales form, the other channels and the questions before getting in touch. The whole page is data: one `SitePage` renders the page JSON the Azion site writes, `{ hero, sections }`, where each entry is `{ _id, props }` and `_id` is the section's name. Compose it as a route inside the `shell/shell-site` layout, which owns the bar, the footer and the single `<main>`.

## When to use

- The contact page: the sales form, the other channels and the questions before getting in touch.
- Starting the page for a new site or a demo: copy the block, then replace `sample.ts` with the page JSON from the content source.

## When not to use

- A page of another type: start from its own `page/*` block (the `azion-ui-site-pages` rule lists the pages and their sections).
- Product UI (console screens, sign-in, settings): rule `azion-ui-product-screens` and its blocks.
- A band that needs custom markup: no section covers it, so it becomes an Azion UI section first (SD-11); never hand-compose it in the page.

## Building blocks

### A. Page renderer — `SitePage` (required)

Takes the page JSON through the block's `page` prop and renders it: the opening entries full bleed in `hero`, the column entries in `sections`, a hatched gap before each column band (an entry's `gap` changes it) and the closing frame after the last. The page, in order:

1. `hero-form-section`: the sales form beside the copy, the page's `h1`
2. `contact-hub-section`: the other ways to reach Azion
3. `faq-section`: questions before getting in touch

Every entry was seeded verbatim from its section's `examples/<section>/site-*.json` (SD-02); the hero copy, where no example fits the page type, follows the action labels of SD-04.

## Data

The site passes the page JSON it serves. With `page` left out the page is empty, never a sample; `variants/preview.vue` passes the page JSON of `sample.ts`.

| Prop | Type | What it does |
| --- | --- | --- |
| `page` | `SitePageProps` | The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the page is empty. |
| `loading` | `boolean` | The site is sending the form: bound onto the form entry as its `loading`. |
| `submitted` | `boolean` | The site sent the form: bound onto the form entry as its `submitted`. |
| `failed` | `boolean` | The site could not send the form: bound onto the form entry as its `failed`. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, payload)` | The form passed its own validation; the payload carries the entry (with its `submission`) and the values. |

## Do

- Keep the page as data: change an entry's `props`, add or remove entries; the renderer does the layout.
- Keep the section order of the page type (rule `azion-ui-site-pages`).
- Link a page the app does not serve to its absolute azion.com URL, as `sample.ts` does (`https://www.azion.com/en/...`, sign up `https://console.azion.com/signup/`); point a link at an in-app path only when the app serves that page.
- Import the logos and illustrations the data shows from `@aziontech/ui/assets/<file>`, as `sample.ts` does.
- `submit` is re-emitted from `SitePage`: post the values to the entry's `submission.endpoint` from the app, then set `loading`, `submitted` or `failed`.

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

- Default: the sample page JSON.
- Sending: `loading`: the form button shows its loading state and a second submit is ignored.
- Sent: `submitted`: the form gives way to its success message in the same footprint.
- Error: `failed`: the form's error message shows under the button; the form stays editable.

## Related

- `shell/shell-site`: the site layout this page renders inside.
- `page/page-home`, `page/page-pricing`, `page/page-product`, `page/page-blog`, `page/page-contact`: the other page compositions.
- Rule `azion-ui-site-pages`: the Web Design Guide (SD-01 to SD-25).

## Variants

- `Default` — primary (the files below)
- `Sending` — Use while the form is on its way: pass `loading`, and a second submit is ignored.
- `Sent` — Use once the form was received: pass `submitted`, and the success message takes the place of the form.
- `Error` — Use when the form could not be sent: pass `failed`; the message shows and the form keeps what was typed.

Each variant is the same screen in another state: `get_block("page/page-contact", { variant })`, or the file under `blocks/page/page-contact/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add page/page-contact`, or read every file on [page-contact/code.md](page-contact/code.md).

- `blocks/page/page-contact/page-contact.vue` (`Default`)
- `blocks/page/page-contact/sample.ts`
