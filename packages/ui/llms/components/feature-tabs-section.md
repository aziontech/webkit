# Feature Tabs Section

> The feature walkthrough band of a product page: a horizontal section title, with its button beside the headline, over up to three tabs on one side and the active tab's media on the other. A tab's media is its own code file (a `code-block` with line numbers whose lines rise in while the tab is open, on a pixelate texture in a taller stage), the band's live scene (handed the open tab's `value`), or the tab's illustration. It is a page section: the site places it from a `{ _id: 'feature-tabs-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `media-tabs`, `code-block`, `illustration`, `button`, `link` and the Azion UI scene assets. The tabs advance on a timer that pauses under the pointer or keyboard focus and never runs under reduced motion; that state is owned by `media-tabs`.

- Import: `import FeatureTabsSection from '@aziontech/ui/feature-tabs-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [feature-tabs-section.json](feature-tabs-section.json)

## When to use

- Use FeatureTabsSection for up to three tabs beside a media on a product page.
- To walk through the two or three features behind one claim, one picture at a time, like Functions' Observability.

## Do

- Keep to three tabs; tabs past the limit are not rendered.
- Give every tab an `illustrationLabel` saying what its picture shows.
- Use tab `code` when the feature is an API a developer reads; keep each file short enough to read in the stage. Set `copyAriaLabel` to say what the copy button copies.
- Use the band `scene` when one console widget plays a different beat per tab (`{ component: 'ConsoleMockup', props: { name: 'functions-start' } }` with tab `value`s naming its tabs); give every tab a `value` then.

## Don’t

- For architectures drawn as diagrams across the full width: use `architecture-tabs-section`.
- For a scroll-driven walkthrough of more features: use `feature-scroll-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [media-tabs](media-tabs.md): the timed tabs this section renders through.
- [illustration](illustration.md): the picture a tab shows when it has no code and the band has no scene.
- [code-block](code-block.md): the code file a tab opens as its media.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | false | Supporting sentence under the headline. |
| `tabs` | `FeatureTabsSectionTab[]` | `[]` | false | The features, in order, at most three; each is `{ title, description, value?, code?, illustration?, illustrationLabel? }` where `value` is the stable key handed to the band scene as its `tab`, `code` is the `{ label, value, code, language?, fileName?, fileIcon? }` file the tab opens as its media, `illustration` is a registry name drawn when the tab has no code and the band no scene, and `illustrationLabel` its accessible name. |
| `scene` | `FeatureTabsSectionScene` | `undefined` | false | Live scene drawn as the media of every tab without code, `{ component, props? }` naming an Azion UI scene asset; it receives the tab's `value` as `tab` and whether the tab is open as `active`. Wins over the illustrations. |
| `autoplay` | `boolean` | `true` | false | Opens the next tab on a timer, with the composed tabs' visible pause control. |
| `autoplayInterval` | `number` | `5200` | false | Milliseconds each tab holds before the next one opens. |
| `copyAriaLabel` | `string` | `''` | false | Accessible name of the copy button on each tab's code file; empty keeps the code block's own. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | false | Button in the section title, beside the headline (under the frame when the band has no title); `{ label, href, trailing?, target? }` where `trailing` adds the chevron to the title button; the link under the frame shows no glyph, because a link's only trailing icon is the external mark (decision F16-5). Omitted when absent. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Scenes: every valid name is in [scenes.md](../foundations/scenes.md) (MCP `list_assets({ kind: "scenes" })`). An unknown scene name in page data draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`; the active tab, its progress and the timer are owned by `media-tabs`
- Empty: when `tabs` is empty the band renders nothing, not the header, not the frame
- The frame draws no rule of its own under the tabs: the tab cells close the band with their own bottom rules, so the frame adds its bottom rule only when the under-frame link follows them
- The header renders only when `title` is set; the action renders only when `primaryAction` is set: as a secondary `button` in the header, or as a `link` under the frame when there is no header
- Media per tab: its `code` wins, then the band `scene`, then its `illustration`; when any tab carries `code` the stage grows from 24rem to 30rem and draws the pixelate texture, and an open tab's code lines rise in (owned by `code-block`, never under reduced motion). A scene name that is not registered draws nothing. The band scene sits inset in the pane (`--spacing-xl`, as the code file does), so the scene's own frame never runs into the pane's rules.

## Accessibility

- Visible focus: owned by `media-tabs` (the tabs), `code-block` (the copy button), `button` and `link`.
- Keyboard map: `Tab` reaches the action, the tabs and the open file's copy button; the tabs' keys are owned by `media-tabs`.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2`; each illustration is named by its tab's `illustrationLabel`, or decorative when empty; a code file is real text a screen reader reads, with a named copy button. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header`, `media-tabs`, `code-block`, `button` and `link`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the timer never runs under reduced motion (owned by `media-tabs`).
- Touch target ≥40×40 px: the tab rows and the large header button; the under-frame link is supplementary to them.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to show a few features one tab at a time, as the Observability band does: Error rate, Status codes and Data streams, each shown by an illustration that fills the frame, with the button in the section title. A band with no tabs renders nothing at all.

File: `examples/feature-tabs-section/default.vue`

### Content

#### Code

Use `code` on a tab when the feature is best shown as code: the tab opens a code file as its media, with line numbers, lines that rise in while the tab is open, and a named copy button. When any tab carries `code` the stage grows to 30rem and draws the pixelate texture.

File: `examples/feature-tabs-section/code.vue`

#### Live scene

Use the band `scene` to draw one `ConsoleMockup` for every tab: each tab hands its `value` to the widget as `tab`, so the console plays the agents, console or CLI beat of the open tab. The `autoplayInterval` holds each tab for six seconds.

File: `examples/feature-tabs-section/live-scene.vue`
