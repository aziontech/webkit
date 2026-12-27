# Site pages (Web Design Guide): Assets

> Part of [Site pages (Web Design Guide)](../site-pages.md).

The bank is what Azion UI ships: the marks, badges and illustrations under `@aziontech/ui/assets/<file>`, the illustration and scene names the sections take (`llms/foundations/illustrations.md`, MCP `list_assets`) and the icons of `@aziontech/icons`.

## SD-13 · Assets come from the Azion UI asset bank

Logos, icons, illustrations and diagrams come from the bank in their approved variants. No remote image URL and no local copy.

- **Don't:** a logo from an azion.com URL, or an SVG pasted into the page's folder.
- **Do:** `import zoop from '@aziontech/ui/assets/zoop-extended-color.svg'` as the item's `logo`; an illustration named from the registry.

**Why:** the bank holds each approved asset with its light and dark variants; a copied or remote file goes stale and breaks the dark theme.

**Exceptions:** blog and case-study covers are CMS content, not design assets: the site serves them (rule `azion-ui-sections`).

## SD-14 · Brand marks in colour first

A brand mark uses its colour version (`ThirdPartyLogo` `variant="color"`). Without one, a marquee or logo wall takes the muted text tone (`variant="current"` under muted text), anywhere else the default text tone (`current`), then `monochrome`.

- **Don't:** a black mark where a colour version exists; a muted mark outside a marquee.
- **Do:** the colour version; the muted tone only in a strip.

**Why:** a brand is recognised by its own colour; a strip mutes its marks so many logos read as one line of proof. Every fallback is checked for contrast in both themes.

## SD-18 · Pick an illustration by what it draws, not by its name

Render the candidates (the docs site's illustration foundation, or the section's example) and look before assigning one.

- **Don't:** an e-commerce band gets the scene named after retail, unrendered; it draws customer stacks.
- **Do:** it gets the scene that draws a store, a cart and a product grid, and the report says it was checked by render.

**Why:** some names describe the use an asset was first made for, not what it draws, and no lint or type check catches the wrong art.

## SD-19 · A missing illustration is reported, not approximated

When no bank illustration shows the band's subject, the work stops and the gap is reported with the closest candidates. A stand-in goes on the page only when the person picks it, and stays listed as one until the bank has the right art. New art enters the bank first, then a page.

- **Don't:** the closest scene placed without a word, or a local file from another page.
- **Do:** "the bank has no multi-tenant SaaS scene; closest: …", the person picks one, the report lists it.

**Why:** a silent stand-in hides a gap nobody files.

## SD-20 · Illustrations side by side carry the same visual weight

Illustrations in one row or stack fill a similar share of their canvas, measured on the content drawn in the rendered page.

- **Don't:** three stacked bands, one drawing filling half its canvas, another most of it.
- **Do:** drawings with a similar share; when no fitting set matches, the report lists each share and the person decides.

**Why:** uneven fill between neighbours reads as uneven importance or a layout bug.

## Photography and generated art

A photo the site serves is warm, high-contrast and accented with the brand primary, with blue, cyan, green and magenta reduced or removed, or it is black and white. Generated art has the same bias: the brand primary and accent scales and the neutrals, on the neutral background and surface tokens, never a background that lowers the logo's contrast. It enters the bank (SD-19) before any page uses it.

## Defects in the bank go to Azion UI

Report a misleading asset name, a typo inside an artwork or a missing scene on the Azion UI repo; never work around it with a local copy or an edited file. Until the fix ships, SD-18 and SD-19 cover the page.
