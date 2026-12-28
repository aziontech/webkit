# What is new in each version

> What changed in each version of Azion UI, newest first: who it affects and what to do.

## 6.0.0

Not released yet.

Version 6.0 gives the library a new name, one word for each idea and the parts a console, a site and an AI chat were missing. Most of the upgrade is one command. The full guide is `MIGRATION_V6.md`, inside the package.

### Breaking

- **Package name**: `@aziontech/webkit` is now `@aziontech/ui`, and its MCP server is `@aziontech/ui-mcp`. **Who:** Every app on 5.x. **What to do:** Install `@aziontech/ui@^6` and `@aziontech/theme@^6`, then run `npx @aziontech/ui migrate v6`.
- **Component, prop and event names**: names follow the words shadcn and Radix use, one per idea, such as `Dropdown` to `DropdownMenu`, `InputText` to `Input` and `kind` to `variant`. **Who:** Every app on 5.x. **What to do:** Run `npx @aziontech/ui migrate v6`, then fix by hand each line it prints as `MANUAL`.
- **Event handlers**: an event that comes from a click, a select or a submit now passes the DOM event first and the item second. **Who:** Apps whose handlers read the arguments. **What to do:** Add the event as the first argument. Handlers that read nothing keep working.
- **Theme**: a page with no theme set now follows the device, so a reader in dark mode sees dark. The Azion fonts are a separate import. **Who:** Every app. **What to do:** To stay light, set `data-theme="light"` on `<html>`. To keep the fonts, import `@aziontech/theme/fonts.css`.
- **Styles**: the app compiles only the Azion UI files it imports, so its CSS is much smaller. **Who:** Every app. **What to do:** Run `npx @aziontech/ui init` again. It adds the import and the Vite plugin.
- **Icons**: icon classes start with `az`, and the PrimeIcons set is gone. **Who:** Apps that write icon classes by hand. **What to do:** The migrate command renames them and lists the ones with no match.
- **DataTable**: a table that takes `data` and `columns` is now `DataTable`. `Table` holds only the markup parts. **Who:** Apps with data tables. **What to do:** Import `DataTable` from `@aziontech/ui/data-table` and follow "Data-driven tables are `DataTable`" in the guide.
- **Field**: one `Field` replaces the `field-*` components. **Who:** Apps with forms. **What to do:** Wrap each control in `Field`, as the guide shows.
- **Dialog**, **Drawer**: the content part now draws the overlay and the close button. **Who:** Apps that place an overlay, a portal or a close button by hand. **What to do:** Delete those parts, or two close buttons show.

### New

- **AI components**: `Conversation`, `ChatMessage`, `PromptInput`, `StreamingResponse`, `Reasoning`, `ToolCall`, `Sources`, `Citation` and more, to build a chat or an assistant. **Who:** Teams that build an assistant. **What to do:** Start from the block `ai/ai-chat`.
- **Generative UI**: `GenerativeView` draws an answer a model writes with real components, from a checked list. **Who:** Teams that let a model answer with a view. **What to do:** Read the `azion-ui-generative-ui` skill.
- **Charts**: `Chart`, `DonutChart`, `GaugeChart`, `BarList`, `MapChart`, `SparkChart`, `StatTile`, `Meter` and more, with colors from the theme in light and dark. **Who:** Apps with dashboards. **What to do:** Start from the block `dashboard/dashboard-analytics`.
- **CodeEditor**, **Trace**: edit code and compare versions, and read a request step by step. **Who:** Apps that show code or requests. **What to do:** Import each one from its own path.
- **Form controls**: `Combobox`, `DateRangePicker`, `PhoneInput`, `OtpInput`, `FileDropzone`, `Slider`, `TagEditor`, `AttributeEditor`, `SchemaForm` and more. **Who:** Apps with forms. **What to do:** Use the control made for the value instead of a text field.
- **Data tools**: `PropertyFilter`, `CollectionControls`, `CollectionPreferences`, `SelectionBar`, `DataGrid` and `Tree` for long lists. **Who:** Apps with long lists. **What to do:** Start from the block `view/view-table`.
- **ConsoleLayout**, **SiteLayout**, **DocLayout**: the whole frame of a console, a site or a docs site, with its menu on phones. **Who:** Apps that build their own frame. **What to do:** Mount one of them once, around the routed page.
- **ConfigProvider**: sets the language of every built-in string. English, Brazilian Portuguese and Spanish ship in the package. **Who:** Apps in more than one language. **What to do:** Mount it once at the root with the locale of the reader.
- **Demos**: working pages for the console, the site and the docs, built only from blocks. **Who:** Anyone who starts an app. **What to do:** Run `npx @aziontech/ui create <name> --template app`.

### Improved

- **Blocks**: each console block takes its records, `loading` and `error` as props and sends its actions as events. **Who:** Apps that copied a block. **What to do:** Nothing for a copy you have. Copy it again to connect live data.
- **Lists**: `Select`, `MultiSelect`, `Combobox`, `Command`, `DropdownMenu`, `Tree` and `TransferList` share the same loading, error, empty and load more states. **Who:** Apps with lists that load. **What to do:** Pass `loading` and `error` instead of drawing those rows.
- **Right-to-left**: every component, block and example mirrors under `dir="rtl"`. **Who:** Apps in Arabic or Hebrew. **What to do:** Set `dir="rtl"`. Copy a block again to get its mirrored version.
- **Small spaces**: components in a drawer, a card or a split view adapt to their own box, not to the window. **Who:** Every app. **What to do:** Nothing. Look at your narrow panels once after the upgrade.
- **TypeScript**: every import ships its type declarations. **Who:** Apps in TypeScript. **What to do:** Nothing.
- **One version**: `@aziontech/ui`, `@aziontech/theme`, `@aziontech/icons` and `@aziontech/ui-mcp` now share one number and come out together. **Who:** Every app. **What to do:** Upgrade the four together.
