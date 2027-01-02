# Console Mockup examples

> Every example of [Console Mockup](../console-mockup.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Variants

### Default

Use to show a console screen, such as the workloads list, in a panel the host sizes. With `variant` unset each widget keeps its own plating, so this workload screen is framed. The plate scales to the panel width, so cap the panel near the console's own width (here `--container-lg`) and the scene keeps its real proportions instead of zooming in on two rows.

File: `examples/console-mockup/default.vue`

### Window

Use when the scene should read as the console itself, such as a product band: `variant="window"` plates a workload screen as a console window, and frames a fragment in a console window titled with its module. Each fragment keeps its own plating unless `variant` asks for the other one.

File: `examples/console-mockup/window.vue`

### Bare

Use when the host already frames the scene, such as a feature grid cell: `variant="bare"` draws a workload screen without its window and a fragment straight on the host surface. `width` and `fade` re-plate only the workload screens; setting them on a fragment warns in development.

File: `examples/console-mockup/bare.vue`

## Content

### Still fragment

Use `:cursor="false"` for a fragment in a product band that should read like a screenshot. By default a fragment draws its collaborator cursor, as a feature grid shows it.

File: `examples/console-mockup/still-fragment.vue`

### Library

Use to pick a widget: every registered widget in the cell that hosts it on the site, full screens in wide panels and fragments in grid cells that play their beat on hover, framed in a console window or bare as each one is plated by default. These are the only values `name` accepts.

File: `examples/console-mockup/library.vue`

## Compositions

### Markdown

Use to put a console scene in a docs page: `DocMarkdown` turns a `<ConsoleMockup>` tag into a real `ConsoleMockup`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. `DocMarkdown` sets it in a framed 16:9 box, so the mockup has a size to fill.

File: `examples/console-mockup/markdown.vue`
