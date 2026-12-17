# Console Mockup

> Draws one of the **official console widgets**: a scaled, inert mock of an Azion Console screen or fragment, built from real Azion UI components inside an internal `ConsoleMockupShell` frame (not exported), that marketing bands use to show the product. `name` selects the widget from a closed registry of 73 drawings, loaded on demand, so a page can only render mocks that already exist and the same screen is the same drawing on every page that shows it. The remaining props pass through to the widget that declares them, and a widget that does not declare one keeps its own value.

- Import: `import ConsoleMockup from '@aziontech/ui/console-mockup'`
- Category: content · Surface: app · Structure: monolithic
- API as JSON: [console-mockup.json](console-mockup.json)

## When to use

- Use ConsoleMockup to show an official console screen on a marketing band.
- A product band (hero, media split, feature tab, widget grid cell) needs to show a console screen or a fragment of one.
- The same console screen appears on more than one page and must be the same drawing on each.
- Several widgets share one slot (tabs), and only the one showing should play: drive `active` from the host.
- Every widget plays on its own by default (`motion="play"`): a fragment loops its beat while it is in view, on touch screens too. A grid cell that should play only under the pointer sets `motion="hover"` and drives `hovered` from the host. Print, PDF and slide exports set `motion="still"`, which holds every widget on its last beat.

## Do

- Give the host a size (a height or an aspect ratio). A widget fills its host and scales its design width to fit.
- Host a framed widget (a full screen) in a wide panel, and a fragment in a grid cell with its own padding. A bare fragment floats on the cell's surface and a framed one fades its window into it, so set `--console-mockup-fade-color` on the cell when it is not `--bg-canvas`. The cell clips on both axes (`overflow-clip`, as a media split's media cell does): a fragment's collaborator cursor and shadows float onto the cell's padding, and at a large root font size (200% zoom) its mock text outgrows the drawing; clipping them at the cell's border keeps the page from scrolling sideways. Never frame a fragment with `overflow-x-visible`.
- Leave `variant`, `chrome`, `width`, `tab` and `autoplayInterval` unset unless the host needs a different value: unset keeps the widget's own.
- Leave a fragment's plating to the registry. Each fragment has its own default: a form or a list that reads as a console screen is framed in a console window titled with its module, and a fragment that draws its own card, terminal or code panel is bare, because a window around it would be a window in a window. Set `variant` only when the host needs the other plating, and `chrome` to drop the window's console bar. `width` and `fade` re-plate only the workload screens listed under Props; a fragment keeps its own design width and fade, and the root warns in development when a prop is set on a widget that does not read it.
- Turn `cursor` off when the widget stands for a screen the reader uses alone. Fragments act their beat with a named collaborator cursor; that is right in a feature grid that plays on hover, and a fake second person in a product band that reads as a screenshot.
- Keep the copy beside the widget saying what it shows. Every widget but `function-code` and the coding-agent switch of `functions-start` is hidden from assistive technology.

## Don’t

- The screen you need is not in the registry: add it to the registry inside Azion UI (drawn in the internal `ConsoleMockupShell` frame). Do not approximate it at the call site.
- A live, working screen at a device size: use `browser-frame`.
- A static product concept drawing: use `illustration`.
- A screenshot or clip in documentation: use `doc-frame`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [illustration](illustration.md): the same closed-registry pattern for static scenes.
- [texture](texture.md): the texture a full-screen widget grounds itself with through `texture`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `name` | `'ai-inference-function' \| 'ai-inference-model' \| 'ai-inference-template' \| 'application-accelerator-cookie' \| 'application-accelerator-method' \| 'application-accelerator-query-string' \| 'application-cache' \| 'application-function' \| 'application-rule' \| 'application-version' \| 'applications-create-method' \| 'applications-device-group' \| 'applications-rule-phases' \| 'bot-manager-metrics' \| 'bot-manager-rule' \| 'bot-manager-traffic' \| 'cli-terminal-deploy' \| 'cli-terminal-staging' \| 'cli-terminal-start' \| 'data-stream-connector' \| 'data-stream-sampling' \| 'data-stream-source' \| 'ddos-firewall-modules' \| 'ddos-http-events' \| 'ddos-requests-metric' \| 'edge-dns-dnssec' \| 'edge-dns-nameserver' \| 'edge-dns-record' \| 'firewall-function' \| 'firewall-modules' \| 'firewall-rules-order' \| 'function-code' \| 'functions-start' \| 'image-processor-events' \| 'image-processor-module' \| 'image-processor-rule' \| 'kv-store-function' \| 'kv-store-key' \| 'kv-store-security-list' \| 'load-balancer-address' \| 'load-balancer-method' \| 'load-balancer-origins' \| 'network-shield-ip-list' \| 'network-shield-lists' \| 'network-shield-rule' \| 'object-storage-access' \| 'object-storage-browser' \| 'object-storage-buckets' \| 'real-time-events-filter' \| 'real-time-events-log' \| 'real-time-events-volume' \| 'real-time-metrics-dashboard' \| 'real-time-metrics-error-rate' \| 'real-time-metrics-filter' \| 'real-time-metrics-panel' \| 'real-time-metrics-performance-score' \| 'real-time-metrics-status-codes' \| 'sql-database-query' \| 'sql-database-row' \| 'sql-database-table' \| 'waf-allowed-rule' \| 'waf-firewall-rule' \| 'waf-threat' \| 'workload-create-template' \| 'workload-deploy' \| 'workload-deploy-logs' \| 'workload-deployments' \| 'workload-domain' \| 'workload-domains' \| 'workload-overview' \| 'workload-rollout-rows' \| 'workload-topology-chain' \| 'workload-topology' \| 'workload-topology-flow' \| 'workloads-list'` | `—` | true | Name of the console widget to draw. |
| `active` | `boolean` | `true` | false | Whether this widget is the one showing; it replays its entrance each time it becomes active. |
| `hovered` | `boolean` | `false` | false | Whether the pointer is over the host; a fragment plays its beat while it is. |
| `motion` | `'play' \| 'hover' \| 'still'` | `'play'` | false | How the widget moves: play loops its beat while in view, hover plays it while hovered (play on touch screens), still holds the last beat for print, PDF and slides. |
| `variant` | `'window' \| 'bare'` | `undefined` | false | How the widget is plated (window or bare): a workload screen re-plates its own frame, a fragment is drawn bare or framed in a console window, and unset keeps the widget's own plating. |
| `chrome` | `boolean` | `undefined` | false | Draws the console bar on a workload screen or on the window a framed fragment is drawn in; unset keeps the widget's own bar, and a bare fragment ignores it. |
| `width` | `number` | `undefined` | false | Design width of a workload screen from md up; fragments keep their own width, and unset keeps the widget's own. |
| `fade` | `'none' \| 'bottom' \| 'top' \| 'left' \| 'right' \| 'y'` | `'none'` | false | Edge a workload screen, workload-overview or application-version fades out along; fragments keep their own fade. |
| `texture` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'none'` | false | Texture a full-screen widget is grounded with. |
| `tab` | `'agents' \| 'console' \| 'cli' \| 'overview' \| 'topology' \| 'deploy' \| 'main-settings' \| 'cache-settings' \| 'device-groups' \| 'functions' \| 'rules-engine'` | `undefined` | false | Tab a tabbed widget plays (`workload-overview`, `application-version`, `functions-start`); other widgets ignore it, and unset plays the first tab. |
| `cursor` | `boolean` | `true` | false | Draws the named collaborator cursor a fragment acts its beat with; turn it off for a still console picture. Widgets without a cursor ignore it. |
| `autoplayInterval` | `number` | `undefined` | false | Milliseconds between revealed log lines in the deploy logs widget; unset keeps its own pace. |

## Assets

- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default` only. A widget is decorative: no hover, `focus-visible`, `disabled` or `loading` state of its own. `hovered` and `active` are triggers the host drives, not states the root renders.
- Every widget is drawn in an inert `ConsoleMockupShell`, except `function-code`, whose frame is `interactive` so the viewer can switch its file tabs and copy its code. `functions-start` draws `function-code` on its `console` tab, and on its `agents` tab a `toggle-group` above its inert frame that switches the coding agent.
- `cli-terminal-start`, `cli-terminal-deploy` and `cli-terminal-staging` play a recorded Azion CLI session (init to curl, link and deploy, or a Staging release checked with curl and promoted to Production); `workload-topology-flow` draws domains, a workload and its bindings joined by `flow-diagram` connectors, with the workload ringed in the primary glow.
- `workload-create-template` walks the console from the Overview with the collaborator cursor: it clicks Create on the console bar, picks the JavaScript Starter, types the application name and deploys; the deployment logs stream (clone, build, upload, publish), then the workload shows Live beside a `SiteWindow` that loads its Hello World page. Its settled picture is that last screen.
- `data-name` mirrors `name` on the root, and `data-variant` mirrors a fragment's plating (`window` or `bare`, the registry default when `variant` is unset); a workload screen leaves `data-variant` off the root. The window around a framed fragment carries `data-testid="<root testid>__frame"` and its body `<root testid>__frame-body`.
- Loading: the widget's code is loaded on demand, and the plating registry with the window part beside it. The root keeps its size while it loads and draws nothing until the widget (and its window) arrives, so a framed fragment is never drawn bare first. A `name` change clears the current widget at once, so the root never shows the earlier widget under the new `data-name`, whether the new load is still in flight or has failed.
- A `name` outside the registry (from untyped code), or a widget chunk that fails to load, warns in development only (`import.meta.env.DEV`) and leaves the root empty; it never throws.
- A plating prop the loaded widget does not read warns in development only, once per load, and changes nothing.
- `workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs replay their scene (the deployment, the walkthrough, the CLI session, the agent transcript) over and over while they are active and on screen, so each carries a pause control outside its inert figure: an `IconButton` (`<root testid>__pause`) above the frame, at its top end corner (`functions-start`: its top start corner, clear of a host's own control at the end). `playing`: the scene runs and the control reads "Pause animation" (`common.pauseAnimation`, icon `az-pause`); `paused`: the scene stops on its settled picture (the full log, session or transcript) and the control reads "Play animation" (`common.playAnimation`, icon `az-play`); play starts the scene again from its first step. Under `prefers-reduced-motion: reduce` it starts paused; the viewer's own choice then wins over the preference.
- `cursor` off: no collaborator cursor or name tag is drawn; the fragment's controls still open, highlight and settle on their beat.
- Each widget owns its entrance (a `ConsoleMockupShell` replay when `active` turns on) and, for fragments, its beat while `hovered` is set. The root drives `hovered`: under `motion="play"` (the default) it pulses on and off (about 4.8 s on, 1.6 s off) while the root is in view and `active`, so every fragment, the looping list fragments included, plays on any device; under `motion="hover"` it passes the host's `hovered` through on a device that can hover and pulses on one that cannot; under `motion="still"` it holds `hovered` on with every move instant, which draws the last beat. A fragment beat stops on its last frame within five seconds of `hovered` turning on. Under reduced motion every widget is drawn in its settled state, the same picture as `still`; the root carries `data-motion` (`play`, `hover` or `still`) and turns off CSS animations and transitions inside while still.

- The `window` shell root carries `data-opaque`: its own ground hides the band texture, so content drawn inside the window does not make a band texture hide (RV-T2-1).

## Accessibility

- Visible focus: none in an inert widget, where nothing takes focus; the pause control of the looping widgets (`workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs) keeps the icon button's focus ring. In `function-code` the code block's file tabs and copy button keep their own focus rings, and the coding-agent switch of `functions-start` keeps the segmented button's.
- Keyboard map: none in an inert widget. On the looping widgets (`workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs), `Tab` reaches the pause control; `Enter` / `Space` pauses or plays the scene. In `function-code`, `Tab` reaches the code block's file tabs and copy button, which keep their own keyboard behaviour. In `functions-start` on its `agents` tab, `Tab` reaches the coding-agent switch, which keeps the segmented button's arrow-key behaviour.
- ARIA: the root is a plain `div`; the widget inside is a `figure` with `aria-hidden="true"` and `inert` (except `function-code`), and so is the window around a framed fragment, so assistive technology skips the picture. The coding-agent switch of `functions-start` sits outside that figure, named `Coding agent`, and so does the pause control of the looping widgets (`workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs), a real button whose label switches between "Pause animation" and "Play animation" (no `aria-pressed`).
- Moving content (WCAG 2.2.2 Pause, Stop, Hide): the looping widgets (`workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs) loop for longer than five seconds, so each always ships the visible, keyboard-reachable pause control, and none starts under a reduced-motion preference. A fragment's beat stops by itself within five seconds, and a looping list fragment moves only while the pointer is over it. The band's own copy carries what it shows. Under `motion="play"` a fragment's beat repeats while it is in view, so a page that shows `play` widgets carries a page-level motion control (the docs asset bank's Motion on / off) or sets `motion="hover"`; `still` and the reduced-motion preference stop all movement.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): widgets use the console's own text and surface pairs (`var(--text-default)` / `var(--text-muted)` on `var(--bg-canvas)` / `var(--bg-surface)`).
- Every motion class inside a widget pairs with `motion-reduce:transition-none`.
- Touch target: not applicable in an inert widget; `function-code` keeps the code block's own targets (an interactive frame sets `--console-mockup-shell-scale` to its scale, and under `pointer: coarse` every `data-slot="touch-target"` layer inside it is scaled by its inverse, so a 44 px hit area stays 44 px after the frame shrinks), `functions-start` the segmented button's, and the pause control of the looping widgets (`workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs) the icon button's.
- Reflow: `workload-topology`, `workload-topology-chain` and the `workload-overview` topology draw with `FlowDiagram`, which turns into its stacked list below `md`, so a phone frame reads each node and what it connects to instead of a squeezed graph.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: every chevron and angle inside the widget fragments mirrors (`rtl:-scale-x-100`), the pagination angles included.
- Motion: every horizontal slide mirrors. A closed drawer at the inline end is pushed past that end (`translate-x-full rtl:-translate-x-full`), and the filter menu's drill-in and back slides swap sides under `rtl`.
- Collaborator cursor: a pointer is physical. The cursor is laid out left to right (`dir="ltr"`, its inline style anchored at `left: 0`) because its position is measured from the stage's left edge, so it lands on its target in both directions; the name tag reads in its own direction (`dir="auto"`).
- Keyboard: no horizontal arrow-key logic.
- User data: domains, IDs and code samples in the mock data keep their own direction.

## Internationalization

- No built-in strings in the root. The pause control of the looping widgets (`workload-deploy-logs`, `workload-create-template`, `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging`, and `functions-start` on its `agents` and `cli` tabs) reads `common.pauseAnimation` / `common.playAnimation` from the locale catalogs. Widget text is console UI copy drawn as part of the picture (hidden from assistive technology), and the collaborator names on the cursors are mock data.
- All console copy reads two catalog groups: `consoleMockupShell` (the `ConsoleMockupShell` frame) and `consoleMockup` (every widget and the other parts): the text between the tags, the labels, placeholders, titles, values and accessible names passed to Azion UI components, and the labels and rows of the `lib/` data modules, which take `t` as an argument (`deploymentSteps(t)`, `agentTranscript(t)`, `firewallModules(t)`) or hold a catalog key that the template reads. English is built into the widgets; the pt-BR and es groups are opt-in, from `@aziontech/ui/locales/pt-BR/console-mockup` and `@aziontech/ui/locales/es/console-mockup`, merged into the locale's catalog given to `ConfigProvider` (`{ 'pt-BR': { ...ptBR, ...consoleMockupPtBR } }`); a locale without them falls back to English. The source of the three groups is the ICU JSON in `packages/ui/messages/<locale>/console-mockup.json`. Product and feature names (Functions, Firewall, Bot Manager, Tiered Cache) keep their English names in every catalog.
- Sample values in the picture are mock data, the same in every language, and come from the `lib/sample-*.ts` modules: names of people, workloads, templates, frameworks, connectors and certificate issuers, an e-mail address, a model, repository and device regex, cache key names, `column_name`, `NULL`, `TLS 1.3` (`sample-values.ts`); the build, deploy and terminal output (`sample-deployment-logs.ts`, `sample-functions-start.ts`). Log lines and terminal output stay in English, as a real console prints them.
- `DeploymentLogs`' `label` defaults to empty and falls back to `consoleMockup.deploymentLogs`; its `steps` default to empty and fall back to the default build steps read from the catalog.
- Formatting: dates, times, weekdays and relative times in the picture are fixed instants (`Date.UTC`) formatted with `Intl` for the current locale in UTC (`lib/sample-time.ts`); in English they read as before (`Oct 16, 14:21:07`, `4 minutes ago`).

## Responsive

- Container queries: none; every widget scales its design width to fit its host (`ConsoleMockupShell`), with a narrower design width below `md`. A framed fragment scales once: the window scales to the host, and the fragment inside measures the window body's layout width (untransformed), not its scaled box.
- Narrow: the host sets the size; the widget scales down with it.
- Touch: a fragment shows its finished beat on a device that cannot hover; a looping list fragment stays parked there.
- Reflow: no horizontal scroll; the frame scales instead. A bare fragment's decorative overflow (cursor, mock text grown by a 200% root font) is clipped by its host cell, never by the page; the Library example's cells clip, and `src/test/reflow.test.ts` checks it on Chromium, Firefox and WebKit.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use to show a console screen, such as the workloads list, in a panel the host sizes. With `variant` unset each widget keeps its own plating, so this workload screen is framed. The plate scales to the panel width, so cap the panel near the console's own width (here `--container-lg`) and the scene keeps its real proportions instead of zooming in on two rows.

File: `examples/console-mockup/default.vue`

#### Window

Use when the scene should read as the console itself, such as a product band: `variant="window"` plates a workload screen as a console window, and frames a fragment in a console window titled with its module. Each fragment keeps its own plating unless `variant` asks for the other one.

File: `examples/console-mockup/window.vue`

#### Bare

Use when the host already frames the scene, such as a feature grid cell: `variant="bare"` draws a workload screen without its window and a fragment straight on the host surface. `width` and `fade` re-plate only the workload screens; setting them on a fragment warns in development.

File: `examples/console-mockup/bare.vue`

### Content

#### Still fragment

Use `:cursor="false"` for a fragment in a product band that should read like a screenshot. By default a fragment draws its collaborator cursor, as a feature grid shows it.

File: `examples/console-mockup/still-fragment.vue`

#### Library

Use to pick a widget: every registered widget in the cell that hosts it on the site, full screens in wide panels and fragments in grid cells that play their beat on hover, framed in a console window or bare as each one is plated by default. These are the only values `name` accepts.

File: `examples/console-mockup/library.vue`

### Compositions

#### Markdown

Use to put a console scene in a docs page: `DocMarkdown` turns a `<ConsoleMockup>` tag into a real `ConsoleMockup`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. `DocMarkdown` sets it in a framed 16:9 box, so the mockup has a size to fill.

File: `examples/console-mockup/markdown.vue`
