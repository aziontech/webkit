---
paths:
  - 'packages/ui/src/components/**/*.vue'
  - 'packages/ui/blocks/**/*.vue'
  - 'packages/ui/examples/**/*.vue'
  - 'apps/docs/src/**/*.vue'
  - 'apps/demos/src/**/*.vue'
  - 'packages/theme/src/**'
  - 'packages/ui/src/eslint-plugin/lib/token-checks.js'
---

# Rule: styling a page — space between regions, one start line, text off lines, plain ground

Part of [`styling.md`](./styling.md), which holds the class pattern and every hard prohibition in one
line. This rule covers how the parts of a page sit together: the gap between regions, the line they
start on, the space around text, what may lie on a texture and where the brand orange goes. Read it
before you lay out a page, a band or a card.

## Never stack regions flush

Two regions of a page never sit closer than the group step, `--layout-group-gap` (`--spacing-md`, 16px). A region is a banner (`Alert`), a card, a framed table or any bordered or filled surface, and a section heading; the step between two of them is `--layout-section-gap` between the sections of a parent and `--layout-group-gap` between the parts of one section (the two steps of [`azion-ui-layout`](../../skills/azion-ui-layout/SKILL.md)), so the group step is the floor.

```html
<!-- ❌ the parent section carries no gap: the banner lands flush on the band's heading -->
<section class="layout-section-start flex flex-col">
  <Alert … />
  <div><SettingsGroup label="Defaults">…</SettingsGroup></div>
</section>

<!-- ✅ the parent section spaces every band, the banner included -->
<section class="layout-section-start flex flex-col gap-(--layout-section-gap)">…</section>
```

`SettingsGroup` spaces itself from the bands before it with its own top margin, and only from a `SettingsGroup` sibling, so a page-level banner above the first band is spaced by the parent section's `gap`, never by the band. Tighter steps are right **inside one unit**: a card's rows, a list's items, a chat message's parts, a label over its own field, a controls row inside a card, anything inside an overlay. The gate reads them as one unit and stays silent.

A static lint cannot see a rendered gap either; the styled visual suite measures it (see Enforcement).

## One start line per page

Every visible box of a page column starts on the same vertical line: the picked tab of the tab row, the cards, the framed tables, the banners, the filter bar and its buttons, and the headings between them. The line is the page inset (`layout-boundary-inline`), 16px on a phone and 24px on a desktop, and it is the same on every screen (owner rule 2026-12-25). A box that starts 2 to 15px off that line reads as a mistake, not as a level.

A box is anything drawn with a border or a fill **in any state the reader sees at rest**, so a tab row counts: its picked tab is a filled box. Only a control with no box at rest (a ghost back button, a breadcrumb, a ghost picker) may hang out by its own padding, because there the icon or the text is what sits on the line.

```html
<!-- ❌ the row is pulled out so the word lines up; the picked tab's box starts 8px before the cards -->
<div class="layout-boundary-inline"><div class="-ms-(--spacing-xs)"><Tabs.List>…</Tabs.List></div></div>

<!-- ❌ a strip that brings its own page inset, placed inside a page that already has one: 24px instead of 16 -->
<div class="layout-boundary"><PageTabs>…</PageTabs></div>

<!-- ✅ the boxes start on the page inset, and the full-width strip leaves the padded page -->
<div class="layout-boundary-inline"><Tabs.List>…</Tabs.List></div>
<div class="layout-boundary"><div class="-mx-(--layout-boundary-inline)"><PageTabs>…</PageTabs></div></div>
```

- **Every bar of one pane takes one inset.** A toolbar, its filter row and its results bar pad by the same step (`px-(--spacing-md)`), never `-xs` on one and `-sm` on the next.
- **Inside a card the card's padding is the line**, by the same rule.
- **A row of controls lines up on both axes.** Two controls side by side in a header (the pager and the close button of a drawer) take the same size and the same edge, so neither sits a few pixels lower.

## Text never sits on a line

Text keeps at least `--spacing-2xs` (4px) between its line box and any border or divider that is not the outline of its own control. A block of text inside a card, above a ruled footer or under a ruled header, pads **both** block sides; a card region pads all four with `p-(--spacing-md)`. The usual miss is a block that sets only its top padding (`pt-*`) and is followed by a part that draws a top rule: the last line of text lands on that rule.

```html
<!-- ❌ top padding only: the last line touches the footer rule -->
<Card :padded="false">
  <p class="px-(--spacing-md) pt-(--spacing-sm)">The labelled control that triggers an action.</p>
  <template #footer>…</template>
</Card>

<!-- ✅ the block pads every side it can meet a line on -->
<Card :padded="false">
  <p class="p-(--spacing-md)">The labelled control that triggers an action.</p>
  <template #footer>…</template>
</Card>
```

- **A control's own outline is exempt**: the label of a button, a tag, a chip, a field or a tab sits inside a box at most 44px tall, and its padding is the component's.
- **The step is a floor, not the target**: 4px keeps a caption off a rule; a card region still uses `--spacing-md`, a list row its row padding.

Shipped in the docs component index (the phone card's purpose text sat 1px above its footer rule) until 2026-11-26. A static lint cannot see a rendered gap; the styled visual suite measures it (see Enforcement).

## A texture is a backdrop for text only

A `Texture` (every variant, the orange `pixelate` floor above all) sits behind **text**: an eyebrow, a headline, a paragraph, the buttons of a band. Nothing that has to be read in its own lines and marks is drawn on it: a chart, a diagram, a map, a stat, and any page-JSON content scene (an accordion, a card, a code block, an embed, a key-value list, a plan feature list). The dots compete with the axis labels, the legend and the lines, and the content cannot be read (owner decision RV-T2-1, 2026-11-18).

The places it is used today are the allowed ones, and they stay as they are: behind the text of a hero, a call-to-action and a newsletter band, and under the opaque windows the bands were designed around (a console mock-up in `ConsoleShowcaseSection`, the terminal in `CliTerminalSection`, the code file in `FeatureTabsSection` and `FeatureScrollSection`, the media of `MediaSplit`), where the window's own ground hides the dots.

```html
<!-- ❌ the chart is drawn on the orange floor -->
<ConsoleShowcaseSection title="Watch every threat"><template #scene><Chart … /></template></ConsoleShowcaseSection>

<!-- ✅ the diagram layout draws its scene on the plain canvas -->
<ConsoleShowcaseSection variant="diagram" title="Watch every threat"><template #scene><Chart … /></template></ConsoleShowcaseSection>
```

How the library keeps it:

- **`ConsoleShowcaseSection variant="diagram"` paints no texture.** Its `texture` prop grounds only the `console` panel; a scene that is not a console window takes `variant="diagram"`, and keeps its bottom padding on every width.
- **A `Texture` hides itself next to content.** Every chart, `FlowDiagram`, `StatTile` and `Tracker` root carries `data-plain-ground`, and `SitePage` stamps it on every page-JSON scene that is not a backdrop scene (`ConsoleMockup`, the console scenes, the globes, `Illustration`, `Diagram`: `backdropScenes` in `src/assets/scene-registry.ts`). A `Texture` whose parent holds a `[data-plain-ground]` is `display: none`, unless that content sits inside an opaque window (`[data-opaque]`, the `window` `ConsoleMockupShell`).
- **The hero keeps its dots off its windows** (RV-H2-1). `Hero`'s backdrop runs behind the copy; when its `bottom` window holds `data-plain-ground` content the backdrop stops at that window's top edge, and when the `top` window or the `media` cell does, the band paints no backdrop. `HeroSection` (`center`) inherits it, so a topology under the headline sits on the plain canvas while the dots stay behind the copy.
- **The rule is checked where the content is placed**, so it fails at write time and in CI, not in review (see Enforcement).

## One orange: the logo orange

Content uses one orange, the logo orange `#F3652B` (owner decisions 2026-11-18 and 2026-11-22), and it is not a text colour, except for the brand text below: as text it misses WCAG AA on light surfaces (about 3:1). It is `--primary`, in two shapes: a **fill** behind `--primary-foreground` text (the button, `Tag variant="primary"`), or a **mark** beside text in `--text-default`: a bar, an underline, a glyph or a glow fading to transparent (never a mark before an `Eyebrow`, EB-1). A mark is decoration, so it carries no contrast requirement; the text beside it does, and passes. The exception is brand text, set in `--primary` with no mark (owner decision EB-2, 2026-12-10): the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem`; the Eyebrow's `//` prefix stays `--text-default`, and no other text takes the orange.

```html
<!-- ❌ the orange as text: 3:1 on white, and a second orange -->
<span class="text-(--text-brand)">Jane Doe</span>
<span class="text-(--color-orange-300)">Compute</span>

<!-- ✅ a mark beside default text, or a fill behind its foreground -->
<span class="border-s-2 border-(--primary) ps-(--spacing-xs) text-(--text-default)">Jane Doe</span>
<span class="rounded-(--shape-control) bg-(--primary) px-(--spacing-xs) text-(--primary-foreground)">Build and run</span>
```

`--text-primary` and `--text-brand` were removed in 6.0 (`azion-ui migrate` rewrites `--text-primary` to `--text-default`). The other steps of the orange scale stay inside the theme, where the chart and severity scales use them as data colours. The brand text above is the one contrast exception for brand colour, in light, listed part by part in `packages/ui/src/test/a11y-accepted.json`. The **`off-brand-orange`** token check blocks `--text-primary`, `--text-brand` and any orange step but `500` at write time and in the CI ratchet, over components, examples, blocks and the docs and demos apps.

## Enforcement

Each token check below runs on the shared token-checks engine, in the write-time hook
(`validate-tokens.mjs`) and in the `check-authoring` CI ratchet, and is pinned both ways in
[`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
A check marked **wide** runs over components, blocks, examples and the docs and demos apps; the others
run over components.

The rendered checks run in the `visual` CI job from the one page load
[`styling-boxes.md`](./styling-boxes.md#enforcement) describes. "The same pages at the same widths"
below means the first example of every component, the primary state of every block, and the docs home
and foundation pages, at 390 and 1280.

- **`off-brand-orange`** (wide) blocks `--text-primary` and every `orange` / `brand-primary` / `alpha-orange` step other than the logo step `500`, as a variable or a utility.
- **`status-fill-as-text`** (wide) blocks a status fill (`--danger`, `--success`, `--warning`, `--info`) used as a text or icon colour: an icon on a surface is the `-mark` token, error text `--text-danger`, text on the fill its `-foreground` (`rules/azion-ui-tokens.md`).
- **Never stack regions flush** is gated by the same `visual` job: [`apps/visual/tests/region-gaps.spec.ts`](../../apps/visual/tests/region-gaps.spec.ts) runs [`findTightRegions`](../../apps/visual/tests/region-gaps.ts) over the same pages at the same widths. For every vertical stack (a block flow, a column flex or a grid) that is not inside a unit (a bordered or filled surface, a fixed or sticky layer, an `article`, a list item, a log or a dialog), it takes each pair of consecutive visible children and fails when the first ends on a surface (bordered on four sides or filled with a radius, at least 120 × 32px, not a control or a field wrapper) and the second starts on a surface or a heading, closer than the resolved `--layout-group-gap`. A heading is measured from its content box, so a heading's own top padding counts as space; two surfaces of the same kind (a list of like cards) are a list, not two regions. [`apps/visual/scripts/region-gaps.mjs`](../../apps/visual/scripts/region-gaps.mjs) sweeps every docs route, example and block state.
- **One start line per page** is gated by the same `visual` job: [`findStrayEdges`](../../apps/visual/tests/left-edges.ts) takes, in each `main` and dialog, the start edge of every outermost painted box and every heading, and fails a box that starts 2 to 15px off an edge more of them share, in both reading directions. It runs at 390 and 1280 on the first example of every component and the primary state of every block ([`probes.spec.ts`](../../apps/visual/tests/probes.spec.ts)) and on every page of the demos ([`dead-clicks.spec.ts`](../../apps/visual/tests/dead-clicks.spec.ts)); [`left-edges-detector.spec.ts`](../../apps/visual/tests/left-edges-detector.spec.ts) pins it both ways, and [`apps/visual/scripts/left-edges.mjs`](../../apps/visual/scripts/left-edges.mjs) sweeps every docs route, demo page, example and block state. A box centred in its row, a floating layer and a drawing are skipped.
- **Text never sits on a line** is gated by the same `visual` job: [`apps/visual/tests/text-on-line.spec.ts`](../../apps/visual/tests/text-on-line.spec.ts) runs [`findTextOnLines`](../../apps/visual/tests/text-on-line.ts) over the docs home, the component and block indexes and the foundation pages, the first example of every component and the primary state of every block, at 390 and 1280. It takes every visible top or bottom border and separator, and every line box of visible text outside code samples, drawings and `LogViewer` output (dense by design: its lines keep 2px from its frame), and fails when a line box lies closer than the resolved `--spacing-2xs` to a line it overlaps along at least 8px. A line drawn by the text's own control or by a box at most 44px tall around the text is skipped, and so are a box that sits beside the text, the frame of the scroll area the text scrolls in, and a line on another fixed, sticky or absolute layer. [`apps/visual/scripts/text-on-line.mjs`](../../apps/visual/scripts/text-on-line.mjs) sweeps every docs route, example and block state.
- **A texture is a backdrop for text only** is gated three ways. At write time and in CI, the `texture-backdrop` engine ([`texture-backdrop.js`](../../packages/ui/src/eslint-plugin/lib/texture-backdrop.js), run by [`validate-authoring.mjs`](../hooks/validate-authoring.mjs) and the [`check-authoring.mjs`](../../packages/ui/scripts/check-authoring.mjs) ratchet over components, blocks and examples) blocks a chart, diagram, map or stat placed next to a `Texture` or in the slot of a section that paints one (`ConsoleShowcaseSection` outside `diagram`, `MediaSplitSection`, `MediaSplit`, `MediaTabs`, `Backdrop`, the copy column or `background` slot of a `Hero` with a `texture`, the `bottom` window of a `Hero` with a `floorTexture`; the hero's `top`, `bottom` and `media` windows pass because `Hero` keeps its backdrop off them), and page JSON that puts any scene but a backdrop scene on a textured `console-showcase-section` or `media-split-section`; pinned both ways in [`texture-backdrop.test.mjs`](../../packages/ui/test/eslint-plugin/texture-backdrop.test.mjs). In the component, the styled suite [`texture-backdrop.test.ts`](../../packages/ui/src/test/texture-backdrop.test.ts) proves `Texture` drops itself beside marked content and the Page JSON examples paint no texture under their scene. In the `visual` job, [`texture-backdrop.spec.ts`](../../apps/visual/tests/texture-backdrop.spec.ts) runs [`findGraphicsOnTexture`](../../apps/visual/tests/texture-backdrop.ts) on every example that composes a band or a texture and every block's primary state, at 390 and 1280, and fails when a painted texture lies under a `[data-plain-ground]` box; [`apps/visual/scripts/texture-backdrop.mjs`](../../apps/visual/scripts/texture-backdrop.mjs) sweeps every example and block state.
