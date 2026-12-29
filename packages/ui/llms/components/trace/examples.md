# Trace examples

> Every example of [Trace](../trace.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

A successful run of a function to inspect step by step: the root span, its steps indented under it and the origin fetch with its own children, each drawn as a bar against the run's clock. Search narrows the rows, a parent row expands and collapses, and selecting a row opens its details.

File: `examples/trace/default.vue`

## Statuses

### With error

When a run failed: the span that timed out and the parents it failed are danger bars with an error icon, and the selected span shows its Failed tag and the one-line reason.

File: `examples/trace/with-error.vue`

## States

### Selected

To show one span's details under the waterfall, bound with `v-model:selected-key`: service, start, duration, share of the run and its attributes (method, URL, status code).

File: `examples/trace/selected.vue`

### Loading

While the spans load: `loading` shows placeholder rows in a status region and disables the search until the spans arrive.

File: `examples/trace/loading.vue`

### Empty

When a trace has no spans: the package empty state. Searching for a name no span has shows the no-match state with a Clear search action.

File: `examples/trace/empty.vue`

### Error

When the load failed: a danger state with the message replaces the spans, never the empty state. The toolbar and the axis keep the frame, the search is disabled, and Try again shows because the page listens to `retry`; here it loads the spans.

File: `examples/trace/error.vue`

## Content

### Span events

To mark moments inside a span (a cache miss, the connection opening, the first byte): each event is a marker on its bar, and the selected span lists its events with their times in the details.

File: `examples/trace/span-events.vue`

### Slowest

To point at the step to optimize first: `highlight-slowest` flags the span that took longest, other than the root, with a clock in its row and a Slowest tag in its details.

File: `examples/trace/slowest.vue`

### Critical path

To show which steps set the length of a request: a checkout request that fans out to three fetches in parallel, with its critical path drawn under the bars: verify-session, then the price fetch through its cache miss and origin call, then render. The longest fetch, fetch-recommendations, is off the path, so shortening it would not make the request faster. The selected price fetch shows its self time and its time on the path.

File: `examples/trace/critical-path.vue`

## Layout

### Views

To keep the view the reader picked, bound with `v-model:view` so the page keeps the choice; here the checkout request in Timeline, which packs each nesting level into lanes of bars on one time axis. Waterfall (the default) draws the tree with a bar per row. The View switch in the toolbar changes it; search, selection and the details carry over.

File: `examples/trace/views.vue`

### Tree

To read the nesting as text: `view="tree"` lists the spans with start and duration as text, with no bars; the `zoomable` minimap does not show in this view.

File: `examples/trace/tree.vue`

## Behavior

### Zoom

When a run's short steps are unreadable at full scale: a long export zoomed into its first 120 ms. Drag across the minimap to draw a window, drag its edges or move them with the arrow keys, drag the window to pan, click the minimap for the same steps in a menu, and Reset zoom to see the whole run.

File: `examples/trace/zoom.vue`
