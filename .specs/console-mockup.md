---
name: console-mockup
category: content
structure: monolithic
status: implemented
spec_version: 14
template: 2
checksum: 30af87ed1b9ebdb291a4dd459f819deb6044f6efa441a580176bb84e8d7e6374
created: 2026-10-23
last_updated: 2026-12-30
---

# ConsoleMockup — Component Spec

## Purpose

Draws one of the **official console widgets**: a scaled, inert mock of an Azion Console screen or fragment, built from real Azion UI components inside an internal `ConsoleMockupShell` frame (not exported), that marketing bands use to show the product. `name` selects the widget from a closed registry of 80 drawings, loaded on demand, so a page can only render mocks that already exist and the same screen is the same drawing on every page that shows it. The remaining props pass through to the widget that declares them, and a widget that does not declare one keeps its own value.

## When to use

- Use ConsoleMockup to show an official console screen on a marketing band.
- A product band (hero, media split, feature tab, widget grid cell) needs to show a console screen or a fragment of one.
- The same console screen appears on more than one page and must be the same drawing on each.
- Several widgets share one slot (tabs), and only the one showing should play: drive `active` from the host.
- Every widget plays on its own by default (`motion="play"`): a fragment loops its beat while it is in view, on touch screens too. A grid cell that should play only under the pointer sets `motion="hover"` and drives `hovered` from the host. Print, PDF and slide exports set `motion="still"`, which holds every widget on its last beat.

## When NOT to use

- The screen you need is not in the registry: add it to the registry inside Azion UI (drawn in the internal `ConsoleMockupShell` frame). Do not approximate it at the call site.
- A live, working screen at a device size: use `browser-frame`.
- A static product concept drawing: use `illustration`.
- A screenshot or clip in documentation: use `doc-frame`.

## Related

- `illustration`: the same closed-registry pattern for static scenes.
- `texture`: the texture a full-screen widget grounds itself with through `texture`.

## Best practices

- Give the host a size (a height or an aspect ratio). A widget fills its host and scales its design width to fit.
- Host a framed widget (a full screen) in a wide panel, and a fragment in a grid cell with its own padding. A bare fragment floats on the cell's surface and a framed one fades its window into it, so set `--console-mockup-fade-color` on the cell when it is not `--bg-canvas`. The cell clips on both axes (`overflow-clip`, as a media split's media cell does): a fragment's collaborator cursor and shadows float onto the cell's padding, and at a large root font size (200% zoom) its mock text outgrows the drawing; clipping them at the cell's border keeps the page from scrolling sideways. Never frame a fragment with `overflow-x-visible`.
- Leave `variant`, `chrome`, `width`, `tab` and `autoplayInterval` unset unless the host needs a different value: unset keeps the widget's own.
- Leave a fragment's plating to the registry. Each fragment has its own default: a form or a list that reads as a console screen is framed in a console window titled with its module, and a fragment that draws its own card, terminal or code panel is bare, because a window around it would be a window in a window. Set `variant` only when the host needs the other plating, and `chrome` to drop the window's console bar. `width` and `fade` re-plate only the workload screens listed under Props; a fragment keeps its own design width and fade, and the root warns in development when a prop is set on a widget that does not read it.
- Turn `cursor` off when the widget stands for a screen the reader uses alone. Fragments act their beat with a named collaborator cursor; that is right in a feature grid that plays on hover, and a fake second person in a product band that reads as a screenshot.
- Keep the copy beside the widget saying what it shows. Every widget but `function-code` and the coding-agent switch of `functions-start` is hidden from assistive technology.

## Usage

```vue
<script setup>
  import ConsoleMockup from '@aziontech/ui/console-mockup'
</script>

<template>
  <div class="h-96 w-full">
    <ConsoleMockup name="workloads-list" />
  </div>
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<ConsoleMockup>` tag `DocMarkdown` mounts (braced attribute values are JSON), set in a framed 16:9 box because the mockup fills its container. The site draws it as the `ConsoleMockup` scene.

## Props

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| `name` | `'ai-inference-function' \| 'ai-inference-model' \| 'ai-inference-template' \| 'application-accelerator-cookie' \| 'application-accelerator-method' \| 'application-accelerator-query-string' \| 'application-cache' \| 'application-function' \| 'application-rule' \| 'application-version' \| 'applications-create-method' \| 'applications-device-group' \| 'applications-rule-phases' \| 'bot-manager-metrics' \| 'bot-manager-rule' \| 'bot-manager-traffic' \| 'cli-terminal-deploy' \| 'cli-terminal-staging' \| 'cli-terminal-start' \| 'data-stream-connector' \| 'data-stream-sampling' \| 'data-stream-source' \| 'ddos-firewall-modules' \| 'ddos-http-events' \| 'ddos-requests-metric' \| 'edge-dns-dnssec' \| 'edge-dns-nameserver' \| 'edge-dns-record' \| 'environment-summary' \| 'firewall-function' \| 'firewall-modules' \| 'firewall-rules-order' \| 'function-code' \| 'functions-start' \| 'image-processor-events' \| 'image-processor-module' \| 'image-processor-rule' \| 'kv-store-function' \| 'kv-store-key' \| 'kv-store-security-list' \| 'load-balancer-address' \| 'load-balancer-method' \| 'load-balancer-origins' \| 'network-shield-ip-list' \| 'network-shield-lists' \| 'network-shield-rule' \| 'object-storage-access' \| 'object-storage-browser' \| 'object-storage-buckets' \| 'personal-tokens-list' \| 'real-time-events-filter' \| 'real-time-events-log' \| 'real-time-events-volume' \| 'real-time-metrics-dashboard' \| 'real-time-metrics-error-rate' \| 'real-time-metrics-filter' \| 'real-time-metrics-panel' \| 'real-time-metrics-performance-score' \| 'real-time-metrics-status-codes' \| 'sql-database-query' \| 'sql-database-row' \| 'sql-database-table' \| 'sso-sign-in' \| 'team-permissions' \| 'variables-list' \| 'waf-allowed-rule' \| 'waf-firewall-rule' \| 'waf-threat' \| 'workload-create-template' \| 'workload-deploy' \| 'workload-deploy-logs' \| 'workload-deployments' \| 'workload-domain' \| 'workload-domains' \| 'workload-overview' \| 'workload-rollout-rows' \| 'workload-topology-chain' \| 'workload-topology' \| 'workload-topology-flow' \| 'workloads-list'` | — | true | Name of the console widget to draw. |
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

`active` defaults to `true` (a widget plays unless the host says it is hidden) and reads positively, matching `ConsoleMockupShell`. `variant`, `chrome`, `width`, `tab` and `autoplayInterval` default to `undefined` because absence is meaningful: each widget has its own plating, bar, design width, first tab and pace, and an unset prop keeps them. A prop reaches the widget only when the widget declares it, so no prop leaks onto a widget as a stray attribute.

Which widget takes which prop:

- Every widget takes `active`.
- `cursor` reaches every widget through the root's context, not as a forwarded prop; the fragments that act their beat with a collaborator cursor hide it when it is off, and the beat itself still plays.
- A plating prop (`variant`, `chrome`, `width`, `fade` other than `'none'`, `texture` other than `'none'`, `tab`, `autoplayInterval`) set on a widget that does not declare it has no effect and warns in development: `[azion-ui] <ConsoleMockup name="…">: variant, chrome have no effect on this widget …`.
- Fragments but `function-code` and `functions-start` (64) take `variant`, and `chrome` while they are framed. The root draws a framed fragment in a `ConsoleMockupShell` window (console bar titled with the fragment's module, a bottom fade from 80%, a `var(--spacing-lg)` body padding) at a 468 design width (428 below `md`), and the fragment inside scales once to the window's body. The window body resets `--console-mockup-fade-color` to `var(--bg-canvas)` and `--console-mockup-fade-start` to its initial value, so every fade the fragment plays (bottom at rest, top and bottom on the beat) ends on the window's own fill. Framed by default: `application-cache`, `application-rule`, `applications-device-group`, `bot-manager-rule`, `data-stream-connector`, `data-stream-sampling`, `data-stream-source`, `edge-dns-dnssec`, `edge-dns-nameserver`, `edge-dns-record`, `firewall-function`, `firewall-rules-order`, `image-processor-events`, `image-processor-rule`, `kv-store-key`, `load-balancer-method`, `network-shield-ip-list`, `network-shield-rule`, `object-storage-access`, `real-time-events-filter`, `real-time-events-log`, `real-time-events-volume`, `real-time-metrics-dashboard`, `waf-allowed-rule`, `waf-firewall-rule`. The other 39 are bare by default.
- Fragments (63, every fragment but the four static ones, `function-code`, `applications-create-method` and `edge-dns-nameserver`) take `hovered`: `ai-inference-function`, `ai-inference-model`, `ai-inference-template`, `application-accelerator-cookie`, `application-accelerator-method`, `application-accelerator-query-string`, `application-cache`, `application-function`, `application-rule`, `applications-device-group`, `applications-rule-phases`, `bot-manager-metrics`, `bot-manager-rule`, `bot-manager-traffic`, `data-stream-connector`, `data-stream-sampling`, `data-stream-source`, `ddos-firewall-modules`, `ddos-http-events`, `ddos-requests-metric`, `edge-dns-dnssec`, `edge-dns-record`, `environment-summary`, `firewall-function`, `firewall-modules`, `firewall-rules-order`, `functions-start`, `image-processor-events`, `image-processor-module`, `image-processor-rule`, `kv-store-function`, `kv-store-key`, `kv-store-security-list`, `load-balancer-address`, `load-balancer-method`, `load-balancer-origins`, `network-shield-ip-list`, `network-shield-lists`, `network-shield-rule`, `object-storage-access`, `object-storage-browser`, `object-storage-buckets`, `personal-tokens-list`, `real-time-events-filter`, `real-time-events-log`, `real-time-events-volume`, `real-time-metrics-dashboard`, `real-time-metrics-error-rate`, `real-time-metrics-filter`, `real-time-metrics-panel`, `real-time-metrics-performance-score`, `real-time-metrics-status-codes`, `sql-database-query`, `sql-database-row`, `sql-database-table`, `sso-sign-in`, `team-permissions`, `variables-list`, `waf-allowed-rule`, `waf-firewall-rule`, `waf-threat`, `workload-deploy`, `workload-domain`. `function-code` takes `active` only.
- `workloads-list`, `workload-topology`, `workload-domains`, `workload-topology-chain`, `workload-rollout-rows`, `workload-create-template` take `variant`, `chrome`, `width`, `fade`; `workload-deploy-logs` and `workload-create-template` add `autoplayInterval`; `workload-deployments` takes `width` and `fade`.
- `workload-overview` and `application-version` take `tab`, `fade` and `texture`; `functions-start` takes `tab` and `hovered` and plays `agents`, `console` or `cli`.
- `cli-terminal-start`, `cli-terminal-deploy`, `cli-terminal-staging` and `workload-topology-flow` take `active` only. `workload-overview` plays `overview`, `topology` or `deploy`; `application-version` shows `main-settings`, `cache-settings`, `device-groups`, `functions` or `rules-engine`.

## Events

_No events: a widget is a picture; nothing in it reports activation._

## Slots

_No slots: a widget is a closed drawing selected by `name`._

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

- The `window` shell root carries `data-opaque`: its own ground hides the band texture, so content drawn inside the window does not make a band texture hide.

## Motion & Animations

| Trigger | Animation / Transition | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
| --- | --- | --- | --- |
| widget entrance | `ConsoleMockupShell` parts: `data-entered:animate-content-enter`, hidden with `opacity-0` until entered, staggered one `beat` apart with `--content-enter-delay` | `content-enter`; the beat from `duration` in `@aziontech/theme/animations` | `motion-reduce:animate-none motion-reduce:opacity-100`, parts drawn in place |
| row inserted or removed inside a fragment | Vue `<Transition>` from `-translate-y-1 opacity-0` with `transition`: enter `duration-moderate-02 ease-productive-entrance`, leave `duration-fast-02 ease-productive-exit` | catalog durations and curves | `motion-reduce:transition-none` |
| result, summary or tab body swapped inside a widget | Vue `<Transition>` from `opacity-0` with `transition-opacity duration-moderate-02 ease-in-out` | catalog durations and easing | `motion-reduce:transition-none` |
| select list opened or closed inside a fragment | Vue `<Transition>`: `animate-popup-scale-in` / `animate-popup-scale-out` about `--popup-origin` | `popup-scale-in`, `popup-scale-out` | `motion-reduce:animate-none` |
| state change inside a fragment (cursor travel, highlight, toggle, elevator step) | `transition-*` with `duration-*` and `ease-*` tokens | catalog durations and curves | `motion-reduce:transition-none` |
| transcript entry added inside `functions-start` | Vue `<TransitionGroup>` from `opacity-0` with `transition-opacity duration-moderate-02 ease-productive-entrance` | catalog durations and curves | `motion-reduce:transition-none` |

The only keyframe animation is the shell's part entrance (`animate-content-enter`, one run per entrance); every other motion above is a transition. The running step of the deploy logs widget is marked by its spinner and a `var(--text-default)` sentence, not by a looping sweep. The root itself carries no motion; every transition lives in a widget file, each paired with its `motion-reduce:` escape.

## Tokens

| Region | Token (TOKENS.md) |
| --- | --- |
| framed fragment window body padding | `var(--spacing-lg)` |
| framed fragment fade color | `var(--bg-canvas)` |

The root's own tokens are the padding and fade color of the window it draws around a framed fragment; the window itself is a `ConsoleMockupShell` and draws with its tokens. Each widget draws with the tokens of the Azion UI components it is composed of, plus `var(--bg-canvas)`, `var(--bg-surface)`, `var(--border-default)`, `var(--text-default)`, `var(--text-muted)`, `var(--shape-card)` and `var(--shape-control)` on its own surfaces.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| --- | --- | --- |
| — (no Figma source): the rim light on the three code panels (`function-code`, `application-function`, `kv-store-function`), the CLI terminal block and the `functions-start` transcript surfaces | the `--illustration-rim*` tokens with a fallback that draws the same ramp from `var(--border-default)` on `var(--bg-surface)` at `var(--border-width-2)` | `TODO: drop the fallbacks once the illustration theme foundation lands on main` |

## Accessibility (WCAG 2.2 AA)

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

## Performance

- Bundle budget: the `console-mockup` entry in `.size-limit.json` (initial chunk only); every widget is its own async chunk from the registry. The plating registry and the part that draws a loaded widget (framed or bare) are one small async chunk loaded beside the widget, and the window it draws around a framed fragment is the `ConsoleMockupShell` chunk the fragments already load.
- Runtime budget: one widget's timers while it plays its beat; none at rest.
- Heavy parts: every widget, lazy.

## Examples

- Default: a framed widget (`workloads-list`) in a panel host.
- Window: `variant="window"` on one workload screen and on one fragment.
- Bare: `variant="bare"` on the same workload screen and fragment.
- Still fragment: a fragment with `:cursor="false"`. **Justified addition:** `cursor` is a render path none of the other examples turns off.
- Library: every registered widget in the cell that hosts it on the site. **Justified addition:** `name` is the main public API and its values are a closed registry, so this example is the only place a consumer can see what `name` accepts. It is not snapshotted (`visual: false`): fragments run timers and the registry resolves lazily, so its pixels are not deterministic; Default, Window and Bare carry the pixel contract.
- Markdown: a `<ConsoleMockup name="…" />` tag in its frame rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.

There is no `Sizes` example (no `size` prop) and no `Loading` / `Disabled` example (neither prop is declared).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
