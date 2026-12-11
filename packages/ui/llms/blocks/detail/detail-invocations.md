# DetailInvocations (`detail/detail-invocations`)

> The Invocation page of one function run, as a page body for ConsoleLayout: one run end to end. A `PageHeader` titled Invocation opens on the invocation summary `Card` (the function `Link`, the copyable invocation ID with its `StatusIndicator`, Replay, the Recent switcher, an outlined `Button` whose `DropdownMenu` picks another invocation, the Invocation actions menu with Open in Real-Time Events and Function settings, the Started, Completed, Duration and Location facts, and the triggering request with its outcome). Below it the Request path is a `FlowDiagram` with one node per hop (service, resource, function, origin), each with its `Tag`, its facts and the time spent there; a node's `IconButton` selects its span in the `Trace` waterfall and scrolls it into view. The `LogViewer` lists what the function printed, timed on the same clock as the trace. The Error variant opens on a run the origin timed out, with the failing span selected; Running shows a run still in progress, its spans running and the lines printed so far under a Streaming indicator. Built from `PageHeader`, `Card`, `Tooltip`, `CopyButton`, `StatusIndicator`, `Button`, `DropdownMenu`, `IconButton`, `Link`, `Subheader`, `FlowDiagram`, `Tag`, `Trace`, `LogViewer` and `LogViewerContent`; Replay emits `replay`, which the page reports through `toast`.

- Surface: app
- Source: `blocks/detail/detail-invocations/detail-invocations.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-invocations")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CopyButton](../../components/copy-button.md), [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [FlowDiagram](../../components/flow-diagram.md), [IconButton](../../components/icon-button.md), [Link](../../components/link.md), `LogViewerContent`, [LogViewer](../../components/log-viewer.md), [PageHeader](../../components/page-header.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), [Trace](../../components/trace.md), `use-locale`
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

### B. Invocation summary — `Card`, `Link`, `Tooltip`, `CopyButton`, `StatusIndicator`, `Button`, `DropdownMenu`, `IconButton` (required)

`Card :padded="false"` with three bands. The subject band holds the function `Link` (its `Tooltip` says where it goes), the invocation ID in code type with a `CopyButton`, and the run's `StatusIndicator` (loading while it runs); then Replay as a secondary `Button` (disabled while the run is still going), the Recent switcher, an outlined medium `Button` with the history glyph inside `DropdownMenu.Trigger` (its `Tooltip` inside the trigger, like the actions menu) that opens a `DropdownMenu` of the recent invocations with their status and start that swaps the page to the picked run, and the Invocation actions `IconButton` menu with Open in Real-Time Events and Function settings. The facts band lists Started, Completed, Duration and Location. The state band, on the canvas fill, shows the request that triggered the run with a `CopyButton` and its outcome, in danger color when it failed.

### C. Request path — `Subheader`, `FlowDiagram`, `Tag` (required)

A small `Subheader`, then a horizontally scrolling surface holding a `FlowDiagram` with one unstyled `FlowDiagram.Node` per hop: service, resource, function and origin, the last one `terminal`. Each node card has an eyebrow with its glyph and a status `Tag`, its name, and a short list of facts ending on the time spent there. A node measured by a span carries an outlined small `IconButton` named "Show <name> in the trace" that selects that span and scrolls the trace into view, honoring reduced motion.

### D. Trace — `Trace` (required)

A small `Subheader` over the `Trace` waterfall of the run, its spans nested by `parentId` with a service word and glyph, bound with `v-model:selected-key` so a node of the request path and a row of the waterfall are one selection. A failed span carries `status: 'error'` and its `message`; a span still going carries `status: 'running'`.

### E. Logs — `Subheader`, `StatusIndicator`, `LogViewer`, `LogViewerContent` (required)

A small `Subheader` over a copyable `LogViewer` whose lines are timed from the run's zero (+16 ms), the same clock as the trace. Warnings and errors use the warning line type and keep the level word in the message; the last line of a completed run is a success line. While the run is going the lines printed so far stay on screen and a loading `StatusIndicator` reading Streaming sits in the section header; the view shows its own loading state only while no line has arrived yet, and `LogViewerContent` holds the empty text.

### F. Load states — `Skeleton`, `Alert`, `EmptyState` (required)

While `loading` is set, the page heading stays over `Skeleton` blocks for the summary, the request path and the logs; when `error` is set, a danger `Alert` with the message and a Retry `Button` (it emits `retry`) takes their place; an `invocations` list set to `[]` shows an `EmptyState` saying the function has not run yet. The sample runs never show in these states.

## Data

The block takes the function and its recent invocations through props, owns the open invocation and the selected span as models, and emits its actions; it fetches nothing. `InvocationsFunction`, `InvocationsInvocation`, `InvocationsLog` and `InvocationsProps` are exported from `detail-invocations.vue`, and `sample.ts` holds the sample function and runs the block renders when they are left out (and never while `loading` or `error` is set).

| Prop / model         | Type                      | What it does                                                                                       |
| -------------------- | ------------------------- | -------------------------------------------------------------------------------------------------- |
| `functionDetail`     | `InvocationsFunction`     | The function (name, ID, runtime) and the path its requests take (service, resource, rule, origin). |
| `invocations`        | `InvocationsInvocation[]` | Recent runs, newest first: their status, times, request, outcome, logs and trace spans.            |
| `v-model:invocation` | `string`                  | The ID of the open run; empty opens the first. Picking one in Recent updates it.                   |
| `v-model:span`       | `string`                  | The selected trace span; empty selects none. A request path node's jump sets it.                   |
| `loading`            | `boolean`                 | The runs are loading: skeletons hold the summary, the path and the logs.                           |
| `error`              | `string`                  | Why the runs could not load: a danger `Alert` with Retry under the heading.                        |

| Event               | Payload               | When                                                                   |
| ------------------- | --------------------- | ---------------------------------------------------------------------- |
| `replay`            | `(event, invocation)` | Replay; the page starts the run and reports it through `toast`.        |
| `invocation-action` | `(event, value)`      | Open in Real-Time Events (`events`) or Function settings (`settings`). |
| `retry`             | `(event)`             | Retry in the load error alert; fetch the runs again.                   |

To go live, render the block from a page that owns the request and the route:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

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

Then delete `sample.ts` and its import.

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
- **Menu:** "Open in Real-Time Events", "Function settings"; switcher "Recent", group "Recent invocations".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The body renders no landmark of its own; the Request path, Trace and Logs are sections named by their headings.
- The invocation ID and the request each have a `CopyButton` with an `aria-label` that names what is copied.
- Status uses `StatusIndicator` and `Tag` with words, never color alone; decorative glyphs are `aria-hidden`.
- The request path node facts are a description list; each jump `IconButton` has an `aria-label` and a matching `Tooltip`.
- The trace is the `Trace` grid, named "Trace of <id>", operable with the keyboard; selecting from the path moves its selection, and the scroll respects `prefers-reduced-motion`.

## States

- Loading: `loading`; skeletons under the heading, no sample.
- LoadError: `error`; a danger `Alert` with Retry, which emits `retry`.
- Empty: `invocations` set to `[]`; an `EmptyState`, No invocations yet.

- Completed: the open invocation (`invocation`, the first by default) is a run that served its response, every node tagged Active or Answered, the trace with no error and the logs ending on a success line.
- Error: the open invocation (`invocation="inv_7d41be02"`, `span="response"`) is a run the origin timed out, the danger status and outcome, the function and origin nodes failed, the origin-response span selected with its message, and warning lines in the logs.
- Running: the open invocation (`invocation="inv_6a90c3f7"`) is a run in progress, the loading status, Replay disabled, Completed reading Not yet, running spans, and the lines printed so far with a Streaming indicator in the Logs header.

## Related

- `edit/edit-function` — its TestRun variant runs the function before it ships, with the same trace and logs.
- `detail/detail-resource` — the overview of the function; this page owns the invocation summary card.
- `detail/detail-deployment-logs` — the step logs of a deployment.
- `shell/shell-console` — the `ConsoleLayout` this page body renders in; see `skills/azion-ui-layout`.

## Variants

- `Completed` — primary (the files below)
- `Error` — A run the origin timed out: the danger status, the outcome in danger color, the function and origin nodes tagged Failed and Timed out, the failing origin-response span selected in the trace with its message, and the warning lines in the logs.
- `Running` — A run still in progress: a loading Running status, Replay disabled, Completed reading Not yet, the function and origin nodes tagged Running and Waiting, the spans running in the trace and the lines printed so far kept on screen, with a loading Streaming `StatusIndicator` in the Logs header.
- `Loading` — The invocations are loading: under the heading, skeletons hold the summary, the request path and the logs; the sample never shows.
- `LoadError` — The invocations could not load: under the heading, a danger Alert names the failure with Retry, which emits retry.

Each variant is the same screen in another state: `get_block("detail/detail-invocations", { variant })`, or the file under `blocks/detail/detail-invocations/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-invocations`.

- `blocks/detail/detail-invocations/detail-invocations.vue` (`Completed`)
- `blocks/detail/detail-invocations/sample.ts`
- `blocks/detail/detail-invocations/invocations-format.ts`
- `blocks/detail/detail-invocations/parts/invocation-request-path.vue`
- `blocks/detail/detail-invocations/parts/invocation-summary-card.vue`
- `blocks/detail/detail-invocations/invocations-copy.ts`
