# What to read, per kind of piece

<!-- Written from reading-list.json by `node packages/ui/scripts/check-reading-list.mjs --write`. Edit the JSON, not this page. -->

The `ui-craft` review reads only the skills of the kind of piece you changed. Each name below is
the skill `skills/azion-ui-<name>/SKILL.md`. A row is the least you read: when a piece holds
something another skill covers (a card with a chart), read that skill too.

| Kind of piece | Read | Questions of this kind |
| --- | --- | --- |
| `component/action` | `quick-cleanup`, `ux-heuristics`, `states`, `motion-polish`, `verify` | `pending-action`, `importing-blocks` |
| `component/ai` | `quick-cleanup`, `ai-surfaces`, `generative-ui`, `states`, `motion-polish`, `verify` | `data-states`, `pending-action`, `importing-blocks` |
| `component/chart` | `quick-cleanup`, `data-viz`, `theming-dark-mode`, `states`, `verify` | `chart-form`, `data-states`, `importing-blocks` |
| `component/code` | `quick-cleanup`, `theming-dark-mode`, `states`, `microcopy`, `verify` | `data-states`, `importing-blocks` |
| `component/content` | `quick-cleanup`, `microcopy`, `theming-dark-mode`, `verify` | `column-values`, `importing-blocks` |
| `component/data` | `quick-cleanup`, `tables`, `lists`, `states`, `architecture-maps`, `verify` | `data-states`, `column-values`, `one-column`, `importing-blocks` |
| `component/docs` | `quick-cleanup`, `microcopy`, `navigation`, `layout`, `verify` | `container`, `importing-blocks` |
| `component/feedback` | `quick-cleanup`, `states`, `errors`, `motion-polish`, `microcopy`, `verify` | `error-place`, `pending-action`, `importing-blocks` |
| `component/input` | `quick-cleanup`, `form`, `errors`, `states`, `microcopy`, `verify` | `error-place`, `data-states`, `importing-blocks` |
| `component/layout` | `quick-cleanup`, `layout`, `navigation`, `states`, `verify` | `container`, `one-column`, `importing-blocks` |
| `component/marketing` | `quick-cleanup`, `site-pages`, `layout`, `motion-polish`, `theming-dark-mode`, `verify` | `band-order`, `container`, `importing-blocks` |
| `component/navigation` | `quick-cleanup`, `navigation`, `ux-heuristics`, `motion-polish`, `verify` | `one-column`, `active-place`, `importing-blocks` |
| `component/overlay` | `quick-cleanup`, `ux-heuristics`, `create-surface`, `in-product-help`, `motion-polish`, `verify` | `focus-return`, `importing-blocks` |
| `component/section` | `quick-cleanup`, `site-pages`, `layout`, `microcopy`, `motion-polish`, `verify` | `band-order`, `container`, `importing-blocks` |
| `block/account` | `quick-cleanup`, `product-screens`, `form`, `states`, `microcopy`, `verify` | `data-states`, `error-place`, `container` |
| `block/ai` | `quick-cleanup`, `product-screens`, `ai-surfaces`, `states`, `motion-polish`, `verify` | `data-states`, `pending-action`, `focus-return` |
| `block/auth` | `quick-cleanup`, `product-screens`, `form`, `errors`, `microcopy`, `verify` | `error-place`, `pending-action` |
| `block/create` | `quick-cleanup`, `product-screens`, `create-surface`, `form`, `errors`, `verify` | `create-place`, `error-place`, `pending-action` |
| `block/dashboard` | `quick-cleanup`, `product-screens`, `data-viz`, `states`, `layout`, `verify` | `chart-form`, `data-states`, `filters-above`, `container` |
| `block/detail` | `quick-cleanup`, `product-screens`, `api-data`, `tables`, `states`, `verify` | `data-states`, `names-not-ids`, `active-place` |
| `block/edit` | `quick-cleanup`, `product-screens`, `create-surface`, `form`, `errors`, `verify` | `create-place`, `error-place`, `pending-action` |
| `block/page` | `quick-cleanup`, `site-pages`, `layout`, `microcopy`, `motion-polish`, `verify` | `band-order`, `container` |
| `block/settings` | `quick-cleanup`, `create-surface`, `form`, `layout`, `in-product-help`, `verify` | `error-place`, `one-column`, `container` |
| `block/shell` | `quick-cleanup`, `product-screens`, `navigation`, `layout`, `motion-polish`, `verify` | `active-place`, `one-column`, `container` |
| `block/state` | `quick-cleanup`, `product-screens`, `states`, `errors`, `microcopy`, `verify` | `data-states`, `error-place` |
| `block/top-bar` | `quick-cleanup`, `navigation`, `create-surface`, `layout`, `verify` | `active-place`, `create-place` |
| `block/view` | `quick-cleanup`, `lists`, `tables`, `states`, `query-explorer`, `verify` | `data-states`, `filters-above`, `column-values`, `names-not-ids` |
| `example` | `quick-cleanup`, `usage`, `microcopy`, `verify` | `one-thing` |
| `demo` | `quick-cleanup`, `product-screens`, `navigation`, `states`, `final-polish`, `verify` | `active-place`, `data-states`, `one-thing` |
| `docs-page` | `quick-cleanup`, `layout`, `navigation`, `microcopy`, `verify` | `container`, `active-place` |

## Questions every kind answers

- `tokens`: Is every part an Azion UI component and every color, type size, space, shape and shadow a token?
- `themes`: Does it read well in light and in dark with no edit for one theme?
- `keyboard`: Can you do everything with the keyboard alone, does Esc close only the top layer, and does no shortcut fire while typing?
- `names`: Does every control have a role, a name and a visible focus, and a big enough target on touch?
- `direction`: Does it mirror under dir="rtl", with numbers, codes and addresses still readable?
- `widths`: Does it hold at 320 px and at 1920 px with no sideways scroll of the page?
- `motion`: Does all motion come from the theme and stop when the reader asks for less?
- `strings`: Is every string in the locale catalogs, in sentence case, with one word per concept?
- `built-once`: Is each recurring element one shared part, not markup typed again?

## Questions of some kinds

- `pending-action`: While the action runs, is only its own control busy, and does the result or the failure show next to it?
- `importing-blocks`: Do the blocks that import it still look and work as on the base? They are read-only here.
- `data-states`: Do loading, empty, partial, error and success each exist and look different?
- `chart-form`: Does the chart type answer the question asked, and can it be read without color?
- `column-values`: Do numbers and dates in a column line up (tabular-nums, same side)?
- `one-column`: Does the content of every row start on the same x, measured and not guessed?
- `container`: Do the width, the boundary and the rhythm come from the layout classes, never from a raw size?
- `error-place`: Does each failure show where the reader can fix it, and once?
- `band-order`: Do the bands follow the Web Design Guide, with one main action and no two filled rows touching?
- `active-place`: Is there one navigation per level, and does the active item agree with the route?
- `focus-return`: Does focus go in on open and back to the trigger on close?
- `create-place`: Is the create or edit on the surface the skill asks for, with one commit bar and an unsaved-changes guard?
- `filters-above`: Does each filter sit above everything it changes, and change nothing above it?
- `names-not-ids`: Is every reference shown by name, with a visible state when the name cannot be found?
- `one-thing`: Does it show one job a person would copy, with sample data from the example rules?

## What each kind does not read, and why

Before this table every review went through the same 17 skills, from `usage` to `verify` below,
whatever the piece was, and no review was sent to the other eight. Now a skill is read by the kinds in its
second column. Its rules still hold everywhere: the gates and the questions above check them.

| Skill | Read by | Not read by the others because it applies when |
| --- | --- | --- |
| `usage` | `example` | the piece shows how an app imports and uses Azion UI. The import and token gates already check every other piece. |
| `ux-heuristics` | `component/action`, `component/navigation`, `component/overlay` | the piece is a choice the reader makes: an action, a menu, an overlay. Screens get the same answer from the product-screens skill. |
| `states` | `component/action`, `component/ai`, `component/chart`, `component/code`, `component/data`, `component/feedback`, `component/input`, `component/layout`, `block/account`, `block/ai`, `block/dashboard`, `block/detail`, `block/state`, `block/view`, `demo` | the piece waits for data or for an action. |
| `form` | `component/input`, `block/account`, `block/auth`, `block/create`, `block/edit`, `block/settings` | the piece holds a field. |
| `create-surface` | `component/overlay`, `block/create`, `block/edit`, `block/settings`, `block/top-bar` | the piece opens, holds or commits a create or an edit. |
| `errors` | `component/feedback`, `component/input`, `block/auth`, `block/create`, `block/edit`, `block/state` | the piece can fail in front of the reader and owns where the message goes. |
| `tables` | `component/data`, `block/detail`, `block/view` | the piece has rows and columns. |
| `lists` | `component/data`, `block/view` | the piece lists many records of one kind. |
| `navigation` | `component/docs`, `component/layout`, `component/navigation`, `block/shell`, `block/top-bar`, `demo`, `docs-page` | the piece moves the reader between places. |
| `microcopy` | `component/code`, `component/content`, `component/docs`, `component/feedback`, `component/input`, `component/section`, `block/account`, `block/auth`, `block/page`, `block/state`, `example`, `docs-page` | the piece ships its own words. Everywhere else the strings question covers it. |
| `layout` | `component/docs`, `component/layout`, `component/marketing`, `component/section`, `block/dashboard`, `block/page`, `block/settings`, `block/shell`, `block/top-bar`, `docs-page` | the piece sets the width or the vertical rhythm of a page. Smaller pieces take the width of their parent. |
| `quick-cleanup` | every kind | always |
| `theming-dark-mode` | `component/chart`, `component/code`, `component/content`, `component/marketing` | the piece chooses colors that are not the default surface and text. Everywhere else the themes question covers it. |
| `data-viz` | `component/chart`, `block/dashboard` | the piece draws a chart or a figure. |
| `motion-polish` | `component/action`, `component/ai`, `component/feedback`, `component/marketing`, `component/navigation`, `component/overlay`, `component/section`, `block/ai`, `block/page`, `block/shell` | the piece moves by itself, opens or closes. Everywhere else the motion question covers it. |
| `final-polish` | `demo` | the piece is a whole flow, which only a demo is. |
| `verify` | every kind | always |
| `ai-surfaces` | `component/ai`, `block/ai` | the piece is part of an assistant. |
| `generative-ui` | `component/ai` | the piece is drawn inside a chat answer. |
| `architecture-maps` | `component/data` | the piece is a diagram of connected parts (FlowDiagram is a data component). |
| `api-data` | `block/detail` | the piece shows one resource and what it points to. |
| `in-product-help` | `component/overlay`, `block/settings` | the piece explains itself: a hint, a popover, a settings row. |
| `product-screens` | `block/account`, `block/ai`, `block/auth`, `block/create`, `block/dashboard`, `block/detail`, `block/edit`, `block/shell`, `block/state`, `demo` | the piece is a console screen that no narrower skill owns. Lists and settings have theirs. |
| `query-explorer` | `block/view` | the piece asks and answers a query. |
| `site-pages` | `component/marketing`, `component/section`, `block/page` | the piece is a band or a page of the marketing site. |

No kind reads these, on purpose:

- `adoption`: It moves an existing app onto Azion UI. No piece of Azion UI itself is an app being moved.
- `azion-api`: It is about calling the Azion API from an app: network and tokens, nothing a reader sees.
