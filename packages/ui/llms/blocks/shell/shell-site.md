# ShellSite (`shell/shell-site`)

> The website shell: `SiteLayout` composed once in the app around RouterView, so the chrome is never rebuilt per page. The navigation is the SiteHeaderSection data (the azion.com mega-menus, Pricing, Contact, Login and Start for free, every item with its `href`) in `navigation`, and the footer is the SiteFooterSection data (`variant: 'site'`, columns, socials, status line, languages) in `footer`; the layout paints the canvas, owns the single `<main>`, and opens a ⌘K / Ctrl K Command palette that lists every navigation destination. Every page is only its sections in the default slot: one `Hero` band opening the page, then every section stacked inside one framed `Container max-width="site"` separated by hatched `Spacer`s, ending on a closing frame that draws no rule of its own, so the SiteFooterSection's full-width top rule, with its corner marks, closes the page frame. The hero and the sections resolve to the site measure, which is the only reason the side rules running down the page are continuous; the footer spans the page like the bar. Built from `SiteLayout`, `Hero`, `Button`, `Container`, `Spacer`, `Module`, `RegistrationFrame`, `Stats` and `Texture`. The full mega-menus and the navigation sheet are documented on the SiteHeaderSection component page (Marketing › Website › Website sections).

- Surface: site
- Source: `blocks/shell/shell-site/shell-site.vue` in `@aziontech/ui`
- MCP: `get_block("shell/shell-site")`
- Components: [Button](../../components/button.md), [Container](../../components/container.md), [Hero](../../components/hero.md), [Module](../../components/module.md), [RegistrationFrame](../../components/registration-frame.md), [SiteLayout](../../components/site-layout.md), [Spacer](../../components/spacer.md), [Stats](../../components/stats.md), [Texture](../../components/texture.md)
- Skills: `azion-ui-layout`

## Asked as

site shell; marketing site layout; landing page layout; website layout; marketing page frame; layout do site; estrutura do site; página de marketing; website shell; marketing site shell; site layout component; SiteLayout; layout do site com SiteHeaderSection

The marketing shell: one continuous frame: the site bar, a hero band that states the offer and the two next steps, every section stacked inside one framed container separated by hatched gaps, and the site footer closing the frame. The chrome is `SiteLayout`, composed once in the app around `RouterView` with the `SiteHeaderSection` and `SiteFooterSection` data; each page is only its sections, in the layout's slot.

## When to use

- Product, solution, company and landing pages on the public site.

## When not to use

- Documentation: `shell/shell-docs`. Product UI: `shell/shell-console`.
- A one-off campaign page with no site navigation: render its sections on their own.

## Building blocks

### A. Site chrome — `SiteLayout` (required)

Composed once in the app's root around `RouterView`. `navigation` is the `SiteHeaderSection` data (menus, Pricing link, Contact, Login, Start for free) with an `href` on every item, so each one is also a palette destination; `footer` is the `SiteFooterSection` data with `variant: 'site'` (columns, socials, status line, languages). It owns the bar, the single `<main>`, the footer, the ⌘K / Ctrl K search palette and the canvas paint. The block takes both through its own `navigation` and `footer` props (`ShellSiteProps` is exported from `shell-site.vue`); left out, the azion.com data in `sample.ts` renders. Its default slot is the page's sections (`<RouterView />` in the app); left empty, a sample landing page (hero, figures, closing frame) stands in.

### B. Opening band — `Hero` (required)

`variant="band"`, `size="large"`, `max-width="site"`; `Hero.Title` carries the eyebrow, title, description and the two actions, centred.

### C. Actions — `Button` (required)

The hero's primary and outlined large buttons, worded like the bar's actions.

### D. Frame — `Container` (required)

`max-width="site"`; every section after the hero stacks inside it.

### E. Separator — `Spacer` (required)

`hatch` between sections. Use it instead of margins.

### F. Section — `Module` (required)

One per section; here unpadded and undivided around a framed figure row.

### G. Framed area — `RegistrationFrame` (required)

Draws borders and corner marks; the closing frame uses `borders="none"` so it draws no rule of its own and hands the corner to the footer. It follows the last section with no `Spacer` before it: its fill is the one band between the last section and the footer. When the page ends on a closing section (`ClosingCallToActionSection`, `NewsletterSection`, or `TemplateGallerySection` with `closing`), drop both the trailing `Spacer` and this closing frame: the section draws its own, and a second one doubles the close (`azion-ui/no-gap-after-closing-section`).

### H. Figures — `Stats` (optional)

A row of headline figures inside a `RegistrationFrame`.

### I. Texture — `Texture` (optional)

`variant="lines"`, the decorative fill of the closing frame.

## Do

- Compose `SiteLayout` once, in the app's root, and render each route's sections in its default slot.
- Set `data-theme="dark"` on `<html>` (in `index.html`) for the dark site, so the layout, the teleported mega-menus and the palette all resolve the dark tokens.
- Keep every band on the site measure; one off-measure section breaks the side rules.
- Give every navigation item an `href`; add extra palette groups (articles, docs results) in the `search` slot.
- Link every item the app does not serve to its absolute azion.com URL, as `sample.ts` does; an app that serves some pages itself (pricing, blog, contact, a product) passes `navigation` and `footer` with its own paths for those items.
- Separate sections with `Spacer`, not with spacing utilities.
- Keep one primary action per band.

## Don't

- Never add `SiteHeaderSection`, `SiteFooterSection`, `AppHeader` or `Footer` to a page; the layout already renders them.
- Never render a second `<main>`; the layout owns the landmark.
- Don't wrap the layout's slot content in a border, padding or `max-w-*` of its own.
- Don't nest a second `Container`.
- Don't put interactive content inside `Texture`; it is decoration.

## Copy

- **Translate or reword through `labels`:** every string lives in `site-copy.ts`; pass `labels` with any key (`{ startForFree: 'Comece grátis' }`) to replace it.
- **Hero title:** the outcome in sentence case, under ten words. **Eyebrow:** the product name: `Functions`.
- **Hero actions:** match the bar's wording and capitalization (`Start for free`, `Talk to sales`).
- **Figures:** a number and a short noun phrase.
- **Palette placeholder:** `Search azion.com`.

## Accessibility

- Landmarks come from the layout: the bar is the banner named "Azion", the page is its single `main`, the footer is the `contentinfo`.
- One `h1` (the hero title) per page; sections use `h2`.
- ⌘K / Ctrl K opens the palette; `Escape` closes it and returns focus to the bar's search button.
- The sticky bar must not cover anchor targets; scroll with an offset.
- Decorative textures and hatches are hidden from assistive technology.

## States

- Default: the page with the palette closed; the palette opens from the bar's search button or ⌘K / Ctrl K, and the bar's mega-menus and sheet own their states.

## Related

- `shell/shell-console`: the signed-in counterpart, on `ConsoleLayout`.
- `shell/shell-docs`: the docs counterpart, shares the footer anatomy in its `content` placement.

## Variants

- `Default` — primary (the files below)

Each variant is the same screen in another state: `get_block("shell/shell-site", { variant })`, or the file under `blocks/shell/shell-site/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add shell/shell-site`, or read every file on [shell-site/code.md](shell-site/code.md).

- `blocks/shell/shell-site/shell-site.vue` (`Default`)
- `blocks/shell/shell-site/sample.ts`
- `blocks/shell/shell-site/site-copy.ts`
