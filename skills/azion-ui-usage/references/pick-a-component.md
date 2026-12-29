# Pick the component for the job

Name the job first, then take the component made for it. A plain `Input`, a string in a `<span>`
or a `Button` with extra markup is the answer only when no row below fits. For a form field, the
table is in `/azion-ui-form` ("Pick the control from the kind of value"); for a chart,
`/azion-ui-data-viz`; for an AI conversation, `/azion-ui-ai-surfaces`.

## Showing a value

| The screen shows | Use | Never |
| --- | --- | --- |
| A moment in time (created, updated, expires, ran at) | `Timestamp`; in a `DataTable` column, `TableCellTime`; inside a sentence, `useLocale().formatRelativeTime(date)` | a string such as `'Nov 10'` or `'5 minutes ago'` |
| A monetary amount | `CurrencyAmount` | `'$' + value.toFixed(2)` |
| A number, a file size, a percentage, a list of words | `FileSize` for a size on screen; the `useLocale()` formatters (`formatNumber`, `formatFileSize`, `formatList`) | `toFixed`, `toLocaleString` or a hand-made unit ladder |
| The state of a resource (Active, Failed, Paused) | `StatusIndicator`; in a `DataTable` column, `TableCellStatus` (it draws one); `loading` for a state that ends (Deploying) | a coloured `Tag`, a coloured dot drawn by hand |
| How severe a finding is (critical, high, medium, low) | `SeverityTag` | a `Tag` with a hand-picked colour |
| An HTTP method and status (`GET 200`) | `StatusCode` | a `Tag` |
| A category, a label or a result word | `Tag`, also for a result word (Allowed, Blocked, Clean) | a `Chip` (a chip is removable or selectable) |
| A count attached to something (unread, items in a section) | `Badge` | a `Tag` with a number |
| The first value of a list and "+3" for the rest | `OverflowCount` | a truncated string |
| A short value the reader pastes elsewhere (ID, CNAME, token name) | `CopyText` (one line that scrolls; `:bordered="false"` for a fact) | a hand-written clipboard call, text with a `CopyButton` placed by hand |
| A secret shown once at creation (token, access key, password) | The `SecretOnce` part of `account/account-personal-tokens` (below) | a toast holding the value, a masked `CopyText`, a dialog Escape closes |
| Code, config or JSON to read or copy | `CodeBlock` | a `pre` element, a read-only `Textarea` |
| Build, deploy or runtime log lines | `LogViewer` | a `CodeBlock` |
| The facts of one resource (ID, region, created at) | The summary card of `detail/detail-resource`; `KeyValueList` only in a drawer, dialog or settings card (below) | a two-column `Table`; a `PageHeader` over a `Card` of `KeyValueList` as a resource page |
| A person, or the people on something | `Avatar`, `AvatarGroup` | an `img` in a circle |
| A key or a shortcut | `Kbd` | a styled `code` element |
| A value a phone must pick up (an authenticator URI, a link) | `QrCode` | an image from a third-party service |
| A payment card network | `PaymentBrand` | a logo file of your own |
| Another company's mark | `ThirdPartyLogo` | a hand-picked SVG |
| Usage against a limit | `Meter` (a task still running: `Progress`) | a hand-drawn bar |
| A file opened from a list (image, text, JSON, PDF) | `FilePreview` | an `iframe` or `img` by hand |
| How urgent a ticket or task is (urgent, high, medium, low) | `PriorityTag` | a `Tag` with a hand-picked colour |
| Time left before a deadline (a response target, an expiry) | `Countdown` | a relative-time string you refresh by hand |
| The events of one record in order (ticket activity, audit history) | `Timeline` | a list of dated paragraphs |
| The messages of a ticket or case (replies, internal notes) | `MessageThread` | chat bubbles built from `Card` |
| The whole architecture: people, Azion, clouds and their data | `FlowDiagram` with `groups` (pattern `azion-ui-architecture-maps`) | boxes and lines drawn by hand, a second diagram |

**A secret shown once** is `parts/secret-once.vue` of `account/account-personal-tokens`: a dialog only
its acknowledge button closes, the full value in a copy field and a warning `Alert` (Secret once in its
guidelines). **The facts of one resource** sit on its own detail page, in the summary card
(`SummaryFacts`, with Created and Last modified as relative time).

## Look-alikes: which one

| Pair | Use the first when | Use the second when |
| --- | --- | --- |
| `DataTable` / `DataGrid` | people read rows and act on them (sort, filter, select, open) | people edit many cells of many records in place, like a spreadsheet |
| `DataTable` / `Table` | the rows come from data (`data` + `columns`), with sort and pages | a small static table composed by hand |
| `DataTable` / `CardList` | records compare column by column | each record reads as a card (a logo, a title, a few facts) |
| `CollectionControls` / `TableToolbar` | the filter, Refresh, Download CSV and preferences row sits above a `useCollection` table or card list | the controls sit inside a `DataTable` toolbar slot and read its context (`TableRefreshButton`, `TableExportButton`) |
| `Wizard` / `Stepper` | an ordered create needs steps, content and Cancel, Previous, Next | only the step rail is needed and the footer and gating are your own |
| `CodeBlock` / `CodeEditor` | the person reads or copies the code | the person edits the code |
| `DropdownMenu` / `SplitButton` | a button opens a list of actions | one default action has a few related alternatives |
| `DropdownMenu` / `ContextMenu` | the menu opens from a button | the same actions open by right-click or long-press on an item |
| `Button` / `IconButton` | the action has a text label | the action is an icon alone (it needs `aria-label`) |
| `Button` / `HighlightButton` | every action | the one AI entry point of the screen |
| `ButtonGroup` / `ToggleGroup` | several separate actions sit joined in one bar | one of several views or modes is chosen and stays selected |
| `CopyButton` / `CopyText` | the value is not shown as text: a file, a code pane, a field that already holds it | the component should show the value and copy it |
| `Tabs` / `Accordion` | one of a few peer views is visible at a time | sections expand and collapse in place, several may be open |
| `Tabs` / `PageTabs` | the views switch inside a page region | the tabs are the second-level strip of a resource page, under its header, with the resource's actions |
| `Tree` / `SidebarMenu` | the person browses or picks from nested data (files, folders) | the rows are the app's navigation |
| `Dialog` / `Drawer` | a short question or confirmation interrupts the task | a form or a detail opens over the screen that owns it |
| `ConfirmDialog` / `Dialog` | the person confirms one action (most often a delete), or reads a secret shown once | the dialog holds a form: an edit or a rename goes to the page or a drawer |
| `Tooltip` / `Popover` | a short hint shows on hover or focus and holds no control | the panel holds controls or longer content and opens on click |
| `Tooltip` / `Hint` | an existing control needs a hint | a label needs an info glyph that explains it |
| `Alert` / `Toast` | the message belongs to the page or a section and stays | the message confirms something that just happened and leaves |
| `Skeleton` / `Spinner` | content is loading and its shape is known | a short action is running inside a control |
| `Progress` / `UploadProgress` | one measured value against a total | file transfers keep running while the person works elsewhere |
| `EmptyState` / `ErrorBoundary` | there is no data, or a load failed and you render the message | a region may throw while rendering and must not take the page down |
| `ListState` / `EmptyState` | a list is loading, failed, empty or matches nothing (it picks the state and announces it) | a whole page or a region that is not a list has nothing yet |
| `Timestamp` / `DatePicker` | the person reads a date | the person picks a date |
| `Select` / `Combobox` | the value must be one of the options | the list only suggests and a typed value is valid |
| `Card` / `IntegrationCard` | any framed content | a catalog tile for an integration: logo, vendor, installed state, one action |
| `HelpPanel` / `TutorialPanel` | static help for the page | a guided tutorial whose steps point at real controls |
| `SelectionBar` / `SaveBar` | the bar holds the bulk actions of a multiple selection in a list or a table | the bar holds Save and Discard for unsaved edits of a form |
| `ThemePicker` / `ThemeSwitcher` | a settings page asks for the appearance, with a preview card per theme | a compact control in a header or a menu switches the theme |
| `ColorSwatchPicker` / `RadioGroup` | the choices are colours from a short, fixed set (an accent, a label colour) | the choices are labelled options |
| `ScrollArea` / plain overflow | a bounded region scrolls inside the page (a panel body, a wide table) | the page itself scrolls |

Also in the app shell: `SkipLink` is the first child of every page shell (the layouts place it
for you). For a plan row use `PricingCard`; for an official product scene, `Illustration`; to run
real components in a device-sized viewport in docs, `BrowserFrame`.
