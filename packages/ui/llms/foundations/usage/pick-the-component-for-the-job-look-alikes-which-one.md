# Using Azion UI in an app: Look-alikes: which one

> Part of [Using Azion UI in an app](../usage.md).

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
| `CopyButton` / `CopyText` | you already show the value and need only the copy control | the component should show the value and copy it |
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

Also in the app shell: `SkipLink` is the first child of every page shell (the layouts place it for you). For a plan row use `PricingCard`; for an official product scene, `Illustration`; to run real components in a device-sized viewport in docs, `BrowserFrame`.
