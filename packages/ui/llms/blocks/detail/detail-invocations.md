# DetailInvocations (`detail/detail-invocations`)

> One run of a function, end to end: its status and outcome, the path the request took, the trace that timed each step and the logs on the same clock. Use it when someone asks why a run failed or was slow; to test code still being edited use `edit/edit-function`.

- Surface: app
- Source: `blocks/detail/detail-invocations/detail-invocations.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-invocations")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CopyText](../../components/copy-text.md), [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), `LogViewerContent`, [LogViewer](../../components/log-viewer.md), [PageHeader](../../components/page-header.md), [ResourceActions](../../components/resource-actions.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), `TableCellLink`, [Tooltip](../../components/tooltip.md), [Trace](../../components/trace.md), `use-locale`
- Skills: `azion-ui-layout`, `azion-ui-states`, `azion-ui-data-viz`

## Asked as

function invocations; invocation detail; function run; request path; trace waterfall; function logs; replay invocation; invocações da função; detalhe da invocação; execução da função; caminho da requisição; rastreamento; one invocation; invocation summary; function invocation; invocação de função

The page a user opens to understand one run of a function: did it work, how long did it take, where did the time go, and what did the code print. It reads top to bottom from the answer to the evidence: the invocation summary, the path the request travelled, the trace that measured each step, and the logs on the same clock. It is a page body for `ConsoleLayout`: the layout owns the rail, the header with the breadcrumb (Functions › the function › Invocations) and the `main`.

## When to use

- Use invocations for one function run end to end (summary, trace, logs).
- A function has run and the user needs one invocation end to end: its status, duration, request and outcome.
- The user arrives from a function's list of runs, from an alert, or from a failed request in an event log.
- Several services touch the request and the user must see which hop spent the time or failed.

## When not to use

- Testing code you are still editing: use the TestRun variant of `edit/edit-function`.
- Searching many requests or events across products: use an event log table, e.g. `view/view-table`.
- The overview of the function itself, its versions or deployments: use `detail/detail-resource`.
- Following a deployment as it builds: use `detail/detail-deployment-logs`.

## Building blocks

### A. Page heading — `PageHeader` (required)

A medium `PageHeader` titled Invocation, singular because the page is one run, with one sentence on what the page shows. The list of runs is the Recent switcher on this page, and the full list lives in Real-Time Events. The function is in the breadcrumb, never repeated as a heading.

### B. Invocation summary — `Card`, `TableCellLink`, `Tooltip`, `CopyText`, `StatusIndicator`, `Button`, `DropdownMenu`, `ResourceActions` (required)

`Card :padded="false"` with three bands. The subject band holds the function `TableCellLink` (its `Tooltip` says where it goes), the invocation ID in code type in a `CopyText`, and the run's `StatusIndicator` (loading while it runs); then Replay as a secondary `Button` (disabled while the run is still going), the Recent switcher, an outlined medium `Button` with the history glyph inside `DropdownMenu.Trigger` (its `Tooltip` inside the trigger, like the actions menu) that opens a `DropdownMenu` of the recent invocations with their status and start that swaps the page to the picked run, and the Invocation actions `ResourceActions` with Function settings, then View logs (`logsHref`) and View metrics (`metricsHref`), two links. The facts band lists Started, Completed, Duration and Location. The state band, on the canvas fill, shows the request that triggered the run in a `CopyText` and its outcome, in danger color when it failed.

### C. Request path — `Subheader`, `FlowDiagram`, `StatusIndicator` (required)

A `Subheader`, then a horizontally scrolling surface holding a `FlowDiagram` with one unstyled `FlowDiagram.Node` per hop: service, resource, function and origin, the last one `terminal`. Each node card has an eyebrow with its glyph and a `StatusIndicator`, its name, and a short list of facts ending on the time spent there. The origin reads its state from the `origin` span, never from the run: Answered, Waiting while the span runs, Timed out when it failed, and a neutral Not reached with no trace button when the function never called it. A node measured by a span carries an outlined small `IconButton` named "Show <name> in the trace" that selects that span and scrolls the trace into view, honoring reduced motion.

### D. Trace — `Trace` (required)

A `Subheader` over the `Trace` waterfall of the run, its spans nested by `parentId` with a service word and glyph, bound with `v-model:selected-key` so a node of the request path and a row of the waterfall are one selection. A failed span carries `status: 'error'` and its `message`; a span still going carries `status: 'running'`.

### E. Logs — `Subheader`, `StatusIndicator`, `LogViewer`, `LogViewerContent` (required)

A `Subheader` over a copyable `LogViewer` whose lines are timed from the run's zero (+16 ms), the same clock as the trace. Warnings and errors use the warning line type and keep the level word in the message; the last line of a completed run is a success line. While the run is going the lines printed so far stay on screen and a loading `StatusIndicator` reading Streaming sits in the section header; the view shows its own loading state only while no line has arrived yet, and `LogViewerContent` holds the empty text.

### F. Load states — `Skeleton`, `Alert`, `EmptyState` (required)

While `loading` is set, the page heading stays over `Skeleton` blocks for the summary, the request path and the logs; when `error` is set, a danger `Alert` with the message and a Try again `Button` (it emits `retry`) takes their place; an `invocations` list set to `[]`, or no `functionDetail`, shows an `EmptyState` saying the function has not run yet.

## Data

The block takes the function and its recent invocations through props, owns the open invocation and the selected span as models, and emits its actions; it fetches nothing. `InvocationsFunction`, `InvocationsInvocation`, `InvocationsLog` and `InvocationsProps` are exported from `detail-invocations.vue`, and `sample.ts` holds the function and runs `variants/preview.vue` passes. The block never reads it: with either prop left out it shows its empty state.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `functionDetail` | `InvocationsFunction` | The function (name, ID, runtime) and the path its requests take (service, resource, rule, origin). |
| `invocations` | `InvocationsInvocation[]` | Recent runs, newest first: their status, times, request, outcome, logs and trace spans. |
| `v-model:invocation` | `string` | The ID of the open run; empty opens the first. Picking one in Recent updates it. |
| `v-model:span` | `string` | The selected trace span; empty selects none. A request path node's jump sets it. |
| `loading` | `boolean` | The runs are loading: skeletons hold the summary, the path and the logs. |
| `error` | `string` | Why the runs could not load: a danger `Alert` with Try again under the heading. |
| `logsHref` | `string` | The Events page filtered to this function over the last 15 minutes; adds View logs to the actions menu. Left out, the item is hidden. |
| `metricsHref` | `string` | The Metrics page of Functions filtered to this function; adds View metrics after View logs. Left out, the item is hidden. |
| `labels` | `InvocationsLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `replay` | `(event, invocation)` | Replay; the page starts the run and reports it through `toast`. |
| `invocation-action` | `(event, value)` | Function settings (`settings`); View logs (`logs`) and View metrics (`metrics`) follow their links. |
| `retry` | `(event)` | Try again in the load error alert; fetch the runs again. |

To go live, render the block from a page that owns the request and the route:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRoute } from 'vue-router'

  import { replayInvocation, useInvocations } from '@/api'
  import DetailInvocations, { type InvocationsInvocation } from './detail-invocations.vue'

  const route = useRoute()
  const { fn, invocations } = useInvocations(route.params.functionId)
  const open = ref(String(route.params.invocationId ?? ''))
  const replay = async (_event: MouseEvent, invocation: InvocationsInvocation) => {
    const next = await replayInvocation(invocation.id)
    toast.info(`Replaying ${invocation.id}`)
    open.value = next.id
  }
</script>

<template>
  <DetailInvocations
    v-if="fn && invocations"
    v-model:invocation="open"
    :function-detail="fn"
    :invocations="invocations"
    @replay="replay"
  />
</template>
```

Then delete `sample.ts` and `variants/`; nothing else imports the sample.

## Do

- Lead with the outcome: the status and the outcome line come before any chart.
- Keep one clock for the trace and the logs, so a line and a span can be read against each other.
- Let a request path node jump to its span; never make the user search the waterfall for it.
- Keep the run switcher in the summary, so the user moves between invocations without leaving the page.
- Disable Replay while a run is still going; Replay emits `replay` and the page reports it through `toast`.

## Don't

- Don't color the outcome without words; the status and the outcome sentence carry the meaning.
- Don't put Replay or the run switcher in the page heading.
- Don't scroll smoothly when the user prefers reduced motion.
- Don't show raw stack traces in the summary; they belong in the failing span and the logs.

## Copy

- **Translate or reword through `labels`:** every string lives in `invocations-copy.ts`; pass `labels` with any key (`{ replay: 'Repetir' }`) to replace it.
- **Heading:** "Invocation", with "One run of this function, end to end: the path the request took and what each step cost."
- **Facts:** "Started", "Completed" ("Not yet" while running), "Duration", "Location".
- **Durations:** milliseconds under a second ("412 ms"), seconds with two decimals above ("1.24 s"); log times relative ("+16 ms").
- **Outcome:** the status code and one sentence, e.g. "502, the origin did not answer within the 1 s budget."
- **Node actions:** "Show <name> in the trace".
- **Menu:** "Function settings", "View logs", "View metrics"; switcher "Recent", group "Recent invocations".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The body renders no landmark of its own; the Request path, Trace and Logs are sections named by their headings.
- The invocation ID and the request are each a `CopyText` with an `aria-label` that names what is copied.
- Status uses `StatusIndicator` with words, never color alone; decorative glyphs are `aria-hidden`.
- The request path node facts are a description list; each jump `IconButton` has an `aria-label` and a matching `Tooltip`.
- The trace is the `Trace` grid, named "Trace of <id>", operable with the keyboard; selecting from the path moves its selection, and the scroll respects `prefers-reduced-motion`.

## States

- Loading: `loading`; skeletons under the heading.
- LoadError: `error`; a danger `Alert` with Try again, which emits `retry`.
- Empty: `invocations` set to `[]` or left out; an `EmptyState`, No invocations yet.
- Completed: the open invocation (`invocation`, the first by default) is a run that served its response, every node tagged Active or Answered, the trace with no error and the logs ending on a success line.
- Error: the open invocation (`invocation="inv_7d41be02"`, `span="response"`) is a run the origin timed out, the danger status and outcome, the function and origin nodes failed, the origin-response span selected with its message, and warning lines in the logs.
- Running: the open invocation (`invocation="inv_6a90c3f7"`) is a run in progress, the loading status, Replay disabled, Completed reading Not yet, running spans, and the lines printed so far with a Streaming indicator in the Logs header.

## Related

- `edit/edit-function`: its TestRun variant runs the function before it ships, with the same trace and logs.
- `detail/detail-resource`: the overview of the function; this page owns the invocation summary card.
- `detail/detail-deployment-logs`: the step logs of a deployment.
- `shell/shell-console`: the `ConsoleLayout` this page body renders in; see `skills/azion-ui-layout`.

## Variants

- `Completed` — primary (the files below)
- `Error` — Use for a failed run: open it with `invocation`, and its failing step with `span`.
- `Running` — Use for a run in progress: Replay waits, and the lines printed so far stay on screen as more arrive.
- `Empty` — Use when the function has not run yet: pass `[]`.
- `Loading` — Use while the runs load: pass `loading`. The heading stays over skeletons.
- `LoadError` — Use when the runs could not load: pass the message in `error`, and answer `retry`.

Each variant is the same screen in another state: `get_block("detail/detail-invocations", { variant })`, or the file under `blocks/detail/detail-invocations/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-invocations`, or read every file on [detail-invocations/code.md](detail-invocations/code.md).

- `blocks/detail/detail-invocations/detail-invocations.vue` (`Completed`)
- `blocks/detail/detail-invocations/sample.ts`
- `blocks/detail/detail-invocations/invocations-format.ts`
- `blocks/detail/detail-invocations/invocations-path.ts`
- `blocks/detail/detail-invocations/parts/invocation-request-path.vue`
- `blocks/detail/detail-invocations/parts/invocation-summary-card.vue`
- `blocks/detail/detail-invocations/invocations-copy.ts`
