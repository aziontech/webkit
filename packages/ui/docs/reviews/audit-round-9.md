# Audit round 9: full audit

Round 9 (A9, 2026-12-22) repeats the full audit of round 8 on `feat/webkit-ai-ready` at `eb9e3e67ec`. The owner asked for it, with the no-brainers fixed at once and only what changes much of the pattern brought back.

## Method

- **Code.** 36 finders read every component, block, demo page, docs page, script and workflow; a second agent tried to refute each finding.
- **Visual.** Every example, block state, demo and main docs page was shot in light at 1280, dark at 390 and dark right-to-left; 58 reviewers read the 1,289 contact sheets and a second agent checked each finding.
- **Machine sweep.** `audit-probe.mjs --all` over 8,172 page passes (phone, phone right-to-left, desktop).
- **Fixes.** Each fixer judged its findings again before editing, and a second agent reviewed the diff of every area.

The code verifiers refuted 1 of 514 findings, which is lenient; read the P3 counts as candidates, not as proof of 162 user-visible defects.

## Summary

| Pass   | Severity | Confirmed | Fixed | Owner |
| ------ | -------- | --------- | ----- | ----- |
| code   | P1       | 23        | 23    | 0     |
| code   | P2       | 320       | 316   | 4     |
| code   | P3       | 170       | 168   | 2     |
| visual | P1       | 1         | 1     | 0     |
| visual | P2       | 77        | 77    | 0     |
| visual | P3       | 220       | 218   | 2     |

## The P1 findings

| Id       | Finding                                                                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| A9-C02-1 | Markdown parser garbles fenced code inside a list item, and a fence with an info string swallows the rest of the answer                               |
| A9-C03-1 | Sending while dictating brings the sent prompt back into the composer, and edits made while dictating are overwritten                                 |
| A9-C04-1 | MapChart never shades France, the United Kingdom, Russia, Benin, Burkina Faso or Serbia: the shapes use retired country codes                         |
| A9-C04-2 | When charts share v-model:active-index, a keyboard user hears another chart's values                                                                  |
| A9-C05-1 | CodeBlock shell highlighting drops characters: a quote that spans lines, `$(`, `$1`, `$?`, `$@`, `$((` and `\'` lose the quote or the `$`             |
| A9-C09-1 | DataGrid: clicking away from an open cell editor pulls focus back into the grid                                                                       |
| A9-C09-2 | DataGrid: an open edit is tied to the row index, so a row change during the edit writes to another record                                             |
| A9-C09-3 | DataGrid on touch: a second tap on a row checkbox toggles twice, and touching the active boolean cell to scroll flips its value                       |
| A9-C13-1 | Try again and Load more in Combobox and searchable MultiSelect cannot be reached by keyboard                                                          |
| A9-C17-1 | NavigationMenu: reopening a panel while it is still closing makes the open panel vanish                                                               |
| A9-B01-1 | Change plan drawer: Update shows the new card, but Upgrade then submits card: null and the old card is charged                                        |
| A9-B01-2 | Onboarding form: a new card typed in the upgrade drawer is never sent to the app                                                                      |
| A9-B01-4 | Onboarding form: cancelling the upgrade drawer overwrites the billing period and address already confirmed                                            |
| A9-B02-1 | Create zone import silently corrupts records, and Undo can drop a later import                                                                        |
| A9-B02-2 | Records that arrive after the form is set up never seed it: the deploy drawer submits an empty environment and the deploy form loses setting defaults |
| A9-B04-1 | A topology change staged while a deploy runs is marked live without ever being sent                                                                   |
| A9-B04-2 | Zone file import truncates a multi-line TXT record and marks it Ready                                                                                 |
| A9-B05-1 | edit-variables: Download CSV writes saved secret values in clear text                                                                                 |
| A9-B07-1 | Query editor claims "No tables yet" while the tables load and when they fail to load, and hides the error and Try again                               |
| A9-X01-1 | Page JSON can still run script: a scene nested inside a section's props is bound with no filter                                                       |
| A9-X01-2 | safeProps is bypassed by Vue's `.` and `^` key prefixes (`.innerHTML`, `^onclick`)                                                                    |
| A9-X03-1 | DataGrid and SchemaForm reject a decimal comma, so a pt-BR or es phone keyboard cannot enter a decimal, and DataGrid drops the edit on blur           |
| A9-X06-1 | The render_ui MCP App sends clientInfo where the MCP Apps SDK requires appInfo, so an SDK-based host rejects ui/initialize and the view stays blank   |
| A9-V53-1 | HeroSection scene examples draw an empty band: the console scene in the bottom slot collapses to a hairline                                           |

## Owner list

| Id        | Question and recommendation                                                                                                                                                                                                                                                                                                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A9-B02-3  | In the two lists where a pick moves to the next step (the wizard's policy step and Where it runs), should the arrow keys only move focus, with Enter, Space or a click making the choice? I recommend yes: the other create lists keep 'arrow selects', and in Where it runs focus moves to the next step after a pick.                                                                                                |
| A9-X01-5  | Should the hands-off component workflow be split into two jobs: one with read-only access that runs the agent and the gates and hands over a patch, and one with write access that only applies the patch and opens the draft pull request? I recommend yes, before its first real run. release-notes.yml already works this way. It would update R4-AS-5.                                                             |
| A9-B05-15 | On the Profile settings page, State and City always list US places whatever the country, and Font family changes nothing. May we make State and City plain text fields that clear when the country changes, and remove the Font family row? I recommend yes to both: text fields work for every country, and a control that does nothing misleads people.                                                              |
| A9-C05-7  | In the Trace timeline view, may failed bars show the alert icon and the slowest bar the clock icon (the icons the other two views already use), with 'Failed' or 'Slowest' in the hover text and a dashed edge on failed bars too narrow for an icon? I recommend yes: today a colour-blind reader cannot see which span failed, and highlightSlowest shows nothing in this view.                                      |
| A9-C16-15 | A diagram node accepts `active` (part of the highlighted path) but nothing is drawn for it; only the edges draw the path. Should we remove `active` from DiagramNode, or give active nodes an accent border? Recommendation: remove it, with a migration note, because the edges already show the path and `lit` marks the one main node.                                                                              |
| A9-C20-8  | StoryIndexSection and ArticleIndexSection draw their own no-match message at the website's larger scale, but decision F16-15 allows that only for ListingIndexSection. Should the exception cover these two as well, or should both move to ListState, whose smaller console-size message would change how they look? I recommend extending the exception, for the same site-scale reason.                             |
| A9-V06-5  | In the Analytics KPI strip at 1280px, three of the four tiles cut off "vs previous 24 hours", because the figure, the change and the period share one line. Should tiles with the large sans figure put the change and its period on a second line under the figure until the tile is about 384px wide? I recommend yes: the period is always readable and all four tiles match, and the strip gets about 24px taller. |
| A9-V12-6  | In dark mode, should the small Datadog icon turn white, as the Datadog logo in the marquee already does, or stay purple and hard to see? I recommend white in dark, using Datadog's official white symbol, and purple in light.                                                                                                                                                                                        |
| Sweep     | Pagination on touch: page buttons are 28px wide; the rule asks for 44px, and the spec records that a bigger strip was rejected for its look. Grow them, or write the exception.                                                                                                                                                                                                                                        |
| Sweep     | The component pages of website sections draw them in a card about 600px wide while their layout follows the browser width, so columns are squeezed. Show them at page width or scaled in a frame.                                                                                                                                                                                                                      |

## Code findings

| Id        | Severity | Finding                                                                                                                                                                      | Result    |
| --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| A9-C01-1  | P2       | A disabled link button with a disabledReason cannot take focus, so keyboard users never reach the reason                                                                     | fixed     |
| A9-C01-2  | P2       | ToggleGroup shows no selected option in Windows high contrast                                                                                                                | fixed     |
| A9-C01-3  | P2       | A loading ButtonGroup action in the More actions menu looks available and does nothing when chosen                                                                           | fixed     |
| A9-C01-4  | P2       | SplitButton loses keyboard focus when choosing a menu action starts loading                                                                                                  | fixed     |
| A9-C01-5  | P3       | ButtonGroup takes Alt, Ctrl and Meta arrow keys from the browser                                                                                                             | fixed     |
| A9-C01-6  | P2       | SplitButton's primary button runs a menu action that is disabled                                                                                                             | fixed     |
| A9-C01-7  | P3       | ToggleGroup arrow keys start from the selected option instead of the focused one, so they skip options                                                                       | fixed     |
| A9-C01-8  | P3       | A disabled menu button in ButtonGroup is faded twice, unlike the disabled buttons beside it                                                                                  | fixed     |
| A9-C01-9  | P3       | ButtonGroup items cannot say why they are disabled                                                                                                                           | fixed     |
| A9-C01-10 | P3       | CopyButton can report a different value from the one it copied                                                                                                               | fixed     |
| A9-C01-11 | P3       | The SplitButton WithShortcut example drops focus after Send                                                                                                                  | fixed     |
| A9-C01-12 | P3       | The Button spec and example say `label` is required, but it is optional                                                                                                      | fixed     |
| A9-C01-13 | P3       | The ToggleGroup spec contradicts itself on the lock and leaves out a locale key                                                                                              | fixed     |
| A9-C02-1  | P1       | Markdown parser garbles fenced code inside a list item, and a fence with an info string swallows the rest of the answer                                                      | fixed     |
| A9-C02-2  | P2       | Escape on a tooltip or citation card inside ArtifactCanvas closes the whole canvas                                                                                           | fixed     |
| A9-C02-3  | P2       | Editing a multi-line prompt drops its line breaks, and default Copy joins paragraphs and code lines together                                                                 | fixed     |
| A9-C02-4  | P2       | After a load-more that adds nothing, a sent prompt no longer moves to the top of the thread                                                                                  | fixed     |
| A9-C02-5  | P2       | ConversationHistory shows a blank panel when every chat is archived                                                                                                          | fixed     |
| A9-C02-6  | P2       | Skipping a question after picking an option is reviewed as 'Answered'                                                                                                        | fixed     |
| A9-C02-7  | P2       | Enter that confirms an IME composition ends the chat rename early                                                                                                            | fixed     |
| A9-C02-8  | P2       | 'Jump to latest' drops keyboard focus to the page when pressed                                                                                                               | fixed     |
| A9-C02-9  | P2       | A rating made in the narrow action row is never announced                                                                                                                    | fixed     |
| A9-C02-10 | P2       | ConversationHistory ages and date groups freeze at mount time                                                                                                                | fixed     |
| A9-C02-11 | P3       | GenerativeView keeps showing the catalog error after the app passes a catalog                                                                                                | fixed     |
| A9-C02-12 | P3       | Toggling a section or project during a search does nothing visible, then changes the list when the search is cleared                                                         | fixed     |
| A9-C02-13 | P3       | AgentActivity with no steps draws an empty bordered box                                                                                                                      | fixed     |
| A9-C02-14 | P3       | ArtifactCanvas examples have a dead Close button and a download without its rows                                                                                             | fixed     |
| A9-C02-15 | P3       | A ChatMessage mounted with editing already true opens an empty field                                                                                                         | fixed     |
| A9-C03-1  | P1       | Sending while dictating brings the sent prompt back into the composer, and edits made while dictating are overwritten                                                        | fixed     |
| A9-C03-2  | P2       | A server-rendered inline McpAppFrame can stay on 'Loading app' forever, with its cover over the widget                                                                       | fixed     |
| A9-C03-3  | P2       | Pressing Start (or End) voice conversation drops keyboard focus to the page                                                                                                  | fixed     |
| A9-C03-4  | P2       | Removing an attached file, a reference or a tool chip drops focus to the page                                                                                                | fixed     |
| A9-C03-5  | P2       | Stopping dictation and starting it again quickly leaves the microphone running with the control showing Dictate                                                              | fixed     |
| A9-C03-6  | P2       | Every Markdown table flashes the empty state, and announces it, while its divider row streams                                                                                | fixed     |
| A9-C03-7  | P2       | Skip thinking drops keyboard focus to the page                                                                                                                               | fixed     |
| A9-C03-8  | P2       | Removing a reference cuts text out of another reference whose name starts the same                                                                                           | fixed     |
| A9-C03-9  | P2       | Unstarring a model from a favorites list drops focus, and the phone dialog never announces a star change                                                                     | fixed     |
| A9-C03-10 | P2       | The AI chat blocks mount PromptQueue only while it has items, so the first queued message and the emptied queue are never announced                                          | fixed     |
| A9-C03-11 | P3       | Focus is lost when a queued message leaves while its Show more toggle has focus                                                                                              | fixed     |
| A9-C03-12 | P3       | In the / and @ menu, Shift+Tab inserts an option, and a menu closed with Escape reopens on the next letter                                                                   | fixed     |
| A9-C03-13 | P3       | The access picker with no mode chosen is named 'Permissions: ' with nothing after the colon                                                                                  | fixed     |
| A9-C03-14 | P3       | The JSDoc of SourcesItem.description says the source lists do not draw it, but they do                                                                                       | fixed     |
| A9-C03-15 | P3       | The PromptInput spec describes a composer that is no longer drawn                                                                                                            | fixed     |
| A9-C04-1  | P1       | MapChart never shades France, the United Kingdom, Russia, Benin, Burkina Faso or Serbia: the shapes use retired country codes                                                | fixed     |
| A9-C04-2  | P1       | When charts share v-model:active-index, a keyboard user hears another chart's values                                                                                         | fixed     |
| A9-C04-3  | P2       | DonutChart never emits slice-click on touch, and its reading disappears when the finger lifts                                                                                | fixed     |
| A9-C04-4  | P2       | A focused chart always swallows Escape, so the Drawer or Dialog around it cannot be closed with the key                                                                      | fixed     |
| A9-C04-5  | P2       | An active index or key that no longer exists leaves the chart in a broken active state after new data                                                                        | fixed     |
| A9-C04-6  | P2       | Hiding a series from the Chart legend dims every series that is left                                                                                                         | fixed     |
| A9-C04-7  | P2       | Tabbing away from a chart leaves its tooltip, crosshair and dimming on screen                                                                                                | fixed     |
| A9-C04-8  | P2       | MapChart draws the tooltip outside the map for a place that is not in the framed view                                                                                        | fixed     |
| A9-C04-9  | P2       | The Draggable ChartCard example loses keyboard focus when a card moves left or up                                                                                            | fixed     |
| A9-C04-10 | P3       | ContributionGraph jumps back to the latest weeks whenever items gets a new array                                                                                             | fixed     |
| A9-C04-11 | P3       | Stacked bars and areas draw below the plot, over the axis labels, when min is above zero                                                                                     | fixed     |
| A9-C04-12 | P3       | A pen that hovers over a Chart leaves the tooltip stuck open                                                                                                                 | fixed     |
| A9-C04-13 | P3       | DonutChart draws nothing for a slice under 0.6% of the total                                                                                                                 | fixed     |
| A9-C04-14 | P3       | The empty and error slots replace the whole gray placeholder, though specs and the decision say only the label card                                                          | fixed     |
| A9-C04-15 | P3       | Spec and example text contradicts the code: Threshold band order, StatTileGroup cell element, ContributionGraph icons                                                        | fixed     |
| A9-C05-1  | P1       | CodeBlock shell highlighting drops characters: a quote that spans lines, `$(`, `$1`, `$?`, `$@`, `$((` and `\'` lose the quote or the `$`                                    | fixed     |
| A9-C05-2  | P2       | CodeEditor plain editor: Tab and Shift+Tab wipe the browser's undo history                                                                                                   | fixed     |
| A9-C05-3  | P2       | CodeEditor plain editor sizes the textarea narrower than its longest line, so line ends are clipped with no scroll                                                           | fixed     |
| A9-C05-4  | P2       | LogViewer: the warn filter cannot be cleared once the log has no warning line                                                                                                | fixed     |
| A9-C05-5  | P2       | Clear search in the LogViewer and Trace no-match state drops keyboard focus to the page                                                                                      | fixed     |
| A9-C05-6  | P2       | CodeBlock tab strip cannot scroll: tabs past the block's width are cut off and cannot be clicked                                                                             | fixed     |
| A9-C05-7  | P2       | Trace timeline view shows a failed span, and the slowest span, by colour only or not at all                                                                                  | for-owner |
| A9-C05-8  | P2       | CodeBlock diff is wrong for a new file and blank for a deleted file                                                                                                          | fixed     |
| A9-C05-9  | P2       | LogViewer cuts long folder and framework-version lines from the sm breakpoint up, with no way to scroll to the rest                                                          | fixed     |
| A9-C05-10 | P3       | LogViewer prints a dangling '/ gzip:' on a folder line that has a size but no gzipSize                                                                                       | fixed     |
| A9-C05-11 | P3       | CodeBlock colours `//` inside a JavaScript template literal as a comment                                                                                                     | fixed     |
| A9-C05-12 | P3       | CodeBlock reads SCSS and Less `//` comments as selectors, and a brace in one breaks the colours after it                                                                     | fixed     |
| A9-C05-13 | P3       | CodeBlock and CodeEditor specs, one LogViewer prop description and one example summary contradict the code                                                                   | fixed     |
| A9-C05-14 | P3       | CodeEditor: Shift+Tab does not outdent code indented with tab characters                                                                                                     | fixed     |
| A9-C06-1  | P2       | CopyText drops a space at its split point, so the text shown is not the value                                                                                                | fixed     |
| A9-C06-2  | P2       | Accordion builds element ids from the raw item value, so a value with a space breaks aria-controls and the region's name                                                     | fixed     |
| A9-C06-3  | P2       | AudioPlayer misses the duration, and a load error, when the file loads before hydration                                                                                      | fixed     |
| A9-C06-4  | P2       | AudioPlayer keeps playing with no way to stop it when disabled, loading or error turns on during playback                                                                    | fixed     |
| A9-C06-5  | P2       | AudioPlayer shows Pause for a stopped clip after a mid-playback error and Try again                                                                                          | fixed     |
| A9-C06-6  | P2       | AudioPlayer drops keyboard focus when Try again is pressed                                                                                                                   | fixed     |
| A9-C06-7  | P3       | Embed gives a same-origin page allow-same-origin when src changes from another origin                                                                                        | fixed     |
| A9-C06-8  | P2       | Dragging a Carousel by a link or an image starts the browser's own drag and stops the scroll                                                                                 | fixed     |
| A9-C06-9  | P2       | Carousel makes the slide that holds focus inert, so focus is lost while scrolling                                                                                            | fixed     |
| A9-C06-10 | P3       | AvatarGroup shows a broken image when a photo fails before hydration                                                                                                         | fixed     |
| A9-C06-11 | P3       | Accordion.Trigger handles Enter and Space itself, so a held Space flips the panel and the consumer's click listener is skipped                                               | fixed     |
| A9-C06-12 | P3       | Accordion.Item keeps its first value in context, so a changed value toggles the wrong item                                                                                   | fixed     |
| A9-C06-13 | P3       | AvatarGroup keeps its open state after the +N button disappears while the list is open                                                                                       | fixed     |
| A9-C06-14 | P3       | The Carousel default example says the step controls disable themselves, but they hide                                                                                        | fixed     |
| A9-C06-15 | P3       | The Accordion spec says the panel mounts only when open, but it is always rendered                                                                                           | fixed     |
| A9-C07-1  | P2       | ImageGallery viewer: arrow, Home or End keys drop focus when they disable the focused Previous or Next button, and the keys then stop working                                | fixed     |
| A9-C07-2  | P2       | FilePreview's JSON pretty-print changes the file's data: large integers are rounded, duplicate keys vanish, 1.0 becomes 1                                                    | fixed     |
| A9-C07-3  | P2       | NetworkMap city labels are drawn over their own dots on right-to-left pages                                                                                                  | fixed     |
| A9-C07-4  | P2       | OverflowCount: the last Load more removes the focused button and focus drops to the page                                                                                     | fixed     |
| A9-C07-5  | P2       | FilePreview 'Load preview' and ImageGallery 'Try again' remove themselves while focused, with no focus move                                                                  | fixed     |
| A9-C07-6  | P2       | FilePreview cannot draw an SVG passed as base64 unless mimeType names it                                                                                                     | fixed     |
| A9-C07-7  | P2       | Item puts its href on the anchor without the shared safeHref guard                                                                                                           | fixed     |
| A9-C07-8  | P3       | OverflowCount renders a dead link that still says it opens in a new tab when an item's href is dropped                                                                       | fixed     |
| A9-C07-9  | P3       | The FilePreview PDF example bills for 'Edge Storage', a retired Azion product name                                                                                           | fixed     |
| A9-C07-10 | P3       | MessageThread examples quote emails dated after the message that quotes them                                                                                                 | fixed     |
| A9-C07-11 | P3       | KeyValueList's Columns summary describes viewport breakpoints the component does not have                                                                                    | fixed     |
| A9-C07-12 | P3       | KeyValueList spec gives test id fallbacks the code does not produce                                                                                                          | fixed     |
| A9-C07-13 | P3       | HelpPanel, Eyebrow and IntegrationCard specs state facts the components no longer have                                                                                       | fixed     |
| A9-C07-14 | P3       | ImageGallery viewer blocks browser shortcuts that use the arrow keys with a modifier                                                                                         | fixed     |
| A9-C07-15 | P3       | NetworkMap replays its motion on every parent render when region is an inline view object                                                                                    | fixed     |
| A9-C08-1  | P2       | TutorialPanel gets stuck when two steps of a tutorial point at the same hotspot                                                                                              | fixed     |
| A9-C08-2  | P2       | VideoPlayer: on a server-rendered page the seek bar can stay disabled for good, and a failed file never shows the error state                                                | fixed     |
| A9-C08-3  | P2       | VideoPlayer: Mute, Volume and Captions show the old state after the video element is recreated                                                                               | fixed     |
| A9-C08-4  | P2       | VideoPlayer does not announce that a video started generating again, or that it is ready                                                                                     | fixed     |
| A9-C08-5  | P2       | OverflowCount: the last Load more drops keyboard focus out of the popover                                                                                                    | fixed     |
| A9-C08-6  | P2       | VideoPlayer: Try again loses focus to the page body                                                                                                                          | fixed     |
| A9-C08-7  | P2       | PricingCard docs describe actionsPosition="middle" backwards                                                                                                                 | fixed     |
| A9-C08-8  | P3       | Texture pixelate: in right-to-left the drifting waves uncover a strip at the edge                                                                                            | fixed     |
| A9-C08-9  | P3       | VideoPlayer: a new captions array with the same tracks resets the Captions button but not the track                                                                          | fixed     |
| A9-C08-10 | P3       | Timestamp shows '60 minutes ago' instead of an hour near the hour mark                                                                                                       | fixed     |
| A9-C08-11 | P3       | TutorialPanel: a tutorial started by setting activeKey can open already finished or with its popover closed                                                                  | fixed     |
| A9-C08-12 | P3       | OverflowCount chip shows the raw number while its panel and name use the locale's format                                                                                     | fixed     |
| A9-C08-13 | P3       | Spec and prop text that no longer match the code: TutorialPanel and PriorityTag                                                                                              | fixed     |
| A9-C09-1  | P1       | DataGrid: clicking away from an open cell editor pulls focus back into the grid                                                                                              | fixed     |
| A9-C09-2  | P1       | DataGrid: an open edit is tied to the row index, so a row change during the edit writes to another record                                                                    | fixed     |
| A9-C09-3  | P1       | DataGrid on touch: a second tap on a row checkbox toggles twice, and touching the active boolean cell to scroll flips its value                                              | fixed     |
| A9-C09-4  | P2       | DataTable: dragging a column divider moves the wrong way in right-to-left                                                                                                    | fixed     |
| A9-C09-5  | P2       | DataTable: Reset columns does not reset a column that was resized in the same session                                                                                        | fixed     |
| A9-C09-6  | P2       | DataTableLoadMore: a failed page request is repeated in an endless loop                                                                                                      | fixed     |
| A9-C09-7  | P2       | DataTableLoadMore: focus jumps to the new row even if the person moved on while it loaded                                                                                    | fixed     |
| A9-C09-8  | P2       | DataGrid: the grid loses its only tab stop when the active column goes away, or after Ctrl+A on an empty grid                                                                | fixed     |
| A9-C09-9  | P2       | DataGrid: an empty select cell traps the editor on Enter and Tab with no message                                                                                             | fixed     |
| A9-C09-10 | P2       | FilterMenu: a disabled menu still opens from a chip or from open()                                                                                                           | fixed     |
| A9-C09-11 | P2       | FilterMenu: Clear and a chip's remove button drop keyboard focus on the page body                                                                                            | fixed     |
| A9-C09-12 | P2       | FlowDiagram: a node moved left or up past the canvas edge is clipped and cannot be panned to                                                                                 | fixed     |
| A9-C09-13 | P2       | DataTable examples: seven files read the menu value from the DOM event, so every row action gets undefined                                                                   | fixed     |
| A9-C09-14 | P2       | CollectionPreferences: Confirm drops saved preferences the panel does not show                                                                                               | fixed     |
| A9-C09-15 | P2       | DataGrid: Enter that accepts an IME candidate commits the cell and moves down                                                                                                | fixed     |
| A9-C10-1  | P2       | FlowDiagram: a data node without a title draws an empty button with no accessible name                                                                                       | fixed     |
| A9-C10-2  | P2       | PropertyFilter: removing a filter chip or pressing Clear filters drops keyboard focus to the page body                                                                       | fixed     |
| A9-C10-3  | P3       | TransferList with options: any move silently deletes targetKeys that are not in the loaded options                                                                           | fixed     |
| A9-C10-4  | P2       | PropertyFilter: typing an option's label and pressing Enter filters by the label, not by its value                                                                           | fixed     |
| A9-C10-5  | P2       | PropertyFilter: free text that starts with a property name cannot be added, and Enter does nothing                                                                           | fixed     |
| A9-C10-6  | P2       | Tree: ArrowDown gets stuck on an open node that is reloading while it still has children                                                                                     | fixed     |
| A9-C10-7  | P2       | Tree row actions: ArrowDown or ArrowUp on a menu trigger opens the menu and also moves to the next row                                                                       | fixed     |
| A9-C10-8  | P2       | TableCellTags stops refitting on resize when its tags arrive after mount                                                                                                     | fixed     |
| A9-C10-9  | P2       | FlowDiagram: a node moved past the left or top edge is cut off and cannot be scrolled back                                                                                   | fixed     |
| A9-C10-10 | P3       | TransferList disabled: options keep the pointer cursor and the hover fill                                                                                                    | fixed     |
| A9-C10-11 | P3       | Tree takes arrow keys pressed with Ctrl, Meta or Alt that a decision leaves to the browser                                                                                   | fixed     |
| A9-C10-12 | P3       | TransferList: Move selected stays enabled for a selected item that has left the list, then does nothing                                                                      | fixed     |
| A9-C10-13 | P3       | Tree: an action button that appears later adds an extra Tab stop to the treegrid                                                                                             | fixed     |
| A9-C10-14 | P3       | FlowDiagram: a second finger lifted on the node during a drag leaves the drag stuck and unsaved                                                                              | fixed     |
| A9-C10-15 | P3       | Spec text contradicts the code: nameless Pagination buttons in the Usage sample, and wrong names in Tree and Table                                                           | fixed     |
| A9-C11-1  | P2       | A link inside a Markdown heading renders as an anchor inside the heading's own anchor and cannot be opened in DocLayout                                                      | fixed     |
| A9-C11-2  | P2       | DocPrompt copies a multi-paragraph <Prompt> with the sentences glued together                                                                                                | fixed     |
| A9-C11-3  | P2       | DocMarkdown breaks a list at a wrapped line or a nested code block, and ordered numbering restarts at 1                                                                      | fixed     |
| A9-C11-4  | P2       | An MDX tag written inside inline code is rendered as a live component and the rest of the sentence turns into code                                                           | fixed     |
| A9-C11-5  | P2       | An escaped pipe in a table cell splits the cell and shifts the columns                                                                                                       | fixed     |
| A9-C11-6  | P2       | Cmd/Ctrl-click on an outline entry or heading anchor in DocLayout is swallowed, so a section cannot be opened in a new tab                                                   | fixed     |
| A9-C11-7  | P2       | Fenced code in DocMarkdown is titled with the raw language id (bash) instead of the language name (Shell)                                                                    | fixed     |
| A9-C11-8  | P3       | DocFrame full-screen view opened inside a Drawer or Dialog: Tab goes to the drawer behind it and Escape closes both                                                          | fixed     |
| A9-C11-9  | P3       | DocMarkdown can give two headings the same id                                                                                                                                | fixed     |
| A9-C11-10 | P3       | Headings in a non-Latin script get no anchor and vanish from the outline; accented letters are dropped from slugs                                                            | fixed     |
| A9-C11-11 | P3       | DocLayout with sections or a navigation footer but no navigation has no way to reach them below lg                                                                           | fixed     |
| A9-C11-12 | P3       | DocFrame autoplay: changing src while the first clip is still loading leaves the new clip paused                                                                             | fixed     |
| A9-C11-13 | P3       | DocTableOfContents loses the indent of entries deeper than level 3 while the rail still bends for them                                                                       | fixed     |
| A9-C11-14 | P3       | DocMarkdown silently drops the last line when a block tag's opening never closes                                                                                             | fixed     |
| A9-C11-15 | P3       | DocLayout and DocItem specs state behaviour and names the code does not have                                                                                                 | fixed     |
| A9-C12-1  | P2       | Toast: keyboard focus does not expand the stack, so Tab lands on covered or fully invisible toast controls                                                                   | fixed     |
| A9-C12-2  | P2       | Toast: raising an id again while its old toast is leaving makes the new toast vanish from the screen                                                                         | fixed     |
| A9-C12-3  | P2       | UploadProgress: Cancel, Try again, Cancel all and Try failed again drop keyboard focus to the page                                                                           | fixed     |
| A9-C12-4  | P2       | Toast: an action that dismisses its own toast loses focus instead of returning it                                                                                            | fixed     |
| A9-C12-5  | P2       | Alert: Escape on a closable alert inside a Dialog closes the dialog too, and an Escape already handled by an inner menu also dismisses the alert                             | fixed     |
| A9-C12-6  | P2       | Toast: toast.promise ignores the caller's duration and the 10 s minimum for toasts with an action when it settles, and can drop the outcome entirely                         | fixed     |
| A9-C12-7  | P2       | ErrorBoundary: errors thrown while the fallback shows are swallowed, against the spec                                                                                        | fixed     |
| A9-C12-8  | P2       | Progress: `indeterminate` with a `severity` paints a full solid bar with orange segments over it                                                                             | fixed     |
| A9-C12-9  | P3       | OutcomeIcon: the glyph does not redraw when an animated mark changes severity                                                                                                | fixed     |
| A9-C12-10 | P2       | UploadProgress: a failed row without an `error` message shows no failed state                                                                                                | fixed     |
| A9-C12-11 | P2       | UploadProgress: a fully canceled transfer ends with a green check named Succeeded                                                                                            | fixed     |
| A9-C12-12 | P3       | Toast store: callbacks run before the entry is removed, so onClose can recurse forever or lose a new toast                                                                   | fixed     |
| A9-C12-13 | P3       | Toast: a Toaster that unmounts while hovered or focused leaves every later toast paused                                                                                      | fixed     |
| A9-C12-14 | P3       | Progress: an out-of-range value gives invalid ARIA, and max 0 draws a full bar                                                                                               | fixed     |
| A9-C12-15 | P3       | Feedback docs and examples contradict the code (ListState small error colour, UploadProgress usage, Progress simulation, StatusIndicator and Spinner keyboard and link text) | fixed     |
| A9-C13-1  | P1       | Try again and Load more in Combobox and searchable MultiSelect cannot be reached by keyboard                                                                                 | fixed     |
| A9-C13-2  | P2       | Enter that confirms an IME composition commits or creates a value in Combobox, MultiSelect and the searchable selects                                                        | fixed     |
| A9-C13-3  | P2       | Pressing Combobox's clear button first commits the abandoned text and emits create                                                                                           | fixed     |
| A9-C13-4  | P2       | A disabled Combobox option can be committed by typing its value                                                                                                              | fixed     |
| A9-C13-5  | P2       | Previous and Next on a whole-day range land one minute off and start or end at midnight                                                                                      | fixed     |
| A9-C13-6  | P2       | Relative month ranges overflow at month end and use UTC months for a snapped range                                                                                           | fixed     |
| A9-C13-7  | P2       | With show-time off, DateRangePicker still commits times of day the person cannot see or edit                                                                                 | fixed     |
| A9-C13-8  | P2       | The Code block button writes a closing fence with the rest of the line after it, so the block never closes                                                                   | fixed     |
| A9-C13-9  | P2       | A read-only MarkdownEditor is a focus stop with no role and no name                                                                                                          | fixed     |
| A9-C13-10 | P2       | DatePicker and DateRangePicker inside a Field do not expose the chosen value to screen readers                                                                               | fixed     |
| A9-C13-11 | P2       | Clicking or tapping a focused Combobox never reopens its list                                                                                                                | fixed     |
| A9-C13-12 | P2       | With server filtering, Combobox keeps the last narrowed options and shows the raw value instead of the label                                                                 | fixed     |
| A9-C13-13 | P2       | Ghost LanguageSelect shows only a chevron when no language is picked                                                                                                         | fixed     |
| A9-C13-14 | P2       | The default DateRangePicker example says 'Times in UTC' but the picker works in the local zone                                                                               | fixed     |
| A9-C13-15 | P3       | Hint's default example puts the Hint inside the label, which its own spec forbids                                                                                            | fixed     |
| A9-C14-1  | P2       | SchemaForm: a failed options loader shows a dead Try again button on a Combobox field, and an array field shows it as an empty list                                          | fixed     |
| A9-C14-2  | P2       | Cmd/Ctrl+Enter on a focused Switch flips the setting and blocks the form's submit shortcut; on a Rating star it picks that star                                              | fixed     |
| A9-C14-3  | P2       | Slider never emits change when assistive technology adjusts the native range input                                                                                           | fixed     |
| A9-C14-4  | P2       | Select: a list that is open when the field becomes disabled or read-only cannot be closed                                                                                    | fixed     |
| A9-C14-5  | P2       | PaymentCardForm turns a pasted or filled four-digit year into an expired card                                                                                                | fixed     |
| A9-C14-6  | P3       | The Delete key gets stuck at a mask separator in PaymentCardForm and PhoneInput                                                                                              | fixed     |
| A9-C14-7  | P2       | NumberInput drops the Field's description and error association when the consumer passes aria-describedby                                                                    | fixed     |
| A9-C14-8  | P2       | SchemaForm: a top-level field's when predicate gets an empty object as its parent                                                                                            | fixed     |
| A9-C14-9  | P2       | SchemaForm repeat: removing an item leaves drafts and server errors on the wrong row                                                                                         | fixed     |
| A9-C14-10 | P2       | TagEditor crashes when a tag key is the name of an Object.prototype member                                                                                                   | fixed     |
| A9-C14-11 | P2       | PhoneInput turns a pasted number from another country into a wrong but 'complete' number                                                                                     | fixed     |
| A9-C14-12 | P2       | PasswordInput lets phones capitalize and autocorrect a revealed password, and browsers spell-check it                                                                        | fixed     |
| A9-C14-13 | P3       | Slider can commit an off-step value at the end of the track, and End disagrees with the arrows                                                                               | fixed     |
| A9-C14-14 | P3       | SchemaForm CustomField example says the TTL field is below, but it is above                                                                                                  | fixed     |
| A9-C14-15 | P3       | Alt+Arrow (browser Back and Forward) changes the selection in radio groups and the theme switcher                                                                            | fixed     |
| A9-C15-1  | P2       | Collapsing or expanding an off-canvas Sidebar from the keyboard drops focus to body                                                                                          | fixed     |
| A9-C15-2  | P2       | AppLayout drops focus to body when the help region or split panel closes, or when the split panel changes position                                                           | fixed     |
| A9-C15-3  | P2       | Two pointer presses on a resize handle leave it dragging forever                                                                                                             | fixed     |
| A9-C15-4  | P2       | A Sidebar with resizable but no collapsible can be dragged out of the layout with no way back                                                                                | fixed     |
| A9-C15-5  | P2       | CardGrid and BentoGrid keep the old cell count when their list changes inside a v-for or a scoped slot                                                                       | fixed     |
| A9-C15-6  | P2       | On a collapsed Resizable pane, the arrow that should shrink it opens it                                                                                                      | fixed     |
| A9-C15-7  | P2       | ArrowLeft on the Sidebar drag handle never collapses the rail, although the spec and example say it does                                                                     | fixed     |
| A9-C15-8  | P2       | The activity sidebar stays on another group after a page change inside the current group                                                                                     | fixed     |
| A9-C15-9  | P2       | SiteLayout loses focus on every in-site route change                                                                                                                         | fixed     |
| A9-C15-10 | P3       | Subheader copies an old page URL after the address changes                                                                                                                   | fixed     |
| A9-C15-11 | P3       | Choosing a group in the compact navigation drawer changes the saved desktop sidebar state                                                                                    | fixed     |
| A9-C15-12 | P3       | A focused ScrollArea swallows Alt+Arrow and other modified keys                                                                                                              | fixed     |
| A9-C15-13 | P3       | The Subheader and DashboardGrid specs contradict their own API                                                                                                               | fixed     |
| A9-C15-14 | P3       | Sidebar examples show one person's name over another person's email                                                                                                          | fixed     |
| A9-C15-15 | P3       | The ActivityBar example summary describes the old sidebar position                                                                                                           | fixed     |
| A9-C16-1  | P2       | SitePage does not treat newsletter-section as a closing band, so the page closes twice                                                                                       | fixed     |
| A9-C16-2  | P2       | MediaTabs with a model index past the rendered tabs shows no media and has no keyboard-reachable tab                                                                         | fixed     |
| A9-C16-3  | P2       | MediaSplit with mediaHref and no media is a mouse-only link                                                                                                                  | fixed     |
| A9-C16-4  | P3       | LinkDirectory shows grey empty cells at lg when groups do not fill the tracks                                                                                                | fixed     |
| A9-C16-5  | P2       | MediaScroll passes active=false for every claim after the first below lg, where every claim is open                                                                          | fixed     |
| A9-C16-6  | P2       | SitePage's Usage snippet passes a hero variant that does not exist                                                                                                           | fixed     |
| A9-C16-7  | P3       | LogoWall renders an unsafe href as a dead link instead of an unlinked cell                                                                                                   | fixed     |
| A9-C16-8  | P3       | MediaScroll changes the open claim without emitting when items shrink                                                                                                        | fixed     |
| A9-C16-9  | P3       | Marquee with no marks or items still draws its eyebrow and band ground                                                                                                       | fixed     |
| A9-C16-10 | P3       | Quote's speaker name is indented 4px from the role and the quotation                                                                                                         | fixed     |
| A9-C16-11 | P3       | FeatureItem's Linked summary says the link covers the whole parent cell, but it does not                                                                                     | fixed     |
| A9-C16-12 | P3       | Diagram docs say a tile's name shows on hover, and point to Controls that no longer exist                                                                                    | fixed     |
| A9-C16-13 | P3       | MediaSplit's prop and slot JSDoc contradict the code and the spec on align and action size                                                                                   | fixed     |
| A9-C16-14 | P3       | CallToAction and Stats specs name a retired variant, a slot that does not exist and the wrong prefix colour                                                                  | fixed     |
| A9-C16-15 | P3       | Diagram's node `active` flag is accepted and documented but draws nothing                                                                                                    | for-owner |
| A9-C17-1  | P1       | NavigationMenu: reopening a panel while it is still closing makes the open panel vanish                                                                                      | fixed     |
| A9-C17-2  | P2       | Tabs and PageTabs with a null value select the last tab instead of the first                                                                                                 | fixed     |
| A9-C17-3  | P2       | Uncontrolled Tabs: removing the active tab leaves no tab selected and no panel                                                                                               | fixed     |
| A9-C17-4  | P2       | DropdownMenu and ContextMenu: ArrowRight, Enter and Space do nothing on a sub-trigger whose sub-menu is already open                                                         | fixed     |
| A9-C17-5  | P2       | NavigationMenu popup is never placed with default-value, an initial v-model or track-anchor=false, and `sticky` is not read                                                  | fixed     |
| A9-C17-6  | P2       | NavigationMenu: the current-page highlight disappears after the first hover, or stays on a page that is no longer current                                                    | fixed     |
| A9-C17-7  | P2       | NavigationMenu: Escape does not close a panel opened by hover while focus is elsewhere (WCAG 1.4.13)                                                                         | fixed     |
| A9-C17-8  | P2       | ContextMenu panel loses its anchor the moment it closes, so its exit animation plays in the wrong place                                                                      | fixed     |
| A9-C17-9  | P2       | Stepper and Wizard: no step has aria-current when the current step is in error or running                                                                                    | fixed     |
| A9-C17-10 | P2       | Breadcrumb does not refit its fold when labels change but the number of items does not                                                                                       | fixed     |
| A9-C17-11 | P3       | SidebarMenu: focus is lost on Back after using the level picker to reach a level opened before                                                                               | fixed     |
| A9-C17-12 | P3       | Tabs: the active highlight stays at its old position when the text direction changes                                                                                         | fixed     |
| A9-C17-13 | P3       | NavigationMenu.Viewport and Content drop the consumer's attributes, and the popup is a second, unnamed nav landmark                                                          | fixed     |
| A9-C17-14 | P3       | A disabled Link or Breadcrumb.Item still opens its page on a middle click                                                                                                    | fixed     |
| A9-C17-15 | P3       | Navigation specs describe props, ARIA and behaviour the code no longer has, and one Usage sample breaks its own rule                                                         | fixed     |
| A9-C18-1  | P2       | Command runs the active item when Enter only commits IME text, and Esc during composition leaves a nested page                                                               | fixed     |
| A9-C18-2  | P2       | Tooltip stays stuck open when `disabled` turns true while it is open                                                                                                         | fixed     |
| A9-C18-3  | P2       | Tooltip opens on a plain touch tap, and opens after a click made before the hover delay                                                                                      | fixed     |
| A9-C18-4  | P2       | HoverCard closes when the pointer leaves although keyboard focus is still on the trigger or inside the card                                                                  | fixed     |
| A9-C18-5  | P2       | Command highlights nothing when it opens before its items have loaded, so Enter does nothing                                                                                 | fixed     |
| A9-C18-6  | P2       | A Dialog or ConfirmDialog opened over a Drawer or another Dialog does not dim the panel under it                                                                             | fixed     |
| A9-C18-7  | P2       | ConfirmDialog typed confirmation loses focus when Enter starts the action                                                                                                    | fixed     |
| A9-C18-8  | P2       | Command shortcut flickers while the keys are held and fires with extra modifiers                                                                                             | fixed     |
| A9-C18-9  | P2       | Tooltip and HoverCard that start open never describe their trigger                                                                                                           | fixed     |
| A9-C18-10 | P3       | First hover after a keyboard press or Esc does not open the tooltip                                                                                                          | fixed     |
| A9-C18-11 | P3       | PopoverFooter exposes a contentinfo landmark                                                                                                                                 | fixed     |
| A9-C18-12 | P3       | Pressing the search icon or the Esc hint in the Command bar does not focus the field                                                                                         | fixed     |
| A9-C18-13 | P3       | ConfirmDialog docs still say the overlay closes it, and its size prop doc contradicts the standard                                                                           | fixed     |
| A9-C18-14 | P3       | Tooltip and Command specs describe a look and an order the code no longer has                                                                                                | fixed     |
| A9-C18-15 | P3       | Two examples do not show what they claim: the FilterBuilder close button and the Bottom drawer header                                                                        | fixed     |
| A9-C19-1  | P2       | ArticleBodySection: a code fence whose info string is not plain letters turns the rest of the article into one code block                                                    | fixed     |
| A9-C19-2  | P2       | HeroFormSection: submitting with Enter loses keyboard focus, so the confirmation never receives it                                                                           | fixed     |
| A9-C19-3  | P2       | ArticleBodySection: choosing an 'On this page' entry scrolls but leaves keyboard focus in the outline                                                                        | fixed     |
| A9-C19-4  | P2       | ArticleBodySection: numbered lists with blank lines between items restart at 1 on every item                                                                                 | fixed     |
| A9-C19-5  | P2       | HeroFormSection select: the no-match row is a role=status paragraph inside the listbox (the defect A8-C13-1 fixed elsewhere)                                                 | fixed     |
| A9-C19-6  | P2       | ArticleIndexSection: pressing the empty-state clear button drops focus to the page                                                                                           | fixed     |
| A9-C19-7  | P3       | ArticleIndexSection: the list goes empty when `allLabel` changes after mount                                                                                                 | fixed     |
| A9-C19-8  | P2       | ArticleBodySection and FaqSection: two literal asterisks in a sentence are removed and the text between them turns italic                                                    | fixed     |
| A9-C19-9  | P2       | ArticleBodySection: 'View page as markdown' opens UTF-8 text without a charset, so accents and curly quotes can show garbled                                                 | fixed     |
| A9-C19-10 | P2       | ClientMosaicSection: a story cell on the `primary` fill fails text contrast in the dark theme                                                                                | fixed     |
| A9-C19-11 | P2       | ArticleBodySection: the outline erases the router's history state                                                                                                            | fixed     |
| A9-C19-12 | P3       | ConsoleShowcaseSection and the closing audiences keep stale state when their props change                                                                                    | fixed     |
| A9-C19-13 | P3       | Specs and one example contradict the shipped sections, and agents copy them                                                                                                  | fixed     |
| A9-C19-14 | P3       | ClientStoryColumnsSection `reveal="hover"`: moving the mouse away closes the card that still has keyboard focus                                                              | fixed     |
| A9-C19-15 | P3       | FeatureWidgetsSection: a failed copy gives no feedback at all                                                                                                                | fixed     |
| A9-C20-1  | P2       | JobPostingSection spec Usage and Props teach `variant: 'text'` where the code reads `type`, so the paragraph is lost                                                         | fixed     |
| A9-C20-2  | P2       | Clearing the no-match state, or removing an applied-filter chip, drops keyboard focus to the page                                                                            | fixed     |
| A9-C20-3  | P2       | JobPostingSection loses focus when a file is picked from the Browse button                                                                                                   | fixed     |
| A9-C20-4  | P2       | Submitting with Enter loses focus once `loading` disables the field, so the outcome never receives it                                                                        | fixed     |
| A9-C20-5  | P2       | StepsListSection `card` shows a solid grey block in the empty cell of an uneven last row                                                                                     | fixed     |
| A9-C20-6  | P2       | SubjectGridSection without `closing` leaves divider-coloured empty cells                                                                                                     | fixed     |
| A9-C20-7  | P3       | SiteHeaderSection drops a mega-menu group's link from the sheet below `xl`                                                                                                   | fixed     |
| A9-C20-8  | P3       | StoryIndexSection hand-places an EmptyState for a list, which F16-4 and F16-15 allow only in ListingIndexSection                                                             | for-owner |
| A9-C20-9  | P3       | PhotoMarqueeSection and RecognitionMarqueeSection show a blank gap when the strip holds few items                                                                            | fixed     |
| A9-C20-10 | P3       | ListingIndexSection announces rows it does not show                                                                                                                          | fixed     |
| A9-C20-11 | P3       | Page sections with no items leave an empty named landmark                                                                                                                    | fixed     |
| A9-C20-12 | P3       | The no-match title is an `h2` beside the band's own `h2`                                                                                                                     | fixed     |
| A9-C20-13 | P3       | JobPostingSection's reset keeps the picked phone country                                                                                                                     | fixed     |
| A9-C20-14 | P3       | ProcessScrollSection's `pinned` text says the row scrolls sideways under reduced motion, but on desktop it does not                                                          | fixed     |
| A9-C20-15 | P3       | Example summaries and prop docs describe something the shipped file does not do                                                                                              | fixed     |
| A9-B01-1  | P1       | Change plan drawer: Update shows the new card, but Upgrade then submits card: null and the old card is charged                                                               | fixed     |
| A9-B01-2  | P1       | Onboarding form: a new card typed in the upgrade drawer is never sent to the app                                                                                             | fixed     |
| A9-B01-3  | P2       | Activity history: with the app's own events and no `now`, the period counts from the sample clock (10 Nov 2026)                                                              | fixed     |
| A9-B01-4  | P1       | Onboarding form: cancelling the upgrade drawer overwrites the billing period and address already confirmed                                                                   | fixed     |
| A9-B01-5  | P2       | Onboarding form: Continue with no plan, or Create with an unanswered question, moves focus nowhere and marks no radio group invalid                                          | fixed     |
| A9-B01-6  | P2       | Billing: after a failed Set as default or Remove, the next successful card or address save toasts that the failed action succeeded                                           | fixed     |
| A9-B01-7  | P2       | A failed save's error shows again when a drawer or form is reopened, and in the wrong billing drawer                                                                         | fixed     |
| A9-B01-8  | P2       | Edit team: a saved team with an extra key or another key order opens as unsaved for ever, and one tick drops permissions the matrix does not know                            | fixed     |
| A9-B01-9  | P2       | Hierarchy: moving a group selected together with something inside it flattens the branch                                                                                     | fixed     |
| A9-B01-10 | P2       | User profile: the multi-factor switch stays on (or off) when the change fails, and the page cannot correct it                                                                | fixed     |
| A9-B01-11 | P2       | Personal tokens: with revocable=false, deleting a live credential says it 'no longer works'                                                                                  | fixed     |
| A9-B01-12 | P2       | Users: roles and statuses cannot be translated through labels; Teams filters by the English status                                                                           | fixed     |
| A9-B01-13 | P2       | Keyboard focus falls to the page when the onboarding card form or the hierarchy details panel closes                                                                         | fixed     |
| A9-B01-14 | P2       | User profile: the Overview opens on 2026 because the default year is hard-coded, so from January it opens on last year                                                       | fixed     |
| A9-B01-15 | P2       | Usage: the page shows the sample 'Pro plan' tag while loading and after a failed load                                                                                        | fixed     |
| A9-B02-1  | P1       | Create zone import silently corrupts records, and Undo can drop a later import                                                                                               | fixed     |
| A9-B02-2  | P1       | Records that arrive after the form is set up never seed it: the deploy drawer submits an empty environment and the deploy form loses setting defaults                        | fixed     |
| A9-B02-3  | P2       | Arrow keys leave the step in the choice lists where a pick advances the flow                                                                                                 | for-owner |
| A9-B02-4  | P2       | Deploy progress dialog gets stuck on an empty list when the Remaining filter is on and the run succeeds                                                                      | fixed     |
| A9-B02-5  | P2       | Function instance drawer refuses to save after the JSON was fixed through the fields                                                                                         | fixed     |
| A9-B02-6  | P2       | Certificate drawer judges expiry against a frozen date                                                                                                                       | fixed     |
| A9-B02-7  | P2       | Release confirmation says "0 projects in ." while the impact is loading or unknown                                                                                           | fixed     |
| A9-B02-8  | P2       | Changing a shared dependency's version does not change it across the release                                                                                                 | fixed     |
| A9-B02-9  | P2       | A repeated identical failure is not announced on the zone, purge, service and organization create pages                                                                      | fixed     |
| A9-B02-10 | P2       | Wizard screens show the option's key where they mean its name                                                                                                                | fixed     |
| A9-B02-11 | P2       | Create forms accept required answers that come out empty                                                                                                                     | fixed     |
| A9-B02-12 | P3       | The version menu's search field disappears while its filter stays on after the last Load more                                                                                | fixed     |
| A9-B02-13 | P2       | Domain drawer overwrites the chosen environment and drops the chosen certificate                                                                                             | fixed     |
| A9-B02-14 | P2       | Create ticket go-live recipe asks to discard changes right after the ticket was saved                                                                                        | fixed     |
| A9-B02-15 | P2       | Some create parts cannot be used live: they emit nothing or open on sample records                                                                                           | fixed     |
| A9-B03-1  | P2       | Home's domain check never tells a screen reader its result, and a dismissed answer cannot be reopened                                                                        | fixed     |
| A9-B03-2  | P2       | Executive summary trend charts have hard-coded minimums that push ordinary values outside the plot                                                                           | fixed     |
| A9-B03-3  | P2       | Open by severity prints NaN% when every level has a count of 0                                                                                                               | fixed     |
| A9-B03-4  | P2       | Metrics page shows 'No traffic yet' and 'No matching rows' in its cards when the request failed                                                                              | fixed     |
| A9-B03-5  | P2       | Copy query on the Metrics pages writes the wrong query for several cards and for a custom range                                                                              | fixed     |
| A9-B03-6  | P2       | The chart form control disappears in mid-size layouts of Cost breakdown and on narrow Metrics pages                                                                          | fixed     |
| A9-B03-7  | P2       | An alert whose openedAt is relative text, as its doc describes, crashes Service monitoring; the sample alerts have no clock                                                  | fixed     |
| A9-B03-8  | P2       | Service monitoring shows no tiles at all while it loads or fails, unless the caller passes services                                                                          | fixed     |
| A9-B03-9  | P2       | Move up and Reset layout drop keyboard focus on the configurable dashboard                                                                                                   | fixed     |
| A9-B03-10 | P2       | Security: the source IP table blames a search nobody made, and Needs attention is blank when nothing needs attention                                                         | fixed     |
| A9-B03-11 | P3       | Dashboard switcher draws the previous dashboard's data under the new dashboard's titles while a switch loads                                                                 | fixed     |
| A9-B03-12 | P2       | The Home go-live code for the domain check can leave 'Checking...' on screen forever                                                                                         | fixed     |
| A9-B03-13 | P3       | The expanded analytics dialog says 'No traffic yet' while the page is loading or failed                                                                                      | fixed     |
| A9-B03-14 | P3       | The overall health score jumps to the wrong side of its card in right-to-left                                                                                                | fixed     |
| A9-B03-15 | P3       | Dashboard guidelines contradict the blocks they describe                                                                                                                     | fixed     |
| A9-B04-1  | P1       | A topology change staged while a deploy runs is marked live without ever being sent                                                                                          | fixed     |
| A9-B04-2  | P1       | Zone file import truncates a multi-line TXT record and marks it Ready                                                                                                        | fixed     |
| A9-B04-3  | P2       | An open description edit follows the user to another version and saves over it                                                                                               | fixed     |
| A9-B04-4  | P2       | A newly built version is called 'an earlier version' and offers Revert instead of Deploy                                                                                     | fixed     |
| A9-B04-5  | P2       | Function instance drawer submits arguments it never validated                                                                                                                | fixed     |
| A9-B04-6  | P2       | Several controls in the detail-resource screens do nothing when pressed                                                                                                      | fixed     |
| A9-B04-7  | P2       | Source tab of the version page has dead Refresh and Columns buttons, and Upload on read-only versions                                                                        | fixed     |
| A9-B04-8  | P2       | Saving with an invalid field gives no visible response when the field is scrolled away                                                                                       | fixed     |
| A9-B04-9  | P2       | The application build page never shows its saveError message                                                                                                                 | fixed     |
| A9-B04-10 | P2       | The environment page is blank when it loads on the Settings tab                                                                                                              | fixed     |
| A9-B04-11 | P2       | Deployment settings on the service card are invented, whatever service is passed                                                                                             | fixed     |
| A9-B04-12 | P2       | Invocation page: loading and error do not replace a passed run, and any failure blames the origin                                                                            | fixed     |
| A9-B04-13 | P2       | Cancelling the leave prompt still switches the environment on the version page                                                                                               | fixed     |
| A9-B04-14 | P2       | Cache settings offer a fixed list of device groups instead of the version's own                                                                                              | fixed     |
| A9-B04-15 | P2       | Filtering the versions table to nothing shows the 'no data' state with no way to clear                                                                                       | fixed     |
| A9-B05-1  | P1       | edit-variables: Download CSV writes saved secret values in clear text                                                                                                        | fixed     |
| A9-B05-2  | P2       | edit-resource: Policy, WAF, Access list and Deployable pages accept `error` and never show it, so a failed save is silent                                                    | fixed     |
| A9-B05-3  | P2       | edit-resource Deployable: Save submits settings the page marks as invalid, and HTTPS off leaves mutual authentication on                                                     | fixed     |
| A9-B05-4  | P2       | edit-resource: six settings pages read `record` once, so a record that arrives or changes later is ignored                                                                   | fixed     |
| A9-B05-5  | P2       | Rule builder and network list: a failed Save always focuses Name, even when Name is valid                                                                                    | fixed     |
| A9-B05-6  | P2       | A failed save's error reappears in the next drawer (variables, API keys, canned responses)                                                                                   | fixed     |
| A9-B05-7  | P2       | edit-schema: renaming a column in Create table leaves the CSV rows and foreign keys on the old name                                                                          | fixed     |
| A9-B05-8  | P2       | edit-schema Change type: 'Statements that will run' rebuild the table without its primary key, NOT NULL or defaults                                                          | fixed     |
| A9-B05-9  | P2       | edit-variables: invalid JSON is thrown away on switching to Form, and Upload drops bad .env lines without a word                                                             | fixed     |
| A9-B05-10 | P2       | settings-form and settings-general: after a failed save, Discard leaves a dead save bar saying the save failed                                                               | fixed     |
| A9-B05-11 | P2       | edit-resource DataStream: the reason a Kafka or S3 destination was refused is never shown                                                                                    | fixed     |
| A9-B05-12 | P2       | edit-rule-builder: changing the operator keeps the old argument, so a rule is saved with a value the operator cannot take                                                    | fixed     |
| A9-B05-13 | P2       | settings-api-key: the 'Added' date ignores the app locale and differs between server and browser                                                                             | fixed     |
| A9-B05-14 | P2       | edit-resource Protocols: the uploaded CA certificate never leaves the drawer                                                                                                 | fixed     |
| A9-B05-15 | P2       | settings-form Profile: State and City always list US places, and Font family does nothing                                                                                    | for-owner |
| A9-B06-1  | P2       | Marketplace SolutionPage always offers the four sample applications as install targets                                                                                       | fixed     |
| A9-B06-2  | P2       | Network Lists defaultText filters the table invisibly, with no token to remove                                                                                               | fixed     |
| A9-B06-3  | P2       | Events explorer joins two free-text tokens into one phrase that matches nothing                                                                                              | fixed     |
| A9-B06-4  | P2       | Sorting the events Time column sorts the display string, so order breaks across a month boundary                                                                             | fixed     |
| A9-B06-5  | P2       | Marketplace Configure cannot be saved with the queue off when a disabled field is empty                                                                                      | fixed     |
| A9-B06-6  | P2       | File browser keeps the filter when a folder is opened, so the folder looks empty and loses its '..' row                                                                      | fixed     |
| A9-B06-7  | P2       | File browser selection keeps deleted files, leaving a stale '1 selected' bar with a wrong reason                                                                             | fixed     |
| A9-B06-8  | P2       | Marketplace ignores an install silently while another integration is installing                                                                                              | fixed     |
| A9-B06-9  | P2       | Connectors and Custom Pages free-text search and CSV use API codes, not the labels shown                                                                                     | fixed     |
| A9-B06-10 | P2       | In the Query variant of the events explorer, Clear filters does not clear the query                                                                                          | fixed     |
| A9-B06-11 | P2       | view-card draws linked application names in the link colour at 40px, and long names overflow the card                                                                        | fixed     |
| A9-B06-12 | P2       | Custom Pages list prints the bare code 'default' instead of 'Any other error'                                                                                                | fixed     |
| A9-B06-13 | P2       | Connector and Custom Page settings show the sample record's name while loading or after a failed load                                                                        | fixed     |
| A9-B06-14 | P2       | Toggling a field checkbox in the events fields panel drops keyboard focus                                                                                                    | fixed     |
| A9-B06-15 | P3       | Marketplace shows an empty 'Featured' heading when no integration is featured, and an empty 'More integrations' when all are                                                 | fixed     |
| A9-B07-1  | P1       | Query editor claims "No tables yet" while the tables load and when they fail to load, and hides the error and Try again                                                      | fixed     |
| A9-B07-2  | P2       | A SELECT that returns zero rows reads "Ready to execute. Execute a query to see the results here."                                                                           | fixed     |
| A9-B07-3  | P2       | Three form drawers close on Escape or the overlay while their save is in flight, and a failed save is then never seen                                                        | fixed     |
| A9-B07-4  | P2       | Revocation lists in server mode never show the list just created or replaced                                                                                                 | fixed     |
| A9-B07-5  | P2       | Refresh replaces the rows with skeletons in the ticket inbox and revocation lists                                                                                            | fixed     |
| A9-B07-6  | P2       | The rule builder moves focus to a valid Name field when another required field is the one missing                                                                            | fixed     |
| A9-B07-7  | P2       | Moving a behavior up with the keyboard drops focus, so arrow-key reordering works one step at a time                                                                         | fixed     |
| A9-B07-8  | P2       | Opening the sample rule "Cache bypass" silently replaces its behavior with Deliver                                                                                           | fixed     |
| A9-B07-9  | P2       | The rule list guidelines document a rule-builder contract and read-only copy that do not exist                                                                               | fixed     |
| A9-B07-10 | P2       | Closing the Create revocation list drawer sends focus to a row's menu after any earlier Replace                                                                              | fixed     |
| A9-B07-11 | P2       | Query history: a search miss says "No queries yet", and on a phone the panel stays over the editor after a query is picked                                                   | fixed     |
| A9-B07-12 | P2       | Every template previews the same canned npm README, and View repository always opens example.com                                                                             | fixed     |
| A9-B07-13 | P3       | defaultPreview is ignored when the templates arrive after mount                                                                                                              | fixed     |
| A9-B07-14 | P3       | Copy is wrong for a count of one and at the widest range                                                                                                                     | fixed     |
| A9-B07-15 | P3       | WAF tuning keeps its filter live after a failed load, exports an empty CSV on no match, and drops the selection when Minimum hits rises                                      | fixed     |
| A9-B08-1  | P2       | Sign-in card: Try again always runs Sign in, even when the reset or new-password request failed                                                                              | fixed     |
| A9-B08-2  | P2       | AI chat drawer takes focus from the page when an answer finishes                                                                                                             | fixed     |
| A9-B08-3  | P2       | AI chat keeps prompt versions when another conversation is opened, so they appear in the wrong thread                                                                        | fixed     |
| A9-B08-4  | P2       | Phone history has no Snoozed or Settled list, so a snoozed or settled chat cannot be reached                                                                                 | fixed     |
| A9-B08-5  | P2       | Choosing a follow-up or starter prompt discards the typed draft and sends the attached files with it                                                                         | fixed     |
| A9-B08-6  | P2       | Moving between sign-in steps drops keyboard focus to the page body                                                                                                           | fixed     |
| A9-B08-7  | P2       | Resend email says the link was sent before the request ends, then the message disappears when it succeeds                                                                    | fixed     |
| A9-B08-8  | P2       | Sign up reports the verification link as sent when the request failed, and there is no way to report the failure                                                             | fixed     |
| A9-B08-9  | P2       | History search with no match says No conversations yet                                                                                                                       | fixed     |
| A9-B08-10 | P2       | AI chat history: Pin is invisible on touch, and the Settled toggle does not say whether it is open                                                                           | fixed     |
| A9-B08-11 | P2       | Create service form does not move focus to the first field in error after Save                                                                                               | fixed     |
| A9-B08-12 | P3       | Account switch: the Organization row always uses the sample tree and ignores the accounts prop                                                                               | fixed     |
| A9-B08-13 | P2       | AI chat shell groups the app's own chats by the sample date when now is left out                                                                                             | fixed     |
| A9-B08-14 | P3       | Palette Switch theme does nothing for a user on System with a dark operating system                                                                                          | fixed     |
| A9-B08-15 | P2       | Block guidelines describe an MFA contract and a media behaviour the code does not have                                                                                       | fixed     |
| A9-D01-1  | P2       | Leaving a connector, custom page or team form while it saves duplicates or loses the record                                                                                  | fixed     |
| A9-D01-2  | P2       | The demos app never installs the leave guard, so connector, custom page, data stream and team edits are lost without a question                                              | fixed     |
| A9-D01-3  | P2       | Section links in the demo docs and site scroll to the top instead of the section                                                                                             | fixed     |
| A9-D01-4  | P2       | Edit in the deploy toast does nothing visible when another resource's settings page is open                                                                                  | fixed     |
| A9-D01-5  | P3       | Tabs switch between /workloads and /resources after the search opens a resource from a workload page                                                                         | fixed     |
| A9-D01-6  | P2       | A JOIN in the SQL editor shows the wrong id when both tables have the column                                                                                                 | fixed     |
| A9-D01-7  | P3       | SUM, AVG, MIN or MAX over no rows fails with 'No such column'                                                                                                                | fixed     |
| A9-D01-8  | P2       | Saved Agent conversations cite cache purge sources under answers on other subjects                                                                                           | fixed     |
| A9-D01-9  | P2       | Choosing an organization with no workspace does nothing                                                                                                                      | fixed     |
| A9-D01-10 | P2       | Create > Workload in the console header opens the Add domain drawer                                                                                                          | fixed     |
| A9-D01-11 | P2       | Variables created, edited or deleted are gone after leaving the page                                                                                                         | fixed     |
| A9-D01-12 | P3       | Log out in the Chat app opens onboarding instead of sign in                                                                                                                  | fixed     |
| A9-D01-13 | P3       | The name error on Import a project is written as help text, stays while typing and does not move focus                                                                       | fixed     |
| A9-D01-14 | P3       | Checklist and Deploy treat an unknown workload as a real one                                                                                                                 | fixed     |
| A9-D01-15 | P3       | A blocked copy gives no message on the resource, application, service, function, domain and ticket pages                                                                     | fixed     |
| A9-D02-1  | P2       | "Copy for AI" gives no feedback on success or failure on component, block and demo pages                                                                                     | fixed     |
| A9-D02-2  | P3       | Theme, direction or shortcuts changed before the late restore is reverted, or never saved                                                                                    | fixed     |
| A9-D02-3  | P2       | Demo page numbers its steps differently in the picker and in "Blocks in this flow"                                                                                           | fixed     |
| A9-D02-4  | P2       | Docs search cannot find demos, releases, asset pages or the component, block and pattern indexes                                                                             | fixed     |
| A9-D02-5  | P3       | With the System theme selected, the site ignores a device light/dark change                                                                                                  | fixed     |
| A9-D02-6  | P2       | A resumed deploy can publish stale files left by the interrupted build                                                                                                       | fixed     |
| A9-D02-7  | P3       | Demo pages load the live app twice when a theme or direction is saved                                                                                                        | fixed     |
| A9-D02-8  | P3       | "1 examples" on every component that has one example                                                                                                                         | fixed     |
| A9-D02-9  | P3       | The outline marks the wrong section when scrolling up                                                                                                                        | fixed     |
| A9-D02-10 | P3       | A malformed percent sign in the address throws on the demos page and stops the local docs server                                                                             | fixed     |
| A9-X01-1  | P1       | Page JSON can still run script: a scene nested inside a section's props is bound with no filter                                                                              | fixed     |
| A9-X01-2  | P1       | safeProps is bypassed by Vue's `.` and `^` key prefixes (`.innerHTML`, `^onclick`)                                                                                           | fixed     |
| A9-X01-3  | P2       | GenerativeView's media consent says "this site" for a URL that loads from another host                                                                                       | fixed     |
| A9-X01-4  | P2       | Item and SidebarMenuBack put an unchecked href on the anchor, so a javascript: URL runs                                                                                      | fixed     |
| A9-X01-5  | P2       | The hands-off component workflow runs agent-written code with a write token and the API key in its environment                                                               | for-owner |
| A9-X01-6  | P3       | The deploy workflows store the Azion token on disk before they run the npm builds                                                                                            | fixed     |
| A9-X01-7  | P3       | A pull request body can end the fixed PR_BODY_END delimiter and write its own step outputs                                                                                   | fixed     |
| A9-X02-1  | P2       | useCollection reads the URL during setup, so a server-rendered ?page=2 or ?q= list hydrates with the wrong rows and wrong link targets                                       | fixed     |
| A9-X02-2  | P2       | The page scroll lock is released while another modal is still open, or as soon as a closed dialog mounts inside an open one                                                  | fixed     |
| A9-X02-3  | P2       | useLeaveGuard keeps every server-rendered form in a module Map forever                                                                                                       | fixed     |
| A9-X02-4  | P3       | A second finger on a resize handle leaves a permanent window pointermove listener that keeps resizing                                                                        | fixed     |
| A9-X02-5  | P2       | DataTable column resize runs backwards in right-to-left                                                                                                                      | fixed     |
| A9-X02-6  | P2       | A toast raised again under its id while the old card is leaving disappears after 432 ms                                                                                      | fixed     |
| A9-X02-7  | P3       | A Toaster that unmounts under the pointer leaves the shared toast store paused, so later toasts never close                                                                  | fixed     |
| A9-X02-8  | P2       | ConversationHistory reads the clock once, so ages and Today / Yesterday groups freeze                                                                                        | fixed     |
| A9-X02-9  | P3       | A Countdown whose state changed between server render and hydration keeps the old colour and icon                                                                            | fixed     |
| A9-X02-10 | P2       | MediaScroll re-renders all its slots on every scroll frame to move a 1px progress line                                                                                       | fixed     |
| A9-X02-11 | P3       | NetworkSection on a server-rendered rtl page keeps the left-to-right map fade                                                                                                | refuted   |
| A9-X02-12 | P3       | DataTable and DataGrid column drags do not end when the browser cancels the touch                                                                                            | fixed     |
| A9-X02-13 | P3       | confirmLeave() never resolves when a form with beforeUnload: false unmounts while its dialog is open                                                                         | fixed     |
| A9-X02-14 | P3       | A listbox closed or unmounted within the opening tick leaves a document pointerdown listener behind                                                                          | fixed     |
| A9-X02-15 | P3       | One failed download of the flag sprite disables country flags until a full reload                                                                                            | fixed     |
| A9-X03-1  | P1       | DataGrid and SchemaForm reject a decimal comma, so a pt-BR or es phone keyboard cannot enter a decimal, and DataGrid drops the edit on blur                                  | fixed     |
| A9-X03-2  | P2       | API key rows format the 'added' date in the runtime's locale instead of the app's                                                                                            | fixed     |
| A9-X03-3  | P2       | 'Last month' and 'last N months' overflow on the 29th to 31st and start in the wrong month                                                                                   | fixed     |
| A9-X03-4  | P3       | The sign-in block falls back to English for locale 'pt' and 'pt-PT' while the rest of the page is in Portuguese                                                              | fixed     |
| A9-X03-5  | P2       | The service summary's deployment settings band is hard-coded demo data in a shipped part                                                                                     | fixed     |
| A9-X03-6  | P3       | A question with no message shows an English sentence that no locale or label can replace                                                                                     | fixed     |
| A9-X03-7  | P3       | The AI chat metrics view prints percentages with toFixed, so they ignore the locale                                                                                          | fixed     |
| A9-X03-8  | P3       | The source browser formats file sizes in English only                                                                                                                        | fixed     |
| A9-X03-9  | P3       | Chart, pasted-cells and pagination messages have no singular, so every single-series chart is described with a wrong plural                                                  | fixed     |
| A9-X03-10 | P3       | Block copy still says '1 values', '1 errors', '1 entries' and '1 more domains' for a count of one                                                                            | fixed     |
| A9-X03-11 | P3       | Counts in the events explorer fields panel are printed raw beside locale-formatted totals                                                                                    | fixed     |
| A9-X03-12 | P3       | The personal tokens description is one sentence split over two labels around a timestamp                                                                                     | fixed     |
| A9-X03-13 | P3       | Eight formatters skip intlLocale, so locales with their own digits mix two numeral sets on one screen                                                                        | fixed     |
| A9-X04-1  | P2       | Sections rule tells agents to report a failed form through an `error` prop that no form section has                                                                          | fixed     |
| A9-X04-2  | P2       | Rules and skill send agents to `list_components` category `sections`, which returns zero components                                                                          | fixed     |
| A9-X04-3  | P2       | MIGRATION_V6 'Renamed types' table names 9 v6 types that do not exist (old `*Kind`/`*Option*` names)                                                                         | fixed     |
| A9-X04-4  | P2       | MIGRATION_V6 maps `module` and `module-header` `kind` values to the wrong `align` values                                                                                     | fixed     |
| A9-X04-5  | P2       | MIGRATION_V6 sample puts `DataTablePagination` in `#footer`, the slot the same guide says is wrong                                                                           | fixed     |
| A9-X04-6  | P2       | MIGRATION_V6 tells apps to use names that 6.0 removed                                                                                                                        | fixed     |
| A9-X04-7  | P2       | MIGRATION_V6 says brand parts never use orange text and all pass AA; owner decision EB-2 and the code say the opposite                                                       | fixed     |
| A9-X04-8  | P2       | README's test and clone commands do not exist: `pnpm test:browser-webkit` and `cd Azion UI`                                                                                  | fixed     |
| A9-X04-9  | P2       | Naming rule sends agents to deprecated RegistrationFrame values and to two commands that fail                                                                                | fixed     |
| A9-X04-10 | P2       | Usage skill names the wrong `list_assets` argument and misstates PhoneInput's sprite loading                                                                                 | fixed     |
| A9-X04-11 | P2       | Web Design Guide lists the removed `pixel-floor` hero and wrong prop names                                                                                                   | fixed     |
| A9-X04-12 | P2       | Dark-mode skill's model card uses a token that does not exist                                                                                                                | fixed     |
| A9-X04-13 | P2       | Package README tells TypeScript users to pin vue-tsc 3.3.13, a release the CLI flags as broken                                                                               | fixed     |
| A9-X04-14 | P3       | Generative-ready rule says Button is the only actionable entry; the catalog has three                                                                                        | fixed     |
| A9-X04-15 | P3       | Smaller stale facts agents read: removed severity, wrong SettingsRow prop, wrong contributor counts, 'icons unchanged'                                                       | fixed     |
| A9-X05-1  | P2       | API diff, migrations and completeness gates read a catalog.json that branches must not commit, so they pass on every API change                                              | fixed     |
| A9-X05-2  | P2       | The size ratchet can never fail CI: advisory on pull requests, skipped on push                                                                                               | fixed     |
| A9-X05-3  | P2       | check:blocks fails every new block that follows the rule not to commit catalog.json                                                                                          | fixed     |
| A9-X05-4  | P3       | Firefox failure at account-user-profile.test.ts:131 is the test: its keys go to the page, not to a focused test frame                                                        | fixed     |
| A9-X05-5  | P2       | Docs shell visual coverage has been off since the block was renamed; 23 committed baselines are never compared                                                               | fixed     |
| A9-X05-6  | P2       | A pull request that changes only apps/docs or apps/visual never runs their TypeScript checks                                                                                 | fixed     |
| A9-X05-7  | P2       | Theme and icon changes skip the Chromium component suite, although many suites measure the real theme                                                                        | fixed     |
| A9-X05-8  | P3       | The marketing inventory gate does not know 79 current items or the shell blocks, so removing one passes                                                                      | fixed     |
| A9-X05-9  | P3       | Three tests can pass without checking what they name                                                                                                                         | fixed     |
| A9-X06-1  | P1       | The render_ui MCP App sends clientInfo where the MCP Apps SDK requires appInfo, so an SDK-based host rejects ui/initialize and the view stays blank                          | fixed     |
| A9-X06-2  | P2       | Theme-aware colour logos keep dark ink on a dark device when no theme is pinned, which is the default                                                                        | fixed     |
| A9-X06-3  | P3       | azion-ui check passes a file ESLint could not parse                                                                                                                          | fixed     |
| A9-X06-4  | P2       | azion-ui remove misses importers that use the @/ alias, the form add itself tells the user to write                                                                          | fixed     |
| A9-X06-5  | P2       | doctor and check fail forever on an orphaned agent file, and the command they name does not fix it                                                                           | fixed     |
| A9-X06-6  | P2       | init, sync and migrate-era fencing reformat the user's own AGENTS.md and CLAUDE.md text outside the Azion UI block                                                           | fixed     |
| A9-X06-7  | P2       | add --json (block or flow) and remove --json do not refresh azion-ui.sources.css                                                                                             | fixed     |
| A9-X06-8  | P2       | doctor reports vue and tailwindcss as not installed, and skips the theme and TypeScript checks, in a workspace with hoisted node_modules                                     | fixed     |
| A9-X06-9  | P3       | A search or view whose query contains the command word loses that word                                                                                                       | fixed     |
| A9-X06-10 | P3       | A value flag with its value missing swallows the next flag, so a --dry-run can write files                                                                                   | fixed     |
| A9-X06-11 | P3       | check --url with a path instead of a full URL throws and loses the whole report                                                                                              | fixed     |
| A9-X06-12 | P3       | check --url finds only the `playwright` package, while page also accepts playwright-core and @playwright/test                                                                | fixed     |
| A9-X06-13 | P3       | The generated view's action result is put in a status region that is created together with its text, so it may not be announced                                              | fixed     |
| A9-X06-14 | P3       | Token purposes served by list_tokens say two tokens are unused when components use them, and one has a typo                                                                  | fixed     |
| A9-X06-15 | P3       | The icons README, shipped in the package, gives stale counts and lists 36 colour logos as the available set                                                                  | fixed     |

## Visual findings

| Id        | Severity | Finding                                                                                                                            | Result    |
| --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------- |
| A9-V01-1  | P2       | The current workspace loses its name on a phone                                                                                    | fixed     |
| A9-V01-2  | P2       | Usage values read scrambled in right-to-left                                                                                       | fixed     |
| A9-V01-3  | P3       | Resource count sits on the wrong side of the table footer in right-to-left                                                         | fixed     |
| A9-V01-4  | P3       | The Refresh button takes a whole row of its own in the phone heading                                                               | fixed     |
| A9-V01-5  | P3       | Usage values use the tight price type, so their words run together                                                                 | fixed     |
| A9-V01-6  | P3       | A wrapped access source leaves its avatar floating away from the text                                                              | fixed     |
| A9-V01-7  | P3       | Card titles and card bodies start on two different edges                                                                           | fixed     |
| A9-V02-1  | P2       | Usage percentage touches the included amount in right-to-left                                                                      | fixed     |
| A9-V02-2  | P2       | Permission matrix has no divider above each area row                                                                               | fixed     |
| A9-V02-3  | P3       | Multi-factor switch sits 8px short of the row's end edge                                                                           | fixed     |
| A9-V02-4  | P3       | Loading placeholder of the Multi-factor row drops to a second line                                                                 | fixed     |
| A9-V02-5  | P3       | Last sign-in and Profile updated read as future dates in the recorded pictures                                                     | fixed     |
| A9-V02-6  | P3       | Table footer reads '1 entries' for a single row                                                                                    | fixed     |
| A9-V02-7  | P3       | Required asterisk stands further from the label in settings rows than in fields                                                    | fixed     |
| A9-V03-1  | P2       | A ### heading in a chat answer draws as plain body text with no space above it                                                     | fixed     |
| A9-V03-2  | P2       | A long thread title loses its beginning in right-to-left                                                                           | fixed     |
| A9-V03-3  | P3       | The Details toggle of ToolApproval is indented from the title and description above it                                             | fixed     |
| A9-V03-4  | P3       | Inline code chips disappear on a white card in light, leaving stray gaps in the text                                               | fixed     |
| A9-V03-5  | P3       | The draft mark of a thread is black in light and yellow in dark                                                                    | fixed     |
| A9-V03-6  | P3       | The drawer page says errors are above 30% while the assistant reports 4.2%                                                         | fixed     |
| A9-V03-7  | P3       | The text of PasswordInput starts 4 px further in than Input in the same form                                                       | fixed     |
| A9-V03-8  | P3       | Two composer pickers that open the same way carry opposite chevrons                                                                | fixed     |
| A9-V04-1  | P2       | Domain field is 32px in a drawer form whose other fields are 40px                                                                  | fixed     |
| A9-V04-2  | P3       | Setting names shift 2px between finished and waiting rows                                                                          | fixed     |
| A9-V04-3  | P3       | Template cards stop 4px short of the column's right edge                                                                           | fixed     |
| A9-V04-4  | P3       | Recommended template cards keep a tall empty bottom on phones                                                                      | refuted   |
| A9-V04-5  | P3       | Add domain trigger stretches across the whole page                                                                                 | fixed     |
| A9-V04-6  | P3       | Drop dialog uses a ghost Cancel beside sibling states with an outlined one                                                         | refuted   |
| A9-V04-7  | P3       | Branch name sits tighter to its icon than the repository beside it                                                                 | fixed     |
| A9-V04-8  | P3       | "6 more" line and Create service do not line up with the service rows                                                              | fixed     |
| A9-V04-9  | P3       | Rule description reads "the service-01-origin origin"                                                                              | fixed     |
| A9-V05-1  | P2       | Create ticket on a phone cuts the Cancel button to "Canc..."                                                                       | fixed     |
| A9-V05-2  | P3       | Organization mark cards: swatch and name sit off centre in every card                                                              | fixed     |
| A9-V05-3  | P3       | Review and deploy on a phone: Cancel is far wider than the primary Deploy release                                                  | fixed     |
| A9-V05-4  | P3       | The shortcut keycap stays full contrast in a button that is loading                                                                | fixed     |
| A9-V05-5  | P3       | MultiSelect placeholder starts 4px before every other field's text                                                                 | fixed     |
| A9-V05-6  | P3       | Create wizard joins framework and repository with a typed middle dot                                                               | fixed     |
| A9-V05-7  | P3       | Markdown toolbar on a phone: the pencil floats between the two rows of format buttons                                              | fixed     |
| A9-V05-8  | P3       | Create policy row label is 2px off the policy names above it                                                                       | fixed     |
| A9-V05-9  | P3       | Phone wizard: "Step 1 of 4" is pressed against the chooser's icon box                                                              | fixed     |
| A9-V05-10 | P3       | Required asterisk sits twice as far from the label in SettingsRow as in Field.Label                                                | fixed     |
| A9-V06-1  | P2       | Home: the Domains panel sits about 4px higher than Workloads and Applications beside it                                            | fixed     |
| A9-V06-2  | P2       | Health score in right-to-left: the big 79 / 100 floats away from its card edge and caption                                         | fixed     |
| A9-V06-3  | P2       | Analytics refetching: Updating wraps above the period Select, stretches it and pushes the page down                                | fixed     |
| A9-V06-4  | P2       | Home says "Nothing opened yet" in Recents while the page loads or fails                                                            | fixed     |
| A9-V06-5  | P3       | Analytics KPI strip cuts the comparison period in three of four tiles at 1280                                                      | for-owner |
| A9-V06-6  | P3       | Executive summary mixes two minus signs for negative changes                                                                       | fixed     |
| A9-V07-1  | P3       | Service tiles cut off their comparison label on a phone                                                                            | fixed     |
| A9-V07-2  | P3       | Dashboard switcher mixes two outline colours in its controls row                                                                   | fixed     |
| A9-V07-3  | P2       | Needs attention rows are indented twice inside their card                                                                          | fixed     |
| A9-V07-4  | P3       | Held and flagged card is shorter than the two cards beside it                                                                      | fixed     |
| A9-V07-5  | P3       | Time window toggle stretches to an almost empty box on a phone                                                                     | fixed     |
| A9-V07-6  | P3       | Falling change tag uses an arrow that points down and backwards                                                                    | fixed     |
| A9-V07-7  | P3       | Info hint is separated from its title in the security cards                                                                        | fixed     |
| A9-V08-1  | P2       | Policy warning sits flush on the row divider in environment settings                                                               | fixed     |
| A9-V08-2  | P2       | Multi-line KeyValueList values align left under right-aligned labels in right-to-left                                              | fixed     |
| A9-V08-3  | P3       | Failed log step: chevron sits higher than its row and the row is shorter than the others                                           | fixed     |
| A9-V08-4  | P3       | Log step title and summary have a double gap when the step has no status tag                                                       | fixed     |
| A9-V08-5  | P3       | Customer load error: page title is indented from the alert under it                                                                | fixed     |
| A9-V08-6  | P3       | CodeBlock label is inset further than the code below it in narrow blocks                                                           | fixed     |
| A9-V08-7  | P3       | Failed invocation outcome is near-black instead of the error text colour                                                           | fixed     |
| A9-V08-8  | P3       | Durations read 'ms 412' in right-to-left                                                                                           | fixed     |
| A9-V08-9  | P3       | Environment not found goes 'Back to workloads' while the page calls the parent 'Service'                                           | fixed     |
| A9-V08-10 | P3       | Read-only DNSSEC values are cut with no ellipsis                                                                                   | fixed     |
| A9-V09-1  | P3       | The version bar cuts the one sentence that explains the state                                                                      | fixed     |
| A9-V09-2  | P3       | The version bar's action sits 16px short of the page edge                                                                          | fixed     |
| A9-V09-3  | P3       | The Custom domains fact sits lower than the other facts in its row                                                                 | fixed     |
| A9-V09-4  | P3       | An event line on a phone leaves its icon alone on a row above the text                                                             | fixed     |
| A9-V09-5  | P3       | The formatting toggle floats between the two toolbar rows on a phone                                                               | fixed     |
| A9-V09-6  | P3       | A service that is still deploying reads 'Created in 2 days'                                                                        | fixed     |
| A9-V09-7  | P3       | Text that starts with a number is reordered in right-to-left                                                                       | fixed     |
| A9-V09-8  | P3       | The file bar counts one line more than the code shows                                                                              | fixed     |
| A9-V09-9  | P3       | A solved ticket still shows 'Next reply due in 25 minutes' as its latest activity                                                  | fixed     |
| A9-V09-10 | P3       | The same people have photos in the side column and initials in the conversation                                                    | fixed     |
| A9-V09-11 | P3       | The error page says the same sentence twice                                                                                        | fixed     |
| A9-V09-12 | P3       | Topology cards cut their own type name                                                                                             | fixed     |
| A9-V10-1  | P2       | edit-function editor toolbar mixes a 40px ToggleGroup with a 32px Run test button                                                  | fixed     |
| A9-V10-2  | P3       | Keycap stays full strength on a loading button                                                                                     | fixed     |
| A9-V10-3  | P3       | DeployableSettings leaves a larger gap under the page header than the sibling settings pages                                       | fixed     |
| A9-V10-4  | P3       | Add column drawer does not mark its required Name field                                                                            | fixed     |
| A9-V10-5  | P3       | The Alert in the Sampling settings group sits too far from its card                                                                | fixed     |
| A9-V11-1  | P3       | Marquee logo row sits off centre when motion is reduced                                                                            | fixed     |
| A9-V11-2  | P3       | Brand strip label is start-aligned when it wraps on a phone                                                                        | fixed     |
| A9-V11-3  | P2       | Price period floats above the figure's baseline on a phone                                                                         | fixed     |
| A9-V11-4  | P2       | Price period reads 'mo/' in right-to-left                                                                                          | fixed     |
| A9-V11-5  | P2       | Blog category picker is cut hard at its end on desktop, with no fade                                                               | fixed     |
| A9-V11-6  | P3       | Eyebrow '//' prefix sits tight against the label in right-to-left                                                                  | fixed     |
| A9-V11-7  | P3       | Highlight article and its title list use different insets on a phone                                                               | fixed     |
| A9-V12-1  | P2       | Right-to-left: response titles float in the middle of the Title column                                                             | fixed     |
| A9-V12-2  | P2       | Phone: Replace key squeezes the rejected key's row into a narrow text column                                                       | fixed     |
| A9-V12-3  | P2       | Settings form sections sit at half the section step of the other settings pages                                                    | fixed     |
| A9-V12-4  | P2       | The key drawer keeps a live-looking close button that does nothing while saving                                                    | fixed     |
| A9-V12-5  | P3       | Insert placeholder stays a white button inside the greyed reply editor while saving                                                | fixed     |
| A9-V12-6  | P3       | The Datadog colour logo almost disappears in dark                                                                                  | for-owner |
| A9-V13-1  | P2       | Chat and folder titles hug the wrong side of the row in right-to-left                                                              | fixed     |
| A9-V13-2  | P3       | The eyebrow's // prefix touches the label in right-to-left                                                                         | fixed     |
| A9-V13-3  | P3       | The Related pages list sits closer to its heading than the In this section cards                                                   | fixed     |
| A9-V13-4  | P3       | The Topic page marks no page in the docs sidebar                                                                                   | fixed     |
| A9-V13-5  | P3       | The first divider in the docs page meta row hugs the date                                                                          | fixed     |
| A9-V13-6  | P3       | The console flash alert is wider than the page it sits above                                                                       | fixed     |
| A9-V13-7  | P3       | Two identical New chat buttons sit one above the other in the AI chat rail                                                         | fixed     |
| A9-V13-8  | P3       | The console shell's main preview shows an empty navigation                                                                         | refuted   |
| A9-V14-1  | P3       | LogViewer.Steps: the chevron of a failed step sits above its row                                                                   | fixed     |
| A9-V14-2  | P3       | Kbd keeps full contrast inside a loading button                                                                                    | fixed     |
| A9-V14-3  | P3       | Overview skeleton bands do not line up and no longer match the Home panels                                                         | fixed     |
| A9-V14-4  | P3       | Edge error page cuts the 'Application' hop name although the row has room                                                          | fixed     |
| A9-V14-5  | P2       | FlowDiagram draws nothing until its map chunk arrives, so the edge error page shows an empty Request path                          | fixed     |
| A9-V15-1  | P3       | Back button is 28px beside a 32px account square in the creation top bar                                                           | refuted   |
| A9-V15-2  | P3       | Overall upload percentage counts a failed file as fully uploaded                                                                   | fixed     |
| A9-V16-1  | P2       | NumberInput inside an AttributeEditor cell keeps its own frame: doubled borders, inner rounded corners, number set about 1px lower | fixed     |
| A9-V16-2  | P2       | Error count and 5xx/4xx status codes lose their severity colour in light                                                           | fixed     |
| A9-V16-3  | P2       | Query field sits higher than the other toolbar controls when the match count shows                                                 | fixed     |
| A9-V16-4  | P2       | Right-to-left cuts the start of the event message instead of its end                                                               | fixed     |
| A9-V16-5  | P3       | Status "Degraded" is cut to "Degrad…" on a phone                                                                                   | fixed     |
| A9-V16-6  | P3       | Narrow file summary mixes two text sizes on one line                                                                               | fixed     |
| A9-V16-7  | P3       | Folder load error is an alert boxed inside a card, unlike every other list                                                         | fixed     |
| A9-V16-8  | P3       | Field value counts are written without the thousands separator                                                                     | refuted   |
| A9-V17-1  | P2       | Network lists NoMatch hides the filter that emptied the list                                                                       | fixed     |
| A9-V17-2  | P2       | View table Loading shows only the Name column                                                                                      | fixed     |
| A9-V17-3  | P3       | Revocation lists no-match message sits at the top of the empty card                                                                | fixed     |
| A9-V17-4  | P3       | SQL template card text drops below its icon when the card stretches                                                                | fixed     |
| A9-V17-5  | P3       | Phone rule list cuts the Move header to "Mov..."                                                                                   | fixed     |
| A9-V17-6  | P2       | Rule descriptions lose their beginning in right-to-left                                                                            | fixed     |
| A9-V17-7  | P2       | Behavior names and values are cut in the rule drawer                                                                               | fixed     |
| A9-V17-8  | P3       | Review changes dialog uses 40px footer buttons, other block dialogs use 32px                                                       | fixed     |
| A9-V18-1  | P3       | Table tag values lose the bottom pixel of their descenders                                                                         | fixed     |
| A9-V18-2  | P3       | README sample in the template preview uses a raw pre: wrong mono font and no code surface                                          | fixed     |
| A9-V18-3  | P3       | README section heading is smaller than the headings inside its card                                                                | fixed     |
| A9-V18-4  | P3       | Filter placeholder is cut in the middle of a letter on the phone                                                                   | fixed     |
| A9-V19-1  | P3       | SearchTrigger's shortcut keycap stays bright when the trigger is disabled with a reason                                            | fixed     |
| A9-V20-1  | P2       | AgentQuestion option labels are indented 32px away from their descriptions in right-to-left                                        | fixed     |
| A9-V20-2  | P2       | AgentActivity step text sits at the far edge, away from its status glyph, in right-to-left                                         | fixed     |
| A9-V20-3  | P2       | ConversationHistory titles align opposite to their group headings in right-to-left                                                 | fixed     |
| A9-V20-4  | P3       | Citation count reads '2+' instead of '+2' in right-to-left                                                                         | fixed     |
| A9-V20-5  | P2       | The Cursor colour logo loses most of its cube in dark                                                                              | fixed     |
| A9-V20-6  | P3       | Empty title 'No conversations yet.' ends in a period, unlike its error title and most lists                                        | fixed     |
| A9-V21-1  | P3       | The Sources toggle shows its hidden count as "1+" instead of "+1" in right-to-left                                                 | fixed     |
| A9-V21-2  | P3       | Queued message text sits at the wrong edge in right-to-left, away from its marker and attachment line                              | fixed     |
| A9-V21-3  | P3       | The two pickers in the prompt footer point their chevrons in opposite directions                                                   | fixed     |
| A9-V22-1  | P3       | ToolApproval's Details toggle is drawn as an indented button, not the flush muted text disclosure in its spec                      | fixed     |
| A9-V22-2  | P3       | The external-link icon of a chat answer link wraps alone onto the next line                                                        | fixed     |
| A9-V22-3  | P3       | The Maths example has no width cap, so its centred formula floats far from the text                                                | fixed     |
| A9-V22-4  | P3       | SubagentCard's open panel starts right under the summary line, so 'Task' reads as its second line                                  | fixed     |
| A9-V22-5  | P3       | A canceled run is amber 'Stopped' on SubagentCard but grey 'Canceled' on ToolCall                                                  | fixed     |
| A9-V23-1  | P2       | Meter value scrambles in right-to-left: "7.2 GB of 10 GB" reads "GB of 10 GB 7.2"                                                  | fixed     |
| A9-V23-2  | P3       | Last tick label of a linear category axis runs past the chart's edge ("120 KB")                                                    | fixed     |
| A9-V23-3  | P3       | Gridlines run through the value labels of horizontal bars                                                                          | fixed     |
| A9-V23-4  | P3       | The Unpadded ChartCard example pushes the legend against the card frame                                                            | fixed     |
| A9-V24-1  | P3       | A failed StatTile in a group says "Couldn't load" twice                                                                            | fixed     |
| A9-V24-2  | P3       | Green trend percentages read as black in light in the SparkChart Cards example                                                     | fixed     |
| A9-V25-1  | P2       | Trace timeline: bars in the first lane of each nesting level are taller and touch the divider above them                           | fixed     |
| A9-V25-2  | P2       | Trace: event markers are drawn through the duration label inside the bar                                                           | fixed     |
| A9-V25-3  | P3       | Trace: time grid lines run through the empty and failed messages                                                                   | fixed     |
| A9-V25-4  | P3       | Trace details: a wrapped attribute value has touching lines, and values sit higher than their keys                                 | fixed     |
| A9-V25-5  | P3       | Trace on a phone: the wrapped toolbar leaves the search short of the edge and the view switch pushed to the other side             | fixed     |
| A9-V25-6  | P2       | CodeEditor WithToolbar on a phone: the caption is squashed to one letter                                                           | fixed     |
| A9-V25-7  | P2       | CodeEditor Monaco diff: line numbers touch the code, change signs are clipped, and an empty grey strip fills the end edge          | fixed     |
| A9-V25-8  | P2       | CodeEditor right-to-left: each problem message is thrown to the far left, away from its line number                                | fixed     |
| A9-V25-9  | P3       | LogViewer steps: the chevron of a failed step sits higher than its title and duration                                              | fixed     |
| A9-V26-1  | P2       | BrowserFrame address cuts the descenders of the URL                                                                                | fixed     |
| A9-V26-2  | P3       | Quote name is indented 4px from the quotation and the role                                                                         | fixed     |
| A9-V26-3  | P3       | Eyebrow '//' prefix touches its label in right-to-left                                                                             | fixed     |
| A9-V26-4  | P3       | Icon Avatar has no outline while initials and photo avatars do                                                                     | fixed     |
| A9-V27-1  | P2       | CurrencyAmount large: the unit floats above the figure's baseline on a phone                                                       | fixed     |
| A9-V27-2  | P2       | CopyText wrapLines: the wrapped value is pressed against the top and bottom border                                                 | fixed     |
| A9-V27-3  | P2       | Countdown TicketList: the Overdue tag overflows its column and touches the requester name on a phone                               | fixed     |
| A9-V27-4  | P3       | Workloads mock-up: truncated domains lose their beginning in right-to-left                                                         | fixed     |
| A9-V27-5  | P3       | ConsoleMockup Window and Bare examples: the topology is sliced through a line of text on a phone                                   | fixed     |
| A9-V27-6  | P3       | Eyebrow cursor hangs below the label instead of centring on it                                                                     | fixed     |
| A9-V28-1  | P2       | NetworkMap city names are unreadable where they sit on the land dots                                                               | fixed     |
| A9-V28-2  | P2       | KeyValueList values in one row do not line up when one holds a CopyButton                                                          | fixed     |
| A9-V28-3  | P3       | ImageGallery examples put dark-theme drawings on a white tile in light                                                             | fixed     |
| A9-V28-4  | P3       | The label of the Illustration placeholder is off centre                                                                            | fixed     |
| A9-V28-5  | P3       | Kbd NavigationHint mixes two keycap sizes in one hint                                                                              | fixed     |
| A9-V28-6  | P3       | MessageThread channel icon rides above its text                                                                                    | fixed     |
| A9-V28-7  | P3       | A link value in a Markdown KeyValueList is a small blue Link, not the value style                                                  | fixed     |
| A9-V29-1  | P3       | Large price: the '/ month' suffix floats above the figure's baseline on phones                                                     | fixed     |
| A9-V29-2  | P2       | DataTable leaves an empty strip after the last column when the principal column hits its half-table cap                            | fixed     |
| A9-V29-3  | P3       | PlanFeatureList check marks sit lower than their labels                                                                            | fixed     |
| A9-V29-4  | P3       | Hipercard mark: the wordmark is off-centre and runs into the right and bottom edges of its plate                                   | fixed     |
| A9-V29-5  | P3       | PriorityTag 'none' drops about 4px below its siblings when placed inline                                                           | fixed     |
| A9-V30-1  | P3       | VideoPlayer: the seek thumb sits almost against the time text at 0:00                                                              | fixed     |
| A9-V30-2  | P3       | TutorialPanel tasks: the title is only 4px from its 24px number or check circle                                                    | fixed     |
| A9-V30-3  | P3       | Timestamp: digits have uneven widths, so stacked times do not line up                                                              | fixed     |
| A9-V31-1  | P3       | Initials in the applied-filter chip are cut by the next avatar                                                                     | fixed     |
| A9-V31-2  | P2       | A disabled Filter trigger is dimmed twice and almost disappears                                                                    | fixed     |
| A9-V31-3  | P2       | DataTable width examples cut IDs, statuses and dates instead of scrolling                                                          | fixed     |
| A9-V31-4  | P3       | The radio in a single-selection CardList sits 8px in from the card's padding edge                                                  | fixed     |
| A9-V31-5  | P3       | "Updated just now" reads with a double space                                                                                       | fixed     |
| A9-V31-6  | P3       | The empty DataTable shows a large button inside a small empty state                                                                | fixed     |
| A9-V32-1  | P2       | Selection bar example: the Size values are cut to one or two characters on a phone                                                 | fixed     |
| A9-V32-2  | P2       | DataTable leaves an empty band after the last column on a wide screen                                                              | fixed     |
| A9-V32-3  | P2       | Chip label cuts the tails of g, p and y                                                                                            | fixed     |
| A9-V32-4  | P2       | Transfer list: Load more draws a second line right under the panel's border                                                        | fixed     |
| A9-V32-5  | P3       | Selected table rows lose their dividers in dark                                                                                    | fixed     |
| A9-V32-6  | P3       | Disabled property filter keeps its 'and' connector at active contrast                                                              | fixed     |
| A9-V33-1  | P3       | On a phone the CodeBlock label bar starts 4px further in than the code below it                                                    | fixed     |
| A9-V34-1  | P3       | Previous / next chevrons are off-centre in their box, so the two sides do not mirror each other                                    | fixed     |
| A9-V34-2  | P3       | The date in the page header meta row sits twice as close to its divider as the actions do                                          | fixed     |
| A9-V34-3  | P3       | A display formula has about twice as much space under it as above it                                                               | fixed     |
| A9-V34-4  | P3       | The rich DocFrame caption shows the browser's own bold and monospace font                                                          | fixed     |
| A9-V34-5  | P3       | An Eyebrow above a title starts 4px inside the title's edge                                                                        | fixed     |
| A9-V35-1  | P3       | DocProse Chrome boundary example: the component block sits flush on the paragraph above it                                         | fixed     |
| A9-V36-1  | P3       | Alert close button floats in the middle of a wrapped message on phones instead of sitting on the first line                        | fixed     |
| A9-V36-2  | P3       | StatusIndicator label moves about 2px up while loading, then drops back when the dot returns                                       | fixed     |
| A9-V36-3  | P3       | EmptyState Sizes example puts full-size 40px buttons in the small block                                                            | fixed     |
| A9-V36-4  | P3       | EmptyState Icon example is an exact copy of Default                                                                                | fixed     |
| A9-V38-1  | P2       | Responsive Field wraps short labels and starts each input at a different x                                                         | fixed     |
| A9-V38-2  | P3       | AttributeEditor stacked rows: row actions sit 8px short of the field edge                                                          | fixed     |
| A9-V38-3  | P3       | AttributeEditor disabled on phone leaves an empty action row above the first label                                                 | fixed     |
| A9-V38-4  | P3       | AttributeEditor grouped rows on phone: connectors do not line up with the fields                                                   | fixed     |
| A9-V38-5  | P3       | Chip label clips the descender of g                                                                                                | fixed     |
| A9-V38-6  | P3       | Disabled DatePicker, DateRangePicker and Combobox keep their icons at full strength                                                | fixed     |
| A9-V39-1  | P2       | Submit button in the Input Email example is cut to "Sub…"                                                                          | fixed     |
| A9-V39-2  | P3       | Disabled InputGroup greys only the middle field; its addons still look enabled                                                     | fixed     |
| A9-V39-3  | P3       | Searchable MultiSelect placeholder starts 4px left of every other field                                                            | fixed     |
| A9-V39-4  | P3       | FileToken message icon floats between the two lines of a wrapped error                                                             | fixed     |
| A9-V39-5  | P3       | OtpInput examples stretch across the whole desktop page                                                                            | fixed     |
| A9-V39-6  | P3       | NumberInput text starts 4px further in than Input, Select and Textarea                                                             | fixed     |
| A9-V40-1  | P2       | InputGroup addon keeps its enabled fill while the group is disabled                                                                | fixed     |
| A9-V40-2  | P2       | Read-only PhoneInput shows half of the control disabled                                                                            | fixed     |
| A9-V40-3  | P3       | Required asterisk stays bright on a disabled field label                                                                           | fixed     |
| A9-V40-4  | P3       | Empty Rating shows a dead clear X floating away from the stars                                                                     | fixed     |
| A9-V40-5  | P3       | Disabled Select example leaves its label enabled                                                                                   | fixed     |
| A9-V40-6  | P3       | Password, phone and number fields start their text 4px further in than the other fields                                            | fixed     |
| A9-V41-1  | P3       | Stacked tag rows: the Remove and Undo buttons stop 8px short of the fields' right edge                                             | fixed     |
| A9-V41-2  | P3       | Disabled stacked rows keep an empty 40px action line above the first label                                                         | fixed     |
| A9-V41-3  | P3       | The required asterisk and the column header stay at full contrast when the field is disabled                                       | fixed     |
| A9-V41-4  | P3       | The removal note on a tag is cut on phones and its full text is not available                                                      | fixed     |
| A9-V42-1  | P2       | CardGrid Frame example: the call-to-action button fills only the top of its cell                                                   | fixed     |
| A9-V42-2  | P3       | AppLayout notifications and breadcrumbs do not line up with the header above them on desktop                                       | fixed     |
| A9-V42-3  | P3       | ConfigProvider Default example: the Direction label sits lower than the labels beside it                                           | fixed     |
| A9-V42-4  | P3       | Console footer on a phone: the wrapped status row starts at an arbitrary indent                                                    | refuted   |
| A9-V43-1  | P2       | PageHeader size="large" is smaller than medium on a phone                                                                          | fixed     |
| A9-V43-2  | P3       | Eyebrow prefix gap lands on the wrong side in right-to-left with a Latin label                                                     | fixed     |
| A9-V43-3  | P3       | ScrollArea default example: wrapped log lines collide on a phone                                                                   | fixed     |
| A9-V44-1  | P3       | Eyebrow prefix // touches the label in right-to-left, and its gap lands beside the cursor                                          | fixed     |
| A9-V44-2  | P3       | Nested SettingsRow: the depth rule stops above the control on a phone                                                              | fixed     |
| A9-V44-3  | P3       | NumberInput text starts 4px further in than Input, Select and Textarea                                                             | fixed     |
| A9-V45-1  | P3       | Quote attribution name is indented 4px from the quotation and the job title                                                        | fixed     |
| A9-V45-2  | P3       | Marquee logos sit about 20px off centre under reduced motion                                                                       | fixed     |
| A9-V45-3  | P3       | Eyebrow prefix loses its gap in right-to-left when the label is Latin text                                                         | fixed     |
| A9-V46-1  | P3       | Marquee marks row sits about 20px off centre under reduced motion                                                                  | fixed     |
| A9-V46-2  | P3       | Quote name is indented 4px from the role, the quotation and the mark                                                               | fixed     |
| A9-V46-3  | P3       | The Place design asset label is not centred in the illustration placeholder                                                        | fixed     |
| A9-V46-4  | P3       | MediaTile media sits at the top of its frame instead of centred on phone                                                           | fixed     |
| A9-V48-1  | P2       | Active-page highlight in NavigationMenu sits off its link                                                                          | fixed     |
| A9-V48-2  | P2       | Last switcher in a hand-composed breadcrumb is cut to a sliver on a phone                                                          | fixed     |
| A9-V48-3  | P3       | Disabled Stepper step dims its description but not its title or number                                                             | fixed     |
| A9-V48-4  | P3       | Bottom triggers of the AutoPlacement example collide on a phone                                                                    | fixed     |
| A9-V48-5  | P3       | External-link glyph of an inline Link rides above its text                                                                         | fixed     |
| A9-V49-1  | P2       | The Optional line of an unreached step is drawn in the disabled ink, too faint to read                                             | fixed     |
| A9-V49-2  | P3       | On a phone the choice step's counter sits at the left edge above a centred heading                                                 | fixed     |
| A9-V50-1  | P2       | A HoverCard around an inline link drops the link below the sentence's baseline                                                     | fixed     |
| A9-V50-2  | P3       | Popover AutoPlacement list ends on a doubled line and hides that it scrolls                                                        | fixed     |
| A9-V50-3  | P3       | Popover Sizes labels are lowercase, unlike the other overlay size examples                                                         | fixed     |
| A9-V51-1  | P3       | Carousel title sits below its step button on a phone                                                                               | fixed     |
| A9-V51-2  | P3       | Article highlight copy and its tab list have different left edges on a phone                                                       | fixed     |
| A9-V51-3  | P3       | GPA mark is drawn too small in the story cell, and `stories` has no typed way to correct it                                        | fixed     |
| A9-V51-4  | P3       | The 'Empty' example of ArticleIndexSection shows a filled list, not the empty state                                                | fixed     |
| A9-V52-1  | P3       | CopyCommandSection: the $ gutter rule stops short when the command wraps                                                           | fixed     |
| A9-V52-2  | P3       | QuoteTabs / ClientQuotesSection: three clients leave half of the desktop logo wall empty                                           | fixed     |
| A9-V52-3  | P3       | Quote: the author's name is indented 4px from the role under it                                                                    | fixed     |
| A9-V53-1  | P1       | HeroSection scene examples draw an empty band: the console scene in the bottom slot collapses to a hairline                        | fixed     |
| A9-V53-2  | P2       | HeroSection copy-on-top-art has no top padding when the content is taller than the screen                                          | fixed     |
| A9-V53-3  | P2       | FeatureScrollSection phone cards run the title straight into the description                                                       | fixed     |
| A9-V53-4  | P3       | FeatureWidgetsSection Default leads have no period and run into the sentence                                                       | fixed     |
| A9-V53-5  | P3       | The customer strip label is left-aligned when it wraps under a centred hero on a phone                                             | fixed     |
| A9-V53-6  | P3       | HeroFormSection paragraph lead uses the browser's bold                                                                             | fixed     |
| A9-V53-7  | P3       | Disabled fields dim their placeholder differently in one form                                                                      | fixed     |
| A9-V53-8  | P3       | The glow of the lit topology card is cut by a straight edge on a phone                                                             | fixed     |
| A9-V53-9  | P3       | Status squares in the personal-tokens illustration are almost black in light                                                       | fixed     |
| A9-V54-1  | P2       | Dark client logos in LogoWallSection examples are unreadable on dark                                                               | fixed     |
| A9-V54-2  | P3       | Rail facet icons sit about 4px below their text                                                                                    | fixed     |
| A9-V54-3  | P2       | Terminal illustration touches both divider lines on phones                                                                         | fixed     |
| A9-V54-4  | P2       | Vertical console scene is cut through a line of text on phones                                                                     | fixed     |
| A9-V54-5  | P3       | Chart series turn near-black in the light Real-Time Metrics illustrations                                                          | fixed     |
| A9-V54-6  | P3       | Speaker name is indented 4px from the quotation and the job title                                                                  | fixed     |
| A9-V54-7  | P3       | Eyebrow label starts 4px in from the title below it                                                                                | fixed     |
| A9-V55-1  | P2       | Plan name floats off its own column edge when the plan has a description                                                           | fixed     |
| A9-V55-2  | P3       | Quote attribution name is indented 4px from the quotation and the date                                                             | fixed     |
| A9-V55-3  | P3       | Band closing link sits 4px inside the row labels on a phone                                                                        | fixed     |
| A9-V55-4  | P3       | Price suffix '/mo' renders as 'mo/' in right-to-left                                                                               | fixed     |
| A9-V56-1  | P2       | TemplateGallerySection with four templates stacks two rows of corner marks under the cards                                         | fixed     |
| A9-V56-2  | P3       | Marquee marks sit off centre under their label when motion is reduced                                                              | fixed     |
| A9-V56-3  | P3       | Scrolling template wall fades its top edge while it is still at the top                                                            | fixed     |
| A9-V56-4  | P3       | Phone: the template band's copy is inset 8px more than the cards below it                                                          | refuted   |
| A9-V57-1  | P2       | CopyText with wrapLines sets the value too high, and a wrapped value touches the border                                            | fixed     |
| A9-V57-2  | P2       | The purpose column of the semantic spacing table is cut to one letter on desktop                                                   | fixed     |
| A9-V57-3  | P2       | The brand overview names pages that do not exist, and none of its page names is a link                                             | fixed     |
| A9-V57-4  | P3       | The first DataTable example cuts the status "Degraded"                                                                             | fixed     |
| A9-V57-5  | P3       | The caption area of the Knockout logo card stops short and leaves a grey strip                                                     | fixed     |
| A9-V57-6  | P3       | Example cards in one row lay out their footers differently                                                                         | fixed     |
| A9-V57-7  | P3       | The demos list shows the page names "Profile profile" and "storefront"                                                             | fixed     |
| A9-V57-8  | P3       | Do and Don't cards in the build guide start with a lowercase letter                                                                | fixed     |
| A9-V57-9  | P3       | Get started and Building a website show a one-item breadcrumb that repeats the title                                               | fixed     |
| A9-V57-10 | P3       | The section links on the 404 page wrap with a very large gap on a phone                                                            | fixed     |
| A9-V57-11 | P3       | Two links in one sentence look different on Product visuals                                                                        | fixed     |
| A9-V58-1  | P2       | Rejected API key row is squashed on a phone                                                                                        | fixed     |
| A9-V58-2  | P3       | Plan cards have twice as much space below the text as above it                                                                     | fixed     |
| A9-V58-3  | P3       | Workload details card is padded twice                                                                                              | fixed     |
| A9-V58-4  | P3       | Two rail items show the same icon                                                                                                  | fixed     |
| A9-V58-5  | P3       | Current streak tile has different padding from the tiles above it on a phone                                                       | refuted   |
| A9-V58-6  | P3       | Chevrons of the two composer pickers point in opposite directions                                                                  | fixed     |
| A9-V58-7  | P3       | Required star sits further from the label in settings rows than in fields                                                          | fixed     |
| A9-V58-8  | P3       | Amy Chen's profile links to Jane's website                                                                                         | fixed     |
