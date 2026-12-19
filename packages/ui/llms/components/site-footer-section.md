---
title: "Site Footer Section"
description: "The footer under every marketing page: the link columns, then the social row beside the status indicator and the language select."
import: "@aziontech/ui/site-footer-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/site-footer-section
md_url: https://design.azion.run/components/site-footer-section.md
json_url: https://design.azion.run/components/site-footer-section.json
---

# Site Footer Section

> The footer under every marketing page: the link columns, then the social row beside the status indicator and the language select. It is a page section: the site places it from a `{ _id: 'site-footer-section', props }` entry and binds `props` straight onto it, and it composes `footer`, `brand`, `icon-button`, `status-indicator` and `language-select`.

- Import: `import SiteFooterSection from '@aziontech/ui/site-footer-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [site-footer-section.json](site-footer-section.json)

The bottom bar is one row, as azion.com draws it: the Azion mark (the footer's `brand` slot) and the small social icon buttons at the start, the status indicator (`status`) and the compact language switcher, a `LanguageSelect` with `variant="ghost"` (round flag and country code, `language`), at the end; below `md` it stacks, the mark and icons over the status and language. In the `site` placement the footer spans the page like `site-header-section`, opening on a full-width rule with a corner mark at each end, with no side rules. The layout is CSS only, so the server HTML and the hydrated page are the same tree. The language select keeps its own value unless the page binds `v-model:language`; its options are BCP 47 tags (`EN`, `PT-BR`, `ES`), each shown with its round flag and its name in its own language.

## Usage

```vue
<script setup>
  import SiteFooterSection from '@aziontech/ui/site-footer-section'
</script>

<template>
  <SiteFooterSection
    variant="site"
    home="/"
    :columns="[{ title: 'Products', links: [{ label: 'Functions', href: '/products/functions' }] }]"
    :socials="[
      { icon: 'az az-github', label: 'Azion on GitHub', href: 'https://github.com/aziontech' }
    ]"
    status-label="All systems operational"
    status-severity="success"
    :languages="['EN', 'PT-BR', 'ES']"
  />
</template>
```

## When to use

- Use SiteFooterSection for the marketing site footer from page JSON.
- Rendering page JSON, or you need a whole band with no custom content: the section (`site-footer-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`footer`).
- As the last block of every marketing page.

## When not to use

- Inside the product console or the docs: compose `footer` directly.
- For a closing ask above the footer: use `closing-call-to-action-section`.

## Do

- **Do** render it as the last child of the page shell, as is: in `site` it draws its own full-width top rule with its corner marks.
- **Don't** wrap it in a bordered or padded `div` (`border-t`, `py-*`): the rules double.
- Use `variant: 'site'` under a marketing page, so the footer spans the page like its header and opens on its own rule; the page above must not draw a bottom rule of its own.
- Keep four link columns so the grid fills at `md`.
- Set `target: '_blank'` on a link that leaves azion.com (Community, Status): it opens in a new tab, draws the external-link glyph after the label and tells assistive tech it opens a new tab. Never add the glyph yourself.
- Give every social link a `label` that names the network, since the button shows only the glyph.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [footer](footer.md): the composition footer this section fills.
- [closing-call-to-action-section](closing-call-to-action-section.md): the band that sits right above it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'content' \| 'site'` | `'site'` | Where the footer sits: `site` spans the page like the site header under its own top rule, `content` runs the bands full bleed under a hairline. |
| `ariaLabel` | `string` | `''` | Accessible name of the footer landmark. Empty uses the locale catalog (`Footer`). |
| `home` | `string` | `''` | Destination of the Azion mark; the mark is not rendered when empty. |
| `homeAriaLabel` | `string` | `''` | Accessible name of the Azion mark link. Empty uses the locale catalog (`Azion home`). |
| `columns` | `SiteFooterSectionColumn[]` | `[]` | The link columns, in order; each is `{ title, links }` where every link is `{ label, href, target? }`; a `_blank` link opens in a new tab and closes on the external-link glyph. |
| `socials` | `SiteFooterSectionSocial[]` | `[]` | The profile icon buttons, in order; each is `{ icon, label, href }` where `label` names the button for assistive tech. They open in a new tab, and each name ends with the `common.newTab` notice. |
| `statusLabel` | `string` | `''` | Line of the system status indicator; the indicator is not rendered when empty. |
| `statusSeverity` | `StatusIndicatorSeverity` | `undefined` | The live system status, drawn as a coloured dot beside `statusLabel`. Omitted, the line shows a neutral glyph and claims no status. |
| `languages` | `string[]` | `[]` | BCP 47 tags of the languages offered (`EN`, `PT-BR`, `ES`); each shows its round flag and its name in its own language, and the first one is selected until `v-model:language` holds another. The language select is not rendered when empty. |
| `languageAriaLabel` | `string` | `''` | Accessible name of the language select, also its placeholder. Empty uses the locale catalog (`Language`). |

Two-way values (`v-model:language`) are in [v-model](#v-model).

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:language` | `string` | `''` | `update:language` | The chosen option of the language select, one of `languages`. Empty shows the first option; choosing one emits it, so the page can switch its locale. Unbound, the select keeps its value locally. |

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop on the footer
- The Azion mark opens the bottom bar at every width, in the footer's `brand` slot
- The status indicator sits in the footer's `status` slot and the language select in its `language` slot; below `md` they share the bottom bar at its two ends, from `md` they sit side by side at its end
- The social buttons are small icon buttons
- The status indicator, the language select and the Azion mark each render only when their prop is set
- The status line draws its coloured dot only when `statusSeverity` is set (the page knows the live status); without it the line leads with a neutral pulse glyph in `var(--text-muted)` and claims no status, never a hard-wired green (as `contact-hub-section`)
- A link whose `target` is `_blank` sets `rel="noopener noreferrer"` and `data-external`, draws the `az az-external-link` glyph after its label in the label's own colour (hidden from assistive tech) and appends the catalog's “(opens in a new tab)” as screen-reader text
- Server render and hydration: one mark, placed by CSS only, so the server HTML, the first client render and every later render are the same tree, nothing moves on mount.

## Accessibility

- Keyboard map: `Tab` moves through the column links, the mark, the social buttons and the language select; the select opens with `Enter` / `Space` and moves with the arrows, owned by `language-select`.
- ARIA: the `footer` is the `contentinfo` landmark named by `ariaLabel`; each column is titled; the mark link is named by `homeAriaLabel`, each social button by its `label`, the select by `languageAriaLabel`; an external link's name ends with “(opens in a new tab)” from the locale catalog.

## Right-to-left

- Icons: the external-link glyph, the social glyphs and the language flags are not mirrored.

## Responsive

- Container queries: none; the bottom bar switches at the `md` viewport breakpoint.
- Narrow (below `md`, 768 px; the footer reads the viewport, not its container): the bottom bar stacks (the Azion mark and the social icons first, then the status indicator and the language select at its two ends) and the columns fold to two as `footer` lays them out.
- Touch: the small social buttons (28 px) and the select follow `icon-button` and `language-select`; the column links (26 px apart) and the Azion mark link (16 px tall, clear of the social buttons) are smaller than 24 px and rely on the WCAG 2.5.8 spacing exception; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `siteFooterSection.label` | Footer | `ariaLabel` |
| `siteFooterSection.home` | Azion home | `homeAriaLabel` |
| `siteFooterSection.language` | Language | `languageAriaLabel` |
| `common.newTab` | (opens in a new tab) | — |

- Formatting: none; link labels, the status line and the language options are the page's own text.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `site`, the default, for the footer of a marketing page: it spans the page like the site header under its own top rule, with four link columns, the social row, the status line and the language select. `statusSeverity` colours the status dot; without it the line claims no status. Clear `home` to drop the Azion mark, `statusLabel` to drop the status line, or `languages` to drop the select.

File: `examples/site-footer-section/default.vue`

#### Content

Use `content` when the footer sits inside the page's content frame instead of spanning the page: the bands run full bleed under a hairline, and the footer draws no top rule of its own.

File: `examples/site-footer-section/content.vue`

### Behavior

#### Language

Bind `v-model:language` when the site switches its locale from the footer: the page seeds `PT-BR`, and choosing another option updates the line under the footer, where a site would switch its locale.

File: `examples/site-footer-section/language.vue`
