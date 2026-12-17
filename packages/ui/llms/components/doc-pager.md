# Doc Pager

> The compact previous / next pair for the header of a documentation page: two outline arrow buttons that sit on the title's line, each a link to the neighbouring page, each with a tooltip naming the destination. A side with no neighbour stays in place as a disabled arrow that says why, so the arrows never shift between pages. It is the header companion of `DocPreviousNext`, which closes the page with the destination titles written out (decision OD-1217-9).

- Import: `import DocPager from '@aziontech/ui/doc-pager'`
- Category: docs · Surface: docs · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [doc-pager.json](doc-pager.json)

## When to use

- In the `actions` slot of `DocPageHeader`, to step to the previous or next page of a docs section without scrolling to the foot of the page.
- On a component, block or reference page that sits in an ordered list (a sidebar group), where the neighbours are known.
- Next to a page title in any docs header that must keep the title and the arrows on one line, phone included.

## Do

- Pass the same `previous` and `next` objects to DocPager in the header and to `DocPreviousNext` at the foot, so both point at the same pages.
- Pass the destination's real title in `label`; it fills the accessible name and the tooltip (`Previous: <title>` / `Next: <title>`).
- To reword the arrows' names, pass `previousAriaLabel` / `nextAriaLabel` with a `{title}` placeholder; `previousLabel` / `nextLabel` on `DocPreviousNext` are its visible eyebrows, a different concept.
- Leave a side `null` at the ends of a list rather than looping around; the arrow stays in place, disabled, with its reason.
- Handle `navigate` when the app routes client-side; the `href` keeps the link real for everyone else.
- Do not add `rtl:rotate-180` or a mirror class to the arrows: the stylesheet already mirrors them in right-to-left.

## Don’t

- At the foot of a page, where the reader has finished and wants to see the next title: use `DocPreviousNext`.
- To page through rows of a data set: use `Pagination`, which owns a page number and a total.
- To move between the steps of a task or a form: use `Stepper` or `Wizard`.
- On a page with no reading order (a landing page, a search result): leave the header without arrows.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocPreviousNext`: the pair at the foot of the page, with eyebrows and the destination titles shown; DocPager is its compact companion for the header and takes the same `DocPreviousNextLink` objects.
- `DocPageHeader`: the header whose `actions` slot holds DocPager on the title's line.
- `IconButton`: each arrow; DocPager fixes it to `variant="outline"`, `size="medium"`.
- `Tooltip`: names the destination of each enabled arrow on hover and focus.
- `Pagination`: the data counterpart, numbered pages over a collection.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `previous` | `DocPreviousNextLink \| null` | `null` | false | The page before this one; `null` renders the previous arrow disabled. |
| `next` | `DocPreviousNextLink \| null` | `null` | false | The page after this one; `null` renders the next arrow disabled. |
| `previousAriaLabel` | `string` | `''` | false | Accessible name and tooltip of the previous arrow; `{title}` is filled with the destination title. Empty uses the catalog (`Previous: {title}`). |
| `nextAriaLabel` | `string` | `''` | false | Accessible name and tooltip of the next arrow; `{title}` is filled with the destination title. Empty uses the catalog (`Next: {title}`). |
| `ariaLabel` | `string` | `''` | false | Accessible name of the `nav` landmark; write it as the aria-label attribute. Empty uses the catalog (`Previous and next pages`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, page: DocPreviousNextLink)` | Fired when an enabled arrow is activated; `page` is the side that was clicked. Event first, per `event-payloads.md`. Never fired by a disabled arrow. |

## States

- Visual states of each arrow come from `IconButton`: `default`, `hover`, `active`, `focus-visible`, `disabled`.
- A side with no neighbour (`null`) renders a disabled `IconButton` with `disabledReason` (`No previous page` / `No next page`): it stays focusable (`aria-disabled`), keeps its place and size, carries no tooltip and no `href`, and emits nothing.
- The pair never shrinks or wraps: the root is `inline-flex shrink-0` with a fixed `--spacing-sm` gap, so a title beside it gives way first.
- No `data-*` state on the root: the component holds no state of its own. Not applicable: `loading`, `empty`, `error`, `open`/`closed` (each `Tooltip` owns its own).

## Accessibility

- Visible focus: each arrow keeps `IconButton`'s `focus-ring-offset`; DocPager adds no focus style.
- Keyboard map: `Tab` reaches the previous arrow, then the next one (a disabled arrow stays in the tab order, `aria-disabled`, so its reason can be read); `Enter` follows an enabled arrow. Focus on an enabled arrow opens its tooltip; `Esc` closes it (owned by `Tooltip`). No arrow-key model.
- ARIA: the root is a `nav` named from the catalog (`Previous and next pages`), overridable with `aria-label`. The name differs from `DocPreviousNext`'s `Page navigation`, so a page that carries both keeps two unique landmarks (axe `landmark-unique`). Each enabled arrow is a link named `Previous: <title>` / `Next: <title>`; each disabled arrow is a button named `Previous page` / `Next page` (`docPager.previousPage` / `docPager.nextPage`) and described by its reason. The glyphs are decorative (`aria-hidden`, owned by `IconButton`). The tooltip content is the same string as the accessible name (`Previous: Avatar`): while open, `Tooltip` adds `aria-describedby` to the arrow, and a description equal to the name is not announced twice. The test asserts the name and that the description equals it.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state, and the APCA targets: only documented token pairs (`rules/azion-ui-tokens.md` § Contrast); the arrows use the outline button pair.
- `motion-reduce:` fallbacks are owned by `IconButton` and `Tooltip`; DocPager adds no motion.
- Touch target: each arrow is a 32 × 32 px medium `IconButton`, which carries the TT01 hit area (44 × 44 px on a coarse pointer, 6 px past each edge); the 12 px `--spacing-sm` gap keeps the two hit areas from overlapping (accessibility.md § Touch targets).
- Extension points (`contributing/docs/CODE_QUALITY.md` § 3.5): `data-slot="doc-pager"` and the `data-testid` fallback `doc-pager` on the root, inner parts `doc-pager__previous` / `doc-pager__next`; the exported `DocPagerProps`; a consumer `class` reaches the root `nav` through `$attrs` (Vue attribute fallthrough, no `cn`: no root utility is meant to be overridden).

## Right-to-left

- Layout: logical order only; the previous arrow sits at the inline start and the next arrow at the inline end, so the pair mirrors under `dir="rtl"`.
- Icons: `az-arrow-left` (previous) and `az-arrow-right` (next) are in `DIRECTIONAL_ICONS`, so the stylesheet mirrors them in right-to-left; DocPager adds no `rtl:rotate-180` or `rtl:-scale-x-100` (the `rtl-double-flip` check blocks it).
- Keyboard: no horizontal arrow-key logic.
- User data: the destination titles are plain text in the accessible name and the tooltip; no `<bdi>` needed beyond the tooltip's own rendering.

## Internationalization

| Key                     | English source             | Override prop   |
| ----------------------- | -------------------------- | --------------- |
| `docPager.label`        | `Previous and next pages`  | `ariaLabel`     |
| `docPager.previous`     | `Previous: {title}`        | `previousAriaLabel` |
| `docPager.next`         | `Next: {title}`            | `nextAriaLabel`     |
| `docPager.previousPage` | `Previous page`            | —               |
| `docPager.nextPage`     | `Next page`                | —               |
| `docPager.noPrevious`   | `No previous page`         | —               |
| `docPager.noNext`       | `No next page`             | —               |

- New namespace `docPager`: `packages/ui/src/locales/en/doc-pager.ts`, wired into `en.ts` like `docPreviousNext`, and the same keys in `pt-BR.ts` and `es.ts`. `previousPage` / `nextPage` stay in `docPager`: every component that reads `common` bundles all of it, and only DocPager names a disabled page arrow (adding them to `common` pushed 28 budgets over).
- Formatting: none; `{title}` is filled with `useTranslate`'s `fill`, and the title is passed through as written.

## Responsive

- Container queries: none; fixed size (two 32 px arrows and one 12 px `--spacing-sm` gap).
- Narrow (≤ 640 px or a narrow container): unchanged; the pair keeps its size and never wraps or shrinks, and the title beside it (in `DocPageHeader`) scrolls instead.
- Touch: targets ≥ 24 px (44 px on `pointer: coarse`) through `IconButton`'s hit area; the tooltip is a hover and focus aid only, and the accessible name carries the same title on touch.
- Reflow: no horizontal scroll at 320 px and 200 % zoom (WCAG 1.4.10, 1.4.12); the pair is about 76 px wide at every width.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it in the `actions` slot of `DocPageHeader` on a page in the middle of a list. Each arrow links to its neighbour and names it in a tooltip. An app that routes in-page listens to `navigate`, which carries the click and the page.

File: `examples/doc-pager/default.vue`

### States

#### First page

The first page of a list passes only `next`. The previous arrow stays in place, disabled, and says why (No previous page), so the arrows never shift between pages.

File: `examples/doc-pager/first-page.vue`

#### Last page

The last page of a list passes only `previous`. The next arrow at the end of the pair is the disabled one, with No next page as its reason.

File: `examples/doc-pager/last-page.vue`
