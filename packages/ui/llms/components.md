# Azion UI components

> Every component of `@aziontech/ui` with what it is for, by category. Import each from its own subpath, `@aziontech/ui/<name>`.

On this page: [Actions](#actions) · [AI](#ai) · [Charts](#charts) · [Code](#code) · [Content](#content) · [Data](#data) · [Documentation](#documentation) · [Feedback](#feedback) · [Inputs](#inputs) · [Layout](#layout) · [Marketing](#marketing) · [Navigation](#navigation) · [Overlay](#overlay) · [Website sections](#website-sections)

## Actions

- [Button](components/button.md): The labelled control that triggers an action.
- [ButtonGroup](components/button-group.md): A toolbar of icon actions that belong to one surface.
- [CopyButton](components/copy-button.md): Icon-only control that copies a string to the clipboard and…
- [CopyPromptButton](components/copy-prompt-button.md): The "Copy prompt" button of a docs or product home.
- [HighlightButton](components/highlight-button.md): Visually emphasized action trigger built on a violet gradient…
- [IconButton](components/icon-button.md): A square control that triggers an action with a glyph and no…
- [SearchTrigger](components/search-trigger.md): The field-shaped button in a top bar that opens search.
- [SplitButton](components/split-button.md): A primary command button visually joined to a chevron toggle…
- [ToggleGroup](components/toggle-group.md): ToggleGroup is a connected group of buttons that picks exactly…

## AI

- [AgentActivity](components/agent-activity.md): Preview. Shows what an agent is doing while it works.
- [AgentQuestion](components/agent-question.md): Preview. A question the agent asks the reader in the middle of a run.
- [AgentSetupCard](components/agent-setup-card.md): Preview. The console card that connects the coding agent a person…
- [ArtifactCanvas](components/artifact-canvas.md): Preview. The side panel that shows one generated artifact in full next…
- [ArtifactPreview](components/artifact-preview.md): Preview. A card for something the assistant generated.
- [ChatMessage](components/chat-message.md): Preview. One message in a generative AI conversation.
- [Citation](components/citation.md): Preview. An inline reference in generated text.
- [Conversation](components/conversation.md): Preview. The scrolling message log of a generative AI chat.
- [ConversationHistory](components/conversation-history.md): The chat list of an assistant.
- [FeedbackReasonDialog](components/feedback-reason-dialog.md): Preview. Asks why an assistant response was not helpful.
- [GenerativeView](components/generative-view.md): Preview. Draws a view a model wrote as data.
- [McpAppFrame](components/mcp-app-frame.md): Preview. The safe frame for an interactive widget a tool returns inside…
- [PromptInput](components/prompt-input.md): The composer of a generative AI chat.
- [PromptQueue](components/prompt-queue.md): Preview. Messages sent while a response is generating.
- [Reasoning](components/reasoning.md): Preview. Shows the model's thinking before its response.
- [ResponseBranches](components/response-branches.md): Preview. Pages through alternative versions of one assistant response or…
- [ResponseLoading](components/response-loading.md): Preview. Use ResponseLoading only while a generative AI answer is being…
- [Sources](components/sources.md): Preview. The sources a generative AI response drew on.
- [StreamingResponse](components/streaming-response.md): Preview. Renders a model's Markdown as it streams in.
- [SubagentCard](components/subagent-card.md): Preview. One helper agent the main agent handed part of the work to.
- [SuggestionGroup](components/suggestion-group.md): Preview. A group of prompts the reader can send without typing.
- [ToolApproval](components/tool-approval.md): Preview. A user-authorized action in a conversation.
- [ToolCall](components/tool-call.md): Preview. One tool or command the agent invoked.

## Charts

- [BarList](components/bar-list.md): Use BarList for a ranked top-N breakdown inside a chart card.
- [Chart](components/chart.md): A cartesian chart (lines, areas, stacked areas, bars.
- [ChartCard](components/chart-card.md): Use ChartCard as the frame of a chart on a dashboard.
- [ContributionGraph](components/contribution-graph.md): Preview. Use ContributionGraph for a 52-week × 7-day calendar heatmap of…
- [DonutChart](components/donut-chart.md): A part-to-whole chart drawn as a ring (donut) or a disc (pie).
- [GaugeChart](components/gauge-chart.md): Use GaugeChart for one value against a known range with…
- [MapChart](components/map-chart.md): Values by place on the dotted world map of `NetworkMap`.
- [Meter](components/meter.md): Preview. Use Meter for one reading inside a known range.
- [SparkChart](components/spark-chart.md): A word-sized chart: one series drawn as an area.
- [StatTile](components/stat-tile.md): Use StatTile to show one headline metric.
- [StatTileGroup](components/stat-tile-group.md): Use StatTileGroup for the strip of related metrics at the top…
- [Tracker](components/tracker.md): Use Tracker for the history of a state across periods.

## Code

- [CodeBlock](components/code-block.md): Use CodeBlock to show code.
- [CodeEditor](components/code-editor.md): Use CodeEditor only when the person edits the code.
- [LogViewer](components/log-viewer.md): Composition-based terminal log viewer for CI/deploy output.
- [Trace](components/trace.md): A span waterfall: one row per span of a run.

## Content

- [Accordion](components/accordion.md): A vertically stacked set of disclosure items.
- [AudioPlayer](components/audio-player.md): A compact player for one audio clip.
- [Avatar](components/avatar.md): Identifies a person, an account or an organization with a small…
- [AvatarGroup](components/avatar-group.md): Shows the people behind one thing as a row of overlapping…
- [Badge](components/badge.md): Use Badge only for a number attached to something else.
- [Brand](components/brand.md): The Azion brand logo, rendered as an inline SVG lockup.
- [BrowserFrame](components/browser-frame.md): A browser window that renders live Azion UI components inside a…
- [Card](components/card.md): Use Card for one bordered box of related content in product UI.
- [Carousel](components/carousel.md): A horizontally scrollable track of cards with snap points and a…
- [ConsoleMockup](components/console-mockup.md): Draws one of the **official console widgets**.
- [CopyText](components/copy-text.md): CopyText shows one code value.
- [Countdown](components/countdown.md): Preview. Countdown shows the time left until a deadline as a compact tag.
- [CurrencyAmount](components/currency-amount.md): Use CurrencyAmount to typeset one money amount anywhere.
- [Embed](components/embed.md): A responsive `iframe` for third-party content.
- [Eyebrow](components/eyebrow.md): Overline is the short uppercase label set above a headline to…
- [FilePreview](components/file-preview.md): The preview of one stored file in a storage or object browser.
- [FileSize](components/file-size.md): Preview. Shows a byte count as a short, readable size.
- [HelpPanel](components/help-panel.md): The content of a help side region.
- [Illustration](components/illustration.md): Renders an **official product illustration**.
- [ImageGallery](components/image-gallery.md): The images of one response.
- [IntegrationCard](components/integration-card.md): Use IntegrationCard for one tile of a catalog of integrations.
- [Item](components/item.md): Use Item rows for a short list of mixed rows.
- [Kbd](components/kbd.md): Kbd renders keyboard input.
- [KeyValueList](components/key-value-list.md): Use KeyValueList to show read-only label/value facts about one…
- [MessageThread](components/message-thread.md): Preview. The conversation of a support ticket, oldest first.
- [NetworkMap](components/network-map.md): A decorative, full-bleed layer that draws the dotted world with…
- [OverflowCount](components/overflow-count.md): Use OverflowCount for the '+N' that opens the hidden items of a…
- [PaymentBrand](components/payment-brand.md): The card-brand plate shown beside a payment card.
- [PlanFeatureList](components/plan-feature-list.md): Use PlanFeatureList only for what a plan includes.
- [PricingCard](components/pricing-card.md): One tier of a pricing table.
- [PriorityTag](components/priority-tag.md): Preview. Use PriorityTag only for the priority of a ticket.
- [QrCode](components/qr-code.md): A QR code drawn as SVG from a string.
- [SeverityTag](components/severity-tag.md): Use SeverityTag only for a level on the critical.
- [StatusCode](components/status-code.md): Use StatusCode only for an HTTP status code or method.
- [Tag](components/tag.md): Use Tag for a read-only category or outcome word on an item.
- [Texture](components/texture.md): The one decorative surface every band in the system is painted…
- [ThirdPartyLogo](components/third-party-logo.md): A third-party mark (a client, a competitor, an analyst firm.
- [Timeline](components/timeline.md): Preview. Use Timeline for the history of one record.
- [Timestamp](components/timestamp.md): Timestamp shows one moment.
- [TutorialPanel](components/tutorial-panel.md): The guide that runs tutorials beside the real product.
- [VideoPlayer](components/video-player.md): A native video player with play and pause, seek with time.

## Data

- [CardList](components/card-list.md): Use CardList to show a collection of records as selectable…
- [CollectionControls](components/collection-controls.md): Preview. The controls row above a collection.
- [CollectionPreferences](components/collection-preferences.md): The preferences panel of a collection.
- [DataGrid](components/data-grid.md): An editable, spreadsheet-like grid.
- [DataTable](components/data-table.md): The data-driven table.
- [FilterMenu](components/filter-menu.md): The list filter of a console list.
- [FlowDiagram](components/flow-diagram.md): The one diagram of the library.
- [Pagination](components/pagination.md): Pagination controls for tables and lists, in two modes.
- [PaginationButton](components/pagination-button.md): PaginationButton is one segment of the pagination's numbers…
- [PropertyFilter](components/property-filter.md): One field that filters a collection by properties and free…
- [SelectionBar](components/selection-bar.md): Preview. The bar that holds the bulk actions of a multiple selection in…
- [Table](components/table.md): The table's parts and its markup-only root.
- [TransferList](components/transfer-list.md): Dual-list transfer control.
- [Tree](components/tree.md): A hierarchical list of nodes.

## Documentation

- [DocAccordion](components/doc-accordion.md): One collapsible entry inside a `DocAccordionGroup`.
- [DocAccordionGroup](components/doc-accordion-group.md): The FAQ and "expand for detail" block of a documentation page.
- [DocAgentCard](components/doc-agent-card.md): The "Your AI agent, fluent in Azion" card that opens the first…
- [DocCallToAction](components/doc-call-to-action.md): The closing offer of a documentation page.
- [DocCallout](components/doc-callout.md): The admonition a documentation page interrupts itself with.
- [DocCard](components/doc-card.md): One cell of the grid a documentation page scans across.
- [DocCardGroup](components/doc-card-group.md): The framed, responsive grid a `DocCard` set sits in.
- [DocChangelogEntry](components/doc-changelog-entry.md): One entry in a changelog.
- [DocCodeGroup](components/doc-code-group.md): One or more code samples of the same thing in different…
- [DocFrame](components/doc-frame.md): The bordered surface every screenshot.
- [DocHeading](components/doc-heading.md): A documentation section heading that is also the link to itself.
- [DocHero](components/doc-hero.md): The masthead of a documentation home.
- [DocItem](components/doc-item.md): One row of the documentation's related-content list.
- [DocLayout](components/doc-layout.md): The documentation chrome, composed once in the app.
- [DocMarkdown](components/doc-markdown.md): Renders a documentation page written in Markdown with…
- [DocPageHeader](components/doc-page-header.md): The masthead of a documentation page.
- [DocPager](components/doc-pager.md): Preview. The compact previous / next pair for the header of a…
- [DocPreviousNext](components/doc-previous-next.md): The previous / next pair that closes a documentation page.
- [DocPrompt](components/doc-prompt.md): DocPrompt renders text the reader is meant to **run, not read**.
- [DocProse](components/doc-prose.md): The typography contract every documentation page inherits.
- [DocSteps](components/doc-steps.md): The ordered walkthrough from the docs frame.
- [DocTableOfContents](components/doc-table-of-contents.md): The "On this page" rail.

## Feedback

- [Alert](components/alert.md): Use Alert for a persistent message on a console page or section…
- [EmptyState](components/empty-state.md): Centered placeholder shown when a page.
- [ErrorBoundary](components/error-boundary.md): Guards one region of a page.
- [ListState](components/list-state.md): Preview. The loading, empty, no-match and error rows every component…
- [OutcomeIcon](components/outcome-icon.md): Use OutcomeIcon for the bare round glyph that says how one run…
- [Progress](components/progress.md): Use Progress when the work has a measurable amount (value/max).
- [Skeleton](components/skeleton.md): Use Skeleton when a region with a known shape.
- [Spinner](components/spinner.md): Use Spinner only for an inline busy mark in a row.
- [StatusIndicator](components/status-indicator.md): Use StatusIndicator for the current state of one resource.
- [Toast](components/toast.md): Use Toast for a short confirmation after an action that…
- [UploadProgress](components/upload-progress.md): Use UploadProgress for a floating card that tracks a background…

## Inputs

- [AttributeEditor](components/attribute-editor.md): An editable list of rows with the same fields.
- [Checkbox](components/checkbox.md): Binary selection control.
- [Chip](components/chip.md): Use Chip when the person can remove or select the token.
- [ColorSwatchPicker](components/color-swatch-picker.md): Preview. ColorSwatchPicker picks one colour from a short.
- [Combobox](components/combobox.md): A text field with a list of suggestions under it.
- [DatePicker](components/date-picker.md): DatePicker picks **one date**, optionally with a time.
- [DateRangePicker](components/date-range-picker.md): A time range for queries over time.
- [Field](components/field.md): One composable form field that wraps **any** control.
- [FileDropzone](components/file-dropzone.md): A FileDropzone is the target a user drags files from the…
- [FileTokenGroup](components/file-token-group.md): Use FileTokenGroup for the files picked in a form field.
- [Hint](components/hint.md): Click-open note (a "toggletip") on a small muted.
- [Input](components/input.md): Single-line text input for forms and inline editing.
- [InputGroup](components/input-group.md): Composition container that joins an input primitive with any…
- [LanguageSelect](components/language-select.md): A picker for the interface language.
- [MarkdownEditor](components/markdown-editor.md): Preview. The text area of a reply composer.
- [MultiSelect](components/multi-select.md): Select control specialised for choosing many options from a…
- [NumberInput](components/number-input.md): Numeric input field with optional increment/decrement spinner…
- [OtpInput](components/otp-input.md): The field for a one-time code.
- [PasswordInput](components/password-input.md): Single-line password input for forms.
- [PasswordRequirements](components/password-requirements.md): Live checklist of password rules shown under a `PasswordInput`.
- [PaymentCardForm](components/payment-card-form.md): Preview. The fields a person fills to add or replace a payment card.
- [PhoneInput](components/phone-input.md): International phone-number control.
- [RadioGroup](components/radio-group.md): RadioGroup is the one "pick one of a few" component.
- [Rating](components/rating.md): Preview. Rating is a row of stars that picks a whole score from 1 to…
- [SchemaForm](components/schema-form.md): A form rendered from a JSON schema.
- [Select](components/select.md): Select control for choosing exactly one option from a list.
- [Slider](components/slider.md): Range control `Slider`.
- [Switch](components/switch.md): Control-only pill toggle `Switch` (36×20 px).
- [TagEditor](components/tag-editor.md): Key and value tags of one resource.
- [Textarea](components/textarea.md): Collects multi-line free-form text from the user.
- [ThemePicker](components/theme-picker.md): Preview. ThemePicker is the appearance choice of a settings page.
- [ThemeSwitcher](components/theme-switcher.md): A compact segmented control drawn like `toggle-group`.

## Layout

- [AppHeader](components/app-header.md): Application chrome for the top menubar.
- [AppLayout](components/app-layout.md): The frame every signed-in product page renders inside.
- [BentoGrid](components/bento-grid.md): A mosaic of unequal cells on one set of shared rules.
- [CardGrid](components/card-grid.md): The responsive cell grid of the page language.
- [ConfigProvider](components/config-provider.md): Sets the language, text direction, reference clock.
- [ConsoleLayout](components/console-layout.md): The console chrome, composed once in the app.
- [Container](components/container.md): The framed content column.
- [DashboardGrid](components/dashboard-grid.md): A configurable dashboard grid.
- [Footer](components/footer.md): Page footer for marketing, docs and console surfaces.
- [Module](components/module.md): The brick of the page column.
- [ModuleHeader](components/module-header.md): The framed header row that opens a page section.
- [PageHeader](components/page-header.md): The heading that opens a console page.
- [RegistrationFrame](components/registration-frame.md): The registration frame.
- [Resizable](components/resizable.md): A group of adjacent regions whose shared edges the reader can…
- [SaveBar](components/save-bar.md): The bar at the bottom of a settings or create page that holds…
- [ScrollArea](components/scroll-area.md): Structural layout primitive for scrolling regions.
- [Separator](components/separator.md): Thin separator line that visually splits content into groups.
- [SettingsGroup](components/settings-group.md): A band of a settings page.
- [SettingsRow](components/settings-row.md): One setting inside a flush `Card`.
- [Sidebar](components/sidebar.md): Helps users move between views or sections.
- [SiteLayout](components/site-layout.md): The marketing site's chrome, composed once in the app.
- [Spacer](components/spacer.md): The empty registration frame that divides two page sections.
- [SplitStack](components/split-stack.md): A run of framed bands that follow one another down the page.
- [Subheader](components/subheader.md): The heading of one band inside a page.

## Marketing

- [Backdrop](components/backdrop.md): The decorative backdrop a site, hub or docs band stands on.
- [CallToAction](components/call-to-action.md): The closing ask of a marketing page.
- [Diagram](components/diagram.md): A node-and-connector diagram for marketing pages.
- [Faq](components/faq.md): The frequently-asked-questions band of a marketing page.
- [FeatureItem](components/feature-item.md): One claim stated in three parts.
- [Hero](components/hero.md): The opening band of a page.
- [LinkDirectory](components/link-directory.md): A directory of destinations laid out in columns on one set of…
- [LogoWall](components/logo-wall.md): The customer-proof band of a marketing page.
- [Marquee](components/marquee.md): An endlessly looping row of brand marks.
- [MediaScroll](components/media-scroll.md): A band that pins to the viewport and is read by scrolling…
- [MediaSplit](components/media-split.md): A two-column band pairing a block of copy with a piece of media…
- [MediaTabs](components/media-tabs.md): A band split in two: a stack of claims on one side.
- [MediaTile](components/media-tile.md): One cell of a media band.
- [Quote](components/quote.md): A single customer testimonial.
- [QuoteTabs](components/quote-tabs.md): A testimonial band a reader browses by client.
- [SitePage](components/site-page.md): The page renderer of the marketing site.
- [Stats](components/stats.md): A band of headline figures.

## Navigation

- [Breadcrumb](components/breadcrumb.md): Shows the page hierarchy so users can navigate back to parent…
- [BreadcrumbItem](components/breadcrumb-item.md): Single segment in a breadcrumb trail.
- [ContextMenu](components/context-menu.md): Menu of actions that opens at the pointer when the user…
- [DropdownMenu](components/dropdown-menu.md): Overlay menu that opens from a consumer-supplied trigger and…
- [Link](components/link.md): Helps users move between views or sections.
- [NavigationMenu](components/navigation-menu.md): The top bar of a site.
- [PageTabs](components/page-tabs.md): The second-level navigation strip of a resource detail page.
- [SidebarMenu](components/sidebar-menu.md): A vertical, hierarchical navigation menu.
- [SkipLink](components/skip-link.md): The first focusable element of a page.
- [Stepper](components/stepper.md): A vertical rail that names the steps of one task.
- [Tabs](components/tabs.md): Switches between peer views of one page or panel.
- [Wizard](components/wizard.md): A multi-step create flow that fills the page below its creation…

## Overlay

- [Command](components/command.md): Command Menu is a ⌘K command palette.
- [ConfirmDialog](components/confirm-dialog.md): A small confirmation dialog.
- [Dialog](components/dialog.md): Modal surface above the page, built on the shared Panel shell.
- [Drawer](components/drawer.md): A panel that slides in from an edge of the screen and keeps the…
- [HoverCard](components/hover-card.md): Rich preview that appears beside a link or name when the…
- [Panel](components/panel.md): The shell inside an overlay.
- [Popover](components/popover.md): Anchored, **non-modal** overlay that opens from a…
- [ShortcutsDialog](components/shortcuts-dialog.md): The list of every keyboard shortcut the current screen offers.
- [Tooltip](components/tooltip.md): Surfaces a short hint anchored to a trigger element when the…

## Website sections

- [ArchitectureTabsSection](components/architecture-tabs-section.md): The architecture band of a product page.
- [ArticleBodySection](components/article-body-section.md): The reading page of an article.
- [ArticleCardsSection](components/article-cards-section.md): A titled row of three linked article cards on one hairline…
- [ArticleHighlightSection](components/article-highlight-section.md): The band that opens a blog under its hero.
- [ArticleIndexSection](components/article-index-section.md): Every article or resource of a blog or a resource hub as one…
- [CapabilityGridSection](components/capability-grid-section.md): A framed grid of claims or links under an optional section title.
- [CardCarouselSection](components/card-carousel-section.md): The titled card-carousel-section band of a product or solution…
- [CliTerminalSection](components/cli-terminal-section.md): The Azion CLI band of a product page.
- [ClientMosaicSection](components/client-mosaic-section.md): The client mosaic: a framed bento grid of customer cells where…
- [ClientQuotesSection](components/client-quotes-section.md): The client-stories band.
- [ClientStoryColumnsSection](components/client-story-columns-section.md): Three featured success stories side by side.
- [ClosingCallToActionSection](components/closing-call-to-action-section.md): The last ask at the end of a landing page.
- [CompetitorComparisonSection](components/competitor-comparison-section.md): The capability-by-capability comparison of Azion with one…
- [ComplianceLogosSection](components/compliance-logos-section.md): The compliance band: a framed media split whose copy states the…
- [ConnectorsSection](components/connectors-section.md): Preview. The "where we connect" band of a marketing page.
- [ConsoleShowcaseSection](components/console-showcase-section.md): A full-width framed panel that presents a product scene.
- [ContactHubSection](components/contact-hub-section.md): The band under the Contact title band.
- [CopyCommandSection](components/copy-command-section.md): A command or agent prompt with a copy button.
- [CustomerUseCasesSection](components/customer-use-cases-section.md): The "what teams use it for" band of a product page.
- [FaqSection](components/faq-section.md): The frequently asked questions band near the end of a landing…
- [FeatureScrollSection](components/feature-scroll-section.md): The walkthrough band of a product page.
- [FeatureTabsSection](components/feature-tabs-section.md): The feature walkthrough band of a product page.
- [FeatureTilesSection](components/feature-tiles-section.md): The reasons band of a marketing page.
- [FeatureWidgetsSection](components/feature-widgets-section.md): The "three ways to start" band of a product page.
- [HeroFormSection](components/hero-form-section.md): The opening band of a lead-capture page.
- [HeroSection](components/hero-section.md): The opening band of a marketing page.
- [InvestorMarksSection](components/investor-marks-section.md): The investors band: a centered section title over a two-column…
- [JobPostingSection](components/job-posting-section.md): The body of a careers posting page.
- [ListingIndexSection](components/listing-index-section.md): The full, browsable listing of a page such as the Careers jobs…
- [ListingTableSection](components/listing-table-section.md): A titled preview of a longer listing.
- [LogoWallSection](components/logo-wall-section.md): The customers band: a section title over a framed logo wall of…
- [MediaSplitSection](components/media-split-section.md): One claim beside its picture, on its own frame.
- [MediaSplitStackSection](components/media-split-stack-section.md): A run of large media-split bands that pile up under the site…
- [NetworkSection](components/network-section.md): The infrastructure band of a marketing page.
- [NewsletterSection](components/newsletter-section.md): The closing band whose ask is a newsletter sign-up.
- [PhotoMarqueeSection](components/photo-marquee-section.md): The office band of the careers page.
- [PlanComparisonSection](components/plan-comparison-section.md): The feature-by-feature matrix under the plan cards on Pricing.
- [PlatformDirectorySection](components/platform-directory-section.md): A directory of Azion's products under a section title.
- [PricingPlansSection](components/pricing-plans-section.md): The plan cards at the top of Pricing.
- [ProcessScrollSection](components/process-scroll-section.md): The stages of a process as a row of numbered dark cards on a…
- [RecognitionMarqueeSection](components/recognition-marquee-section.md): The analyst-recognition band.
- [SiteFooterSection](components/site-footer-section.md): The footer under every marketing page.
- [SiteHeaderSection](components/site-header-section.md): The marketing site's own navigation.
- [StatsSection](components/stats-section.md): The proof-by-numbers band of a marketing page.
- [StepsListSection](components/steps-list-section.md): Preview. The numbered-stages band of a marketing page.
- [StoryIndexSection](components/story-index-section.md): Every success story of a company as one filterable library.
- [SubjectGridSection](components/subject-grid-section.md): A library of learning subjects in a divider grid.
- [TemplateGallerySection](components/template-gallery-section.md): The templates band of a solution page.
