# Migration maps, 6.0

Generated from `src/cli/migrations/*.json` by `scripts/build-migration-maps.mjs`; do not edit by hand. Every row is a rename `npx @aziontech/ui migrate v6` applies, or a removal it reports. The guide that explains them is [`MIGRATION_V6.md`](../MIGRATION_V6.md).

## v6-package.json

`v6-package.json`, 34 entries.

| Where | Old | New |
| --- | --- | --- |
| packages | `@aziontech/webkit-mcp` | `@aziontech/ui-mcp` |
| packages | `@aziontech/webkit` | `@aziontech/ui` |
| bins | `webkit-mcp` | `azion-ui-mcp` |
| bins | `webkit` | `azion-ui` |
| mcpServer | `webkit` | `azion-ui` |
| lintPrefix | `webkit/` | `azion-ui/` |
| env | `WEBKIT_CATALOG_PATH` | `AZION_UI_CATALOG_PATH` |
| files | `src/webkit.css` | `src/azion-ui.css` |
| files | `src/webkit.sources.css` | `src/azion-ui.sources.css` |
| files | `webkit.blocks.json` | `azion-ui.blocks.json` |
| fileNames | `webkit.sources.css` | `azion-ui.sources.css` |
| fileNames | `webkit.blocks.json` | `azion-ui.blocks.json` |
| fileNames | `webkit.css` | `azion-ui.css` |
| aiBundle › dirs | `0` | `.claude/skills` |
| aiBundle › dirs | `1` | `.claude/rules` |
| aiBundle › dirs | `2` | `.claude/agents` |
| aiBundle | `target` | `.agents` |
| aiBundle › prefixes | `webkit-ui-` | `azion-ui-` |
| aiBundle › prefixes | `webkit-` | `azion-ui-` |
| aiBundle › marker | `webkit-sync` | `azion-ui-sync` |
| docs | `0` | `AGENTS.md` |
| docs | `1` | `CLAUDE.md` |
| docs | `2` | `.stylelintrc` |
| docs | `3` | `.stylelintrc.json` |
| docs | `4` | `.stylelintrc.yaml` |
| docs | `5` | `.stylelintrc.yml` |
| docs | `6` | `.lintstagedrc` |
| docs | `7` | `.lintstagedrc.json` |
| docs | `8` | `.husky/pre-commit` |
| docs | `9` | `.husky/pre-push` |
| mcpConfigs | `0` | `.mcp.json` |
| mcpConfigs | `1` | `.cursor/mcp.json` |
| mcpConfigs | `2` | `.vscode/mcp.json` |
| lintRules | `azion-ui/prefer-webkit-component` | `azion-ui/prefer-azion-ui-component` |

## Components, types and parts

`v6.json`, 956 entries.

| Where | Old | New |
| --- | --- | --- |
| components | `hotspot` | `tutorial-panel-hotspot` |
| components | `doc-pagination` | `doc-previous-next` |
| components | `paginator` | `pagination` |
| components | `tab-view` | `tabs` |
| components | `card-box` | `card` |
| components | `message` | `alert` |
| components | `divider` | `separator` |
| components | `progress-bar` | `progress` |
| components | `command-menu` | `command` |
| components | `dropdown` | `dropdown-menu` |
| components | `input-text` | `input` |
| components | `input-number` | `number-input` |
| components | `input-password` | `password-input` |
| components | `box-grid-selection` | `radio-group` |
| components | `resizable-panel` | `resizable` |
| components | `cards` | `card-list` |
| components | `segmented-button` | `toggle-group` |
| components | `menu` | `sidebar-menu` |
| components | `action-confirmation` | `tool-approval` |
| components | `calendar` | `date-picker` |
| components | `pick-list` | `transfer-list` |
| components | `radio-cards` | `radio-group` |
| components | `radio-button` | `radio-group-item` |
| components | `assets/gpa-photo.jpg` | `assets/gpa-photo.webp` |
| components | `assets/netshoes-photo.jpg` | `assets/netshoes-photo.webp` |
| components | `assets/calvinklein-extended-mono.svg` | `assets/calvin-klein-extended-mono.svg` |
| components | `assets/calvinklein-extended-reversed.svg` | `assets/calvin-klein-extended-reversed.svg` |
| components | `assets/getninjas-extended-mono.svg` | `assets/get-ninjas-extended-mono.svg` |
| components | `assets/getninjas-extended-reversed.svg` | `assets/get-ninjas-extended-reversed.svg` |
| components | `assets/gfg-extended-mono.svg` | `assets/global-fashion-group-extended-mono.svg` |
| components | `assets/gfg-extended-reversed.svg` | `assets/global-fashion-group-extended-reversed.svg` |
| components | `assets/gruposabemi-extended-color.svg` | `assets/grupo-sabemi-extended-color.svg` |
| components | `assets/gruposabemi-extended-mono.svg` | `assets/grupo-sabemi-extended-mono.svg` |
| components | `assets/gruposabemi-extended-reversed.svg` | `assets/grupo-sabemi-extended-reversed.svg` |
| components | `assets/lojadomecanico-extended-color.svg` | `assets/loja-do-mecanico-extended-color.svg` |
| components | `assets/lojadomecanico-extended-mono.svg` | `assets/loja-do-mecanico-extended-mono.svg` |
| components | `assets/lojadomecanico-extended-reversed.svg` | `assets/loja-do-mecanico-extended-reversed.svg` |
| components | `assets/lojaintegrada-extended-color.svg` | `assets/loja-integrada-extended-color.svg` |
| components | `assets/lojaintegrada-extended-reversed.svg` | `assets/loja-integrada-extended-reversed.svg` |
| components | `assets/omeleteco-extended-mono.svg` | `assets/omelete-co-extended-mono.svg` |
| components | `assets/omeleteco-extended-reversed.svg` | `assets/omelete-co-extended-reversed.svg` |
| components | `assets/primevideo-extended-color.svg` | `assets/prime-video-extended-color.svg` |
| components | `assets/primevideo-extended-mono.svg` | `assets/prime-video-extended-mono.svg` |
| components | `assets/primevideo-extended-reversed.svg` | `assets/prime-video-extended-reversed.svg` |
| components | `assets/queroquero-extended-color.svg` | `assets/quero-quero-extended-color.svg` |
| components | `assets/queroquero-extended-mono.svg` | `assets/quero-quero-extended-mono.svg` |
| components | `assets/queroquero-extended-reversed.svg` | `assets/quero-quero-extended-reversed.svg` |
| components | `assets/rocketchat-extended-color.svg` | `assets/rocket-chat-extended-color.svg` |
| components | `assets/rocketchat-extended-mono.svg` | `assets/rocket-chat-extended-mono.svg` |
| components | `assets/rocketchat-extended-reversed.svg` | `assets/rocket-chat-extended-reversed.svg` |
| components | `assets/todocartoes-extended-mono.svg` | `assets/todo-cartoes-extended-mono.svg` |
| components | `assets/todocartoes-extended-reversed.svg` | `assets/todo-cartoes-extended-reversed.svg` |
| components | `dropdown-option` | `dropdown-menu-item` |
| components | `dropdown-menu-option` | `dropdown-menu-item` |
| components | `multi-select-option` | `multi-select-item` |
| components | `select-option` | `select-item` |
| components | `panel-content` | `panel-body` |
| components | `key-value-pairs` | `key-value-list` |
| components | `filter-menu-chips` | `filter-menu-chip-group` |
| components | `help-panel-section` | `help-panel-group` |
| components | `help-panel-links` | `help-panel-footer` |
| components | `paginator-info` | `pagination-description` |
| components | `pagination-info` | `pagination-description` |
| components | `console-layout-breadcrumbs` | `console-layout-breadcrumb` |
| components | `global-header` | `app-header` |
| components | `table-export` | `table-export-button` |
| components | `overline` | `eyebrow` |
| components | `card-pricing` | `pricing-card` |
| components | `button-highlight` | `highlight-button` |
| components | `site-nav` | `site-header-section` |
| components | `setting-row` | `settings-row` |
| components | `hero-band` | `hero-section` |
| components | `connectors-band` | `connectors-section` |
| components | `stats-band` | `stats-section` |
| components | `media-split-band` | `media-split-section` |
| components | `logo-wall-quote` | `logo-wall-section` |
| components | `band-stack` | `split-stack` |
| components | `big-numbers` | `stats` |
| components | `closing-call-to-action-newsletter` | `newsletter-section` |
| components | `ticker` | `marquee` |
| components | `texture-material` | `texture` |
| components | `banner-art` | `backdrop` |
| components | `frame-box` | `registration-frame` |
| components | `board` | `dashboard-grid` |
| components | `flow` | `flow-diagram` |
| components | `currency` | `currency-amount` |
| components | `doc-update` | `doc-changelog-entry` |
| components | `doc-accordion-item` | `doc-accordion` |
| components | `console-panel` | `console-showcase-section` |
| components | `compare-plans` | `plan-comparison-section` |
| components | `comparison-table` | `competitor-comparison-section` |
| components | `compliance-badges` | `compliance-logos-section` |
| components | `section-command` | `copy-command-section` |
| components | `client-mosaic-columns` | `client-story-columns-section` |
| components | `story-library` | `story-index-section` |
| components | `listing-browser` | `listing-index-section` |
| components | `subject-library` | `subject-grid-section` |
| components | `feature-list` | `plan-feature-list` |
| components | `topic` | `feature-item` |
| components | `column-navigation` | `link-directory` |
| components | `product-widget` | `console-mockup` |
| components | `log-view` | `log-viewer` |
| components | `ai-loading` | `response-loading` |
| components | `outcome-mark` | `outcome-icon` |
| components | `use-cases` | `customer-use-cases-section` |
| components | `hero-form` | `hero-form-section` |
| components | `media-split-stack` | `media-split-stack-section` |
| components | `doc-prev-next` | `doc-previous-next` |
| components | `use-heading-nav` | `use-heading-navigation` |
| components | `architecture-tabs` | `architecture-tabs-section` |
| components | `article-body` | `article-body-section` |
| components | `article-cards` | `article-cards-section` |
| components | `article-highlight` | `article-highlight-section` |
| components | `article-index` | `article-index-section` |
| components | `capability-grid` | `capability-grid-section` |
| components | `card-carousel` | `card-carousel-section` |
| components | `client-mosaic` | `client-mosaic-section` |
| components | `client-quotes` | `client-quotes-section` |
| components | `client-story-columns` | `client-story-columns-section` |
| components | `cli-terminal` | `cli-terminal-section` |
| components | `closing-call-to-action` | `closing-call-to-action-section` |
| components | `competitor-comparison` | `competitor-comparison-section` |
| components | `compliance-logos` | `compliance-logos-section` |
| components | `console-showcase` | `console-showcase-section` |
| components | `contact-hub` | `contact-hub-section` |
| components | `copy-command` | `copy-command-section` |
| components | `customer-use-cases` | `customer-use-cases-section` |
| components | `feature-scroll` | `feature-scroll-section` |
| components | `feature-tabs` | `feature-tabs-section` |
| components | `feature-tiles` | `feature-tiles-section` |
| components | `feature-widgets` | `feature-widgets-section` |
| components | `investor-marks` | `investor-marks-section` |
| components | `job-posting` | `job-posting-section` |
| components | `listing-index` | `listing-index-section` |
| components | `listing-table` | `listing-table-section` |
| components | `photo-marquee` | `photo-marquee-section` |
| components | `plan-comparison` | `plan-comparison-section` |
| components | `platform-directory` | `platform-directory-section` |
| components | `pricing-plans` | `pricing-plans-section` |
| components | `process-scroll` | `process-scroll-section` |
| components | `recognition-marquee` | `recognition-marquee-section` |
| components | `site-footer` | `site-footer-section` |
| components | `site-header` | `site-header-section` |
| components | `story-index` | `story-index-section` |
| components | `subject-grid` | `subject-grid-section` |
| components | `template-gallery` | `template-gallery-section` |
| components | `webkit-provider` | `config-provider` |
| components | `doc-on-this-page` | `doc-table-of-contents` |
| components | `sticky-stack` | `media-scroll` |
| components | `svg/azion/default` | `brand` |
| components | `logo` | `third-party-logo` |
| components | `section-container` | `container` |
| components | `section-gap` | `spacer` |
| components | `section-module` | `module` |
| components | `section-title` | `module-header` |
| components | `section-header` | `subheader` |
| components | `section-stack` | `split-stack` |
| components | `settings-section` | `settings-group` |
| components | `topology-diagram` | `flow-diagram` |
| components | `flow-diagram-parallel` | `flow-diagram-group` |
| components | `flow-parallel` | `flow-diagram-group` |
| components | `assets/spinning-globe` | `network-map` |
| removed | `docs/STYLEGUIDE.md` | read rules/azion-ui-construction-standards.md and docs/GUIDELINES.md in the package: the styleguide repeated them |
| removed | `table-cell-actions` | use <ResourceActions> from @aziontech/ui/resource-actions: pass the row's name and its actions as items; for checkable items or a sub-menu compose DropdownMenu |
| removed | `dialog-portal` | delete the <DialogPortal> wrapper (keep its children): DialogContent renders the portal and the overlay itself |
| removed | `dialog-overlay` | delete the <DialogOverlay /> element: DialogContent renders the portal and the overlay itself |
| removed | `drawer-portal` | delete the <DrawerPortal> wrapper (keep its children): DrawerContent renders the portal and the overlay itself |
| removed | `drawer-overlay` | delete the <DrawerOverlay /> element: DrawerContent renders the portal and the overlay itself |
| removed | `field-text` | Field + FieldLabel + Input + FieldDescription |
| removed | `field-textarea` | Field + FieldLabel + Textarea + FieldDescription |
| removed | `field-select` | Field + FieldLabel + Select (Trigger/Content/Item) + FieldDescription |
| removed | `field-password` | Field + FieldLabel + PasswordInput + FieldDescription (+ PasswordRequirements for the rules row) |
| removed | `field-phone-number` | Field + FieldLabel + PhoneInput + FieldDescription |
| removed | `field-time` | Field + FieldLabel + Input + FieldDescription |
| removed | `field-file-upload` | Field + FieldLabel + FileDropzone + FieldDescription |
| removed | `field-input-group` | Field + FieldLabel + InputGroup (Addon + InputGroupInput) + FieldDescription |
| removed | `field-text-switch` | Field + FieldLabel + InputGroup (InputGroupInput + Addon with Switch) + FieldDescription |
| removed | `field-checkbox` | Field orientation=horizontal + Checkbox + FieldContent (FieldLabel + FieldDescription) |
| removed | `field-radio` | RadioGroup v-model with a RadioGroup.Item per option (description on the item) |
| removed | `field-switch` | Field orientation=horizontal + Switch + FieldContent (FieldLabel + FieldDescription) |
| removed | `field-checkbox-block` | FieldLabel wrapping Field orientation=horizontal + Checkbox + FieldContent (FieldTitle + FieldDescription) |
| removed | `field-radio-block` | RadioGroup variant="card" v-model with a RadioGroup.Item per option (description on the item) |
| removed | `field-switch-block` | FieldLabel wrapping Field orientation=horizontal + Switch + FieldContent (FieldTitle + FieldDescription) |
| removed | `sidebar-group` | SidebarMenu with a SidebarMenu.Group per section (label, the rows as SidebarMenu.Item) |
| removed | `doc-tabs` | Tabs from @aziontech/ui/tabs: <Tabs default-value="<first value>"><Tabs.List><Tabs.Trigger value label /></Tabs.List><Tabs.Content value>…</Tabs.Content></Tabs> (DocMarkdown renders the MDX <Tabs><Tab title> tags as one) |
| removed | `doc-tab` | a Tabs.Trigger (value, label = the old title) plus a Tabs.Content with the same value, inside one Tabs |
| removed | `doc-tooltip` | HoverCard + HoverCard.Trigger + HoverCard.Content (DocMarkdown renders the MDX <Tooltip> tag as one) |
| removed | `mini-button` | Link (label, href, icon) for a text link that navigates; Button variant="link" for a text action without href |
| removed | `help-panel-tutorial` | TutorialPanel (with TutorialPanel.Provider and TutorialPanelHotspot) owns tutorials; HelpPanel has no tutorial mode |
| removed | `help-panel-task` | TutorialPanel: give each tutorial its tasks and steps as data |
| removed | `table-applied-filters` | FilterMenu.ChipGroup with no fields in the DataTable filters slot (menu type); the property kind shows its own tokens |
| removed | `table-column-selector` | CollectionPreferences with no columns in the DataTable toolbar (:sections="['columns']" for columns only) |
| removed | `label` | use Field.Label inside a Field, or FieldLabel with for (and required) beside its control |
| removed | `calendar-preset` | DatePicker picks one date and has no presets; for preset ranges use DateRangePicker with relative-options |
| removed | `radio-button` | a radio is a RadioGroup.Item inside one RadioGroup that holds the v-model: <RadioGroup v-model><RadioGroup.Item value>Label</RadioGroup.Item></RadioGroup>; a Field.Label choice card becomes variant="card" with description on the item |
| removed | `radio-cards` | RadioGroup variant="card" orientation="horizontal" with :options (the items move to options as is); the #default="{ item }" slot becomes #option="{ option }" and #tag="{ item }" becomes #tag="{ option }" |
| removed | `hero-copy-on-top-art` | HeroSection from @aziontech/ui/hero-section with variant="copy-on-top-art" and the same levels |
| removed | `hero-with-opening` | HeroSection from @aziontech/ui/hero-section with size="large" and the same items (titleLength="long" for a long headline) |
| removed | `banner` | CallToAction from @aziontech/ui/call-to-action with variant="announcement"; the aside slot becomes the default slot |
| removed | `closing-call-to-action-agents` | ClosingCallToActionSection from @aziontech/ui/closing-call-to-action-section with variant="primary" and the same audiences, typedLead, typedWords and description |
| removed | `closing-call-to-action-templates` | TemplateGallerySection from @aziontech/ui/template-gallery-section with closing; the same title, actions, templates and deployLabel |
| removed | `customer-spotlight` | ClientStoryColumnsSection from @aziontech/ui/client-story-columns-section with reveal="hover"; items become cells and each card's description becomes story |
| removed | `sticky-carousel` | ProcessScrollSection from @aziontech/ui/process-scroll-section with pinned and title-align="center"; items become steps |
| removed | `quote-carousel` | ClientQuotesSection from @aziontech/ui/client-quotes-section, or Quote cards in a CardCarouselSection |
| removed | `step-grid` | StepsListSection from @aziontech/ui/steps-list-section with variant="card" and title-align="split"; items become steps |
| removed | `compare-support-tiers` | PlanComparisonSection from @aziontech/ui/plan-comparison-section; pass the tiers as plans |
| removed | `article-index-blog` | ArticleIndexSection from @aziontech/ui/article-index-section (filters defaults to category-search) |
| removed | `article-index-resource-hub` | ArticleIndexSection from @aziontech/ui/article-index-section with filters="facets" |
| removed | `use-case-links` | CapabilityGridSection from @aziontech/ui/capability-grid-section with title-align="start"; items keep icon, title, description and href |
| removed | `resource-grid` | CapabilityGridSection from @aziontech/ui/capability-grid-section with title-align="split"; items keep title, description and href |
| removed | `content-columns` | CapabilityGridSection from @aziontech/ui/capability-grid-section; items keep title and description, columns is 3 or 4 |
| removed | `code-split` | MediaSplitSection from @aziontech/ui/media-split-section with the same codeTabs, defaultFile and actions |
| removed | `sticky-scroll-code` | FeatureScrollSection from @aziontech/ui/feature-scroll-section; items keep title, description, code and action |
| removed | `shell-mockup` | ConsoleMockup from @aziontech/ui/console-mockup with the registry name of the console screen; the frame is internal |
| removed | `shell-mockup-root` | ConsoleMockup from @aziontech/ui/console-mockup with the registry name of the console screen; the frame is internal |
| removed | `shell-mockup-part` | ConsoleMockup from @aziontech/ui/console-mockup; the frame and its parts are internal |
| removed | `vite` | delete the azionUiViteConfig import and its mergeConfig call; an app that uses vee-validate sets optimizeDeps: { include: ['vee-validate'] } in its own Vite config |
| removed | `doc-cta` | use DocCallToAction from '@aziontech/ui/doc-call-to-action': primary-label and primary-href become :primary-action="{ label, href }", secondary-label and secondary-href become :secondary-action="{ label, href }" |
| removed | `helper-text` | use FieldDescription for guidance or FieldError for a validation message (Field.Description / Field.Error); both work outside a Field |
| removed | `doc-step` | import DocSteps from @aziontech/ui/doc-steps and write each step as <DocSteps.Step title>: a step only renders inside DocSteps, so it ships attached to the compound |
| removed | `line-figure` | remove it; no replacement: Azion UI no longer ships line figures |
| removed | `svg/azion/min` | the loose Azion SVGs are gone; draw the mark with Brand from @aziontech/ui/brand and variant="reduced" |
| removed | `svg/azion/technologies` | the loose Azion SVGs are gone; draw the mark with Brand from @aziontech/ui/brand and variant="extended" |
| removed | `svg/azion/full` | the "Move to the Edge" lockups are retired with no replacement; the loose Azion SVGs are gone; draw the mark with Brand from @aziontech/ui/brand (variant="extended" for AZION technologies) |
| removed | `svg/azion/move-to-the-edge` | the "Move to the Edge" lockups are retired with no replacement; the loose Azion SVGs are gone; draw the mark with Brand from @aziontech/ui/brand (variant="extended" for AZION technologies) |
| removed | `svg/error-403` | the error illustrations are retired with illustrations; draw the page with EmptyState from @aziontech/ui/empty-state and icon="az az-lock" |
| removed | `svg/error-404` | the error illustrations are retired with illustrations; draw the page with EmptyState from @aziontech/ui/empty-state and icon="az az-search" |
| removed | `svg/illustration-layers` | remove it; no replacement: illustrations are retired; show the product with ConsoleMockup from @aziontech/ui/console-mockup |
| removed | `assets/americamovil-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/cocacola-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/cocacola-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/cocacola-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/crateandbarrel-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/crateandbarrel-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/newbalance-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/newbalance-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/newbalance-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/americanas-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/americanas-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/americanas-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/motorola-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/motorola-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/motorola-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/panasonic-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/panasonic-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/panasonic-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/saraiva-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/saraiva-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/saraiva-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/submarino-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/submarino-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/submarino-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/incognia-extended-color.png` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/america-movil-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/coca-cola-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/coca-cola-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/coca-cola-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/crate-and-barrel-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/crate-and-barrel-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/new-balance-extended-color.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/new-balance-extended-mono.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| removed | `assets/new-balance-extended-reversed.svg` | the logo was removed in v6: Azion no longer shows this client; keep your own copy of the file if a page still needs it |
| types | `BoxGridSelectionItem` | `RadioGroupOption` |
| types | `CommandMenuContext` | `CommandContext` |
| types | `CommandMenuItemValue` | `CommandItemValue` |
| types | `CommandMenuRegisteredItem` | `CommandRegisteredItem` |
| types | `DocCardGroupMobileCols` | `DocCardGroupMobileColumns` |
| types | `DocCardGroupCols` | `DocCardGroupColumns` |
| types | `DropdownContext` | `DropdownMenuContext` |
| types | `DropdownOptionValue` | `DropdownMenuItemValue` |
| types | `DropdownPlacement` | `DropdownMenuSide` |
| types | `DropdownPlacementInput` | `DropdownMenuSide` |
| types | `InputNumberSize` | `NumberInputSize` |
| types | `InputPasswordAutocomplete` | `PasswordInputAutocomplete` |
| types | `InputTextSize` | `InputSize` |
| types | `InputTextType` | `InputType` |
| types | `MessageSeverity` | `AlertSeverity` |
| types | `MessageSize` | `AlertSize` |
| types | `PaginatorContext` | `PaginationContext` |
| types | `ProgressBarShape` | `ProgressVariant` |
| types | `ProgressBarSize` | `ProgressSize` |
| types | `ResizablePanelContext` | `ResizableContext` |
| types | `ResizablePanelOrientation` | `ResizableOrientation` |
| types | `ResizablePanelPaneApi` | `ResizablePaneApi` |
| types | `SegmentedButtonOption` | `ToggleGroupOption` |
| types | `SegmentedButtonSize` | `ToggleGroupSize` |
| types | `TabViewContext` | `TabsContext` |
| types | `TabViewSlideDirection` | `TabsSlideDirection` |
| types | `TabViewTabRegistration` | `TabsTabRegistration` |
| types | `TabViewValue` | `TabsValue` |
| types | `CardsItemSlotProps` | `CardListItemSlotProps` |
| types | `CardsSelectionMode` | `CardListSelectionMode` |
| types | `CollectionCardsProps` | `CollectionCardListProps` |
| types | `ProgressShape` | `ProgressVariant` |
| types | `ToastType` | `ToastSeverity` |
| types | `FlowAnchorType` | `FlowDiagramAnchorSide` |
| types | `GaugeChartThreshold` | `ChartThreshold` |
| types | `ChartReferenceSeverity` | `ChartThresholdSeverity` |
| types | `PopoverWidth` | `PopoverSize` |
| types | `CalendarMonth` | `DatePickerMonth` |
| types | `CalendarOrientation` | `DatePickerOrientation` |
| types | `CalendarProps` | `DatePickerProps` |
| types | `CalendarSize` | `DatePickerSize` |
| types | `CalendarValue` | `DatePickerValue` |
| types | `PickListContext` | `TransferListContext` |
| types | `PickListItems` | `TransferListItems` |
| types | `PickListSide` | `TransferListSide` |
| types | `PickListValue` | `TransferListValue` |
| types | `RadioCardsItem` | `RadioGroupOption` |
| types | `SwitchType` | `SwitchVariant` |
| types | `HeroCopyOnTopArtAction` | `ModuleHeaderAction` |
| types | `HeroCopyOnTopArtNode` | `HeroSectionNode` |
| types | `HeroCopyOnTopArtLevel` | `HeroSectionLevel` |
| types | `HeroWithOpeningAction` | `ModuleHeaderAction` |
| types | `HeroWithOpeningItem` | `HeroSectionItem` |
| types | `HeroWithOpeningTitleLength` | `HeroSectionTitleLength` |
| types | `ClosingCallToActionAgentsAudience` | `ClosingCallToActionSectionAudience` |
| types | `ClosingCallToActionAgentsAction` | `ClosingCallToActionSectionAudienceAction` |
| types | `ClosingCallToActionAgentsActionKind` | `ClosingCallToActionSectionAudienceActionVariant` |
| types | `ClosingCallToActionAgentsCopy` | `ClosingCallToActionSectionAudienceCopy` |
| types | `ClosingCallToActionTemplatesAction` | `ModuleHeaderAction` |
| types | `ClosingCallToActionTemplatesTemplate` | `TemplateGallerySectionTemplate` |
| types | `CompareSupportTiersAction` | `ModuleHeaderAction` |
| types | `CompareSupportTiersTier` | `PlanComparisonSectionPlan` |
| types | `CompareSupportTiersValue` | `PlanComparisonSectionValue` |
| types | `CompareSupportTiersRow` | `PlanComparisonSectionRow` |
| types | `CompareSupportTiersSection` | `PlanComparisonSectionSection` |
| types | `ArticleIndexBlogAuthor` | `ArticleIndexSectionAuthor` |
| types | `ArticleIndexBlogMark` | `ThirdPartyLogoMark` |
| types | `ArticleIndexBlogItem` | `ArticleIndexSectionItem` |
| types | `ArticleIndexBlogRowKind` | `ArticleIndexSectionRowVariant` |
| types | `ArticleIndexResourceHubMark` | `ThirdPartyLogoMark` |
| types | `ArticleIndexResourceHubItem` | `ArticleIndexSectionItem` |
| types | `ArticleIndexResourceHubFacet` | `ArticleIndexSectionFacet` |
| types | `ArticleIndexResourceHubRowKind` | `ArticleIndexSectionRowVariant` |
| types | `UseCaseLinksItem` | `CapabilityGridSectionItem` |
| types | `ResourceGridItem` | `CapabilityGridSectionItem` |
| types | `ContentColumnsItem` | `CapabilityGridSectionItem` |
| types | `ResourceGridAction` | `CapabilityGridSectionAction` |
| types | `CodeSplitAction` | `MediaSplitSectionAction` |
| types | `CodeSplitActionKind` | `MediaSplitSectionActionVariant` |
| types | `StickyScrollCodeItem` | `FeatureScrollSectionItem` |
| types | `StickyScrollCodeSample` | `FeatureScrollSectionCode` |
| types | `StickyScrollCodeAction` | `FeatureScrollSectionAction` |
| types | `StickyScrollCodeActionKind` | `FeatureScrollSectionActionVariant` |
| types | `LogoItem` | `LogoWallItem` |
| types | `LogoShape` | `LogoWallShape` |
| types | `BigNumberItem` | `StatsItem` |
| types | `AccordionArrowPosition` | `AccordionIconPosition` |
| types | `CardPricingSlotPosition` | `PricingCardActionsPosition` |
| types | `MediaTabsPosition` | `MediaTabsSide` |
| types | `ArchitectureTabsPosition` | `ArchitectureTabsSectionSide` |
| types | `ButtonKind` | `ButtonVariant` |
| types | `IconButtonKind` | `IconButtonVariant` |
| types | `SplitButtonKind` | `SplitButtonVariant` |
| types | `ButtonGroupKind` | `ButtonGroupVariant` |
| types | `CardPricingKind` | `PricingCardVariant` |
| types | `ChipKind` | `ChipVariant` |
| types | `ItemKind` | `ItemVariant` |
| types | `SelectKind` | `SelectVariant` |
| types | `MultiSelectKind` | `MultiSelectVariant` |
| types | `AvatarKind` | `AvatarVariant` |
| types | `BrandKind` | `BrandVariant` |
| types | `LogoKind` | `ThirdPartyLogoVariant` |
| types | `KbdKind` | `KbdVariant` |
| types | `KeyValuePairsKind` | `KeyValueListVariant` |
| types | `ShellMockupKind` | `ConsoleMockupShellVariant` |
| types | `NavigationMenuPopupKind` | `NavigationMenuPopoverVariant` |
| types | `FooterKind` | `FooterVariant` |
| types | `GlobalHeaderKind` | `AppHeaderVariant` |
| types | `SettingRowKind` | `SettingsRowVariant` |
| types | `SaveBarKind` | `SaveBarVariant` |
| types | `DocCalloutKind` | `DocCalloutVariant` |
| types | `DocPromptKind` | `DocPromptVariant` |
| types | `QuoteKind` | `QuoteVariant` |
| types | `CallToActionKind` | `CallToActionVariant` |
| types | `TickerKind` | `MarqueeVariant` |
| types | `CarouselKind` | `CarouselVariant` |
| types | `MediaSplitKind` | `MediaSplitVariant` |
| types | `HeroKind` | `HeroVariant` |
| types | `TextureMaterialKind` | `TextureVariant` |
| types | `LogoWallKind` | `LogoWallVariant` |
| types | `BannerArtKind` | `BackdropVariant` |
| types | `MediaTileKind` | `MediaTileVariant` |
| types | `CardGridKind` | `CardGridVariant` |
| types | `CardGridCellKind` | `CardGridCellVariant` |
| types | `BentoGridCellKind` | `BentoGridCellVariant` |
| types | `SectionTitleKind` | `ModuleHeaderAlign` |
| types | `SectionModuleKind` | `ModuleAlign` |
| types | `FileDropzoneKind` | `FileDropzoneVariant` |
| types | `RadioGroupKind` | `RadioGroupVariant` |
| types | `SwitchKind` | `SwitchVariant` |
| types | `ConfirmDialogKind` | `ConfirmDialogVariant` |
| types | `ProgressKind` | `ProgressVariant` |
| types | `SkeletonKind` | `SkeletonVariant` |
| types | `StatTileKind` | `StatTileVariant` |
| types | `ToolApprovalKind` | `ToolApprovalVariant` |
| types | `AiLoadingKind` | `ResponseLoadingVariant` |
| types | `ArticleCardsKind` | `ArticleCardsSectionAlign` |
| types | `ClosingCallToActionKind` | `ClosingCallToActionSectionVariant` |
| types | `ConsolePanelKind` | `ConsoleShowcaseSectionVariant` |
| types | `FeatureTilesKind` | `FeatureTilesSectionVariant` |
| types | `HeroBandKind` | `HeroSectionVariant` |
| types | `LogoWallQuoteKind` | `LogoWallSectionVariant` |
| types | `NetworkSectionKind` | `NetworkSectionVariant` |
| types | `SiteFooterKind` | `SiteFooterSectionVariant` |
| types | `PaginationButtonKind` | `PaginationButtonType` |
| types | `TableCellKind` | `TableCellType` |
| types | `TableHeadCellKind` | `TableHeadCellType` |
| types | `TableFilterKind` | `TableFilterType` |
| types | `DropdownMenuOptionKind` | `DropdownMenuItemType` |
| types | `ChartAxisKind` | `ChartAxisType` |
| types | `ChartBarKind` | `ChartBarType` |
| types | `FieldLegendKind` | `FieldLegendType` |
| types | `DonutChartKind` | `DonutChartType` |
| types | `SparkChartKind` | `SparkChartType` |
| types | `CodeBlockKind` | `CodeBlockType` |
| types | `ArtifactCanvasKind` | `ArtifactCanvasType` |
| types | `ItemMediaKind` | `ItemMediaType` |
| types | `FeatureScrollActionKind` | `FeatureScrollSectionActionVariant` |
| types | `ConsolePanelActionKind` | `ConsoleShowcaseSectionActionVariant` |
| types | `ClosingCallToActionAudienceActionKind` | `ClosingCallToActionSectionAudienceActionVariant` |
| types | `CapabilityGridActionKind` | `CapabilityGridSectionActionVariant` |
| types | `MediaSplitBandActionKind` | `MediaSplitSectionActionVariant` |
| types | `LogoWallQuoteQuoteKind` | `LogoWallSectionQuoteVariant` |
| types | `ArticleIndexRowKind` | `ArticleIndexSectionRowVariant` |
| types | `DiagramGroupKind` | `DiagramGroupVariant` |
| types | `SidebarMenuSubKind` | `SidebarMenuSubType` |
| types | `ChartMarkKind` | `ChartMarkType` |
| types | `FieldPartKind` | `FieldPartType` |
| types | `FilterMenuFieldKind` | `FilterMenuFieldType` |
| types | `HeroFormFieldKind` | `HeroFormSectionFieldType` |
| types | `JobPostingFieldKind` | `JobPostingSectionFieldType` |
| types | `DiagramNodeKind` | `DiagramNodeType` |
| types | `DropdownMenuOptionValue` | `DropdownMenuItemValue` |
| types | `SelectOptionProps` | `SelectItemProps` |
| types | `MultiSelectOptionProps` | `MultiSelectItemProps` |
| types | `KeyValuePairsColumns` | `KeyValueListColumns` |
| types | `CopyPromptAgent` | `CopyPromptButtonAgent` |
| types | `FeedbackReason` | `FeedbackReasonDialogReason` |
| types | `FeedbackReasonPayload` | `FeedbackReasonDialogPayload` |
| types | `AiSource` | `SourcesItem` |
| types | `SuggestionItem` | `SuggestionGroupItem` |
| types | `FilterField` | `TableFilterField` |
| types | `FilterOperator` | `TableFilterOperator` |
| types | `FilterValue` | `TableFilterValue` |
| types | `AppliedFilter` | `TableAppliedFilter` |
| types | `SortDirection` | `TableSortDirection` |
| types | `MoveDirection` | `TransferListMoveDirection` |
| types | `TopologyNode` | `FlowDiagramNodeData` |
| types | `TopologyNodeField` | `FlowDiagramNodeField` |
| types | `TopologyBindOption` | `FlowDiagramBindOption` |
| types | `TopologyNodeSeverity` | `FlowDiagramSeverity` |
| types | `DocTocItem` | `DocTableOfContentsItem` |
| types | `DocTocLink` | `DocTableOfContentsLink` |
| types | `DocTocGroup` | `DocTableOfContentsGroup` |
| types | `DocPageAction` | `DocPageHeaderAction` |
| types | `DocPageLink` | `DocPreviousNextLink` |
| types | `DocCodeSample` | `DocCodeGroupSample` |
| types | `Tutorial` | `TutorialPanelTutorial` |
| types | `TutorialTask` | `TutorialPanelTaskData` |
| types | `TutorialStep` | `TutorialPanelStep` |
| types | `TutorialTaskStatus` | `TutorialPanelTaskStatus` |
| types | `PhoneNumber` | `PhoneInputValue` |
| types | `Country` | `PhoneInputCountry` |
| types | `PasswordRequirement` | `PasswordRequirementsRule` |
| types | `PasswordPatternRequirement` | `PasswordRequirementsPatternRule` |
| types | `QrErrorCorrection` | `QrCodeErrorCorrection` |
| types | `ChangeReason` | `NavigationMenuChangeReason` |
| types | `DropdownMenuPlacementInput` | `DropdownMenuSide` |
| types | `TooltipPlacementInput` | `TooltipSide` |
| types | `PopoverPlacementInput` | `PopoverSide` |
| types | `HoverCardPlacementInput` | `HoverCardSide` |
| types | `ArticleBodyCrumb` | `BreadcrumbItemData` |
| types | `ConsoleLayoutCrumb` | `BreadcrumbItemData` |
| types | `DocCrumb` | `BreadcrumbItemData` |
| types | `ArchitectureTabsAction` | `ModuleHeaderAction` |
| types | `CliTerminalAction` | `ModuleHeaderAction` |
| types | `ClientQuotesAction` | `ModuleHeaderAction` |
| types | `ClosingCallToActionAction` | `ModuleHeaderAction` |
| types | `ComparePlansAction` | `ModuleHeaderAction` |
| types | `ComplianceBadgesAction` | `ModuleHeaderAction` |
| types | `ContactHubAction` | `ModuleHeaderAction` |
| types | `FeatureTabsAction` | `ModuleHeaderAction` |
| types | `FeatureWidgetsAction` | `ModuleHeaderAction` |
| types | `HeroBandAction` | `ModuleHeaderAction` |
| types | `HeroFormAction` | `ModuleHeaderAction` |
| types | `JobPostingAction` | `ModuleHeaderAction` |
| types | `ListingTableAction` | `ModuleHeaderAction` |
| types | `LogoWallQuoteAction` | `ModuleHeaderAction` |
| types | `MediaSplitStackAction` | `ModuleHeaderAction` |
| types | `PricingPlansAction` | `ModuleHeaderAction` |
| types | `SubjectLibraryAction` | `ModuleHeaderAction` |
| types | `TemplateGalleryAction` | `ModuleHeaderAction` |
| types | `UseCasesAction` | `ModuleHeaderAction` |
| types | `DocCallToActionAction` | `ModuleHeaderAction` |
| types | `ClientMosaicLogoTreatment` | `ThirdPartyLogoTreatment` |
| types | `ClientMosaicColumnsLogoTreatment` | `ThirdPartyLogoTreatment` |
| types | `LogoWallQuoteLogoTreatment` | `ThirdPartyLogoTreatment` |
| types | `NetworkSectionLogoTreatment` | `ThirdPartyLogoTreatment` |
| types | `ArticleIndexMark` | `ThirdPartyLogoMark` |
| types | `ArticleCardsMark` | `ThirdPartyLogoMark` |
| types | `ListingBrowserMark` | `ThirdPartyLogoMark` |
| types | `StoryLibraryClient` | `ThirdPartyLogoMark` |
| types | `HelpPanelSectionProps` | `HelpPanelGroupProps` |
| types | `HelpPanelLinksProps` | `HelpPanelFooterProps` |
| types | `KeyValuePairsItemProps` | `KeyValueListItemProps` |
| types | `KeyValuePairsGroupProps` | `KeyValueListGroupProps` |
| types | `ToasterProps` | `ToastProps` |
| types | `FilterMenuChipsProps` | `FilterMenuChipGroupProps` |
| types | `DropdownMenuOptionProps` | `DropdownMenuItemProps` |
| types | `ConsoleLayoutBreadcrumbsProps` | `ConsoleLayoutBreadcrumbProps` |
| types | `GlobalHeaderVariant` | `AppHeaderVariant` |
| types | `GlobalHeaderProps` | `AppHeaderProps` |
| types | `GlobalHeaderContext` | `AppHeaderContext` |
| types | `TableExportProps` | `TableExportButtonProps` |
| types | `OverlinePrefix` | `EyebrowPrefix` |
| types | `OverlineProps` | `EyebrowProps` |
| types | `CardPricingActionsPosition` | `PricingCardActionsPosition` |
| types | `CardPricingVariant` | `PricingCardVariant` |
| types | `CardPricingProps` | `PricingCardProps` |
| types | `ButtonHighlightSize` | `HighlightButtonSize` |
| types | `ButtonHighlightTarget` | `HighlightButtonTarget` |
| types | `ButtonHighlightProps` | `HighlightButtonProps` |
| types | `SiteNavLink` | `SiteHeaderSectionLink` |
| types | `SiteNavItem` | `SiteHeaderSectionItem` |
| types | `SiteNavGroup` | `SiteHeaderSectionGroup` |
| types | `SiteNavMenu` | `SiteHeaderSectionMenu` |
| types | `SiteNavProps` | `SiteHeaderSectionProps` |
| types | `SettingRowVariant` | `SettingsRowVariant` |
| types | `SettingRowDepth` | `SettingsRowDepth` |
| types | `SettingRowProps` | `SettingsRowProps` |
| types | `HeroBandVariant` | `HeroSectionVariant` |
| types | `HeroBandTitleLength` | `HeroSectionTitleLength` |
| types | `HeroBandSize` | `HeroSectionSize` |
| types | `HeroBandImage` | `HeroSectionImage` |
| types | `HeroBandNode` | `HeroSectionNode` |
| types | `HeroBandLevel` | `HeroSectionLevel` |
| types | `HeroBandItem` | `HeroSectionItem` |
| types | `HeroBandProps` | `HeroSectionProps` |
| types | `StatsBandItem` | `StatsSectionItem` |
| types | `StatsBandProps` | `StatsSectionProps` |
| types | `MediaSplitBandSize` | `MediaSplitSectionSize` |
| types | `MediaSplitBandOrientation` | `MediaSplitSectionOrientation` |
| types | `MediaSplitBandSceneName` | `MediaSplitSectionSceneName` |
| types | `MediaSplitBandScene` | `MediaSplitSectionScene` |
| types | `MediaSplitBandActionVariant` | `MediaSplitSectionActionVariant` |
| types | `MediaSplitBandAction` | `MediaSplitSectionAction` |
| types | `MediaSplitBandProps` | `MediaSplitSectionProps` |
| types | `LogoWallQuoteLogo` | `LogoWallSectionLogo` |
| types | `LogoWallQuoteVariant` | `LogoWallSectionVariant` |
| types | `LogoWallQuoteQuoteVariant` | `LogoWallSectionQuoteVariant` |
| types | `LogoWallQuoteQuote` | `LogoWallSectionQuote` |
| types | `LogoWallQuoteProps` | `LogoWallSectionProps` |
| types | `BandStackProps` | `SplitStackProps` |
| types | `BandStackContext` | `SplitStackContext` |
| types | `BigNumbersItem` | `StatsItem` |
| types | `BigNumbersSize` | `StatsSize` |
| types | `BigNumbersProps` | `StatsProps` |
| types | `ClosingCallToActionNewsletterForm` | `NewsletterSectionForm` |
| types | `ClosingCallToActionNewsletterProps` | `NewsletterSectionProps` |
| types | `TickerLoopReduced` | `MarqueeLoopReduced` |
| types | `TickerVariant` | `MarqueeVariant` |
| types | `TickerItem` | `MarqueeItem` |
| types | `TickerProps` | `MarqueeProps` |
| types | `TextureMaterialVariant` | `TextureVariant` |
| types | `TextureMaterialSize` | `TextureSize` |
| types | `TextureMaterialFade` | `TextureFade` |
| types | `TextureMaterialProps` | `TextureProps` |
| types | `BannerArtVariant` | `BackdropVariant` |
| types | `BannerArtProps` | `BackdropProps` |
| types | `FrameBoxSide` | `RegistrationFrameSide` |
| types | `FrameBoxCorner` | `RegistrationFrameCorner` |
| types | `FrameBoxSides` | `RegistrationFrameSides` |
| types | `FrameBoxMarks` | `RegistrationFrameMarks` |
| types | `FrameBoxProps` | `RegistrationFrameProps` |
| types | `BoardItemProps` | `DashboardGridItemProps` |
| types | `BoardProps` | `DashboardGridProps` |
| types | `BoardLayoutItem` | `DashboardGridLayoutItem` |
| types | `BoardMoveDirection` | `DashboardGridMoveDirection` |
| types | `BoardMeasure` | `DashboardGridMeasure` |
| types | `BoardContext` | `DashboardGridContext` |
| types | `BoardItemContext` | `DashboardGridItemContext` |
| types | `FlowPath` | `FlowDiagramPath` |
| types | `FlowAnchorSide` | `FlowDiagramAnchorSide` |
| types | `FlowAnchorProps` | `FlowDiagramAnchorProps` |
| types | `FlowNodeProps` | `FlowDiagramNodeProps` |
| types | `FlowParallelProps` | `FlowDiagramGroupProps` |
| types | `FlowProps` | `FlowDiagramProps` |
| types | `FlowAlign` | `FlowDiagramAlign` |
| types | `FlowContext` | `FlowDiagramContext` |
| types | `CurrencySize` | `CurrencyAmountSize` |
| types | `CurrencyProps` | `CurrencyAmountProps` |
| types | `DocUpdateProps` | `DocChangelogEntryProps` |
| types | `DocAccordionItemProps` | `DocAccordionProps` |
| types | `ConsolePanelVariant` | `ConsoleShowcaseSectionVariant` |
| types | `ConsolePanelTab` | `ConsoleShowcaseSectionTab` |
| types | `ConsolePanelActionVariant` | `ConsoleShowcaseSectionActionVariant` |
| types | `ConsolePanelAction` | `ConsoleShowcaseSectionAction` |
| types | `ConsolePanelProps` | `ConsoleShowcaseSectionProps` |
| types | `ComparePlansPlan` | `PlanComparisonSectionPlan` |
| types | `ComparePlansValue` | `PlanComparisonSectionValue` |
| types | `ComparePlansRow` | `PlanComparisonSectionRow` |
| types | `ComparePlansSection` | `PlanComparisonSectionSection` |
| types | `ComparePlansProps` | `PlanComparisonSectionProps` |
| types | `ComparisonTableSupport` | `CompetitorComparisonSectionSupport` |
| types | `ComparisonTableCompetitor` | `CompetitorComparisonSectionCompetitor` |
| types | `ComparisonTableRow` | `CompetitorComparisonSectionRow` |
| types | `ComparisonTableGroup` | `CompetitorComparisonSectionGroup` |
| types | `ComparisonTableProps` | `CompetitorComparisonSectionProps` |
| types | `ComplianceBadgesCertification` | `ComplianceLogosSectionCertification` |
| types | `ComplianceBadgesProps` | `ComplianceLogosSectionProps` |
| types | `SectionCommandProps` | `CopyCommandSectionProps` |
| types | `ClientMosaicColumnsReveal` | `ClientStoryColumnsSectionReveal` |
| types | `ClientMosaicColumnsInk` | `ClientStoryColumnsSectionInk` |
| types | `ClientMosaicColumnsBrand` | `ClientStoryColumnsSectionBrand` |
| types | `ClientMosaicColumnsCell` | `ClientStoryColumnsSectionCell` |
| types | `ClientMosaicColumnsProps` | `ClientStoryColumnsSectionProps` |
| types | `StoryLibraryItem` | `StoryIndexSectionItem` |
| types | `StoryLibraryFacetOption` | `StoryIndexSectionFacetOption` |
| types | `StoryLibraryFacet` | `StoryIndexSectionFacet` |
| types | `StoryLibraryProps` | `StoryIndexSectionProps` |
| types | `ListingBrowserColumnAlign` | `ListingIndexSectionColumnAlign` |
| types | `ListingBrowserColumn` | `ListingIndexSectionColumn` |
| types | `ListingBrowserRow` | `ListingIndexSectionRow` |
| types | `ListingBrowserFacetOption` | `ListingIndexSectionFacetOption` |
| types | `ListingBrowserFacet` | `ListingIndexSectionFacet` |
| types | `ListingBrowserSort` | `ListingIndexSectionSort` |
| types | `ListingBrowserProps` | `ListingIndexSectionProps` |
| types | `SubjectLibraryArticle` | `SubjectGridSectionArticle` |
| types | `SubjectLibrarySubject` | `SubjectGridSectionSubject` |
| types | `SubjectLibraryClosing` | `SubjectGridSectionClosing` |
| types | `SubjectLibraryProps` | `SubjectGridSectionProps` |
| types | `FeatureListItem` | `PlanFeatureListItem` |
| types | `FeatureListColumns` | `PlanFeatureListColumns` |
| types | `FeatureListProps` | `PlanFeatureListProps` |
| types | `TopicHeadingLevel` | `FeatureItemHeadingLevel` |
| types | `TopicProps` | `FeatureItemProps` |
| types | `ColumnNavigationColumnProps` | `LinkDirectoryColumnProps` |
| types | `ColumnNavigationItemTarget` | `LinkDirectoryItemTarget` |
| types | `ColumnNavigationItemProps` | `LinkDirectoryItemProps` |
| types | `ColumnNavigationColumns` | `LinkDirectoryColumns` |
| types | `ColumnNavigationMobileColumns` | `LinkDirectoryMobileColumns` |
| types | `ColumnNavigationProps` | `LinkDirectoryProps` |
| types | `ProductWidgetContext` | `ConsoleMockupContext` |
| types | `ProductWidgetMockupSelectSide` | `ConsoleMockupMockupSelectSide` |
| types | `ProductWidgetPlating` | `ConsoleMockupPlating` |
| types | `ProductWidgetName` | `ConsoleMockupName` |
| types | `ProductWidgetTab` | `ConsoleMockupTab` |
| types | `ProductWidgetProps` | `ConsoleMockupProps` |
| types | `ProductWidgetLoader` | `ConsoleMockupLoader` |
| types | `ProductWidgetShellMockupShell` | `ConsoleMockupShellShell` |
| types | `ProductWidgetShellMockupFade` | `ConsoleMockupShellFade` |
| types | `ProductWidgetShellMockupDuration` | `ConsoleMockupShellDuration` |
| types | `ProductWidgetApplicationVersionTab` | `ConsoleMockupApplicationVersionTab` |
| types | `ProductWidgetFunctionsStartTab` | `ConsoleMockupFunctionsStartTab` |
| types | `ProductWidgetWorkloadOverviewTab` | `ConsoleMockupWorkloadOverviewTab` |
| types | `ShellMockupContext` | `ConsoleMockupShellContext` |
| types | `ShellMockupVariant` | `ConsoleMockupShellVariant` |
| types | `LogViewLineType` | `LogViewerLineType` |
| types | `LogViewLineLevel` | `LogViewerLineLevel` |
| types | `LogViewLine` | `LogViewerLine` |
| types | `LogViewStepStatus` | `LogViewerStepStatus` |
| types | `LogViewStepsView` | `LogViewerStepsView` |
| types | `LogViewStep` | `LogViewerStep` |
| types | `LogViewContext` | `LogViewerContext` |
| types | `LogViewStepsProps` | `LogViewerStepsProps` |
| types | `LogViewProps` | `LogViewerProps` |
| types | `AiLoadingVariant` | `ResponseLoadingVariant` |
| types | `AiLoadingProps` | `ResponseLoadingProps` |
| types | `OutcomeMarkSeverity` | `OutcomeIconSeverity` |
| types | `OutcomeMarkSize` | `OutcomeIconSize` |
| types | `OutcomeMarkProps` | `OutcomeIconProps` |
| types | `UseCasesItem` | `CustomerUseCasesSectionItem` |
| types | `UseCasesProps` | `CustomerUseCasesSectionProps` |
| types | `HeroFormFieldType` | `HeroFormSectionFieldType` |
| types | `HeroFormField` | `HeroFormSectionField` |
| types | `HeroFormItem` | `HeroFormSectionItem` |
| types | `HeroFormMessages` | `HeroFormSectionMessages` |
| types | `HeroFormLink` | `HeroFormSectionLink` |
| types | `HeroFormProps` | `HeroFormSectionProps` |
| types | `MediaSplitStackScene` | `MediaSplitStackSectionScene` |
| types | `MediaSplitStackBand` | `MediaSplitStackSectionBand` |
| types | `MediaSplitStackProps` | `MediaSplitStackSectionProps` |
| types | `DocPrevNextLink` | `DocPreviousNextLink` |
| types | `DocPrevNextProps` | `DocPreviousNextProps` |
| types | `NavigationMenuPopupVariant` | `NavigationMenuPopoverVariant` |
| types | `HeadingNavItem` | `HeadingNavigationItem` |
| types | `DropdownMenuPlacement` | `DropdownMenuSide` |
| types | `DropdownMenuPlacementSide` | `DropdownMenuSide` |
| types | `TooltipPlacement` | `TooltipSide` |
| types | `TooltipPlacementSide` | `TooltipSide` |
| types | `PopoverPlacement` | `PopoverSide` |
| types | `PopoverPlacementSide` | `PopoverSide` |
| types | `HoverCardPlacement` | `HoverCardSide` |
| types | `HoverCardPlacementSide` | `HoverCardSide` |
| types | `HintPlacement` | `HintSide` |
| types | `WebkitProviderProps` | `ConfigProviderProps` |
| types | `DocOnThisPageItem` | `DocTableOfContentsItem` |
| types | `DocOnThisPageLink` | `DocTableOfContentsLink` |
| types | `DocOnThisPageGroup` | `DocTableOfContentsGroup` |
| types | `DocOnThisPageProps` | `DocTableOfContentsProps` |
| types | `StickyStackItem` | `MediaScrollItem` |
| types | `StickyStackSize` | `MediaScrollSize` |
| types | `StickyStackProps` | `MediaScrollProps` |
| types | `SectionContainerWidth` | `ContainerWidth` |
| types | `SectionGapSize` | `SpacerSize` |
| types | `SectionTitleDescriptionWidth` | `ModuleHeaderDescriptionWidth` |
| types | `SectionTitlePadding` | `ModuleHeaderPadding` |
| types | `SectionTitleSize` | `ModuleHeaderSize` |
| types | `SectionHeaderProps` | `SubheaderProps` |
| types | `SectionStackProps` | `SplitStackProps` |
| types | `SectionStackContext` | `SplitStackContext` |
| types | `SettingsSectionProps` | `SettingsGroupProps` |
| types | `TopologyDiagramProps` | `FlowDiagramProps` |
| types | `TopologyDiagramNodeData` | `FlowDiagramNodeData` |
| types | `TopologyDiagramNodeField` | `FlowDiagramNodeField` |
| types | `TopologyDiagramBindOption` | `FlowDiagramBindOption` |
| types | `TopologyDiagramNodeSeverity` | `FlowDiagramSeverity` |
| types | `FlowDiagramParallelProps` | `FlowDiagramGroupProps` |
| legacy | `major` | `3` |
| legacy › paths | `actions/button` | `button` |
| legacy › paths | `actions/icon-button` | `icon-button` |
| legacy › paths | `actions/segmented-button` | `segmented-button` |
| legacy › paths | `content/avatar` | `avatar` |
| legacy › paths | `content/card-box` | `card-box` |
| legacy › paths | `content/card-pricing` | `card-pricing` |
| legacy › paths | `content/currency` | `currency` |
| legacy › paths | `content/item` | `item` |
| legacy › paths | `content/tag` | `tag` |
| legacy › paths | `feedback/message` | `message` |
| legacy › paths | `feedback/status-indicator` | `status-indicator` |
| legacy › paths | `inputs/box-grid-selection` | `box-grid-selection` |
| legacy › paths | `inputs/checkbox` | `checkbox` |
| legacy › paths | `inputs/field-checkbox` | `field-checkbox` |
| legacy › paths | `inputs/field-checkbox-block` | `field-checkbox-block` |
| legacy › paths | `inputs/field-radio` | `field-radio` |
| legacy › paths | `inputs/field-radio-block` | `field-radio-block` |
| legacy › paths | `inputs/field-switch` | `field-switch` |
| legacy › paths | `inputs/field-switch-block` | `field-switch-block` |
| legacy › paths | `inputs/input-switch` | `switch` |
| legacy › paths | `inputs/input-text` | `input-text` |
| legacy › paths | `inputs/radio-button` | `radio-button` |
| legacy › paths | `layout/global-header` | `global-header` |
| legacy › paths | `layout/scroll-area` | `scroll-area` |
| legacy › paths | `layout/sidebar` | `sidebar` |
| legacy › paths | `layout/sidebar-footer` | `sidebar-footer` |
| legacy › paths | `layout/sidebar-group` | `sidebar-group` |
| legacy › paths | `layout/sidebar-header` | `sidebar-header` |
| legacy › paths | `navigation/breadcrumb` | `breadcrumb` |
| legacy › paths | `navigation/breadcrumb-item` | `breadcrumb-item` |
| legacy › paths | `navigation/link` | `link` |
| legacy › paths | `navigation/menu-item` | `menu-item` |
| legacy › paths | `navigation/navigation-menu` | `navigation-menu` |
| legacy › paths | `navigation/tab-view` | `tab-view` |
| legacy › paths | `overlay/dialog` | `dialog` |
| legacy › paths | `overlay/dialog-close` | `dialog-close` |
| legacy › paths | `overlay/dialog-content` | `dialog-content` |
| legacy › paths | `overlay/dialog-description` | `dialog-description` |
| legacy › paths | `overlay/dialog-overlay` | `dialog-overlay` |
| legacy › paths | `overlay/dialog-portal` | `dialog-portal` |
| legacy › paths | `overlay/dialog-title` | `dialog-title` |
| legacy › paths | `overlay/dialog-trigger` | `dialog-trigger` |
| legacy › paths | `overlay/drawer` | `drawer` |
| legacy › paths | `overlay/drawer-close` | `drawer-close` |
| legacy › paths | `overlay/drawer-content` | `drawer-content` |
| legacy › paths | `overlay/drawer-description` | `drawer-description` |
| legacy › paths | `overlay/drawer-overlay` | `drawer-overlay` |
| legacy › paths | `overlay/drawer-portal` | `drawer-portal` |
| legacy › paths | `overlay/drawer-title` | `drawer-title` |
| legacy › paths | `overlay/drawer-trigger` | `drawer-trigger` |
| legacy › paths | `overlay/dropdown-menu` | `dropdown-menu` |
| legacy › paths | `overlay/dropdown-menu-group` | `dropdown-menu-group` |
| legacy › paths | `overlay/dropdown-menu-trigger` | `dropdown-menu-trigger` |
| legacy › paths | `overlay/panel` | `panel` |
| legacy › paths | `overlay/panel-content` | `panel-body` |
| legacy › paths | `overlay/panel-footer` | `panel-footer` |
| legacy › paths | `overlay/panel-header` | `panel-header` |
| legacy › paths | `utils/spinner` | `spinner` |
| legacy › manual | `accordion` | PrimeVue Accordion; use Accordion with Accordion.Item / Trigger / Content and v-model |
| legacy › manual | `accordion-tab` | PrimeVue AccordionTab; use Accordion.Item with Accordion.Trigger and Accordion.Content |
| legacy › manual | `api` | PrimeVue API constants (FilterMatchMode, …); no v6 equivalent, filter in your own code |
| legacy › manual | `avatar` | PrimeVue Avatar; use Avatar (src, initials, size) |
| legacy › manual | `azion-system-status` | work-in-progress component, removed; build it from StatusIndicator + Link |
| legacy › manual | `badge` | PrimeVue Badge; use Badge |
| legacy › manual | `box-grid-selection` | work-in-progress component; use RadioGroup variant="card" |
| legacy › manual | `breadcrumb` | PrimeVue Breadcrumb (model prop); use Breadcrumb with Breadcrumb.Item children |
| legacy › manual | `button` | PrimeVue Button (label, severity, outlined, text); use Button with kind and size, the label in the slot |
| legacy › manual | `button-cancel` | preset button; use Button variant="secondary" with your own label |
| legacy › manual | `button-clone` | preset button; use Button with your own label and icon |
| legacy › manual | `button-copy` | preset button; use CopyButton |
| legacy › manual | `button-create` | preset button; use Button variant="primary" with your own label |
| legacy › manual | `button-delete` | preset button; use Button variant="danger" with your own label |
| legacy › manual | `button-save` | preset button; use Button variant="primary" with your own label, or SaveBar |
| legacy › manual | `calendar` | PrimeVue Calendar; use DatePicker for one date, DateRangePicker for a range |
| legacy › manual | `card` | PrimeVue Card; use Card (title prop, default and footer slots) |
| legacy › manual | `card-box` | form CardBox; use Card |
| legacy › manual | `card-content` | form CardContent; use the default slot of Card |
| legacy › manual | `carousel` | PrimeVue Carousel; use Carousel |
| legacy › manual | `checkbox` | PrimeVue Checkbox (binary); use Checkbox inside Field orientation="horizontal" |
| legacy › manual | `chip` | PrimeVue Chip; use Chip |
| legacy › manual | `chips` | PrimeVue Chips; no v6 tag input, use Input with a Chip list |
| legacy › manual | `column` | PrimeVue Column; use DataTable with a columns array |
| legacy › manual | `confirm-dialog` | PrimeVue ConfirmDialog service; use ConfirmDialog with v-model:open |
| legacy › manual | `data/data-table` | use DataTable (data, columns, sort, selection) or the table-view block |
| legacy › manual | `data/data-table-actions` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-batch-actions` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-breadcrumb` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-column` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-column-selector` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-export` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-filter` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-filter-chips` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-inline-create` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-last-modified-popup` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-position-input` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-refresh-button` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-review-changes` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-row-actions` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-search` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-toolbar` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-view-all-footer` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `data/data-table-view-toggle` | use the Table parts (table-toolbar, table-search, table-filter, table-export, …) or the table-view block |
| legacy › manual | `datatable` | PrimeVue DataTable; use DataTable (data, columns, sort, selection) or the table-view block |
| legacy › manual | `dialog` | PrimeVue Dialog; use Dialog with DialogContent, PanelHeader and PanelFooter |
| legacy › manual | `divider` | PrimeVue Divider (layout, align, type); use Separator with orientation |
| legacy › manual | `dropdown` | PrimeVue Dropdown (a select, options prop); use Select with Select.Trigger / Content / Item, not DropdownMenu |
| legacy › manual | `dynamic-dialog` | PrimeVue DynamicDialog service; render a Dialog from your own state |
| legacy › manual | `empty-results-block` | work-in-progress block; use EmptyState |
| legacy › manual | `field-auto-complete` | Field + FieldLabel + Input + Popover with Command (no v6 autocomplete) + FieldDescription |
| legacy › manual | `field-checkbox-block` | FieldLabel wrapping Field orientation=horizontal + Checkbox + FieldContent (FieldTitle + FieldDescription) |
| legacy › manual | `field-dropdown` | Field + FieldLabel + Select (Trigger/Content/Item) + FieldDescription |
| legacy › manual | `field-dropdown-icon` | Field + FieldLabel + Select with an icon in each Item + FieldDescription |
| legacy › manual | `field-dropdown-lazy-loader` | Field + FieldLabel + Select, loading the options in your own code + FieldDescription |
| legacy › manual | `field-dropdown-lazy-loader-dynamic` | Field + FieldLabel + Select, loading the options in your own code + FieldDescription |
| legacy › manual | `field-dropdown-lazy-loader-with-filter` | Field + FieldLabel + Select, loading and filtering the options in your own code + FieldDescription |
| legacy › manual | `field-dropdown-multi-select-lazy-loader` | Field + FieldLabel + MultiSelect, loading the options in your own code + FieldDescription |
| legacy › manual | `field-group-checkbox` | Field.Set + Field.Legend + one Field orientation=horizontal + Checkbox per option |
| legacy › manual | `field-group-radio` | Field.Set + Field.Legend + RadioGroup with a RadioGroup.Item per option (variant="card" for cards) |
| legacy › manual | `field-group-switch` | Field.Set + Field.Legend + one Field orientation=horizontal + Switch per option |
| legacy › manual | `field-input-group` | Field + FieldLabel + InputGroup (Addon + InputGroupInput) + FieldDescription |
| legacy › manual | `field-multi-select` | Field + FieldLabel + MultiSelect + FieldDescription |
| legacy › manual | `field-number` | Field + FieldLabel + NumberInput + FieldDescription |
| legacy › manual | `field-password` | Field + FieldLabel + PasswordInput + FieldDescription (+ PasswordRequirements for the rules row) |
| legacy › manual | `field-phone-number` | Field + FieldLabel + PhoneInput + FieldDescription |
| legacy › manual | `field-phone-number-country` | Field + FieldLabel + PhoneInput + FieldDescription |
| legacy › manual | `field-pick-list` | Field + FieldLabel + TransferList + FieldDescription |
| legacy › manual | `field-radio-block` | RadioGroup variant="card" with a RadioGroup.Item per option (description on the item) |
| legacy › manual | `field-switch` | Field orientation=horizontal + Switch + FieldContent (FieldLabel + FieldDescription) |
| legacy › manual | `field-switch-block` | FieldLabel wrapping Field orientation=horizontal + Switch + FieldContent (FieldTitle + FieldDescription) |
| legacy › manual | `field-text` | Field + FieldLabel + Input + FieldDescription |
| legacy › manual | `field-text-area` | Field + FieldLabel + Textarea + FieldDescription |
| legacy › manual | `field-text-icon` | Field + FieldLabel + InputGroup (Addon with the icon + InputGroupInput) + FieldDescription |
| legacy › manual | `field-text-privacy` | Field + FieldLabel + PasswordInput + FieldDescription |
| legacy › manual | `inlinemessage` | PrimeVue InlineMessage; use Alert, or FieldError inside a Field |
| legacy › manual | `inputnumber` | PrimeVue InputNumber; use NumberInput |
| legacy › manual | `inputs/dropdown` | use Select with Select.Trigger / Content / Item |
| legacy › manual | `inputswitch` | PrimeVue InputSwitch; use Switch |
| legacy › manual | `inputtext` | PrimeVue InputText; use Input |
| legacy › manual | `label` | form Label; use Field.Label inside a Field, or FieldLabel |
| legacy › manual | `list-data-table` | console list table; use DataTable or the table-view block |
| legacy › manual | `list-data-table/cells` | console list table cells; use DataTable column slots and the Table.Cell* presets |
| legacy › manual | `list-data-table/composables` | console list table composables; use DataTable props (sort, selection, pagination) |
| legacy › manual | `list-data-table/types` | console list table types; use the DataTable types |
| legacy › manual | `listbox` | PrimeVue Listbox; use RadioGroup variant="card", a Command list or Select |
| legacy › manual | `menu` | PrimeVue Menu (model prop); use SidebarMenu or DropdownMenu |
| legacy › manual | `message` | PrimeVue Message; use Alert (severity, title, description) |
| legacy › manual | `multiselect` | PrimeVue MultiSelect; use MultiSelect with MultiSelect.Trigger / Content / Item |
| legacy › manual | `overlay/dropdown-menu-content` | put DropdownMenu.Item children straight in DropdownMenu |
| legacy › manual | `overlay/dropdown-menu-factory` | build DropdownMenu.Item items from your array with v-for |
| legacy › manual | `overlay/dropdown-menu-from-model` | build DropdownMenu.Item items from your array with v-for |
| legacy › manual | `overlay/dropdown-menu-item` | use DropdownMenu.Item (dropdown-menu-option) |
| legacy › manual | `overlay/dropdown-menu-portal` | DropdownMenu teleports its panel on its own |
| legacy › manual | `overlay/dropdown-menu-separator` | use DropdownMenu.Group to split options |
| legacy › manual | `overlaypanel` | PrimeVue OverlayPanel (toggle(event)); use Popover with Popover.Trigger / Content |
| legacy › manual | `overline` | work-in-progress Overline; use Overline |
| legacy › manual | `paginator` | PrimeVue Paginator (first, rows, totalRecords); use Pagination |
| legacy › manual | `password` | PrimeVue Password; use PasswordInput (+ PasswordRequirements) |
| legacy › manual | `picklist` | PrimeVue PickList; use TransferList |
| legacy › manual | `plugin` | PrimeVue plugin; v6 needs no plugin, mount ConfigProvider at the app root |
| legacy › manual | `pricing-card` | work-in-progress card; use CardPricing |
| legacy › manual | `prime-tag` | PrimeVue Tag; use Tag |
| legacy › manual | `progressbar` | PrimeVue ProgressBar; use Progress |
| legacy › manual | `progressspinner` | PrimeVue ProgressSpinner; use Spinner |
| legacy › manual | `radiobutton` | PrimeVue RadioButton; use RadioGroup with a RadioGroup.Item per option |
| legacy › manual | `resizable-splitter` | work-in-progress splitter; use Resizable |
| legacy › manual | `selectbutton` | PrimeVue SelectButton; use ToggleGroup |
| legacy › manual | `selector-block` | form selector block; use RadioGroup variant="card" |
| legacy › manual | `sidebar` | PrimeVue Sidebar (a slide-over panel); use Drawer, not the v6 Sidebar navigation |
| legacy › manual | `site/button` | work-in-progress site button; use Button |
| legacy › manual | `skeleton` | PrimeVue Skeleton; use Skeleton |
| legacy › manual | `splitbutton` | PrimeVue SplitButton (model prop); use SplitButton |
| legacy › manual | `steps` | PrimeVue Steps; use Stepper |
| legacy › manual | `tabmenu` | PrimeVue TabMenu; use PageTabs |
| legacy › manual | `tabpanel` | PrimeVue TabPanel; use Tabs.Trigger + Tabs.Content |
| legacy › manual | `tabview` | PrimeVue TabView; use Tabs with Tabs.List / Trigger / Content and v-model |
| legacy › manual | `tag` | work-in-progress Tag; use Tag |
| legacy › manual | `templates/onboarding-form` | template removed; copy the matching block from the catalog |
| legacy › manual | `templates/plan-success` | template removed; copy the matching block from the catalog |
| legacy › manual | `templates/platform-shell` | template removed; copy the matching block from the catalog |
| legacy › manual | `templates/sign-up-card` | template removed; copy auth/auth-sign-in from the catalog |
| legacy › manual | `testimonials-carousel` | work-in-progress section; use the QuoteTabs component or a marketing block |
| legacy › manual | `textarea` | PrimeVue Textarea; use Textarea |
| legacy › manual | `timeline` | PrimeVue Timeline; use Timeline with Timeline.Item and Timeline.Group (different API) |
| legacy › manual | `toast` | PrimeVue Toast; mount Toaster from @aziontech/ui/toast once |
| legacy › manual | `toolbar` | PrimeVue Toolbar; use PageHeader actions or a flex row |
| legacy › manual | `tooltip` | v-tooltip directive; use the Tooltip component |
| legacy › manual | `use-dialog` | PrimeVue DialogService; render a Dialog from your own state |
| legacy › manual | `use-toast` | PrimeVue ToastService; use toast() / useToast from @aziontech/ui/toast |
| named | `DropdownMenuOption` | `DropdownMenuItem` |
| named | `SelectOption` | `SelectItem` |
| named | `MultiSelectOption` | `MultiSelectItem` |
| named | `PanelContent` | `PanelBody` |
| named | `KeyValuePairsGroup` | `KeyValueListGroup` |
| named | `KeyValuePairsItem` | `KeyValueListItem` |
| named | `FilterMenuChips` | `FilterMenuChipGroup` |
| named | `HelpPanelSection` | `HelpPanelGroup` |
| named | `HelpPanelLinks` | `HelpPanelFooter` |
| named | `PaginationInfo` | `PaginationDescription` |
| named | `ConsoleLayoutBreadcrumbs` | `ConsoleLayoutBreadcrumb` |
| named | `useHeadingNav` | `useHeadingNavigation` |
| named | `provideHeadingNav` | `provideHeadingNavigation` |
| named | `FlowDiagramParallel` | `FlowDiagramGroup` |
| members › tabs | `Root` | (removed) |
| members › tabs | `Item` | `Trigger` |
| members › tabs | `Panel` | `Content` |
| members › breadcrumb | `Root` | (removed) |
| members › toast | `Toaster` | (removed) |
| members › select | `Option` | `Item` |
| members › multi-select | `Option` | `Item` |
| members › panel | `Content` | `Body` |
| members › filter-menu | `Chips` | `ChipGroup` |
| members › help-panel | `Section` | `Group` |
| members › help-panel | `Links` | `Footer` |
| members › pagination | `Info` | `Description` |
| members › console-layout | `Breadcrumbs` | `Breadcrumb` |
| members › navigation-menu | `Portal` | (removed) |
| members › navigation-menu | `Positioner` | (removed) |
| members › navigation-menu | `Popup` | (removed) |
| members › navigation-menu | `Arrow` | (removed) |
| members › navigation-menu | `Backdrop` | (removed) |
| members › navigation-menu | `Icon` | (removed) |
| members › table › CellStatus | `standalone` | `table-cell-status` |
| members › table › CellLink | `standalone` | `table-cell-link` |
| members › table › CellId | `standalone` | `table-cell-id` |
| members › table › CellTime | `standalone` | `table-cell-time` |
| members › table › CellTags | `standalone` | `table-cell-tags` |
| members › table | `CellActions` | (removed) |
| members › table › Search | `standalone` | `table-search` |
| members › table › Filter | `standalone` | `table-filter` |
| members › table › Export | `standalone` | `table-export-button` |
| members › table › RefreshButton | `standalone` | `table-refresh-button` |
| members › table › LiveButton | `standalone` | `table-live-button` |
| members › flow-diagram | `Parallel` | `Group` |
| attached › doc-step | `root` | `doc-steps` |
| attached › doc-step | `member` | `Step` |

## Props, values, slots and events

`v6-props.json`, 707 entries.

| Where | Old | New |
| --- | --- | --- |
| accordion | `value` | `modelValue` |
| accordion | `arrowPosition` | `iconPosition` |
| accordion › arrowPosition › value | `left` | `leading` |
| accordion › arrowPosition › value | `right` | `trailing` |
| accordion-root | `value` | `modelValue` |
| accordion-root | `arrowPosition` | `iconPosition` |
| accordion-root › arrowPosition › value | `left` | `leading` |
| accordion-root › arrowPosition › value | `right` | `trailing` |
| alert | `severity` | `severity` |
| alert › severity › value | `error` | `danger` |
| alert | `#action` | `actions` |
| architecture-tabs-section | `interval` | `autoplayInterval` |
| architecture-tabs-section | `position` | `tabsSide` |
| architecture-tabs-section › position › value | `left` | `start` |
| architecture-tabs-section › position › value | `right` | `end` |
| badge | `severity` | `severity` |
| badge › severity › value | `default` | `neutral` |
| button | `kind` | `variant` |
| button › kind › value | `text` | `ghost` |
| button › kind › value | `outlined` | `outline` |
| button › kind › value | `transparent` | `ghost` |
| button | `#prefix` | `leading` |
| pricing-card | `planTitle` | `title` |
| pricing-card | `slotPosition` | `actionsPosition` |
| pricing-card | `aligned` | `equalHeight` |
| pricing-card | `kind` | `variant` |
| pricing-card › kind › value | `transparent` | `ghost` |
| code-block | `border` | `bordered` |
| code-block | `value` | `modelValue` |
| code-block | `lineNumbers` | `showLineNumbers` |
| code-block | `kind` | `type` |
| doc-card | `overline` | `eyebrow` |
| doc-card | `link` | `linkLabel` |
| doc-card-group | `mobileCols` | `mobileColumns` |
| doc-card-group | `cols` | `columns` |
| feature-tabs-section | `interval` | `autoplayInterval` |
| hero | `carousel` | `marquee` |
| hero | `carouselMarks` | `marqueeMarks` |
| hero | `carouselLabel` | `marqueeLabel` |
| hero | `align` | `align` |
| hero › align › value | `top` | `start` |
| hero › align › value | `bottom` | `end` |
| hero | `kind` | `variant` |
| hero | `ticker` | `marquee` |
| hero | `tickerLabel` | `marqueeLabel` |
| hero | `tickerMarks` | `marqueeMarks` |
| hero-section | `carouselMarks` | `marqueeMarks` |
| hero-section | `carouselLabel` | `marqueeLabel` |
| hero-section | `highlight` | `titleHighlight` |
| hero-section | `kind` | `variant` |
| hero-section › kind › value | `centered` | `center` |
| hero-section › kind › value | `centered-band` | `center-band` |
| hero-section › kind › value | `pixel-floor` | `title-band` |
| hero-section | `variant` | `variant` |
| hero-section › variant › value | `pixel-floor` | `title-band` |
| hero-section | `tickerLabel` | `marqueeLabel` |
| hero-section | `tickerMarks` | `marqueeMarks` |
| hero-section | `illustration` | `illustration` |
| hero-section › illustration › value | `build-databases-from-code` | `sql-sdk-code-cards` |
| hero-section › illustration › value | `distributed-sql-for-resilient-global-reads` | `globe-with-sql-nodes` |
| hero-section › illustration › value | `enable-owasp-protection-with-customizable-rules` | `waf-threat-families-panel` |
| hero-section › illustration › value | `reputation-intelligence-for-enhanced-protection` | `reputation-rings-hub` |
| hero-section › illustration › value | `saas-platforms` | `azion-to-commerce-tiles` |
| hero-section › illustration › value | `stay-in-control` | `traffic-and-cost-bar-chart` |
| hero-section › illustration › value | `stream-security-events-for-investigation-and-response` | `data-stream-destinations-map` |
| hero-section › illustration › value | `white-gloves-when-it-matters` | `chat-and-headset-tiles` |
| hero-form-section | `carouselMarks` | `marqueeMarks` |
| hero-form-section | `carouselLabel` | `marqueeLabel` |
| hero-form-section | `highlight` | `titleHighlight` |
| hero-form-section | `error` | `failed` |
| hero-form-section | `tickerLabel` | `marqueeLabel` |
| hero-form-section | `tickerMarks` | `marqueeMarks` |
| item | `kind` | `variant` |
| item › kind › value | `outlined` | `outline` |
| item › kind › value | `transparent` | `ghost` |
| item | `asChild` | (removed) |
| item-root | `kind` | `variant` |
| item-root › kind › value | `outlined` | `outline` |
| item-root › kind › value | `transparent` | `ghost` |
| item-root | `asChild` | (removed) |
| log-viewer | `border` | `bordered` |
| log-viewer | `showCopy` | `copyable` |
| log-viewer | `warningsOnly` | (removed) |
| media-tabs | `autoPlay` | `autoplay` |
| media-tabs | `autoPlayInterval` | `autoplayInterval` |
| media-tabs | `position` | `tabsSide` |
| media-tabs › position › value | `left` | `start` |
| media-tabs › position › value | `right` | `end` |
| navigation-menu | `value` | `modelValue` |
| navigation-menu | `as` | (removed) |
| navigation-menu | `highlight` | `showHighlight` |
| navigation-menu | `disableAnchorTracking` | `trackAnchor` |
| navigation-menu › disableAnchorTracking › value | `true` | `false` |
| navigation-menu › disableAnchorTracking › value | `false` | `true` |
| navigation-menu | `side` | `side` |
| navigation-menu › side › value | `left` | `start` |
| navigation-menu › side › value | `right` | `end` |
| navigation-menu | `@open-change-complete` | `open-transition-end` |
| navigation-menu-root | `as` | (removed) |
| navigation-menu-root | `@open-change-complete` | `open-transition-end` |
| popover | `width` | `size` |
| popover | `placement` | `side` |
| popover › placement › value | `left` | `start` |
| popover › placement › value | `right` | `end` |
| popover | `offset` | `sideOffset` |
| progress | `shape` | `variant` |
| progress | `kind` | `variant` |
| quote-tabs | `autoPlay` | `autoplay` |
| quote-tabs | `autoPlayInterval` | `autoplayInterval` |
| severity-tag | `level` | `severity` |
| shell-mockup | `still` | `animated` |
| shell-mockup › still › value | `true` | `false` |
| shell-mockup › still › value | `false` | `true` |
| shell-mockup-root | `still` | `animated` |
| shell-mockup-root › still › value | `true` | `false` |
| shell-mockup-root › still › value | `false` | `true` |
| skeleton | `kind` | `variant` |
| skeleton › kind › value | `shape` | `rectangle` |
| table | `border` | `bordered` |
| table | `rowsPerPageOptions` | (removed) |
| table | `columns` | (removed) |
| table | `columnVisibility` | (removed) |
| table | `data` | (removed) |
| table | `enableRowSelection` | (removed) |
| table | `enableSorting` | (removed) |
| table | `estimateRowHeight` | (removed) |
| table | `expanded` | (removed) |
| table | `exportFilename` | (removed) |
| table | `exportRows` | (removed) |
| table | `filterFields` | (removed) |
| table | `filters` | (removed) |
| table | `getSubRows` | (removed) |
| table | `globalFilter` | (removed) |
| table | `headerKind` | (removed) |
| table | `initialState` | (removed) |
| table | `manualFiltering` | (removed) |
| table | `manualPagination` | (removed) |
| table | `manualSorting` | (removed) |
| table | `pageSize` | (removed) |
| table | `pageSizeOptions` | (removed) |
| table | `paginated` | (removed) |
| table | `pagination` | (removed) |
| table | `reorderable` | (removed) |
| table | `rowCount` | (removed) |
| table | `rowKey` | (removed) |
| table | `rowReorderable` | (removed) |
| table | `rowSelectable` | (removed) |
| table | `rowSelection` | (removed) |
| table | `selectOnRowClick` | (removed) |
| table | `sorting` | (removed) |
| table | `stackable` | (removed) |
| table | `state` | (removed) |
| table | `striped` | (removed) |
| table | `virtual` | (removed) |
| table-root | `border` | `bordered` |
| table-root | `rowsPerPageOptions` | (removed) |
| table-root | `columns` | (removed) |
| table-root | `columnVisibility` | (removed) |
| table-root | `data` | (removed) |
| table-root | `enableRowSelection` | (removed) |
| table-root | `enableSorting` | (removed) |
| table-root | `estimateRowHeight` | (removed) |
| table-root | `expanded` | (removed) |
| table-root | `exportFilename` | (removed) |
| table-root | `exportRows` | (removed) |
| table-root | `filterFields` | (removed) |
| table-root | `filters` | (removed) |
| table-root | `getSubRows` | (removed) |
| table-root | `globalFilter` | (removed) |
| table-root | `headerKind` | (removed) |
| table-root | `initialState` | (removed) |
| table-root | `manualFiltering` | (removed) |
| table-root | `manualPagination` | (removed) |
| table-root | `manualSorting` | (removed) |
| table-root | `pageSize` | (removed) |
| table-root | `pageSizeOptions` | (removed) |
| table-root | `paginated` | (removed) |
| table-root | `pagination` | (removed) |
| table-root | `reorderable` | (removed) |
| table-root | `rowCount` | (removed) |
| table-root | `rowKey` | (removed) |
| table-root | `rowReorderable` | (removed) |
| table-root | `rowSelectable` | (removed) |
| table-root | `rowSelection` | (removed) |
| table-root | `selectOnRowClick` | (removed) |
| table-root | `sorting` | (removed) |
| table-root | `stackable` | (removed) |
| table-root | `state` | (removed) |
| table-root | `striped` | (removed) |
| table-root | `virtual` | (removed) |
| tabs | `value` | `modelValue` |
| theme-switcher | `value` | `modelValue` |
| calendar-root | `showTimezone` | `showTimeZone` |
| calendar-root | `timezones` | `timeZones` |
| calendar-root | `timezone` | `timeZone` |
| checkbox | `inputId` | `id` |
| checkbox | `binary` | (removed) |
| checkbox | `tabindex` | `tabindex` |
| split-button | `model` | `items` |
| split-button | `kind` | `variant` |
| split-button › kind › value | `outlined` | `outline` |
| split-button › kind › value | `transparent` | `ghost` |
| split-button | `selected` | `selectedKey` |
| textarea | `resizable` | `resize` |
| table-header | `kind` | `density` |
| table-header › kind › value | `default` | `comfortable` |
| table-header › kind › value | `compact` | `compact` |
| tag | `severity` | `severity` |
| tag › severity › value | `secondary` | `neutral` |
| tag | `variant` | `variant` |
| tag › variant › value | `highlight` | `primary` |
| tag | `rounded` | (removed) |
| status-indicator | `severity` | `severity` |
| status-indicator › severity › value | `alt` | `neutral` |
| menu-item | `tagSeverity` | `tagSeverity` |
| menu-item › tagSeverity › value | `secondary` | `neutral` |
| toast | `position` | `position` |
| toast › position › value | `top-left` | `top-start` |
| toast › position › value | `top-right` | `top-end` |
| toast › position › value | `bottom-left` | `bottom-start` |
| toast › position › value | `bottom-right` | `bottom-end` |
| toast-root | `position` | `position` |
| toast-root › position › value | `top-left` | `top-start` |
| toast-root › position › value | `top-right` | `top-end` |
| toast-root › position › value | `bottom-left` | `bottom-start` |
| toast-root › position › value | `bottom-right` | `bottom-end` |
| toast-item | `type` | `severity` |
| toast-item › type › value | `error` | `danger` |
| toast-item › type › value | `default` | `neutral` |
| log-viewer-root | `warningsOnly` | (removed) |
| language-select | `emptyTitle` | `noMatch` |
| link | `showIcon` | (removed) |
| tabs-trigger | `selected` | (removed) |
| navigation-menu-trigger | `nativeButton` | (removed) |
| sidebar | `collapsed` | (removed) |
| table-filter | `kind` | `type` |
| table-filter › kind › value | `builder` | `property` |
| table-filter | `count` | (removed) |
| date-picker | `mode` | (removed) |
| date-picker | `period` | (removed) |
| date-picker | `presets` | (removed) |
| date-picker | `showTimeZone` | (removed) |
| date-picker | `showTimezone` | (removed) |
| date-picker | `timeZones` | (removed) |
| date-picker | `timezones` | (removed) |
| date-picker | `timezone` | `timeZone` |
| date-picker | `horizontal` | (removed) |
| date-picker-root | `mode` | (removed) |
| date-picker-root | `period` | (removed) |
| date-picker-root | `presets` | (removed) |
| date-picker-root | `showTimeZone` | (removed) |
| date-picker-root | `showTimezone` | (removed) |
| date-picker-root | `timeZones` | (removed) |
| date-picker-root | `timezones` | (removed) |
| date-picker-root | `timezone` | `timeZone` |
| date-picker-root | `horizontal` | (removed) |
| radio-group | `items` | `options` |
| radio-group | `kind` | `variant` |
| resizable-pane | `collapsed` | (removed) |
| resizable-pane | `expanded` | `open` |
| select | `multiple` | (removed) |
| select | `kind` | `variant` |
| select › kind › value | `outlined` | `outline` |
| select › kind › value | `transparent` | `ghost` |
| select-root | `multiple` | (removed) |
| select-root | `kind` | `variant` |
| select-root › kind › value | `outlined` | `outline` |
| select-root › kind › value | `transparent` | `ghost` |
| switch | `focused` | (removed) |
| switch | `kind` | `variant` |
| transfer-list | `dataKey` | `itemKey` |
| transfer-list | `trackBy` | `itemKey` |
| transfer-list-root | `dataKey` | `itemKey` |
| transfer-list-root | `trackBy` | `itemKey` |
| attribute-editor | `empty` | `emptyTitle` |
| multi-select | `kind` | `variant` |
| multi-select | `emptyText` | (removed) |
| multi-select | `emptyTitle` | (removed) |
| multi-select | `loading` | (removed) |
| multi-select | `error` | (removed) |
| multi-select-root | `emptyText` | (removed) |
| multi-select-root | `kind` | `variant` |
| multi-select-root | `emptyTitle` | (removed) |
| multi-select-root | `loading` | (removed) |
| multi-select-root | `error` | (removed) |
| sidebar-root | `collapsed` | (removed) |
| hero-root | `carousel` | `marquee` |
| hero-root | `carouselMarks` | `marqueeMarks` |
| hero-root | `carouselLabel` | `marqueeLabel` |
| hero-root | `kind` | `variant` |
| hero-root | `ticker` | `marquee` |
| hero-root | `tickerLabel` | `marqueeLabel` |
| hero-root | `tickerMarks` | `marqueeMarks` |
| popover-root | `width` | `size` |
| popover-root | `placement` | `side` |
| popover-root › placement › value | `left` | `start` |
| popover-root › placement › value | `right` | `end` |
| popover-root | `offset` | `sideOffset` |
| backdrop | `art` | `variant` |
| backdrop | `kind` | `variant` |
| combobox | `emptyText` | `noMatch` |
| combobox | `moreRows` | (removed) |
| combobox | `loadingMore` | (removed) |
| combobox | `@load-more` | (removed) |
| console-layout | `navigationExpanded` | `navigationOpen` |
| console-layout | `#header-start` | `header-leading` |
| console-layout | `activeId` | `activeKey` |
| console-layout-root | `navigationExpanded` | `navigationOpen` |
| console-layout-root | `#header-start` | `header-leading` |
| console-layout-root | `activeId` | `activeKey` |
| conversation-history | `label` | `ariaLabel` |
| response-branches | `label` | `ariaLabel` |
| payment-brand | `label` | `ariaLabel` |
| qr-code | `label` | `ariaLabel` |
| doc-heading | `id` | `anchor` |
| wizard | `activeStep` | `modelValue` |
| wizard-root | `activeStep` | `modelValue` |
| file-token-group | `alignment` | `orientation` |
| upload-progress | `collapsed` | (removed) |
| upload-progress | `expanded` | `open` |
| capability-grid-section | `actions` | (removed) |
| capability-grid-section | `kind` | `variant` |
| capability-grid-section | `titleKind` | `titleAlign` |
| capability-grid-section | `titleVariant` | `titleAlign` |
| console-showcase-section | `actions` | (removed) |
| console-showcase-section | `kind` | `variant` |
| console-showcase-section | `titleKind` | `titleAlign` |
| console-showcase-section | `titleVariant` | `titleAlign` |
| chat-message | `#avatar` | (removed) |
| chat-message | `state` | `status` |
| chat-message › state › value | `complete` | `success` |
| prompt-input | `state` | `status` |
| prompt-input › state › value | `submitted` | `pending` |
| tool-approval | `state` | `status` |
| tool-approval | `kind` | `variant` |
| tool-approval › kind › value | `default` | `primary` |
| tool-approval | `variant` | `variant` |
| tool-approval › variant › value | `default` | `primary` |
| tool-call | `state` | `status` |
| stepper-step | `state` | `status` |
| stepper-step › state › value | `upcoming` | `pending` |
| stepper-step › state › value | `complete` | `success` |
| stepper-step › state › value | `loading` | `running` |
| log-viewer-header | `#left` | `start` |
| log-viewer-header | `#right` | `end` |
| tutorial-panel-provider | `@finish` | `complete` |
| tutorial-panel-provider | `active` | `activeKey` |
| topology-diagram | `expanded` | `openKeys` |
| topology-diagram | `levels` | (removed) |
| topology-diagram | `@bind` | (removed) |
| topology-diagram | `@remove` | (removed) |
| topology-diagram | `@create` | (removed) |
| console-mockup | `hover` | `hovered` |
| console-mockup | `interval` | `autoplayInterval` |
| console-mockup | `kind` | `variant` |
| breadcrumb | `current` | `active` |
| breadcrumb-root | `current` | `active` |
| breadcrumb-item | `current` | `active` |
| sidebar-menu | `selected` | `active` |
| sidebar-menu | `expanded` | `openKeys` |
| sidebar-menu | `activeId` | `activeKey` |
| sidebar-menu-root | `selected` | `active` |
| sidebar-menu-root | `expanded` | `openKeys` |
| sidebar-menu-root | `activeId` | `activeKey` |
| sidebar-menu-item | `selected` | `active` |
| sidebar-menu-item | `tagSeverity` | `tagSeverity` |
| pagination | `selected` | `active` |
| pagination-root | `selected` | `active` |
| pagination-button | `selected` | `active` |
| pagination-button | `kind` | `type` |
| navigation-menu-list | `highlight` | `showHighlight` |
| navigation-menu-positioner | `disableAnchorTracking` | `trackAnchor` |
| navigation-menu-positioner › disableAnchorTracking › value | `true` | `false` |
| navigation-menu-positioner › disableAnchorTracking › value | `false` | `true` |
| navigation-menu-positioner | `side` | `side` |
| navigation-menu-positioner › side › value | `left` | `start` |
| navigation-menu-positioner › side › value | `right` | `end` |
| doc-layout | `navigationExpanded` | `navigationOpen` |
| doc-layout | `outline` | (removed) |
| doc-layout | `activeId` | `activeKey` |
| app-layout | `navigationLabel` | `navigationAriaLabel` |
| drawer | `side` | `side` |
| drawer › side › value | `left` | `start` |
| drawer › side › value | `right` | `end` |
| drawer-root | `side` | `side` |
| drawer-root › side › value | `left` | `start` |
| drawer-root › side › value | `right` | `end` |
| resizable | `expanded` | `open` |
| resizable-root | `expanded` | `open` |
| page-header | `#breadcrumb` | `breadcrumbs` |
| doc-page-header | `breadcrumb` | `breadcrumbs` |
| doc-page-header | `#breadcrumb` | `breadcrumbs` |
| doc-page-header | `@meta-action` | `action-click` |
| settings-row | `level` | `depth` |
| settings-row | `kind` | `variant` |
| dropdown-menu | `#top` | `header` |
| dropdown-menu | `#bottom` | `footer` |
| dropdown-menu | `placement` | `side` |
| dropdown-menu › placement › value | `left` | `start` |
| dropdown-menu › placement › value | `right` | `end` |
| dropdown-menu | `offset` | `sideOffset` |
| dropdown-menu-root | `#top` | `header` |
| dropdown-menu-root | `#bottom` | `footer` |
| dropdown-menu-root | `placement` | `side` |
| dropdown-menu-root › placement › value | `left` | `start` |
| dropdown-menu-root › placement › value | `right` | `end` |
| dropdown-menu-root | `offset` | `sideOffset` |
| dropdown-menu-group | `#top` | `header` |
| dropdown-menu-group | `#bottom` | `footer` |
| input | `type` | `type` |
| input › type › value | `number` | `number` |
| input | `#prefix` | `leading` |
| input | `#suffix` | `trailing` |
| password-input | `#prefix` | `leading` |
| password-input | `#suffix` | `trailing` |
| number-input | `#prefix` | `leading` |
| number-input | `#suffix` | `trailing` |
| command-item | `#prefix` | `leading` |
| command-item | `#suffix` | `trailing` |
| select-item | `#left` | `leading` |
| multi-select-item | `#left` | `leading` |
| select-trigger | `#prefix` | `leading` |
| multi-select-trigger | `#prefix` | `leading` |
| accordion-trigger | `level` | `headingLevel` |
| tooltip | `text` | `content` |
| tooltip | `placement` | `side` |
| tooltip › placement › value | `left` | `start` |
| tooltip › placement › value | `right` | `end` |
| hint | `text` | `content` |
| hint | `placement` | `side` |
| hint › placement › value | `left` | `start` |
| hint › placement › value | `right` | `end` |
| command-group | `heading` | `label` |
| help-panel-group | `title` | `label` |
| key-value-list-group | `title` | `label` |
| command-page | `heading` | `title` |
| phone-input | `@update:phone` | `phone-change` |
| phone-input | `searchEmptyLabel` | `noMatch` |
| card | `#header-action` | `header-actions` |
| card | `#action` | (removed) |
| card | `#content` | `default` |
| card | `kind` | (removed) |
| card | `variant` | (removed) |
| card | `logo` | (removed) |
| card | `vendor` | (removed) |
| card | `description` | (removed) |
| card | `badges` | (removed) |
| card | `installed` | (removed) |
| card | `featured` | (removed) |
| code-editor | `lineNumbers` | `showLineNumbers` |
| code-editor | `@validate` | `markers-change` |
| chart-bar | `labeled` | `showLabels` |
| chart-bar | `kind` | `type` |
| tree | `selectedIds` | `selectedKeys` |
| tree | `@item-dblclick` | `item-double-click` |
| tree | `expanded` | `openKeys` |
| tree | `selected` | `selectedKey` |
| card-list | `trackBy` | `itemKey` |
| card-list | `selectionMode` | `selectionMode` |
| card-list › selectionMode › value | `multi` | `multiple` |
| property-filter | `hideOperations` | `showOperations` |
| property-filter › hideOperations › value | `true` | `false` |
| property-filter › hideOperations › value | `false` | `true` |
| data-table | `enableSorting` | `sortable` |
| data-table | `enableRowSelection` | `selectable` |
| data-table | `rowSelection` | `selectedKeys` |
| data-table | `expanded` | `openKeys` |
| data-table | `pagination` | (removed) |
| data-table | `state` | (removed) |
| data-table | `initialState` | (removed) |
| data-table | `paginated` | (removed) |
| data-table | `pageSizeOptions` | (removed) |
| data-table | `rowCount` | (removed) |
| data-table | `manualPagination` | (removed) |
| data-table | `page` | (removed) |
| data-table | `pageSize` | (removed) |
| data-table | `moreRows` | (removed) |
| data-table | `loadingMore` | (removed) |
| data-table | `@load-more` | (removed) |
| data-table | `live` | (removed) |
| data-table | `globalFilter` | (removed) |
| data-table | `filterFields` | (removed) |
| data-table | `filters` | (removed) |
| data-table | `exportRows` | (removed) |
| data-table | `exportFilename` | (removed) |
| data-table | `snapshot` | (removed) |
| data-table | `defaultSnapshot` | (removed) |
| data-table | `estimateRowHeight` | (removed) |
| data-table | `#footer` | `pagination` |
| data-grid | `enableRowSelection` | `selectable` |
| data-grid | `@row-delete` | `row-remove` |
| data-grid | `rowSelection` | `selectedKeys` |
| table-sort-button | `direction` | `sortDirection` |
| table-sort-button | `@toggle` | `sort` |
| table-sort-button | `visible` | (removed) |
| hero-title | `highlight` | `titleHighlight` |
| hero-title | `centered` | `align` |
| hero-title › centered › value | `true` | `'center'` |
| hero-title | `mobileCentered` | `mobileAlign` |
| hero-title › mobileCentered › value | `true` | `'center'` |
| network-map | `tilt` | (removed) |
| network-map | `longitude` | (removed) |
| newsletter-section | `error` | `failed` |
| media-split | `align` | `align` |
| media-split › align › value | `top` | `start` |
| media-split | `kind` | `variant` |
| network-section | `lead` | `claimsEyebrow` |
| network-section | `kind` | `variant` |
| article-index-section | `categoryLabel` | `categoryAriaLabel` |
| article-index-section | `rowKind` | `rowVariant` |
| article-index-section › rowKind › value | `centered` | `center` |
| article-index-section | `search` | (removed) |
| article-index-section | `empty` | (removed) |
| article-index-section | `kind` | `variant` |
| listing-index-section | `rows` | `data` |
| listing-index-section | `search` | (removed) |
| listing-index-section | `empty` | (removed) |
| listing-table-section | `rows` | `data` |
| module-header | `kind` | `align` |
| module-header › kind › value | `centered` | `center` |
| module-header › kind › value | `left` | `start` |
| module-header › kind › value | `horizontal` | `split` |
| module-header | `variant` | `align` |
| module | `kind` | `align` |
| module › kind › value | `centered` | `center` |
| module › kind › value | `left` | `start` |
| module › kind › value | `horizontal` | `split` |
| module | `variant` | `align` |
| article-cards-section | `kind` | `align` |
| article-cards-section › kind › value | `left` | `start` |
| article-cards-section › kind › value | `centered` | `center` |
| article-cards-section | `variant` | `align` |
| feature-widgets-section | `titleKind` | `titleAlign` |
| feature-widgets-section › titleKind › value | `centered` | `center` |
| feature-widgets-section › titleKind › value | `left` | `start` |
| feature-widgets-section › titleKind › value | `horizontal` | `split` |
| feature-widgets-section | `kind` | `variant` |
| feature-widgets-section | `titleVariant` | `titleAlign` |
| media-scroll | `@index-change` | `active-index-change` |
| story-index-section | `search` | (removed) |
| story-index-section | `empty` | (removed) |
| chat-message-root | `#avatar` | (removed) |
| chat-message-root | `state` | `status` |
| chat-message-root › state › value | `complete` | `success` |
| conversation | `alignment` | `layout` |
| job-posting-section | `error` | `failed` |
| icon-button | `kind` | `variant` |
| icon-button › kind › value | `outlined` | `outline` |
| icon-button › kind › value | `transparent` | `ghost` |
| copy-button | `kind` | `variant` |
| copy-button › kind › value | `outlined` | `outline` |
| copy-button › kind › value | `transparent` | `ghost` |
| button-group | `kind` | `variant` |
| button-group › kind › value | `outlined` | `outline` |
| button-group › kind › value | `transparent` | `ghost` |
| chip | `kind` | `variant` |
| chip › kind › value | `outlined` | `outline` |
| chip › kind › value | `transparent` | `ghost` |
| avatar | `kind` | `variant` |
| brand | `kind` | `variant` |
| third-party-logo | `kind` | `variant` |
| kbd | `kind` | `variant` |
| kbd | `keyName` | `keyName` |
| kbd › keyName › value | `arrow-up` | `arrowUp` |
| kbd › keyName › value | `arrow-down` | `arrowDown` |
| kbd › keyName › value | `arrow-left` | `arrowLeft` |
| kbd › keyName › value | `arrow-right` | `arrowRight` |
| key-value-pairs | `kind` | `variant` |
| key-value-pairs-root | `kind` | `variant` |
| footer | `kind` | `variant` |
| footer | `signature` | (removed) |
| footer-root | `kind` | `variant` |
| footer-root | `signature` | (removed) |
| app-header | `kind` | `variant` |
| app-header-root | `kind` | `variant` |
| save-bar | `kind` | `variant` |
| doc-callout | `kind` | `variant` |
| doc-prompt | `kind` | `variant` |
| quote | `kind` | `variant` |
| call-to-action | `kind` | `variant` |
| marquee | `kind` | `variant` |
| marquee | `size` | (removed) |
| carousel | `kind` | `variant` |
| carousel-root | `kind` | `variant` |
| texture | `kind` | `variant` |
| logo-wall | `kind` | `variant` |
| media-tile | `kind` | `variant` |
| card-grid | `kind` | `variant` |
| card-grid-root | `kind` | `variant` |
| card-grid-cell | `kind` | `variant` |
| bento-grid-cell | `kind` | `variant` |
| file-dropzone | `kind` | `variant` |
| radio-group-root | `kind` | `variant` |
| confirm-dialog | `kind` | `variant` |
| stat-tile | `kind` | `variant` |
| response-loading | `kind` | `variant` |
| closing-call-to-action-section | `kind` | `variant` |
| closing-call-to-action-section › kind › value | `split` | `panel` |
| closing-call-to-action-section | `variant` | `variant` |
| closing-call-to-action-section › variant › value | `split` | `panel` |
| closing-call-to-action-section | `titleMuted` | (removed) |
| feature-tiles-section | `kind` | `variant` |
| logo-wall-section | `kind` | `variant` |
| logo-wall-section | `quoteKind` | `quoteVariant` |
| media-split-stack-section | `kind` | (removed) |
| media-split-stack-section | `variant` | (removed) |
| site-footer-section | `kind` | `variant` |
| process-scroll-section | `kind` | `variant` |
| process-scroll-section | `titleKind` | `titleAlign` |
| process-scroll-section | `titleVariant` | `titleAlign` |
| table-cell | `kind` | `type` |
| table-head-cell | `kind` | `type` |
| dropdown-menu-option | `kind` | `type` |
| dropdown-menu-item | `kind` | `type` |
| context-menu-item | `kind` | `type` |
| chart-axis | `kind` | `type` |
| field-legend | `kind` | `type` |
| helper-text | `kind` | `type` |
| donut-chart | `kind` | `type` |
| spark-chart | `kind` | `type` |
| doc-code-group | `kind` | `type` |
| artifact-canvas | `kind` | `type` |
| sidebar-menu-sub-trigger | `kind` | `type` |
| item-media | `kind` | `type` |
| flow-diagram-anchor | `type` | `side` |
| navigation-menu-popup | `kind` | `variant` |
| eyebrow | `showCursor` | `cursor` |
| template-gallery-section | `tickerLabel` | `marqueeLabel` |
| template-gallery-section | `tickerMarks` | `marqueeMarks` |
| map-chart | `activeId` | `activeKey` |
| trace | `selected` | `selectedKey` |
| command | `page` | `pageKey` |
| command-root | `page` | `pageKey` |
| hover-card | `placement` | `side` |
| hover-card › placement › value | `left` | `start` |
| hover-card › placement › value | `right` | `end` |
| hover-card | `offset` | `sideOffset` |
| hover-card-root | `placement` | `side` |
| hover-card-root › placement › value | `left` | `start` |
| hover-card-root › placement › value | `right` | `end` |
| hover-card-root | `offset` | `sideOffset` |
| illustration | `name` | `name` |
| illustration › name › value | `build-databases-from-code` | `sql-sdk-code-cards` |
| illustration › name › value | `distributed-sql-for-resilient-global-reads` | `globe-with-sql-nodes` |
| illustration › name › value | `enable-owasp-protection-with-customizable-rules` | `waf-threat-families-panel` |
| illustration › name › value | `reputation-intelligence-for-enhanced-protection` | `reputation-rings-hub` |
| illustration › name › value | `saas-platforms` | `azion-to-commerce-tiles` |
| illustration › name › value | `stay-in-control` | `traffic-and-cost-bar-chart` |
| illustration › name › value | `stream-security-events-for-investigation-and-response` | `data-stream-destinations-map` |
| illustration › name › value | `white-gloves-when-it-matters` | `chat-and-headset-tiles` |
| media-split-section | `codeTabs` | (removed) |
| media-split-section | `defaultFile` | (removed) |
| media-split-section | `copyAriaLabel` | (removed) |
| media-split-section | `diagram` | (removed) |
| media-split-section | `image` | (removed) |
| media-split-section | `illustration` | `illustration` |
| media-split-section › illustration › value | `build-databases-from-code` | `sql-sdk-code-cards` |
| media-split-section › illustration › value | `distributed-sql-for-resilient-global-reads` | `globe-with-sql-nodes` |
| media-split-section › illustration › value | `enable-owasp-protection-with-customizable-rules` | `waf-threat-families-panel` |
| media-split-section › illustration › value | `reputation-intelligence-for-enhanced-protection` | `reputation-rings-hub` |
| media-split-section › illustration › value | `saas-platforms` | `azion-to-commerce-tiles` |
| media-split-section › illustration › value | `stay-in-control` | `traffic-and-cost-bar-chart` |
| media-split-section › illustration › value | `stream-security-events-for-investigation-and-response` | `data-stream-destinations-map` |
| media-split-section › illustration › value | `white-gloves-when-it-matters` | `chat-and-headset-tiles` |
| settings-group | `title` | `label` |
| flow-diagram-parallel | `align` | (removed) |
| citation | `href` | (removed) |
| citation | `index` | (removed) |
| citation | `title` | (removed) |
| sources | `anchor` | (removed) |
| streaming-response | `anchor` | (removed) |
| doc-table-of-contents | `activeId` | `activeKey` |
| frame-box | `borders` | `borders` |
| frame-box › borders › value | `left` | `start` |
| frame-box › borders › value | `right` | `end` |
| frame-box | `flush` | `flush` |
| frame-box › flush › value | `left` | `start` |
| frame-box › flush › value | `right` | `end` |
| frame-box | `marks` | `marks` |
| frame-box › marks › value | `left` | `start` |
| frame-box › marks › value | `right` | `end` |
| frame-box › marks › value | `top-left` | `top-start` |
| frame-box › marks › value | `top-right` | `top-end` |
| frame-box › marks › value | `bottom-left` | `bottom-start` |
| frame-box › marks › value | `bottom-right` | `bottom-end` |
| registration-frame | `borders` | `borders` |
| registration-frame › borders › value | `left` | `start` |
| registration-frame › borders › value | `right` | `end` |
| registration-frame | `flush` | `flush` |
| registration-frame › flush › value | `left` | `start` |
| registration-frame › flush › value | `right` | `end` |
| registration-frame | `marks` | `marks` |
| registration-frame › marks › value | `left` | `start` |
| registration-frame › marks › value | `right` | `end` |
| registration-frame › marks › value | `top-left` | `top-start` |
| registration-frame › marks › value | `top-right` | `top-end` |
| registration-frame › marks › value | `bottom-left` | `bottom-start` |
| registration-frame › marks › value | `bottom-right` | `bottom-end` |
| stats-section | `kind` | `titleAlign` |
| stats-section › kind › value | `centered` | `center` |
| stats-section › kind › value | `left` | `start` |
| stats-section › kind › value | `horizontal` | `split` |
| subheader | `size` | (removed) |
| prompt-input-model-picker | `modeDescription` | (removed) |
| prompt-input-model-picker | `toggleKeys` | (removed) |
| prompt-input-model-picker | `toggles` | (removed) |
| copy-text | `wrapLines` | (removed) |

## Block ids

`v6-blocks.json`, 299 entries.

| Where | Old | New |
| --- | --- | --- |
|  | `account/activity-history` | `account/account-activity-history` |
|  | `account/billing` | `account/account-billing` |
|  | `account/change-plan-drawer` | `account/account-change-plan-drawer` |
|  | `account/deployment-settings` | `account/account-deployment-settings` |
|  | `account/mfa-settings` | `account/account-mfa-settings` |
|  | `account/onboarding-form` | `account/account-onboarding-form` |
|  | `account/payment-method-card` | `account/account-payment-method-card` |
|  | `account/personal-tokens` | `account/account-personal-tokens` |
|  | `account/team-permissions` | `account/account-team-permissions` |
|  | `account/users` | `account/account-users` |
|  | `ai/ai-api-key` | `settings/settings-api-key` |
|  | `auth/sign-in` | `auth/auth-sign-in` |
|  | `create/deploy-drawer` | `create/create-deploy-drawer` |
|  | `create/deploy-progress-dialog` | `create/create-deploy-progress-dialog` |
|  | `create/deploy-success` | `create/create-deploy-success` |
|  | `create/deploy-template` | `create/create-deploy-template` |
|  | `create/release-impact` | `create/create-release-impact` |
|  | `create/resource-picker` | `create/create-resource-picker` |
|  | `dashboard/alerts-dashboard` | `dashboard/dashboard-alerts` |
|  | `dashboard/analytics-dashboard` | `dashboard/dashboard-analytics` |
|  | `dashboard/breakdown-dashboard` | `dashboard/dashboard-breakdown` |
|  | `dashboard/configurable-dashboard` | `dashboard/dashboard-configurable` |
|  | `dashboard/executive-summary-dashboard` | `dashboard/dashboard-executive-summary` |
|  | `dashboard/health-score-dashboard` | `dashboard/dashboard-health-score` |
|  | `dashboard/home-dashboard` | `dashboard/dashboard-home` |
|  | `dashboard/scan-results-dashboard` | `dashboard/dashboard-scan-results` |
|  | `dashboard/security-dashboard` | `dashboard/dashboard-security` |
|  | `dashboard/service-monitoring-dashboard` | `dashboard/dashboard-service-monitoring` |
|  | `detail/attached-resources` | `detail/detail-domains-card` |
|  | `detail/deployment-logs` | `detail/detail-deployment-logs` |
|  | `detail/dns-zone-detail` | `detail/detail-dns-zone` |
|  | `detail/domains-card` | `detail/detail-domains-card` |
|  | `detail/get-started` | `detail/detail-get-started` |
|  | `detail/invocations` | `detail/detail-invocations` |
|  | `detail/production-checklist` | `detail/detail-production-checklist` |
|  | `detail/resource-detail` | `detail/detail-resource` |
|  | `detail/sectioned-resource` | `detail/detail-resource` |
|  | `detail/version-detail` | `detail/detail-version` |
|  | `edit/delete-dialog` | `edit/edit-delete-dialog` |
|  | `edit/function-editor` | `edit/edit-function` |
|  | `edit/rule-builder` | `edit/edit-rule-builder` |
|  | `edit/schema-editor` | `edit/edit-schema` |
|  | `edit/variables` | `edit/edit-variables` |
|  | `headers/auth-header` | `top-bar/top-bar-auth` |
|  | `headers/creation-header` | `top-bar/top-bar-creation` |
|  | `headers/creation-header#CreateHub` | `top-bar/top-bar-creation#create-hub` |
|  | `headers/creation-header#Terminal` | `top-bar/top-bar-creation#terminal` |
|  | `headers/docs-header` | `shell/shell-docs` |
|  | `headers/resource-header` | `shell/shell-console` |
|  | `headers/site-header` | `shell/shell-site` |
|  | `platform/account/activity-history` | `account/account-activity-history` |
|  | `platform/account/activity-history#Failed` | `account/account-activity-history#error` |
|  | `platform/account/billing` | `account/account-billing` |
|  | `platform/account/billing#Failed` | `account/account-billing#error` |
|  | `platform/account/build-deployment` | `account/account-deployment-settings` |
|  | `platform/account/change-plan-drawer` | `account/account-change-plan-drawer` |
|  | `platform/account/manage-resources` | `account/account-hierarchy` |
|  | `platform/account/manage-resources#Failed` | `account/account-hierarchy#error` |
|  | `platform/account/mfa-management` | `account/account-mfa-settings` |
|  | `platform/account/mfa-management#Failed` | `account/account-mfa-settings#error` |
|  | `platform/account/onboarding-form` | `account/account-onboarding-form` |
|  | `platform/account/payment-method-card` | `account/account-payment-method-card` |
|  | `platform/account/profile` | `settings/settings-form#profile` |
|  | `platform/account/profile#Failed` | `settings/settings-form#profile-error` |
|  | `platform/account/profile#Loading` | `settings/settings-form#profile-loading` |
|  | `platform/account/team-permissions` | `account/account-team-permissions` |
|  | `platform/account/team-permissions#Failed` | `account/account-team-permissions#error` |
|  | `platform/account/tokens` | `account/account-personal-tokens` |
|  | `platform/account/tokens#Failed` | `account/account-personal-tokens#error` |
|  | `platform/account/users` | `account/account-users` |
|  | `platform/account/users#Failed` | `account/account-users#error` |
|  | `platform/ai/ai-action-approval` | `ai/ai-action-approval` |
|  | `platform/ai/ai-action-approval#Failed` | `ai/ai-action-approval#error` |
|  | `platform/ai/ai-chat` | `ai/ai-chat` |
|  | `platform/ai/ai-chat-drawer` | `ai/ai-chat-drawer` |
|  | `platform/auth` | `auth/auth-sign-in` |
|  | `platform/create/create-hub` | `create/create-hub` |
|  | `platform/create/create-hub#ConnectFailed` | `create/create-hub#connect-error` |
|  | `platform/create/create-hub#LoadFailed` | `create/create-hub#repositories-error` |
|  | `platform/create/create-hub#LoadingRepositories` | `create/create-hub#repositories-loading` |
|  | `platform/create/create-in-drawer` | `create/create-drawer` |
|  | `platform/create/create-in-drawer#SaveFailed` | `create/create-drawer#save-error` |
|  | `platform/create/deploy-drawer` | `create/create-deploy-drawer` |
|  | `platform/create/deploy-drawer#LoadFailed` | `create/create-deploy-drawer#load-error` |
|  | `platform/create/deploy-progress-dialog` | `create/create-deploy-progress-dialog` |
|  | `platform/create/deploy-progress-dialog#PartialFailure` | `create/create-deploy-progress-dialog#partial-error` |
|  | `platform/create/deploy-progress-dialog#Succeeded` | `create/create-deploy-progress-dialog#success` |
|  | `platform/create/deploy-success` | `create/create-deploy-success` |
|  | `platform/create/deploy-template` | `create/create-deploy-template` |
|  | `platform/create/deploy-template#LoadingSettings` | `create/create-deploy-template#settings-loading` |
|  | `platform/create/deployment-flow` | `detail/detail-deployment-logs#in-create-flow` |
|  | `platform/create/deployment-flow#Failed` | `detail/detail-deployment-logs#in-create-flow-error` |
|  | `platform/create/deployment-flow#Finished` | `detail/detail-deployment-logs#success` |
|  | `platform/create/deployment-flow#Running` | `detail/detail-deployment-logs#in-create-flow` |
|  | `platform/create/multipage-create` | `create/create-wizard` |
|  | `platform/create/provision-wizard` | `create/create-wizard#create-and-deploy` |
|  | `platform/create/provision-wizard#DomainAndDeployment` | `create/create-wizard#create-and-deploy` |
|  | `platform/create/provision-wizard#NewProject` | `create/create-wizard#create-and-deploy` |
|  | `platform/create/release-impact` | `create/create-release-impact` |
|  | `platform/create/release-impact#Failed` | `create/create-release-impact#error` |
|  | `platform/create/resource-picker` | `create/create-resource-picker` |
|  | `platform/create/single-page-create` | `create/create-page` |
|  | `platform/create/source-wizard` | `create/create-deploy-template#where-it-runs` |
|  | `platform/create/source-wizard#Configure` | `create/create-deploy-template#build-settings` |
|  | `platform/create/source-wizard#ConnectFailed` | `create/create-hub#connect-error` |
|  | `platform/create/source-wizard#GitSource` | `create/create-hub#connected` |
|  | `platform/create/source-wizard#Install` | `create/create-deploy-template#install-integration` |
|  | `platform/create/source-wizard#LoadFailed` | `create/create-hub#repositories-error` |
|  | `platform/create/source-wizard#Method` | `create/create-hub` |
|  | `platform/create/source-wizard#Repository` | `create/create-deploy-template#form` |
|  | `platform/create/source-wizard#TemplateSource` | `view/view-template-browser` |
|  | `platform/creation/create-hub` | `create/create-hub` |
|  | `platform/creation/deploy-success` | `create/create-deploy-success` |
|  | `platform/creation/deploy-template` | `create/create-deploy-template` |
|  | `platform/creation/deployment-flow` | `detail/detail-deployment-logs#in-create-flow` |
|  | `platform/creation/provision-wizard` | `create/create-wizard#create-and-deploy` |
|  | `platform/creation/resource-picker` | `create/create-resource-picker` |
|  | `platform/creation/source-wizard` | `create/create-deploy-template#where-it-runs` |
|  | `platform/dashboard/activity-outcomes-dashboard` | `dashboard/dashboard-security#by-actor` |
|  | `platform/dashboard/activity-outcomes-dashboard#Empty` | `dashboard/dashboard-security#empty` |
|  | `platform/dashboard/activity-outcomes-dashboard#Failed` | `dashboard/dashboard-security#error` |
|  | `platform/dashboard/activity-outcomes-dashboard#Loading` | `dashboard/dashboard-security#loading` |
|  | `platform/dashboard/alerts-dashboard` | `dashboard/dashboard-alerts` |
|  | `platform/dashboard/alerts-dashboard#Failed` | `dashboard/dashboard-alerts#error` |
|  | `platform/dashboard/analytics-dashboard` | `dashboard/dashboard-analytics` |
|  | `platform/dashboard/analytics-dashboard#Failed` | `dashboard/dashboard-analytics#error` |
|  | `platform/dashboard/composition-dashboard` | `dashboard/dashboard-breakdown` |
|  | `platform/dashboard/composition-dashboard#Failed` | `dashboard/dashboard-breakdown#error` |
|  | `platform/dashboard/configurable-dashboard` | `dashboard/dashboard-configurable` |
|  | `platform/dashboard/configurable-dashboard#Failed` | `dashboard/dashboard-configurable#error` |
|  | `platform/dashboard/dashboard-switcher` | `dashboard/dashboard-switcher` |
|  | `platform/dashboard/dashboard-switcher#Failed` | `dashboard/dashboard-switcher#error` |
|  | `platform/dashboard/data-dashboard` | `dashboard/dashboard-analytics#usage` |
|  | `platform/dashboard/data-dashboard#Empty` | `dashboard/dashboard-analytics#empty` |
|  | `platform/dashboard/data-dashboard#Failed` | `dashboard/dashboard-analytics#error` |
|  | `platform/dashboard/data-dashboard#Loading` | `dashboard/dashboard-analytics#loading` |
|  | `platform/dashboard/data-dashboard#RealUser` | `dashboard/dashboard-health-score#real-user` |
|  | `platform/dashboard/executive-summary-dashboard` | `dashboard/dashboard-executive-summary` |
|  | `platform/dashboard/executive-summary-dashboard#Failed` | `dashboard/dashboard-executive-summary#error` |
|  | `platform/dashboard/funnel-cohort-dashboard` | `dashboard/dashboard-breakdown` |
|  | `platform/dashboard/health-score-dashboard` | `dashboard/dashboard-health-score` |
|  | `platform/dashboard/health-score-dashboard#Failed` | `dashboard/dashboard-health-score#error` |
|  | `platform/dashboard/home-dashboard` | `dashboard/dashboard-home` |
|  | `platform/dashboard/home-dashboard#Failed` | `dashboard/dashboard-home#error` |
|  | `platform/dashboard/project-status-dashboard` | `dashboard/dashboard-executive-summary` |
|  | `platform/dashboard/scan-results-dashboard` | `dashboard/dashboard-scan-results` |
|  | `platform/dashboard/scan-results-dashboard#Failed` | `dashboard/dashboard-scan-results#error` |
|  | `platform/dashboard/security-dashboard` | `dashboard/dashboard-security` |
|  | `platform/dashboard/security-dashboard#Failed` | `dashboard/dashboard-security#error` |
|  | `platform/dashboard/service-monitoring-dashboard` | `dashboard/dashboard-service-monitoring` |
|  | `platform/dashboard/service-monitoring-dashboard#Failed` | `dashboard/dashboard-service-monitoring#error` |
|  | `platform/dashboards/activity-outcomes-dashboard` | `dashboard/dashboard-security#by-actor` |
|  | `platform/dashboards/alerts-dashboard` | `dashboard/dashboard-alerts` |
|  | `platform/dashboards/analytics-dashboard` | `dashboard/dashboard-analytics` |
|  | `platform/dashboards/composition-dashboard` | `dashboard/dashboard-breakdown` |
|  | `platform/dashboards/configurable-dashboard` | `dashboard/dashboard-configurable` |
|  | `platform/dashboards/data-dashboard` | `dashboard/dashboard-analytics#usage` |
|  | `platform/dashboards/executive-summary-dashboard` | `dashboard/dashboard-executive-summary` |
|  | `platform/dashboards/funnel-cohort-dashboard` | `dashboard/dashboard-breakdown` |
|  | `platform/dashboards/health-score-dashboard` | `dashboard/dashboard-health-score` |
|  | `platform/dashboards/project-status-dashboard` | `dashboard/dashboard-executive-summary` |
|  | `platform/dashboards/scan-results-dashboard` | `dashboard/dashboard-scan-results` |
|  | `platform/dashboards/security-dashboard` | `dashboard/dashboard-security` |
|  | `platform/dashboards/service-monitoring-dashboard` | `dashboard/dashboard-service-monitoring` |
|  | `platform/delete/delete-with-confirmation` | `edit/edit-delete-dialog` |
|  | `platform/delete/delete-with-confirmation#Failed` | `edit/edit-delete-dialog#error` |
|  | `platform/delete/delete-with-confirmation#LabelledField` | `edit/edit-delete-dialog#settings-row` |
|  | `platform/detail/attached-resources` | `detail/detail-domains-card` |
|  | `platform/detail/deployment-logs` | `detail/detail-deployment-logs` |
|  | `platform/detail/deployment-logs#CompleteView` | `detail/detail-deployment-logs#continuous-log` |
|  | `platform/detail/deployment-logs#DeploymentFailed` | `detail/detail-deployment-logs#deployment-error` |
|  | `platform/detail/deployment-logs#Failed` | `detail/detail-deployment-logs#error` |
|  | `platform/detail/deployment-logs#FailedCompleteView` | `detail/detail-deployment-logs#continuous-log` |
|  | `platform/detail/deployment-logs#InCreateFlowFailed` | `detail/detail-deployment-logs#in-create-flow-error` |
|  | `platform/detail/deployment-logs#Succeeded` | `detail/detail-deployment-logs#success` |
|  | `platform/detail/details-page` | `detail/detail-resource` |
|  | `platform/detail/file-browser` | `view/view-file-browser` |
|  | `platform/detail/get-started` | `detail/detail-get-started` |
|  | `platform/detail/invocations` | `detail/detail-invocations` |
|  | `platform/detail/invocations#Failed` | `detail/detail-invocations#error` |
|  | `platform/detail/production-checklist` | `detail/detail-production-checklist` |
|  | `platform/detail/production-checklist#Complete` | `detail/detail-production-checklist#success` |
|  | `platform/detail/record-table` | `detail/detail-dns-zone` |
|  | `platform/detail/version-detail` | `detail/detail-version` |
|  | `platform/edit/attribute-editor` | `edit/edit-variables` |
|  | `platform/edit/attribute-editor#Create` | `edit/edit-variables#create` |
|  | `platform/edit/attribute-editor#NetworkList` | `edit/edit-variables#network-list` |
|  | `platform/edit/attribute-editor#PasteEnv` | `edit/edit-variables#paste-env` |
|  | `platform/edit/code-editor` | `edit/edit-function` |
|  | `platform/edit/code-editor#Arguments` | `edit/edit-function#arguments` |
|  | `platform/edit/code-editor#NoArguments` | `edit/edit-function#no-arguments` |
|  | `platform/edit/code-editor#Saving` | `edit/edit-function#saving` |
|  | `platform/edit/code-editor#Settings` | `edit/edit-function#settings` |
|  | `platform/edit/code-editor#TestRun` | `edit/edit-function#test-run` |
|  | `platform/edit/edit-resource` | `edit/edit-resource` |
|  | `platform/edit/function-editor` | `edit/edit-function` |
|  | `platform/edit/rule-builder` | `edit/edit-rule-builder` |
|  | `platform/edit/schema-editor` | `edit/edit-schema` |
|  | `platform/edit/schema-editor#Failed` | `edit/edit-schema#error` |
|  | `platform/edit/variables` | `edit/edit-variables` |
|  | `platform/forms/async-submit` | `state/state-async-submit` |
|  | `platform/forms/attribute-editor` | `edit/edit-variables` |
|  | `platform/forms/create-in-drawer` | `create/create-drawer` |
|  | `platform/forms/edit-resource` | `edit/edit-resource` |
|  | `platform/forms/form-in-drawer` | `create/create-drawer#item-rows` |
|  | `platform/forms/form-in-drawer#Default` | `create/create-drawer#item-rows` |
|  | `platform/forms/form-in-modal` | `edit/edit-delete-dialog#settings-row` |
|  | `platform/forms/form-in-modal#Default` | `edit/edit-delete-dialog#settings-row` |
|  | `platform/forms/form-validation` | `state/state-form-validation` |
|  | `platform/forms/nested-drawer` | `create/create-drawer#nested-drawer` |
|  | `platform/forms/nested-drawer#Default` | `create/create-drawer#nested-drawer` |
|  | `platform/forms/rule-builder` | `edit/edit-rule-builder` |
|  | `platform/forms/save-all-groups` | `settings/settings-form` |
|  | `platform/forms/save-all-groups#Default` | `settings/settings-form#save-all` |
|  | `platform/forms/save-per-card` | `settings/settings-form#save-per-card` |
|  | `platform/forms/save-per-card#Default` | `settings/settings-form#save-per-card` |
|  | `platform/forms/save-per-group` | `settings/settings-form#save-per-group` |
|  | `platform/forms/save-per-group#Default` | `settings/settings-form#save-per-group` |
|  | `platform/forms/sectioned-form` | `create/create-deploy-template#import-from-git` |
|  | `platform/forms/sectioned-form#Default` | `create/create-deploy-template#import-from-git` |
|  | `platform/forms/sectioned-form#Submitted` | `create/create-deploy-template#import-from-git` |
|  | `platform/forms/server-validation` | `state/state-form-validation#section-rejected` |
|  | `platform/lists/table-view` | `view/view-table` |
|  | `platform/overlays/delete-with-confirmation` | `edit/edit-delete-dialog` |
|  | `platform/overlays/deploy-drawer` | `create/create-deploy-drawer` |
|  | `platform/overlays/deployment-settings-drawer` | `account/account-deployment-settings` |
|  | `platform/overlays/deployment-settings-drawer#Default` | `account/account-deployment-settings` |
|  | `platform/settings/settings-form` | `settings/settings-form` |
|  | `platform/settings/settings-form#ProfileFailed` | `settings/settings-form#profile-error` |
|  | `platform/settings/settings-form#SaveFailed` | `settings/settings-form#save-error` |
|  | `platform/shell/code-editor` | `edit/edit-function` |
|  | `platform/shell/details-page-with-tabs` | `detail/detail-resource` |
|  | `platform/shell/home-dashboard` | `dashboard/dashboard-home` |
|  | `platform/shell/multipage-create` | `create/create-wizard` |
|  | `platform/shell/query-editor` | `view/view-query-editor` |
|  | `platform/shell/single-page-create` | `create/create-page` |
|  | `platform/shell/split-view` | `view/view-events-explorer` |
|  | `platform/states/async-submit` | `state/state-async-submit` |
|  | `platform/states/async-submit#Failed` | `state/state-async-submit#error` |
|  | `platform/states/async-submit#Succeeded` | `state/state-async-submit#success` |
|  | `platform/states/first-use` | `state/state-first-use` |
|  | `platform/states/form-error` | `state/state-form-validation` |
|  | `platform/states/form-error#Rejected` | `state/state-form-validation#section-rejected` |
|  | `platform/states/form-error#Reloaded` | `state/state-form-validation#section-reloaded` |
|  | `platform/states/form-error#Reloading` | `state/state-form-validation#section-reloading` |
|  | `platform/states/form-validation` | `state/state-form-validation` |
|  | `platform/states/not-found` | `state/state-error-page` |
|  | `platform/states/page-wires` | `state/state-page-skeleton` |
|  | `platform/states/project-intake` | `state/state-project-intake` |
|  | `platform/states/project-intake#UploadFailed` | `state/state-project-intake#upload-error` |
|  | `platform/view/card-view` | `view/view-card` |
|  | `platform/view/card-view#Failed` | `view/view-card#error` |
|  | `platform/view/file-browser` | `view/view-file-browser` |
|  | `platform/view/file-browser#Failed` | `view/view-file-browser#error` |
|  | `platform/view/marketplace` | `view/view-marketplace` |
|  | `platform/view/marketplace#InstallFailed` | `view/view-marketplace#install-error` |
|  | `platform/view/query-editor` | `view/view-query-editor` |
|  | `platform/view/query-editor#EmptyDatabase` | `view/view-query-editor#no-tables` |
|  | `platform/view/query-editor#Failed` | `view/view-query-editor#error` |
|  | `platform/view/rules-list` | `view/view-rule-list` |
|  | `platform/view/rules-list#LoadFailed` | `view/view-rule-list#load-error` |
|  | `platform/view/rules-list#SaveFailed` | `view/view-rule-list#save-error` |
|  | `platform/view/split-view` | `view/view-events-explorer` |
|  | `platform/view/split-view#Failed` | `view/view-events-explorer#error` |
|  | `platform/view/table-view` | `view/view-table` |
|  | `platform/view/table-view#Failed` | `view/view-table#error` |
|  | `platform/view/template-browser` | `view/view-template-browser` |
|  | `platform/view/template-browser#Failed` | `view/view-template-browser#error` |
|  | `platform/view/waf-tuning` | `view/view-waf-tuning` |
|  | `platform/view/waf-tuning#AllowFailed` | `view/view-waf-tuning#allow-error` |
|  | `platform/view/waf-tuning#LoadFailed` | `view/view-waf-tuning#load-error` |
|  | `shell/console` | `shell/shell-console` |
|  | `shell/docs` | `shell/shell-docs` |
|  | `shell/site` | `shell/shell-site` |
|  | `shells/console` | `shell/shell-console` |
|  | `shells/console#AccountSwitchFailed` | `shell/shell-console#account-switch-error` |
|  | `shells/documentation` | `shell/shell-docs` |
|  | `shells/website` | `shell/shell-site` |
|  | `state/async-submit` | `state/state-async-submit` |
|  | `state/error-page` | `state/state-error-page` |
|  | `state/first-use` | `state/state-first-use` |
|  | `state/form-validation` | `state/state-form-validation` |
|  | `state/not-found` | `state/state-error-page` |
|  | `state/page-skeleton` | `state/state-page-skeleton` |
|  | `state/project-intake` | `state/state-project-intake` |
|  | `top-bar/auth-bar` | `top-bar/top-bar-auth` |
|  | `top-bar/creation-bar` | `top-bar/top-bar-creation` |
|  | `top-bars/auth-bar` | `top-bar/top-bar-auth` |
|  | `top-bars/creation-bar` | `top-bar/top-bar-creation` |
|  | `view/card-view` | `view/view-card` |
|  | `view/events-explorer` | `view/view-events-explorer` |
|  | `view/file-browser` | `view/view-file-browser` |
|  | `view/marketplace` | `view/view-marketplace` |
|  | `view/query-editor` | `view/view-query-editor` |
|  | `view/rule-list` | `view/view-rule-list` |
|  | `view/split-view` | `view/view-events-explorer` |
|  | `view/table-view` | `view/view-table` |
|  | `view/template-browser` | `view/view-template-browser` |
|  | `view/waf-tuning` | `view/view-waf-tuning` |

## Test ids

`v6-testids.json`, 438 entries.

| Where | Old | New |
| --- | --- | --- |
|  | `actions-button` | `button` |
|  | `actions-button-group` | `button-group` |
|  | `actions-button-highlight` | `highlight-button` |
|  | `actions-copy-button` | `copy-button` |
|  | `actions-copy-prompt-button` | `copy-prompt-button` |
|  | `actions-icon-button` | `icon-button` |
|  | `actions-search-trigger` | `search-trigger` |
|  | `actions-split-button` | `split-button` |
|  | `actions-toggle-group` | `toggle-group` |
|  | `ai-ai-loading` | `response-loading` |
|  | `ai-artifact-canvas` | `artifact-canvas` |
|  | `ai-artifact-preview` | `artifact-preview` |
|  | `ai-chat-message` | `chat-message` |
|  | `ai-chat-message-actions` | `chat-message-actions` |
|  | `ai-chat-message-feedback` | `chat-message-feedback` |
|  | `ai-citation` | `citation` |
|  | `ai-conversation` | `conversation` |
|  | `ai-conversation-history` | `conversation-history` |
|  | `ai-feedback-reason-dialog` | `feedback-reason-dialog` |
|  | `ai-prompt-input` | `prompt-input` |
|  | `ai-reasoning` | `reasoning` |
|  | `ai-response-branches` | `response-branches` |
|  | `ai-sources` | `sources` |
|  | `ai-streaming-response` | `streaming-response` |
|  | `ai-suggestion-group` | `suggestion-group` |
|  | `ai-tool-approval` | `tool-approval` |
|  | `ai-tool-call` | `tool-call` |
|  | `assets-spinning-globe` | `network-map` |
|  | `spinning-globe` | `network-map` |
|  | `chart-bar-list` | `bar-list` |
|  | `chart-chart` | `chart` |
|  | `chart-chart-card` | `chart-card` |
|  | `chart-chart-card__content` | `chart-card-content` |
|  | `chart-chart-card__controls` | `chart-card-controls` |
|  | `chart-chart-card__description` | `chart-card-description` |
|  | `chart-chart-card__drag-handle` | `chart-card-drag-handle` |
|  | `chart-chart-card__footer` | `chart-card-footer` |
|  | `chart-chart-card__header` | `chart-card-header` |
|  | `chart-chart-card__resize-handle` | `chart-card-resize-handle` |
|  | `chart-chart-card__title` | `chart-card-title` |
|  | `chart-chart__area` | `chart-area` |
|  | `chart-chart__bar` | `chart-bar` |
|  | `chart-chart__brush` | `chart-brush` |
|  | `chart-chart__crosshair` | `chart-crosshair` |
|  | `chart-chart__grid` | `chart-grid` |
|  | `chart-chart__legend` | `chart-legend` |
|  | `chart-chart__line` | `chart-line` |
|  | `chart-chart__reference` | `chart-reference` |
|  | `chart-chart__scatter` | `chart-scatter` |
|  | `chart-chart__tooltip` | `chart-tooltip` |
|  | `chart-donut-chart` | `donut-chart` |
|  | `chart-gauge-chart` | `gauge-chart` |
|  | `chart-map-chart` | `map-chart` |
|  | `chart-spark-chart` | `spark-chart` |
|  | `chart-stat-tile` | `stat-tile` |
|  | `chart-stat-tile-group` | `stat-tile-group` |
|  | `chart-tracker` | `tracker` |
|  | `code-code-block` | `code-block` |
|  | `code-code-editor` | `code-editor` |
|  | `code-log-view` | `log-viewer` |
|  | `code-log-view__content` | `log-viewer-content` |
|  | `code-log-view__footer` | `log-viewer-footer` |
|  | `code-log-view__header` | `log-viewer-header` |
|  | `code-log-view__steps` | `log-viewer-steps` |
|  | `code-trace` | `trace` |
|  | `content-accordion` | `accordion` |
|  | `content-accordion-content` | `accordion-content` |
|  | `content-accordion-item` | `accordion-item` |
|  | `content-accordion-trigger` | `accordion-trigger` |
|  | `content-avatar` | `avatar` |
|  | `content-badge` | `badge` |
|  | `content-brand` | `brand` |
|  | `content-browser-frame` | `browser-frame` |
|  | `content-card` | `card` |
|  | `content-card-pricing` | `pricing-card` |
|  | `content-currency` | `currency-amount` |
|  | `content-feature-list` | `plan-feature-list` |
|  | `content-help-panel` | `help-panel` |
|  | `content-help-panel-footer` | `help-panel-footer` |
|  | `content-help-panel-group` | `help-panel-group` |
|  | `content-help-panel-header` | `help-panel-header` |
|  | `content-hotspot` | `tutorial-panel-hotspot` |
|  | `content-illustration` | `illustration` |
|  | `content-item` | `item` |
|  | `content-item-group` | `item-group` |
|  | `content-item-list` | `item-list` |
|  | `content-item__actions` | `item-actions` |
|  | `content-item__content` | `item-content` |
|  | `content-item__description` | `item-description` |
|  | `content-item__footer` | `item-footer` |
|  | `content-item__header` | `item-header` |
|  | `content-item__media` | `item-media` |
|  | `content-item__separator` | `item-separator` |
|  | `content-item__title` | `item-title` |
|  | `content-kbd` | `kbd` |
|  | `content-key-value-list` | `key-value-list` |
|  | `content-key-value-list__group` | `key-value-list-group` |
|  | `content-key-value-list__item` | `key-value-list-item` |
|  | `content-logo` | `third-party-logo` |
|  | `content-network-map` | `network-map` |
|  | `content-overflow-count` | `overflow-count` |
|  | `content-overline` | `eyebrow` |
|  | `content-payment-brand` | `payment-brand` |
|  | `content-product-widget` | `console-mockup` |
|  | `content-qr-code` | `qr-code` |
|  | `content-severity-tag` | `severity-tag` |
|  | `content-shell-mockup` | `console-mockup-shell` |
|  | `content-shell-mockup-part` | `console-mockup-shell-item` |
|  | `content-status-code` | `status-code` |
|  | `content-tag` | `tag` |
|  | `content-timestamp` | `timestamp` |
|  | `content-tutorial-panel` | `tutorial-panel` |
|  | `content-tutorial-panel-task` | `tutorial-panel-task` |
|  | `content-tutorial-panel-tasks` | `tutorial-panel-tasks` |
|  | `data-card-list` | `card-list` |
|  | `data-collection-preferences` | `collection-preferences` |
|  | `data-data-grid` | `data-grid` |
|  | `data-data-table` | `data-table` |
|  | `data-filter-menu` | `filter-menu` |
|  | `data-filter-menu-chip-group` | `filter-menu-chip-group` |
|  | `data-flow` | `flow-diagram` |
|  | `data-flow__anchor` | `flow-diagram-anchor` |
|  | `data-flow__node` | `flow-diagram-node` |
|  | `data-flow__parallel` | `flow-diagram-group` |
|  | `data-pagination` | `pagination` |
|  | `data-pagination__button` | `pagination-button` |
|  | `data-pagination__info` | `pagination-description` |
|  | `data-pagination__page-size` | `pagination-page-size` |
|  | `data-property-filter` | `property-filter` |
|  | `data-table` | `table` |
|  | `data-table__body` | `table-body` |
|  | `data-table__caption` | `table-caption` |
|  | `data-table__cell` | `table-cell` |
|  | `data-table__cell-actions` | `resource-actions` |
|  | `data-table__cell-id` | `table-cell-id` |
|  | `data-table__cell-link` | `table-cell-link` |
|  | `data-table__cell-status` | `table-cell-status` |
|  | `data-table__cell-tags` | `table-cell-tags` |
|  | `data-table__cell-time` | `table-cell-time` |
|  | `data-table__export` | `table-export-button` |
|  | `data-table__filter` | `table-filter` |
|  | `data-table__footer` | `table-footer` |
|  | `data-table__head-cell` | `table-head-cell` |
|  | `data-table__header` | `table-header` |
|  | `data-table__live-button` | `table-live-button` |
|  | `data-table__refresh-button` | `table-refresh-button` |
|  | `data-table__row` | `table-row` |
|  | `data-table__search` | `table-search` |
|  | `data-table__sort-button` | `table-sort-button` |
|  | `data-table__toolbar-actions` | `table-toolbar` |
|  | `data-topology-diagram` | `flow-diagram` |
|  | `data-transfer-list` | `transfer-list` |
|  | `data-tree` | `tree` |
|  | `documentation-doc-accordion-group` | `doc-accordion-group` |
|  | `documentation-doc-accordion-item` | `doc-accordion` |
|  | `documentation-doc-agent-card` | `doc-agent-card` |
|  | `documentation-doc-call-to-action` | `doc-call-to-action` |
|  | `documentation-doc-callout` | `doc-callout` |
|  | `documentation-doc-card` | `doc-card` |
|  | `documentation-doc-card-group` | `doc-card-group` |
|  | `documentation-doc-code-group` | `doc-code-group` |
|  | `documentation-doc-frame` | `doc-frame` |
|  | `documentation-doc-heading` | `doc-heading` |
|  | `documentation-doc-hero` | `doc-hero` |
|  | `documentation-doc-item` | `doc-item` |
|  | `documentation-doc-layout` | `doc-layout` |
|  | `documentation-doc-markdown` | `doc-markdown` |
|  | `documentation-doc-on-this-page` | `doc-table-of-contents` |
|  | `documentation-doc-page-header` | `doc-page-header` |
|  | `documentation-doc-prev-next` | `doc-previous-next` |
|  | `documentation-doc-prompt` | `doc-prompt` |
|  | `documentation-doc-prose` | `doc-prose` |
|  | `documentation-doc-step` | `doc-steps-step` |
|  | `documentation-doc-steps` | `doc-steps` |
|  | `documentation-doc-tab` | `tabs-content` |
|  | `documentation-doc-tabs` | `tabs` |
|  | `doc-tab` | `tabs-content` |
|  | `doc-tabs` | `tabs` |
|  | `documentation-doc-update` | `doc-changelog-entry` |
|  | `feedback-alert` | `alert` |
|  | `feedback-empty-state` | `empty-state` |
|  | `feedback-error-boundary` | `error-boundary` |
|  | `feedback-outcome-mark` | `outcome-icon` |
|  | `feedback-progress` | `progress` |
|  | `feedback-skeleton` | `skeleton` |
|  | `feedback-status-indicator` | `status-indicator` |
|  | `feedback-toast` | `toast` |
|  | `feedback-toast__action` | `toast-action` |
|  | `feedback-toast__close` | `toast-close` |
|  | `feedback-toast__description` | `toast-description` |
|  | `feedback-toast__item` | `toast-item` |
|  | `feedback-toast__title` | `toast-title` |
|  | `feedback-upload-progress` | `upload-progress` |
|  | `input-attribute-editor` | `attribute-editor` |
|  | `input-checkbox` | `checkbox` |
|  | `input-chip` | `chip` |
|  | `input-combobox` | `combobox` |
|  | `input-date-picker` | `date-picker` |
|  | `input-date-picker__clear` | `date-picker-clear` |
|  | `input-date-range-picker` | `date-range-picker` |
|  | `input-field` | `field` |
|  | `input-field-content` | `field-content` |
|  | `input-field-description` | `field-description` |
|  | `input-field-error` | `field-error` |
|  | `input-field-group` | `field-group` |
|  | `input-field-label` | `field-label` |
|  | `input-field-legend` | `field-legend` |
|  | `input-field-separator` | `field-separator` |
|  | `input-field-set` | `field-set` |
|  | `input-field-title` | `field-title` |
|  | `input-file-dropzone` | `file-dropzone` |
|  | `input-file-token-group` | `file-token-group` |
|  | `input-helper-text` | `field-description` |
|  | `input-hint` | `hint` |
|  | `input-input` | `input` |
|  | `input-input-group` | `input-group` |
|  | `input-input-group-addon` | `input-group-addon` |
|  | `input-input-group-input` | `input-group-input` |
|  | `input-multi-select` | `multi-select` |
|  | `input-number-input` | `number-input` |
|  | `input-otp-input` | `otp-input` |
|  | `input-password-input` | `password-input` |
|  | `input-password-requirements` | `password-requirements` |
|  | `input-phone-input` | `phone-input` |
|  | `input-radio-group` | `radio-group` |
|  | `input-radio-group__item` | `radio-group-item` |
|  | `input-schema-form` | `schema-form` |
|  | `input-select` | `select` |
|  | `input-select-content` | `select-content` |
|  | `input-select-group` | `select-group` |
|  | `input-select-item` | `select-item` |
|  | `input-select-trigger` | `select-trigger` |
|  | `input-slider` | `slider` |
|  | `input-switch` | `switch` |
|  | `input-tag-editor` | `tag-editor` |
|  | `input-textarea` | `textarea` |
|  | `input-theme-switcher` | `theme-switcher` |
|  | `layout-app-layout` | `app-layout` |
|  | `layout-board` | `dashboard-grid` |
|  | `layout-board__item` | `dashboard-grid-item` |
|  | `layout-console-layout` | `console-layout` |
|  | `layout-footer` | `footer` |
|  | `layout-footer__column` | `footer-column` |
|  | `layout-footer__link` | `footer-link` |
|  | `layout-frame-box` | `registration-frame` |
|  | `layout-global-header` | `app-header` |
|  | `layout-global-header__brand` | `app-header-brand` |
|  | `layout-global-header__center` | `app-header-center` |
|  | `layout-global-header__container` | `app-header-container` |
|  | `layout-global-header__end` | `app-header-end` |
|  | `layout-global-header__start` | `app-header-start` |
|  | `layout-page-header` | `page-header` |
|  | `layout-resizable` | `resizable` |
|  | `layout-resizable__handle` | `resizable-handle` |
|  | `layout-resizable__pane` | `resizable-pane` |
|  | `layout-save-bar` | `save-bar` |
|  | `layout-scroll-area` | `scroll-area` |
|  | `layout-section-header` | `subheader` |
|  | `layout-separator` | `separator` |
|  | `layout-setting-row` | `settings-row` |
|  | `layout-settings-section` | `settings-group` |
|  | `layout-sidebar` | `sidebar` |
|  | `layout-sidebar__footer-region` | `sidebar-footer` |
|  | `layout-sidebar__header-region` | `sidebar-header` |
|  | `layout-site-layout` | `site-layout` |
|  | `marketing-band-stack` | `split-stack` |
|  | `marketing-banner-art` | `backdrop` |
|  | `marketing-bento-grid` | `bento-grid` |
|  | `marketing-bento-grid-cell` | `bento-grid-cell` |
|  | `marketing-big-numbers` | `stats` |
|  | `marketing-call-to-action` | `call-to-action` |
|  | `marketing-card-grid` | `card-grid` |
|  | `marketing-card-grid-cell` | `card-grid-cell` |
|  | `marketing-carousel` | `carousel` |
|  | `marketing-carousel-item` | `carousel-item` |
|  | `marketing-carousel-next` | `carousel-next` |
|  | `marketing-carousel-previous` | `carousel-previous` |
|  | `marketing-column-navigation` | `link-directory` |
|  | `marketing-column-navigation-column` | `link-directory-column` |
|  | `marketing-column-navigation-item` | `link-directory-item` |
|  | `marketing-diagram` | `diagram` |
|  | `marketing-diagram__layout` | `diagram-layout` |
|  | `marketing-diagram__node` | `diagram-node` |
|  | `marketing-embed` | `embed` |
|  | `marketing-faq` | `faq` |
|  | `marketing-hero` | `hero` |
|  | `marketing-hero-title` | `hero-title` |
|  | `marketing-logo-wall` | `logo-wall` |
|  | `marketing-media-split` | `media-split` |
|  | `marketing-media-tabs` | `media-tabs` |
|  | `marketing-media-tile` | `media-tile` |
|  | `marketing-quote` | `quote` |
|  | `marketing-quote-tabs` | `quote-tabs` |
|  | `marketing-section-container` | `container` |
|  | `marketing-section-gap` | `spacer` |
|  | `marketing-section-module` | `module` |
|  | `marketing-section-title` | `module-header` |
|  | `marketing-site-page` | `site-page` |
|  | `marketing-sticky-stack` | `media-scroll` |
|  | `marketing-texture-material` | `texture` |
|  | `marketing-ticker` | `marquee` |
|  | `marketing-topic` | `feature-item` |
|  | `navigation-breadcrumb` | `breadcrumb` |
|  | `navigation-breadcrumb-item` | `breadcrumb-item` |
|  | `navigation-breadcrumb-list` | `breadcrumb-list` |
|  | `navigation-breadcrumb-separator` | `breadcrumb-separator` |
|  | `navigation-context-menu` | `context-menu` |
|  | `navigation-context-menu__trigger` | `context-menu-trigger` |
|  | `navigation-dropdown-menu` | `dropdown-menu` |
|  | `navigation-dropdown-menu__group` | `dropdown-menu-group` |
|  | `navigation-dropdown-menu__option` | `dropdown-menu-item` |
|  | `navigation-dropdown-menu__sub` | `dropdown-menu-sub` |
|  | `navigation-dropdown-menu__sub-panel` | `dropdown-menu-sub-content` |
|  | `navigation-dropdown-menu__sub-trigger` | `dropdown-menu-sub-trigger` |
|  | `navigation-dropdown-menu__trigger` | `dropdown-menu-trigger` |
|  | `navigation-link` | `link` |
|  | `navigation-navigation-menu` | `navigation-menu` |
|  | `navigation-navigation-menu__arrow` | `navigation-menu-arrow` |
|  | `navigation-navigation-menu__backdrop` | `navigation-menu-backdrop` |
|  | `navigation-navigation-menu__content` | `navigation-menu-content` |
|  | `navigation-navigation-menu__item` | `navigation-menu-item` |
|  | `navigation-navigation-menu__list` | `navigation-menu-list` |
|  | `navigation-navigation-menu__popup` | `navigation-menu-viewport` |
|  | `navigation-navigation-menu__portal` | `navigation-menu-portal` |
|  | `navigation-navigation-menu__positioner` | `navigation-menu-positioner` |
|  | `navigation-navigation-menu__trigger` | `navigation-menu-trigger` |
|  | `navigation-navigation-menu__viewport` | `navigation-menu-viewport-frame` |
|  | `navigation-page-tabs` | `page-tabs` |
|  | `navigation-sidebar-menu` | `sidebar-menu` |
|  | `navigation-sidebar-menu-back` | `sidebar-menu-back` |
|  | `navigation-sidebar-menu-group` | `sidebar-menu-group` |
|  | `navigation-sidebar-menu-item` | `sidebar-menu-item` |
|  | `navigation-sidebar-menu-sub` | `sidebar-menu-sub` |
|  | `navigation-sidebar-menu-sub-content` | `sidebar-menu-sub-content` |
|  | `navigation-sidebar-menu-sub-trigger` | `sidebar-menu-sub-trigger` |
|  | `navigation-stepper` | `stepper` |
|  | `navigation-stepper-step` | `stepper-step` |
|  | `navigation-tabs` | `tabs` |
|  | `navigation-tabs-trigger` | `tabs-trigger` |
|  | `navigation-tabs__list` | `tabs-list` |
|  | `navigation-tabs__panel` | `tabs-content` |
|  | `navigation-wizard` | `wizard` |
|  | `navigation-wizard-step` | `wizard-step` |
|  | `overlay-command` | `command` |
|  | `overlay-command__empty` | `command-empty` |
|  | `overlay-command__group` | `command-group` |
|  | `overlay-command__input` | `command-input` |
|  | `overlay-command__item` | `command-item` |
|  | `overlay-command__list` | `command-list` |
|  | `overlay-command__page` | `command-page` |
|  | `overlay-command__separator` | `command-separator` |
|  | `overlay-confirm-dialog` | `confirm-dialog` |
|  | `overlay-dialog` | `dialog` |
|  | `overlay-dialog__description` | `dialog-description` |
|  | `overlay-dialog__panel` | `dialog-content` |
|  | `overlay-dialog__panel-shell` | `dialog-content__panel-shell` |
|  | `overlay-dialog__title` | `dialog-title` |
|  | `overlay-dialog__trigger` | `dialog-trigger` |
|  | `overlay-drawer` | `drawer` |
|  | `overlay-drawer__description` | `drawer-description` |
|  | `overlay-drawer__panel` | `drawer-content` |
|  | `overlay-drawer__panel-shell` | `drawer-content__panel-shell` |
|  | `overlay-drawer__title` | `drawer-title` |
|  | `overlay-drawer__trigger` | `drawer-trigger` |
|  | `overlay-hover-card` | `hover-card` |
|  | `overlay-hover-card__content` | `hover-card-content` |
|  | `overlay-hover-card__trigger` | `hover-card-trigger` |
|  | `overlay-panel` | `panel` |
|  | `overlay-panel__content` | `panel-body` |
|  | `overlay-panel__footer` | `panel-footer` |
|  | `overlay-panel__header` | `panel-header` |
|  | `overlay-panel__scroll` | `panel-body` |
|  | `overlay-popover` | `popover` |
|  | `overlay-popover__body` | `popover-content__body` |
|  | `overlay-popover__panel` | `popover-content` |
|  | `overlay-popover__close` | `popover-close` |
|  | `overlay-popover__description` | `popover-description` |
|  | `overlay-popover__footer` | `popover-footer` |
|  | `overlay-popover__header` | `popover-header` |
|  | `overlay-popover__title` | `popover-title` |
|  | `overlay-popover__trigger` | `popover-trigger` |
|  | `overlay-tooltip` | `tooltip` |
|  | `sections-architecture-tabs` | `architecture-tabs-section` |
|  | `sections-article-body` | `article-body-section` |
|  | `sections-article-cards` | `article-cards-section` |
|  | `sections-article-highlight` | `article-highlight-section` |
|  | `sections-article-index` | `article-index-section` |
|  | `sections-capability-grid` | `capability-grid-section` |
|  | `sections-card-carousel` | `card-carousel-section` |
|  | `sections-cli-terminal` | `cli-terminal-section` |
|  | `sections-client-mosaic` | `client-mosaic-section` |
|  | `sections-client-mosaic-columns` | `client-story-columns-section` |
|  | `sections-client-quotes` | `client-quotes-section` |
|  | `sections-closing-call-to-action` | `closing-call-to-action-section` |
|  | `sections-closing-call-to-action-audiences` | `closing-call-to-action-section-audiences` |
|  | `sections-closing-call-to-action-newsletter` | `newsletter-section` |
|  | `sections-compare-plans` | `plan-comparison-section` |
|  | `sections-comparison-table` | `competitor-comparison-section` |
|  | `sections-compliance-badges` | `compliance-logos-section` |
|  | `sections-console-panel` | `console-showcase-section` |
|  | `sections-contact-hub` | `contact-hub-section` |
|  | `sections-faq-section` | `faq-section` |
|  | `sections-feature-scroll` | `feature-scroll-section` |
|  | `sections-feature-tabs` | `feature-tabs-section` |
|  | `sections-feature-tiles` | `feature-tiles-section` |
|  | `sections-feature-widgets` | `feature-widgets-section` |
|  | `sections-hero-band` | `hero-section` |
|  | `sections-hero-form` | `hero-form-section` |
|  | `sections-hero-form-select` | `hero-form-section-select` |
|  | `sections-investor-marks` | `investor-marks-section` |
|  | `sections-job-posting` | `job-posting-section` |
|  | `sections-listing-browser` | `listing-index-section` |
|  | `sections-listing-table` | `listing-table-section` |
|  | `sections-logo-wall-quote` | `logo-wall-section` |
|  | `sections-media-split-band` | `media-split-section` |
|  | `sections-media-split-stack` | `media-split-stack-section` |
|  | `sections-network-section` | `network-section` |
|  | `sections-photo-marquee` | `photo-marquee-section` |
|  | `sections-platform-directory` | `platform-directory-section` |
|  | `sections-pricing-plans` | `pricing-plans-section` |
|  | `sections-process-scroll` | `process-scroll-section` |
|  | `sections-recognition-marquee` | `recognition-marquee-section` |
|  | `sections-section-command` | `copy-command-section` |
|  | `sections-site-footer` | `site-footer-section` |
|  | `sections-site-nav` | `site-header-section` |
|  | `sections-connectors-band` | `connectors-section` |
|  | `sections-step-grid` | `steps-list-section` |
|  | `sections-stats-band` | `stats-section` |
|  | `sections-story-library` | `story-index-section` |
|  | `sections-subject-library` | `subject-grid-section` |
|  | `sections-template-gallery` | `template-gallery-section` |
|  | `sections-use-cases` | `customer-use-cases-section` |
|  | `utils-spinner` | `spinner` |
|  | `utils-webkit-provider` | `config-provider` |
|  | `doc-on-this-page` | `doc-table-of-contents` |
|  | `sticky-stack` | `media-scroll` |
|  | `flow-diagram-parallel` | `flow-diagram-group` |
|  | `topology-diagram` | `flow-diagram` |

## Icon classes

`v6-icons.json`, 442 entries.

| Where | Old | New |
| --- | --- | --- |
| base | `ai` | `az` |
| base | `ai-cor` | `az-color` |
| base | `ai-color` | `az-color` |
| azionicons | `ai-times` | `az-x` |
| azionicons | `ai-times-circle` | `az-circle-x` |
| azionicons | `ai-bars` | `az-menu` |
| azionicons | `ai-cog` | `az-settings` |
| azionicons | `ai-th-large` | `az-layout-grid` |
| azionicons | `ai-objects-column` | `az-layout-grid` |
| azionicons | `ai-file-o` | `az-file` |
| azionicons | `ai-file-edit` | `az-file-pen` |
| azionicons | `ai-ellipsis-h` | `az-ellipsis` |
| azionicons | `ai-ellipsis-v` | `az-ellipsis-vertical` |
| azionicons | `ai-arrows-h` | `az-move-horizontal` |
| azionicons | `ai-arrows-v` | `az-move-vertical` |
| azionicons | `ai-arrows-alt` | `az-move` |
| azionicons | `ai-sliders-h` | `az-sliders-horizontal` |
| azionicons | `ai-sliders-v` | `az-sliders-vertical` |
| azionicons | `ai-share-alt` | `az-share` |
| azionicons | `ai-filter-alt` | `az-filter` |
| azionicons | `ai-filter-slash` | `az-filter-off` |
| azionicons | `ai-directions-alt` | `az-signpost` |
| azionicons | `ai-sort-alt` | `az-sort` |
| azionicons | `ai-sort-alt-slash` | `az-sort-off` |
| azionicons | `ai-sort-up` | `az-arrow-up` |
| azionicons | `ai-sort-down` | `az-arrow-down` |
| azionicons | `ai-sort-alpha-down` | `az-arrow-down-a-z` |
| azionicons | `ai-sort-alpha-down-alt` | `az-arrow-down-z-a` |
| azionicons | `ai-sort-alpha-up` | `az-arrow-up-a-z` |
| azionicons | `ai-sort-alpha-up-alt` | `az-arrow-up-z-a` |
| azionicons | `ai-sort-numeric-down` | `az-arrow-down-0-1` |
| azionicons | `ai-sort-numeric-down-alt` | `az-arrow-down-1-0` |
| azionicons | `ai-sort-numeric-up` | `az-arrow-up-0-1` |
| azionicons | `ai-sort-numeric-up-alt` | `az-arrow-up-1-0` |
| azionicons | `ai-sort-amount-down` | `az-arrow-down-wide-narrow` |
| azionicons | `ai-sort-amount-down-alt` | `az-arrow-down-narrow-wide` |
| azionicons | `ai-sort-amount-up` | `az-arrow-up-wide-narrow` |
| azionicons | `ai-sort-amount-up-alt` | `az-arrow-up-narrow-wide` |
| azionicons | `ai-step-backward-alt` | `az-skip-back` |
| azionicons | `ai-step-forward-alt` | `az-skip-forward` |
| azionicons | `ai-step-backward` | `az-step-back` |
| azionicons | `ai-angle-down` | `az-chevron-down` |
| azionicons | `ai-angle-up` | `az-chevron-up` |
| azionicons | `ai-angle-left` | `az-chevron-left` |
| azionicons | `ai-angle-right` | `az-chevron-right` |
| azionicons | `ai-angle-double-down` | `az-chevrons-down` |
| azionicons | `ai-angle-double-up` | `az-chevrons-up` |
| azionicons | `ai-angle-double-left` | `az-chevrons-left` |
| azionicons | `ai-angle-double-right` | `az-chevrons-right` |
| azionicons | `ai-chevron-circle-down` | `az-circle-chevron-down` |
| azionicons | `ai-chevron-circle-up` | `az-circle-chevron-up` |
| azionicons | `ai-chevron-circle-left` | `az-circle-chevron-left` |
| azionicons | `ai-chevron-circle-right` | `az-circle-chevron-right` |
| azionicons | `ai-arrow-circle-down` | `az-circle-arrow-down` |
| azionicons | `ai-arrow-circle-up` | `az-circle-arrow-up` |
| azionicons | `ai-arrow-circle-left` | `az-circle-arrow-left` |
| azionicons | `ai-arrow-circle-right` | `az-circle-arrow-right` |
| azionicons | `ai-arrow-right-arrow-left` | `az-arrow-right-left` |
| azionicons | `ai-exclamation-triangle` | `az-triangle-alert` |
| azionicons | `ai-exclamation-circle` | `az-circle-alert` |
| azionicons | `ai-info-circle` | `az-circle-info` |
| azionicons | `ai-question-circle` | `az-circle-help` |
| azionicons | `ai-check-circle` | `az-circle-check` |
| azionicons | `ai-check-square` | `az-square-check` |
| azionicons | `ai-plus-circle` | `az-circle-plus` |
| azionicons | `ai-pause-circle` | `az-circle-pause` |
| azionicons | `ai-play-circle` | `az-circle-play` |
| azionicons | `ai-stop-circle` | `az-circle-stop` |
| azionicons | `ai-map-marker` | `az-map-pin` |
| azionicons | `ai-sign-in` | `az-log-in` |
| azionicons | `ai-sign-out` | `az-log-out` |
| azionicons | `ai-pen-to-square` | `az-square-pen` |
| azionicons | `ai-user-edit` | `az-user-pen` |
| azionicons | `ai-arrow-down-left-and-arrow-up-right-to-center` | `az-minimize` |
| azionicons | `ai-arrow-up-right-and-arrow-down-left-from-center` | `az-maximize` |
| azionicons | `ai-eye-slash` | `az-eye-off` |
| azionicons | `ai-bell-slash` | `az-bell-off` |
| azionicons | `ai-search-plus` | `az-zoom-in` |
| azionicons | `ai-search-minus` | `az-zoom-out` |
| azionicons | `ai-calendar-times` | `az-calendar-x` |
| azionicons | `ai-thumbtack` | `az-pin` |
| azionicons | `ai-hashtag` | `az-hash` |
| azionicons | `ai-envelope` | `az-mail` |
| azionicons | `ai-branch` | `az-git-branch` |
| azionicons | `ai-clone` | `az-copy` |
| azionicons | `ai-unlock` | `az-lock-open` |
| azionicons | `ai-pratices-review` | `az-practices-review` |
| azionicons | `ai-scizors` | `az-scissors` |
| azionicons | `ai-open` | `az-openai` |
| azionicons | `ai-next` | `az-nextjs` |
| azionicons | `ai-mcp-logo` | `az-mcp` |
| azionicons | `ai-x` | `az-x-brand` |
| azionicons | `ai-app-accelerator` | `az-application-accelerator` |
| azionicons | `ai-column` | `az-columns-3` |
| azionicons | `ai-datasheet` | `az-sheet` |
| azionicons | `ai-digital-certificates` | `az-verified` |
| azionicons | `ai-edge-ai` | `az-ai-inference` |
| azionicons | `ai-edge-application` | `az-applications` |
| azionicons | `ai-edge-connectors` | `az-connectors` |
| azionicons | `ai-edge-firewall` | `az-firewall` |
| azionicons | `ai-edge-functions` | `az-functions` |
| azionicons | `ai-edge-kv` | `az-kv-store` |
| azionicons | `ai-edge-sql` | `az-sql-database` |
| azionicons | `ai-edge-storage` | `az-object-storage` |
| azionicons | `ai-edge-orchestrator` | `az-orchestrator` |
| azionicons | `ai-lora` | `az-lora-fine-tune` |
| azionicons | `ai-eject` | `az-arrow-up-from-line` |
| azionicons | `ai-fast-backward` | `az-skip-back` |
| azionicons | `ai-fast-forward` | `az-skip-forward` |
| azionicons | `ai-gateway` | `az-route` |
| azionicons | `ai-instructor` | `az-graduation-cap` |
| azionicons | `ai-store` | `az-store-pillar` |
| azionicons | `ai-waf-rules` | `az-waf` |
| azionicons | `ai-origin-accelerator` | `az-application-accelerator` |
| azionicons | `ai-ai-pillar` | `az-sparkles` |
| azionicons | `ai-window-maximize` | `az-app-window` |
| azionicons | `ai-abuse-prevention` | `az-application-security` |
| azionicons | `ai-adaptive-security` | `az-application-security` |
| azionicons | `ai-sase` | `az-application-security` |
| azionicons | `ai-content-delivery` | `az-performance-and-reliability` |
| color | `ai-open` | `az-openai` |
| color | `ai-next` | `az-nextjs` |
| color | `ai-js` | `az-javascript` |
| color | `ai-ts` | `az-typescript` |
| color | `ai-azuredevops` | `az-azure-devops` |
| color | `ai-x` | `az-x-brand` |
| primeicons | `pi-address-book` | `az-address-book` |
| primeicons | `pi-align-center` | `az-align-center` |
| primeicons | `pi-align-justify` | `az-align-justify` |
| primeicons | `pi-align-left` | `az-align-left` |
| primeicons | `pi-align-right` | `az-align-right` |
| primeicons | `pi-amazon` | (removed) |
| primeicons | `pi-android` | (removed) |
| primeicons | `pi-angle-double-down` | `az-chevrons-down` |
| primeicons | `pi-angle-double-left` | `az-chevrons-left` |
| primeicons | `pi-angle-double-right` | `az-chevrons-right` |
| primeicons | `pi-angle-double-up` | `az-chevrons-up` |
| primeicons | `pi-angle-down` | `az-chevron-down` |
| primeicons | `pi-angle-left` | `az-chevron-left` |
| primeicons | `pi-angle-right` | `az-chevron-right` |
| primeicons | `pi-angle-up` | `az-chevron-up` |
| primeicons | `pi-apple` | (removed) |
| primeicons | `pi-arrow-circle-down` | `az-circle-arrow-down` |
| primeicons | `pi-arrow-circle-left` | `az-circle-arrow-left` |
| primeicons | `pi-arrow-circle-right` | `az-circle-arrow-right` |
| primeicons | `pi-arrow-circle-up` | `az-circle-arrow-up` |
| primeicons | `pi-arrow-down` | `az-arrow-down` |
| primeicons | `pi-arrow-down-left` | `az-arrow-down-left` |
| primeicons | `pi-arrow-down-left-and-arrow-up-right-to-center` | `az-minimize` |
| primeicons | `pi-arrow-down-right` | `az-arrow-down-right` |
| primeicons | `pi-arrow-left` | `az-arrow-left` |
| primeicons | `pi-arrow-right` | `az-arrow-right` |
| primeicons | `pi-arrow-right-arrow-left` | `az-arrow-right-left` |
| primeicons | `pi-arrow-up` | `az-arrow-up` |
| primeicons | `pi-arrow-up-left` | `az-arrow-up-left` |
| primeicons | `pi-arrow-up-right` | `az-arrow-up-right` |
| primeicons | `pi-arrow-up-right-and-arrow-down-left-from-center` | `az-maximize` |
| primeicons | `pi-arrows-alt` | `az-move` |
| primeicons | `pi-arrows-h` | `az-move-horizontal` |
| primeicons | `pi-arrows-v` | `az-move-vertical` |
| primeicons | `pi-asterisk` | `az-asterisk` |
| primeicons | `pi-at` | `az-at` |
| primeicons | `pi-backward` | `az-backward` |
| primeicons | `pi-ban` | `az-ban` |
| primeicons | `pi-barcode` | `az-barcode` |
| primeicons | `pi-bars` | `az-menu` |
| primeicons | `pi-bell` | `az-bell` |
| primeicons | `pi-bell-slash` | `az-bell-off` |
| primeicons | `pi-bitcoin` | (removed) |
| primeicons | `pi-bolt` | `az-bolt` |
| primeicons | `pi-book` | `az-book` |
| primeicons | `pi-bookmark` | `az-bookmark` |
| primeicons | `pi-bookmark-fill` | `az-bookmark-fill` |
| primeicons | `pi-box` | `az-box` |
| primeicons | `pi-briefcase` | `az-briefcase` |
| primeicons | `pi-building` | `az-building` |
| primeicons | `pi-building-columns` | `az-building-columns` |
| primeicons | `pi-bullseye` | `az-bullseye` |
| primeicons | `pi-calculator` | `az-calculator` |
| primeicons | `pi-calendar` | `az-calendar` |
| primeicons | `pi-calendar-clock` | `az-calendar-clock` |
| primeicons | `pi-calendar-minus` | `az-calendar-minus` |
| primeicons | `pi-calendar-plus` | `az-calendar-plus` |
| primeicons | `pi-calendar-times` | `az-calendar-x` |
| primeicons | `pi-camera` | `az-camera` |
| primeicons | `pi-car` | `az-car` |
| primeicons | `pi-caret-down` | `az-caret-down` |
| primeicons | `pi-caret-left` | `az-caret-left` |
| primeicons | `pi-caret-right` | `az-caret-right` |
| primeicons | `pi-caret-up` | `az-caret-up` |
| primeicons | `pi-cart-arrow-down` | `az-cart-arrow-down` |
| primeicons | `pi-cart-minus` | `az-cart-minus` |
| primeicons | `pi-cart-plus` | `az-cart-plus` |
| primeicons | `pi-chart-bar` | `az-chart-bar` |
| primeicons | `pi-chart-line` | `az-chart-line` |
| primeicons | `pi-chart-pie` | `az-chart-pie` |
| primeicons | `pi-chart-scatter` | `az-chart-scatter` |
| primeicons | `pi-check` | `az-check` |
| primeicons | `pi-check-circle` | `az-circle-check` |
| primeicons | `pi-check-square` | `az-square-check` |
| primeicons | `pi-chevron-circle-down` | `az-circle-chevron-down` |
| primeicons | `pi-chevron-circle-left` | `az-circle-chevron-left` |
| primeicons | `pi-chevron-circle-right` | `az-circle-chevron-right` |
| primeicons | `pi-chevron-circle-up` | `az-circle-chevron-up` |
| primeicons | `pi-chevron-down` | `az-chevron-down` |
| primeicons | `pi-chevron-left` | `az-chevron-left` |
| primeicons | `pi-chevron-right` | `az-chevron-right` |
| primeicons | `pi-chevron-up` | `az-chevron-up` |
| primeicons | `pi-circle` | `az-circle` |
| primeicons | `pi-circle-fill` | `az-circle-fill` |
| primeicons | `pi-circle-off` | `az-circle-off` |
| primeicons | `pi-circle-on` | `az-circle-on` |
| primeicons | `pi-claude` | `az-claude` |
| primeicons | `pi-clipboard` | `az-clipboard` |
| primeicons | `pi-clock` | `az-clock` |
| primeicons | `pi-clone` | `az-copy` |
| primeicons | `pi-cloud` | `az-cloud` |
| primeicons | `pi-cloud-download` | `az-cloud-download` |
| primeicons | `pi-cloud-upload` | `az-cloud-upload` |
| primeicons | `pi-code` | `az-code` |
| primeicons | `pi-cog` | `az-settings` |
| primeicons | `pi-comment` | `az-comment` |
| primeicons | `pi-comments` | `az-comments` |
| primeicons | `pi-compass` | `az-compass` |
| primeicons | `pi-copy` | `az-copy` |
| primeicons | `pi-credit-card` | `az-credit-card` |
| primeicons | `pi-crown` | `az-crown` |
| primeicons | `pi-database` | `az-database` |
| primeicons | `pi-delete-left` | `az-delete-left` |
| primeicons | `pi-desktop` | `az-desktop` |
| primeicons | `pi-directions` | `az-directions` |
| primeicons | `pi-directions-alt` | `az-signpost` |
| primeicons | `pi-discord` | `az-discord` |
| primeicons | `pi-dollar` | `az-dollar` |
| primeicons | `pi-download` | `az-download` |
| primeicons | `pi-eject` | `az-arrow-up-from-line` |
| primeicons | `pi-ellipsis-h` | `az-ellipsis` |
| primeicons | `pi-ellipsis-v` | `az-ellipsis-vertical` |
| primeicons | `pi-envelope` | `az-mail` |
| primeicons | `pi-equals` | `az-equals` |
| primeicons | `pi-eraser` | `az-eraser` |
| primeicons | `pi-ethereum` | (removed) |
| primeicons | `pi-euro` | `az-euro` |
| primeicons | `pi-exclamation-circle` | `az-circle-alert` |
| primeicons | `pi-exclamation-triangle` | `az-triangle-alert` |
| primeicons | `pi-expand` | `az-expand` |
| primeicons | `pi-external-link` | `az-external-link` |
| primeicons | `pi-eye` | `az-eye` |
| primeicons | `pi-eye-slash` | `az-eye-off` |
| primeicons | `pi-face-smile` | `az-face-smile` |
| primeicons | `pi-facebook` | `az-facebook` |
| primeicons | `pi-fast-backward` | `az-skip-back` |
| primeicons | `pi-fast-forward` | `az-skip-forward` |
| primeicons | `pi-file` | `az-file` |
| primeicons | `pi-file-arrow-up` | `az-file-arrow-up` |
| primeicons | `pi-file-check` | `az-file-check` |
| primeicons | `pi-file-edit` | `az-file-pen` |
| primeicons | `pi-file-excel` | `az-file-excel` |
| primeicons | `pi-file-export` | `az-file-export` |
| primeicons | `pi-file-import` | `az-file-import` |
| primeicons | `pi-file-o` | `az-file` |
| primeicons | `pi-file-pdf` | `az-file-pdf` |
| primeicons | `pi-file-plus` | `az-file-plus` |
| primeicons | `pi-file-word` | `az-file-word` |
| primeicons | `pi-filter` | `az-filter` |
| primeicons | `pi-filter-fill` | `az-filter-fill` |
| primeicons | `pi-filter-slash` | `az-filter-off` |
| primeicons | `pi-flag` | `az-flag` |
| primeicons | `pi-flag-fill` | `az-flag-fill` |
| primeicons | `pi-folder` | `az-folder` |
| primeicons | `pi-folder-open` | `az-folder-open` |
| primeicons | `pi-folder-plus` | `az-folder-plus` |
| primeicons | `pi-forward` | `az-forward` |
| primeicons | `pi-gauge` | `az-gauge` |
| primeicons | `pi-gemini` | `az-gemini` |
| primeicons | `pi-gift` | `az-gift` |
| primeicons | `pi-github` | `az-github` |
| primeicons | `pi-globe` | `az-globe` |
| primeicons | `pi-google` | `az-google` |
| primeicons | `pi-graduation-cap` | `az-graduation-cap` |
| primeicons | `pi-hammer` | `az-hammer` |
| primeicons | `pi-hashtag` | `az-hash` |
| primeicons | `pi-headphones` | `az-headphones` |
| primeicons | `pi-heart` | `az-heart` |
| primeicons | `pi-heart-fill` | `az-heart-fill` |
| primeicons | `pi-history` | `az-history` |
| primeicons | `pi-home` | `az-home` |
| primeicons | `pi-hourglass` | `az-hourglass` |
| primeicons | `pi-id-card` | `az-id-card` |
| primeicons | `pi-image` | `az-image` |
| primeicons | `pi-images` | `az-images` |
| primeicons | `pi-inbox` | `az-inbox` |
| primeicons | `pi-indian-rupee` | `az-indian-rupee` |
| primeicons | `pi-info` | `az-info` |
| primeicons | `pi-info-circle` | `az-circle-info` |
| primeicons | `pi-instagram` | `az-instagram` |
| primeicons | `pi-key` | `az-key` |
| primeicons | `pi-language` | `az-language` |
| primeicons | `pi-lightbulb` | `az-lightbulb` |
| primeicons | `pi-link` | `az-link` |
| primeicons | `pi-linkedin` | `az-linkedin` |
| primeicons | `pi-list` | `az-list` |
| primeicons | `pi-list-check` | `az-list-check` |
| primeicons | `pi-lock` | `az-lock` |
| primeicons | `pi-lock-open` | `az-lock-open` |
| primeicons | `pi-map` | `az-map` |
| primeicons | `pi-map-marker` | `az-map-pin` |
| primeicons | `pi-mars` | `az-mars` |
| primeicons | `pi-megaphone` | `az-megaphone` |
| primeicons | `pi-microchip` | `az-microchip` |
| primeicons | `pi-microchip-ai` | `az-microchip-ai` |
| primeicons | `pi-microphone` | `az-microphone` |
| primeicons | `pi-microsoft` | (removed) |
| primeicons | `pi-minus` | `az-minus` |
| primeicons | `pi-minus-circle` | `az-circle-minus` |
| primeicons | `pi-mobile` | `az-mobile` |
| primeicons | `pi-money-bill` | `az-money-bill` |
| primeicons | `pi-moon` | `az-moon` |
| primeicons | `pi-objects-column` | `az-layout-grid` |
| primeicons | `pi-palette` | `az-palette` |
| primeicons | `pi-paperclip` | `az-paperclip` |
| primeicons | `pi-pause` | `az-pause` |
| primeicons | `pi-pause-circle` | `az-circle-pause` |
| primeicons | `pi-paypal` | (removed) |
| primeicons | `pi-pen-to-square` | `az-square-pen` |
| primeicons | `pi-pencil` | `az-pencil` |
| primeicons | `pi-percentage` | `az-percentage` |
| primeicons | `pi-phone` | `az-phone` |
| primeicons | `pi-pinterest` | (removed) |
| primeicons | `pi-play` | `az-play` |
| primeicons | `pi-play-circle` | `az-circle-play` |
| primeicons | `pi-plus` | `az-plus` |
| primeicons | `pi-plus-circle` | `az-circle-plus` |
| primeicons | `pi-pound` | `az-pound` |
| primeicons | `pi-power-off` | `az-power-off` |
| primeicons | `pi-prime` | (removed) |
| primeicons | `pi-print` | `az-print` |
| primeicons | `pi-qrcode` | `az-qrcode` |
| primeicons | `pi-question` | `az-question` |
| primeicons | `pi-question-circle` | `az-circle-help` |
| primeicons | `pi-receipt` | `az-receipt` |
| primeicons | `pi-reddit` | `az-reddit` |
| primeicons | `pi-refresh` | `az-refresh` |
| primeicons | `pi-replay` | `az-replay` |
| primeicons | `pi-reply` | `az-reply` |
| primeicons | `pi-save` | `az-save` |
| primeicons | `pi-search` | `az-search` |
| primeicons | `pi-search-minus` | `az-zoom-out` |
| primeicons | `pi-search-plus` | `az-zoom-in` |
| primeicons | `pi-send` | `az-send` |
| primeicons | `pi-server` | `az-server` |
| primeicons | `pi-share-alt` | `az-share` |
| primeicons | `pi-shield` | `az-shield` |
| primeicons | `pi-shop` | `az-shop` |
| primeicons | `pi-shopping-bag` | `az-shopping-bag` |
| primeicons | `pi-shopping-cart` | `az-shopping-cart` |
| primeicons | `pi-sign-in` | `az-log-in` |
| primeicons | `pi-sign-out` | `az-log-out` |
| primeicons | `pi-sitemap` | `az-sitemap` |
| primeicons | `pi-slack` | `az-slack` |
| primeicons | `pi-sliders-h` | `az-sliders-horizontal` |
| primeicons | `pi-sliders-v` | `az-sliders-vertical` |
| primeicons | `pi-sort` | `az-sort` |
| primeicons | `pi-sort-alpha-down` | `az-arrow-down-a-z` |
| primeicons | `pi-sort-alpha-down-alt` | `az-arrow-down-z-a` |
| primeicons | `pi-sort-alpha-up` | `az-arrow-up-a-z` |
| primeicons | `pi-sort-alpha-up-alt` | `az-arrow-up-z-a` |
| primeicons | `pi-sort-alt` | `az-sort` |
| primeicons | `pi-sort-alt-slash` | `az-sort-off` |
| primeicons | `pi-sort-amount-down` | `az-arrow-down-wide-narrow` |
| primeicons | `pi-sort-amount-down-alt` | `az-arrow-down-narrow-wide` |
| primeicons | `pi-sort-amount-up` | `az-arrow-up-wide-narrow` |
| primeicons | `pi-sort-amount-up-alt` | `az-arrow-up-narrow-wide` |
| primeicons | `pi-sort-down` | `az-arrow-down` |
| primeicons | `pi-sort-down-fill` | `az-sort-down-fill` |
| primeicons | `pi-sort-numeric-down` | `az-arrow-down-0-1` |
| primeicons | `pi-sort-numeric-down-alt` | `az-arrow-down-1-0` |
| primeicons | `pi-sort-numeric-up` | `az-arrow-up-0-1` |
| primeicons | `pi-sort-numeric-up-alt` | `az-arrow-up-1-0` |
| primeicons | `pi-sort-up` | `az-arrow-up` |
| primeicons | `pi-sort-up-fill` | `az-sort-up-fill` |
| primeicons | `pi-sparkles` | `az-sparkles` |
| primeicons | `pi-spinner` | `az-spinner` |
| primeicons | `pi-spinner-dotted` | `az-spinner-dotted` |
| primeicons | `pi-star` | `az-star` |
| primeicons | `pi-star-fill` | `az-star-fill` |
| primeicons | `pi-star-half` | `az-star-half` |
| primeicons | `pi-star-half-fill` | `az-star-half-fill` |
| primeicons | `pi-step-backward` | `az-step-back` |
| primeicons | `pi-step-backward-alt` | `az-skip-back` |
| primeicons | `pi-step-forward` | `az-step-forward` |
| primeicons | `pi-step-forward-alt` | `az-skip-forward` |
| primeicons | `pi-stop` | `az-stop` |
| primeicons | `pi-stop-circle` | `az-circle-stop` |
| primeicons | `pi-stopwatch` | `az-stopwatch` |
| primeicons | `pi-sun` | `az-sun` |
| primeicons | `pi-sync` | `az-sync` |
| primeicons | `pi-table` | `az-table` |
| primeicons | `pi-tablet` | `az-tablet` |
| primeicons | `pi-tag` | `az-tag` |
| primeicons | `pi-tags` | `az-tags` |
| primeicons | `pi-telegram` | (removed) |
| primeicons | `pi-th-large` | `az-layout-grid` |
| primeicons | `pi-thumbs-down` | `az-thumbs-down` |
| primeicons | `pi-thumbs-down-fill` | `az-thumbs-down-fill` |
| primeicons | `pi-thumbs-up` | `az-thumbs-up` |
| primeicons | `pi-thumbs-up-fill` | `az-thumbs-up-fill` |
| primeicons | `pi-thumbtack` | `az-pin` |
| primeicons | `pi-ticket` | `az-ticket` |
| primeicons | `pi-tiktok` | (removed) |
| primeicons | `pi-times` | `az-x` |
| primeicons | `pi-times-circle` | `az-circle-x` |
| primeicons | `pi-trash` | `az-trash` |
| primeicons | `pi-trophy` | `az-trophy` |
| primeicons | `pi-truck` | `az-truck` |
| primeicons | `pi-turkish-lira` | `az-turkish-lira` |
| primeicons | `pi-twitch` | `az-twitch` |
| primeicons | `pi-twitter` | `az-x-brand` |
| primeicons | `pi-undo` | `az-undo` |
| primeicons | `pi-unlock` | `az-lock-open` |
| primeicons | `pi-upload` | `az-upload` |
| primeicons | `pi-user` | `az-user` |
| primeicons | `pi-user-edit` | `az-user-pen` |
| primeicons | `pi-user-minus` | `az-user-minus` |
| primeicons | `pi-user-plus` | `az-user-plus` |
| primeicons | `pi-users` | `az-users` |
| primeicons | `pi-venus` | `az-venus` |
| primeicons | `pi-verified` | `az-verified` |
| primeicons | `pi-video` | `az-video` |
| primeicons | `pi-vimeo` | (removed) |
| primeicons | `pi-volume-down` | `az-volume-down` |
| primeicons | `pi-volume-off` | `az-volume-off` |
| primeicons | `pi-volume-up` | `az-volume-up` |
| primeicons | `pi-wallet` | `az-wallet` |
| primeicons | `pi-warehouse` | `az-warehouse` |
| primeicons | `pi-wave-pulse` | `az-wave-pulse` |
| primeicons | `pi-whatsapp` | `az-whatsapp` |
| primeicons | `pi-wifi` | `az-wifi` |
| primeicons | `pi-window-maximize` | `az-app-window` |
| primeicons | `pi-window-minimize` | `az-window-minimize` |
| primeicons | `pi-wrench` | `az-wrench` |
| primeicons | `pi-youtube` | `az-youtube` |

## Tokens, classes and theme imports

`v6-tokens.json`, 119 entries.

| Where | Old | New |
| --- | --- | --- |
| variables | `banner-offset` | `hero-banner-offset` |
| variables | `banner-background-x` | `hero-banner-background-x` |
| variables | `banner-background-y` | `hero-banner-background-y` |
| variables | `banner-bottom-height` | `hero-banner-bottom-height` |
| variables | `banner-bottom-x` | `hero-banner-bottom-x` |
| variables | `banner-bottom-y` | `hero-banner-bottom-y` |
| variables | `banner-floor-bg` | `hero-banner-floor-bg` |
| variables | `banner-floor-ink` | `hero-banner-floor-ink` |
| variables | `banner-top-height` | `hero-banner-top-height` |
| variables | `banner-top-x` | `hero-banner-top-x` |
| variables | `banner-top-y` | `hero-banner-top-y` |
| variables | `banner-z-background` | `hero-banner-z-background` |
| variables | `banner-z-bottom` | `hero-banner-z-bottom` |
| variables | `banner-z-content` | `hero-banner-z-content` |
| variables | `banner-z-top` | `hero-banner-z-top` |
| variables | `mockup-fade-start` | `console-mockup-fade-start` |
| variables | `mockup-fade-end` | `console-mockup-fade-end` |
| variables | `mockup-fade-edge` | `console-mockup-fade-edge` |
| variables | `text-primary` | `text-default` |
| variables | `mockup-fade-color` | `console-mockup-fade-color` |
| variables | `menu-ring-offset` | `sidebar-menu-ring-offset` |
| variables | `menu-item-ring-offset` | `sidebar-menu-item-ring-offset` |
| variables | `primary-contrast` | `primary-foreground` |
| variables | `secondary-contrast` | `secondary-foreground` |
| variables | `accent-contrast` | `accent-foreground` |
| variables | `success-contrast` | `success-foreground` |
| variables | `warning-contrast` | `warning-foreground` |
| variables | `danger-contrast` | `danger-foreground` |
| variables | `info-contrast` | `info-foreground` |
| variables | `spacing-xxs` | `spacing-2xs` |
| variables | `spacing-xxl` | `spacing-2xl` |
| variables | `code-sintax-comment` | `code-syntax-comment` |
| variables | `code-sintax-function` | `code-syntax-function` |
| variables | `code-sintax-identifier` | `code-syntax-identifier` |
| variables | `code-sintax-keyword` | `code-syntax-keyword` |
| variables | `code-sintax-line-number` | `code-syntax-line-number` |
| variables | `code-sintax-punctuation` | `code-syntax-punctuation` |
| variables | `code-sintax-string` | `code-syntax-string` |
| variables | `code-sintax-type` | `code-syntax-type` |
| variables | `border-0` | `border-width-0` |
| variables | `border-1` | `border-width-1` |
| variables | `border-2` | `border-width-2` |
| variables | `border-3` | `border-width-3` |
| variables | `border-4` | `border-width-4` |
| variables | `shape-elements` | `shape-control` |
| variables | `z-input-field` | `z-control` |
| variables | `z-input-overlay` | `z-control-overlay` |
| variables | `text-heading-xxs-text-wrap-style` | `text-heading-2xs-text-wrap-style` |
| variables | `text-heading-xxs-font-size` | `text-heading-2xs-font-size` |
| variables | `text-heading-xxs-line-height` | `text-heading-2xs-line-height` |
| variables | `text-heading-xxs-font-weight` | `text-heading-2xs-font-weight` |
| variables | `text-heading-xxs-letter-spacing` | `text-heading-2xs-letter-spacing` |
| variables | `text-body-xxs-text-wrap-style` | `text-body-2xs-text-wrap-style` |
| variables | `text-body-xxs-font-size` | `text-body-2xs-font-size` |
| variables | `text-body-xxs-line-height` | `text-body-2xs-line-height` |
| variables | `text-body-xxs-font-weight` | `text-body-2xs-font-weight` |
| variables | `animate-slide-in-left` | `animate-slide-in-start` |
| variables | `animate-slide-out-left` | `animate-slide-out-start` |
| variables | `animate-slide-in-right` | `animate-slide-in-end` |
| variables | `animate-slide-out-right` | `animate-slide-out-end` |
| classes | `text-heading-xxs` | `text-heading-2xs` |
| classes | `text-body-xxs` | `text-body-2xs` |
| classes | `gap-spacing-xxs` | `gap-spacing-2xs` |
| classes | `p-spacing-xxs` | `p-spacing-2xs` |
| classes | `gap-spacing-xxl` | `gap-spacing-2xl` |
| classes | `p-spacing-xxl` | `p-spacing-2xl` |
| classes | `animate-slide-in-left` | `animate-slide-in-start` |
| classes | `animate-slide-out-left` | `animate-slide-out-start` |
| classes | `animate-slide-in-right` | `animate-slide-in-end` |
| classes | `animate-slide-out-right` | `animate-slide-out-end` |
| classes | `slideInLeft` | `slideInStart` |
| classes | `slideOutLeft` | `slideOutStart` |
| classes | `slideInRight` | `slideInEnd` |
| classes | `slideOutRight` | `slideOutEnd` |
| classes | `bg-primary-contrast` | `bg-primary-foreground` |
| classes | `text-primary-contrast` | `text-primary-foreground` |
| classes | `border-primary-contrast` | `border-primary-foreground` |
| classes | `bg-secondary-contrast` | `bg-secondary-foreground` |
| classes | `text-secondary-contrast` | `text-secondary-foreground` |
| classes | `border-secondary-contrast` | `border-secondary-foreground` |
| classes | `bg-accent-contrast` | `bg-accent-foreground` |
| classes | `text-accent-contrast` | `text-accent-foreground` |
| classes | `border-accent-contrast` | `border-accent-foreground` |
| classes | `bg-success-contrast` | `bg-success-foreground` |
| classes | `text-success-contrast` | `text-success-foreground` |
| classes | `border-success-contrast` | `border-success-foreground` |
| classes | `bg-warning-contrast` | `bg-warning-foreground` |
| classes | `text-warning-contrast` | `text-warning-foreground` |
| classes | `border-warning-contrast` | `border-warning-foreground` |
| classes | `bg-danger-contrast` | `bg-danger-foreground` |
| classes | `text-danger-contrast` | `text-danger-foreground` |
| classes | `border-danger-contrast` | `border-danger-foreground` |
| classes | `bg-info-contrast` | `bg-info-foreground` |
| classes | `text-info-contrast` | `text-info-foreground` |
| classes | `border-info-contrast` | `border-info-foreground` |
| imports | `@aziontech/theme/texts` | `@aziontech/theme/typography` |
| imports | `@aziontech/theme/layouts` | `@aziontech/theme/layout` |
| removed | `--line-height-3` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-4` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-5` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-6` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-7` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-8` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-9` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-10` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--line-height-none` | the line-height scale is gone: use the --leading-* scale or a length (rem) |
| removed | `--container-px` | use the layout tokens (--layout-boundary-inline, --layout-section-gap, --layout-measure) and the layout-column* utilities |
| removed | `--container-py` | use the layout tokens (--layout-boundary-inline, --layout-section-gap, --layout-measure) and the layout-column* utilities |
| removed | `--container-max-width` | use the layout tokens (--layout-boundary-inline, --layout-section-gap, --layout-measure) and the layout-column* utilities |
| removed | `px-container` | use the layout-column* utilities and the --layout-* tokens |
| removed | `py-container` | use the layout-column* utilities and the --layout-* tokens |
| removed | `max-container-width` | use the layout-column* utilities and the --layout-* tokens |
| removed | `azion-dark` | the .azion.azion-dark theme class is gone: set data-theme="dark" on html (the dark class still works) |
| removed | `azion-light` | the .azion.azion-light theme class is gone: set data-theme="light" on html |
| removed | `animate-slide-down` | it never animated (a height cannot run to auto): use Accordion for a disclosure, or animate-content-enter for content that appears in place |
| removed | `animate-highlight-fade` | transition the row's background with transition-colors and a duration-* token |
| removed | `animate-ping` | use animate-ping-settle, which stops by itself, or animate-status-pulse for a live status |
| removed | `animate-bounce` | no replacement: use animate-ping-settle to draw the eye once |
| removed | `animate-pulse` | use Skeleton for a loading placeholder, or animate-status-pulse for a live status |

## ESLint rules

`v6-lint.json`, 8 entries.

| Where | Old | New |
| --- | --- | --- |
|  | `azion-ui/authoring-standards` | `azion-ui/require-authoring-standards` |
|  | `azion-ui/composable-readonly-return` | `azion-ui/require-readonly-composable-return` |
|  | `azion-ui/composable-scope-cleanup` | `azion-ui/require-composable-scope-cleanup` |
|  | `azion-ui/accessible-name` | `azion-ui/require-accessible-name` |
|  | `azion-ui/container-needs-width` | `azion-ui/require-container-width` |
|  | `azion-ui/header-search-trigger` | `azion-ui/require-header-search` |
|  | `azion-ui/menu-node-href` | `azion-ui/prefer-href-in-menu-node` |
|  | `azion-ui/valid-import-path` | `azion-ui/no-unknown-import` |
