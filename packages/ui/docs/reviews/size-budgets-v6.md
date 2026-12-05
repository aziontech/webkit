# Size budgets in the 6.0 clean break

The written reason for every size budget 6.0 raised, and the budgets it lowered, as the bundle-budget rule asks (`contributing/rules/bundle-budget.md`). Sizes are gzip, measured by `scripts/check-size.mjs`. The PR that merges 6.0 into `main` pastes the `Budget-raise:` lines below into its body, which is what `check-size-ratchet.mjs` reads.

Budget-raise: site-layout 75.05 KB → 76.25 KB (measured 76.14 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs, Command ranked search and Kbd keys in the shell search).
Budget-raise: doc-layout 65 KB → 68.3 KB (measured 68.19 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs, Command ranked search and Kbd keys in the docs search).
Budget-raise: doc-markdown 23.85 KB → 24.7 KB (measured 24.57 KB): 6.0 DocTooltip folded into HoverCard, which DocMarkdown renders for the MDX Tooltip tag (v6/docs), and 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: search-trigger 9 KB → 9.35 KB (measured 9.21 KB): 6.0 approved proposals merged in v6/prop (Kbd keys list).
Budget-raise: password-requirements 3.7 KB → 3.9 KB (measured 3.78 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: doc-code-group 30 KB → 31.55 KB (measured 31.44 KB): 6.0 approved proposals merged in v6/prop (CodeBlock computes unified and split line diffs).
Budget-raise: doc-page-header 28.65 KB → 30.35 KB (measured 30.24 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs in the copy-page menu, DropdownMenu sub-menus).
Budget-raise: logo-wall 4.5 KB → 4.7 KB (measured 4.57 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: carousel-root 3.85 KB → 4 KB (measured 3.90 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: site-page 7.6 KB → 8.05 KB (measured 7.95 KB): 6.0 marketing near-copies folded into the page sections (v6/mkt).
Budget-raise: quote 15 KB → 15.2 KB (measured 15.07 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: quote-tabs 23.6 KB → 23.85 KB (measured 23.72 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: marquee 7.65 KB → 7.8 KB (measured 7.69 KB): A15 text wordmarks for brands whose terms refuse their logo, in the brand-mark registry (owner 2026-11-17).
Budget-raise: quote-tabs 23.85 KB → 24.05 KB (measured 23.91 KB): A15 text wordmarks for brands whose terms refuse their logo, in the brand-mark registry (owner 2026-11-17).
Budget-raise: client-quotes-section 26.4 KB → 26.6 KB (measured 26.47 KB): A15 text wordmarks for brands whose terms refuse their logo, in the brand-mark registry, through QuoteTabs (owner 2026-11-17).
Budget-raise: doc-markdown 25.9 KB → 26 KB (measured 25.94 KB): the owner decisions of 2026-11-17 (AU1/AU2 field error icon and tokens, AU4 pause messages, C-07 AvatarGroup messages in the shared catalogs) grew it past a budget with no headroom.
Budget-raise: doc-code-group 32.85 KB → 32.95 KB (measured 32.85 KB): the owner decisions of 2026-11-17 (AU1/AU2 field error icon and tokens, AU4 pause messages, C-07 AvatarGroup messages in the shared catalogs) grew it past a budget with no headroom.
Budget-raise: article-highlight-section 11.7 KB → 11.8 KB (measured 11.71 KB): the owner decisions of 2026-11-17 (AU1/AU2 field error icon and tokens, AU4 pause messages, C-07 AvatarGroup messages in the shared catalogs) grew it past a budget with no headroom.
Budget-raise: template-gallery-section 28.35 KB → 28.45 KB (measured 28.37 KB): the owner decisions of 2026-11-17 (AU1/AU2 field error icon and tokens, AU4 pause messages, C-07 AvatarGroup messages in the shared catalogs) grew it past a budget with no headroom.
Budget-raise: architecture-tabs-section 22 KB → 22.1 KB (measured 22.00 KB): the owner decisions of 2026-11-17 (AU1/AU2 field error icon and tokens, AU4 pause messages, C-07 AvatarGroup messages in the shared catalogs) grew it past a budget with no headroom.
Budget-raise: locales-es 10.5 KB → 10.6 KB (measured 10.52 KB): the owner decisions of 2026-11-17 (AU1/AU2 field error icon and tokens, AU4 pause messages, C-07 AvatarGroup messages in the shared catalogs) grew it past a budget with no headroom.
Budget-raise: css-button 10.75 KB → 10.85 KB (measured 10.77 KB): the theme stylesheet gained the finite settle variants of the decorative loops (WCAG 2.2.2, owner decision on the round-2 audit).
Budget-raise: css-button 10.65 KB → 10.75 KB (measured 10.67 KB): the theme stylesheet every app loads gained --text-danger (AU2) and the four diverging chart steps (B05).
Budget-raise: network-section 26.55 KB → 26.65 KB (measured 26.57 KB): the network map packets and PoP pulse now settle within five seconds (WCAG 2.2.2), a finite run per ray.
Budget-raise: logo-wall-section 23.6 KB → 23.7 KB (measured 23.60 KB): the brand text wordmarks (A15) in the shared brand-mark registry.
Budget-raise: doc-page-header 30.6 KB → 30.7 KB (measured 30.62 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: article-body-section 45 KB → 45.1 KB (measured 45.03 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: competitor-comparison-section 24.65 KB → 24.75 KB (measured 24.70 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: plan-comparison-section 37.15 KB → 37.25 KB (measured 37.17 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: timestamp 19.1 KB → 19.25 KB (measured 19.17 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: hotspot 12.9 KB → 13 KB (measured 12.94 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: topology-diagram 27.85 KB → 27.95 KB (measured 27.87 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: overflow-count 14.2 KB → 14.3 KB (measured 14.25 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: table-cell-link 18.95 KB → 19.05 KB (measured 19.01 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: table-cell-tags 15.25 KB → 15.35 KB (measured 15.31 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: filter-menu 35.95 KB → 36.05 KB (measured 35.98 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: filter-menu-root 32.2 KB → 32.3 KB (measured 32.24 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: split-button 15.25 KB → 15.35 KB (measured 15.27 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: breadcrumb 25.3 KB → 25.4 KB (measured 25.32 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: breadcrumb-root 25.25 KB → 25.35 KB (measured 25.29 KB): the shared overlay trigger host now attaches its own click and keydown listeners so a trigger never drops a click made in the mount tick (A13, ROADMAP M2.10 row 73), and the owner decisions of 2026-11-17 grew the shared catalogs.
Budget-raise: console-application-scene 114.1 KB → 115.4 KB (measured 115.28 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs, Table live tail, DropdownMenu sub-menus).
Budget-raise: console-trace-scene 67 KB → 68.75 KB (measured 68.64 KB): 6.0 approved proposals merged in v6/prop (Trace minimap zoom, span events and slowest flag).
Budget-raise: article-body 43.05 KB → 44.3 KB (measured 44.16 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs).
Budget-raise: article-cards 5.6 KB → 5.85 KB (measured 5.72 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: article-highlight 11.45 KB → 11.65 KB (measured 11.51 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: hero-band 7.7 KB → 12 KB (measured 11.88 KB): 6.0 marketing near-copies folded in (v6/mkt, +1.01 KB) and 6.0 B11 (components follow the device locale, read on mount); the 7.7 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: console-panel 21.25 KB → 21.4 KB (measured 21.28 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: media-split-band 6.95 KB → 15.6 KB (measured 15.49 KB): 6.0 marketing near-copies folded in (v6/mkt, +0.75 KB); the 6.95 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: feature-scroll 8.65 KB → 17.35 KB (measured 17.21 KB): 6.0 marketing near-copies folded in (v6/mkt, +0.56 KB); the 8.65 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: network-section 26.25 KB → 26.5 KB (measured 26.38 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: feature-tabs 50.9 KB → 54 KB (measured 53.87 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs) and the v6/nav and v6/table merges.
Budget-raise: closing-call-to-action 6.15 KB → 9.1 KB (measured 8.99 KB): 6.0 marketing near-copies folded in (v6/mkt, +0.91 KB); the 6.15 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: chart-tooltip 2.6 KB → 2.85 KB (measured 2.75 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: chart-card 4.95 KB → 5.15 KB (measured 5.01 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: chart-card-drag-handle 1.9 KB → 2.15 KB (measured 2.03 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: chart-card-resize-handle 2.5 KB → 2.75 KB (measured 2.62 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: board 3.5 KB → 3.75 KB (measured 3.62 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: tracker 5.75 KB → 5.95 KB (measured 5.82 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: severity-tag 1.65 KB → 1.85 KB (measured 1.75 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: help-panel 3 KB → 3.15 KB (measured 3.01 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: file-dropzone 4.65 KB → 4.85 KB (measured 4.71 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: webkit-provider 10.6 KB → 10.9 KB (measured 10.79 KB): 6.0 approved proposals merged in v6/prop (locale strings of the new features) and 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: locales-pt-BR 9.75 KB → 10.05 KB (measured 9.92 KB): 6.0 approved proposals merged in v6/prop (strings of the new features).
Budget-raise: locales-es 10.05 KB → 10.2 KB (measured 10.06 KB): 6.0 approved proposals merged in v6/prop (strings of the new features).
Budget-raise: code-block 29.6 KB → 31.1 KB (measured 30.97 KB): 6.0 approved proposals merged in v6/prop (CodeBlock computes unified and split line diffs from an original).
Budget-raise: trace 18.45 KB → 20.65 KB (measured 20.55 KB): 6.0 approved proposals merged in v6/prop (Trace minimap zoom, span events and slowest flag).
Budget-raise: ai-loading 2.5 KB → 2.6 KB (measured 2.50 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: chat-message-actions 1.5 KB → 1.7 KB (measured 1.58 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: prompt-input 7 KB → 7.15 KB (measured 7.02 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: reasoning 4.5 KB → 4.65 KB (measured 4.51 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: streaming-response 33.1 KB → 34.85 KB (measured 34.73 KB): 6.0 approved proposals merged in v6/prop (CodeBlock line diffs).
Budget-raise: response-branches 4.0 KB → 4.15 KB (measured 4.05 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: code-editor 10.4 KB → 10.6 KB (measured 10.46 KB): 6.0 CodeEditor plain diff marks added and removed lines in its gutters (v6/fc), and 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: button-group 14.9 KB → 15.35 KB (measured 15.22 KB): 6.0 approved proposals merged in v6/prop (DropdownMenu sub-menus and checkbox and radio options).
Budget-raise: combobox 12.55 KB → 12.8 KB (measured 12.67 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: schema-form 56.75 KB → 60.45 KB (measured 60.33 KB): 6.0 approved proposals merged in v6/prop (MultiSelect chips, typed filter and create row; Textarea autogrow; Alert title).
Budget-raise: use-unsaved-changes 1.75 KB → 1.95 KB (measured 1.81 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: payment-brand 4.84 KB → 5 KB (measured 4.88 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: qr-code 4.39 KB → 4.55 KB (measured 4.41 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: otp-input 3.2 KB → 3.45 KB (measured 3.33 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: table-cell-actions 10.9 KB → 11.3 KB (measured 11.16 KB): 6.0 approved proposals merged in v6/prop (DropdownMenu sub-menus and checkbox and radio options).
Budget-raise: filter-menu 26.8 KB → 35.15 KB (measured 35.05 KB): 0.78 KB over the pre-6.0 34.27 KB from 6.0 B11 (components follow the device locale, read on mount) and FilterMenu.Chips reading the table's filter fields (v6/table); the 26.8 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: filter-menu-root 23.05 KB → 31.45 KB (measured 31.35 KB): 0.28 KB over the pre-6.0 31.07 KB from 6.0 B11 (components follow the device locale, read on mount) and v6/inputs; the 23.05 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: filter-menu-chips 21.35 KB → 21.45 KB (measured 21.35 KB): 6.0 one filter slot: FilterMenu.Chips reads the table's filter fields (v6/table), and 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: split-button 13.3 KB → 15.1 KB (measured 14.99 KB): 6.0 approved proposals merged in v6/prop (DropdownMenu sub-menus and checkbox and radio options).
Budget-raise: avatar 12 KB → 12.25 KB (measured 12.15 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: kbd 2.15 KB → 2.35 KB (measured 2.21 KB): 6.0 approved proposals merged in v6/prop (Kbd arrow and Return keys and a keys list).
Budget-raise: log-view-root 12.75 KB → 12.95 KB (measured 12.81 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: log-view-header 4.95 KB → 5.15 KB (measured 5.05 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: table 17.35 KB → 49.3 KB (measured 49.17 KB): the v6/table DataTable split shrank it 91.04 → 49.17 KB; the 17.35 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: table-search 3.3 KB → 3.4 KB (measured 3.30 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: table-filter 2.3 KB → 6.35 KB (measured 6.23 KB): the v6/table one-filter-slot change shrank it 19.8 → 6.23 KB; the 2.3 KB budget was set from the entry chunk alone; this is the gate's measure (entry plus its static imports).
Budget-raise: table-live-button 3.75 KB → 3.95 KB (measured 3.81 KB): new in v6/prop (Table live tail); grew with 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: status-indicator 2.1 KB → 2.25 KB (measured 2.12 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: toast 10.35 KB → 10.6 KB (measured 10.49 KB): 6.0 approved proposals merged in v6/prop (toast.progress follows a known percentage).
Budget-raise: toast-root 10.05 KB → 10.3 KB (measured 10.18 KB): 6.0 approved proposals merged in v6/prop (toast.progress follows a known percentage).
Budget-raise: number-input 3.15 KB → 3.3 KB (measured 3.16 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: multi-select-root 3.3 KB → 3.5 KB (measured 3.39 KB): 6.0 approved proposals merged in v6/prop (MultiSelect chips, typed filter, create row and list states).
Budget-raise: multi-select-content 20.45 KB → 20.6 KB (measured 20.47 KB): 6.0 approved proposals merged in v6/prop (MultiSelect chips, typed filter, create row and list states).
Budget-raise: global-header-root 1.45 KB → 1.6 KB (measured 1.49 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: carousel-previous 1.65 KB → 1.8 KB (measured 1.66 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: carousel-next 1.65 KB → 1.8 KB (measured 1.66 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: breadcrumb 24.35 KB → 25.15 KB (measured 25.04 KB): 6.0 approved proposals merged in v6/prop (DropdownMenu sub-menus and checkbox and radio options in the overflow menu).
Budget-raise: breadcrumb-root 24.25 KB → 25.1 KB (measured 24.99 KB): 6.0 approved proposals merged in v6/prop (DropdownMenu sub-menus and checkbox and radio options in the overflow menu).
Budget-raise: command 25.2 KB → 26.65 KB (measured 26.51 KB): 6.0 approved proposals merged in v6/prop (Command ranked fuzzy search, keywords, highlight and nested pages) and 6.0 B13/B14 (Dialog renders its overlay and close button).
Budget-raise: command-root 20.35 KB → 20.9 KB (measured 20.77 KB): 6.0 approved proposals merged in v6/prop (Command ranked fuzzy search) and 6.0 B13/B14 (Dialog renders its overlay and close button).
Budget-raise: command-input 4.6 KB → 4.85 KB (measured 4.72 KB): 6.0 approved proposals merged in v6/prop (Command nested pages and Kbd keys).
Budget-raise: command-item 4.6 KB → 4.8 KB (measured 4.66 KB): 6.0 approved proposals merged in v6/prop (Command keywords and match highlight).
Budget-raise: command-empty 1.45 KB → 1.6 KB (measured 1.48 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: dialog 22.35 KB → 22.55 KB (measured 22.43 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: dialog-content 17.65 KB → 17.8 KB (measured 17.66 KB): 6.0 B13/B14: DialogContent renders the portal, overlay and close button by default (absorbed DialogPortal and DialogOverlay).
Budget-raise: drawer 22.45 KB → 22.7 KB (measured 22.59 KB): 6.0 B11 (components follow the device locale, read on mount).
Budget-raise: drawer-content 17.75 KB → 17.9 KB (measured 17.80 KB): 6.0 B13/B14: DrawerContent renders the portal, overlay and close button by default (absorbed DrawerPortal and DrawerOverlay).
Budget-raise: popover 10.35 KB → 10.6 KB (measured 10.47 KB): 6.0 B11 (components follow the device locale, read on mount).

## Lowered (shrank, measured + ~0.1 KB)

- console-layout-breadcrumbs: 1 KB → 0.55 KB (measured 0.42 KB)
- date-range-picker: 35.05 KB → 34.45 KB (measured 34.34 KB)
- card-list: 19 KB → 8.25 KB (measured 8.15 KB)
- use-color-mode: 1.5 KB → 0.95 KB (measured 0.83 KB)
- frame-box: 2.5 KB → 1.35 KB (measured 1.21 KB)
- section-gap: 3.75 KB → 3 KB (measured 2.86 KB)
- section-title: 3.5 KB → 2.65 KB (measured 2.51 KB)
- hero-title: 2.5 KB → 1.65 KB (measured 1.55 KB)
- doc-callout: 6.7 KB → 6.3 KB (measured 6.19 KB)
- doc-card: 2 KB → 1.4 KB (measured 1.27 KB)
- doc-card-group: 3 KB → 1.6 KB (measured 1.49 KB)
- doc-item: 13.5 KB → 12.7 KB (measured 12.59 KB)
- doc-steps: 4 KB → 0.85 KB (measured 0.71 KB)
- doc-step: 3 KB → 1.1 KB (measured 0.98 KB)
- doc-frame: 6.5 KB → 5.75 KB (measured 5.62 KB)
- doc-accordion-group: 14.2 KB → 4 KB (measured 3.88 KB)
- doc-accordion-item: 1 KB → 0.5 KB (measured 0.40 KB)
- doc-heading: 1.5 KB → 1.1 KB (measured 0.96 KB)
- doc-tab: 1 KB → 0.5 KB (measured 0.36 KB)
- resizable-panel-root: 3 KB → 0.8 KB (measured 0.67 KB)
- band-stack: 2.5 KB → 1.95 KB (measured 1.83 KB)
- media-split: 5.75 KB → 5.2 KB (measured 5.08 KB)
- banner-art: 11.1 KB → 10.65 KB (measured 10.51 KB)
- section-module: 4.25 KB → 2.9 KB (measured 2.80 KB)
- section-container: 1.5 KB → 0.7 KB (measured 0.59 KB)
- embed: 3 KB → 0.65 KB (measured 0.52 KB)
- faq: 15 KB → 4.7 KB (measured 4.60 KB)
- media-tile: 2.75 KB → 2.2 KB (measured 2.08 KB)
- illustration: 2.5 KB → 1.25 KB (measured 1.14 KB)
- call-to-action: 4.5 KB → 3.65 KB (measured 3.52 KB)
- network-map: 7.5 KB → 7.1 KB (measured 6.97 KB)
- spinning-globe: 7.5 KB → 6.65 KB (measured 6.51 KB)
- brand-globe-scene: 16 KB → 14.85 KB (measured 14.72 KB)
- story-library: 33.55 KB → 32.9 KB (measured 32.78 KB)
- hero-form: 46 KB → 45.5 KB (measured 45.40 KB)
- site-nav: 57.3 KB → 56.65 KB (measured 56.53 KB)
- comparison-table: 24.75 KB → 24.3 KB (measured 24.19 KB)
- compare-plans: 37.4 KB → 36.5 KB (measured 36.37 KB)
- pricing-plans: 22.3 KB → 21.4 KB (measured 21.30 KB)
- feature-tiles: 8 KB → 5.9 KB (measured 5.78 KB)
- feature-widgets: 22 KB → 17.95 KB (measured 17.83 KB)
- stats-band: 5 KB → 4.5 KB (measured 4.38 KB)
- client-quotes: 27 KB → 26.25 KB (measured 26.15 KB)
- compliance-badges: 9 KB → 7.9 KB (measured 7.80 KB)
- investor-marks: 5 KB → 4.5 KB (measured 4.36 KB)
- job-posting: 52.1 KB → 51.2 KB (measured 51.06 KB)
- listing-browser: 75.85 KB → 39.7 KB (measured 39.56 KB)
- platform-directory: 5 KB → 4.5 KB (measured 4.40 KB)
- cli-terminal: 46.6 KB → 45.7 KB (measured 45.58 KB)
- faq-section: 18 KB → 7.2 KB (measured 7.08 KB)
- listing-table: 63.35 KB → 24.75 KB (measured 24.65 KB)
- site-footer: 37.05 KB → 36.35 KB (measured 36.23 KB)
- closing-call-to-action-newsletter: 15 KB → 12.8 KB (measured 12.68 KB)
- chart-line: 2.75 KB → 2.25 KB (measured 2.13 KB)
- chart-area: 3 KB → 2.5 KB (measured 2.36 KB)
- chart-brush: 1.5 KB → 1.1 KB (measured 0.96 KB)
- spark-chart: 5 KB → 4.55 KB (measured 4.42 KB)
- feature-list: 1.5 KB → 1 KB (measured 0.87 KB)
- phone-input: 29.35 KB → 28.8 KB (measured 28.69 KB)
- outcome-mark: 3 KB → 2.35 KB (measured 2.22 KB)
- topology-diagram: 34.75 KB → 26.85 KB (measured 26.72 KB)
- chat-message: 25.15 KB → 24.75 KB (measured 24.65 KB)
- table-cell-status: 3 KB → 1.55 KB (measured 1.41 KB)
- brand: 8.7 KB → 8.1 KB (measured 7.96 KB)
- item: 13.95 KB → 12.45 KB (measured 12.31 KB)
- item-root: 12.85 KB → 11.45 KB (measured 11.31 KB)
- alert: 6.5 KB → 5.75 KB (measured 5.64 KB)
- theme-switcher: 18.55 KB → 17.75 KB (measured 17.65 KB)
- scroll-area: 13.35 KB → 12.25 KB (measured 12.12 KB)
- sidebar: 26.6 KB → 24.55 KB (measured 24.42 KB)
- sidebar-header: 11.5 KB → 10.6 KB (measured 10.46 KB)
- sidebar-footer: 11.55 KB → 10.6 KB (measured 10.50 KB)
- breadcrumb-item: 13.15 KB → 11.6 KB (measured 11.46 KB)
- sidebar-menu: 23.4 KB → 21.5 KB (measured 21.40 KB)
- sidebar-menu-root: 22.95 KB → 21.1 KB (measured 20.96 KB)
- sidebar-menu-group: 13.3 KB → 11.85 KB (measured 11.73 KB)
- sidebar-menu-sub: 12.15 KB → 11.15 KB (measured 11.05 KB)
- sidebar-menu-sub-trigger: 16.6 KB → 15.75 KB (measured 15.61 KB)
- sidebar-menu-sub-content: 14.15 KB → 12.6 KB (measured 12.50 KB)
- sidebar-menu-back: 13.15 KB → 12.2 KB (measured 12.10 KB)
- sidebar-menu-item: 13.75 KB → 12.7 KB (measured 12.57 KB)
- tabs: 18 KB → 16.55 KB (measured 16.42 KB)
- tabs-root: 13.15 KB → 12.3 KB (measured 12.19 KB)
- navigation-menu: 28.5 KB → 25.65 KB (measured 25.53 KB)
- navigation-menu-root: 17.55 KB → 15.55 KB (measured 15.43 KB)
- dialog-description: 11.55 KB → 10.6 KB (measured 10.49 KB)
- dialog-title: 11.5 KB → 10.55 KB (measured 10.44 KB)
- drawer-description: 11.55 KB → 10.6 KB (measured 10.49 KB)
- drawer-title: 11.5 KB → 10.55 KB (measured 10.44 KB)
- panel-root: 11.75 KB → 10.8 KB (measured 10.69 KB)
- panel-content: 15.2 KB → 13.9 KB (measured 13.77 KB)
- panel-footer: 11.65 KB → 10.65 KB (measured 10.55 KB)
- panel-header: 11.6 KB → 10.8 KB (measured 10.70 KB)
- tool-approval: 16.55 KB → 11.15 KB (measured 11.02 KB): chat round 2 — inline Markdown in a title no longer pulls in the citation chip
- agent-question: 17.3 KB → 11.9 KB (measured 11.76 KB): chat round 2 — inline Markdown in a heading no longer pulls in the citation chip
  Budget-raise: card 13.75 → 13.85 KB — naming standard (slot/prop renames lengthen strings; no new logic)
  Budget-raise: site-nav 56.65 → 56.75 KB — naming standard (longer prop names; no new logic)
  Budget-raise: wizard 7.6 → 7.7 KB — naming standard (status vocabulary; no new logic)
  Budget-raise: log-view 42.05 → 42.15 KB — naming standard (status vocabulary; no new logic)
  Budget-raise: navigation-menu 25.65 → 25.9 KB — naming standard: Viewport now builds the overlay chain (Portal/Positioner/Popup/Arrow) itself so the compound keeps only shadcn part words
  Budget-raise: site-nav 56.75 → 57.05 KB — follows navigation-menu's Viewport wrapper
  Budget-raise: site-layout → 76.55 KB, site-page → 8.15 KB, recognition-marquee → 21.1 KB, multi-select → 29.5 KB — naming standard: category folder moves reordered imports and renamed parts; no new logic

## Roadmap 1 (2026-11-16)

One line per raised entry since cd72fb4c8 (the lanes' raises and the integration fixes); paste them into the PR body.

Budget-raise: console-layout-root 72.8 KB → 73 KB (measured 72.88 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: site-layout 76.55 KB → 76.8 KB (measured 76.72 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: doc-layout 68.3 KB → 68.55 KB (measured 68.52 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus; and Roadmap 1 docs: the page outline registry (use-heading-navigation).
Budget-raise: doc-markdown 24.7 KB → 25.9 KB (measured 25.76 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus; and Roadmap 1 docs: the page outline registry (use-heading-navigation).
Budget-raise: browser-frame 14.05 KB → 14.3 KB (measured 14.17 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: search-trigger 9.35 KB → 9.65 KB (measured 9.51 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: copy-prompt-button 8.6 KB → 8.9 KB (measured 8.79 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: doc-agent-card 13.9 KB → 14.05 KB (measured 13.95 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: property-filter 31.95 KB → 32.2 KB (measured 32.08 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: chip 7.45 KB → 7.75 KB (measured 7.65 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: doc-code-group 31.55 KB → 31.85 KB (measured 31.73 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: doc-heading 1.1 KB → 1.2 KB (measured 1.19 KB): Roadmap 1 docs: headings register in the page outline (use-heading-navigation).
Budget-raise: doc-prompt 11.75 KB → 12.1 KB (measured 11.96 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: doc-page-header 30.35 KB → 30.5 KB (measured 30.40 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: console-application-scene 115.4 KB → 115.7 KB (measured 115.57 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: console-trace-scene 68.75 KB → 69.05 KB (measured 68.94 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: article-body 44.3 KB → 44.6 KB (measured 44.47 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: story-index 32.9 KB → 33.3 KB (measured 33.20 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: copy-command 10.55 KB → 10.85 KB (measured 10.74 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: hero-form-section 45.5 KB → 45.85 KB (measured 45.72 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: competitor-comparison 24.3 KB → 24.55 KB (measured 24.43 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: plan-comparison 36.5 KB → 36.8 KB (measured 36.73 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: job-posting 51.2 KB → 51.4 KB (measured 51.32 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: site-footer 36.35 KB → 36.7 KB (measured 36.59 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: chart 23.75 KB → 24.05 KB (measured 23.94 KB): Roadmap 1 chart: span-aware date labels pick day or hour ticks from the range.
Budget-raise: chart-root 15.5 KB → 15.7 KB (measured 15.61 KB): Roadmap 1 chart: span-aware date labels pick day or hour ticks from the range.
Budget-raise: timestamp 18.6 KB → 18.95 KB (measured 18.85 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: hotspot 12.65 KB → 12.9 KB (measured 12.78 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: tree 8.4 KB → 10.1 KB (measured 10.00 KB): Roadmap 1 Tree windowing: only the rows in view render, so a 10,000-node tree stays fast.
Budget-raise: field 8.65 KB → 8.8 KB (measured 8.69 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: field-label 6.95 KB → 7.25 KB (measured 7.14 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: section-header 9.85 KB → 10.2 KB (measured 10.09 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: settings-section 7.7 KB → 7.95 KB (measured 7.82 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: phone-input 28.8 KB → 29.1 KB (measured 29.00 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: multi-select 29.5 KB → 29.85 KB (measured 29.75 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: code-block 31.1 KB → 31.4 KB (measured 31.27 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: log-viewer-content 28.05 KB → 28.2 KB (measured 28.10 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: trace 20.65 KB → 20.85 KB (measured 20.74 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: topology-diagram 26.85 KB → 27.25 KB (measured 27.11 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: tool-approval 11.45 KB → 11.65 KB (measured 11.54 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: artifact-canvas 10.95 KB → 11.3 KB (measured 11.20 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: artifact-preview 10.75 KB → 11.1 KB (measured 11.00 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: chat-message 24.75 KB → 25.1 KB (measured 25.00 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: chat-message-feedback 8.75 KB → 9 KB (measured 8.88 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: citation 6.5 KB → 6.8 KB (measured 6.69 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: streaming-response 34.85 KB → 35.1 KB (measured 34.99 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: button-group 15.35 KB → 15.5 KB (measured 15.39 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: combobox 12.8 KB → 13.05 KB (measured 12.94 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: schema-form 60.45 KB → 60.8 KB (measured 60.72 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: overflow-count 13.95 KB → 14.2 KB (measured 14.09 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: table-cell-id 9.55 KB → 9.85 KB (measured 9.72 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: table-cell-tags 15.05 KB → 15.25 KB (measured 15.13 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: table-cell-actions 11.3 KB → 11.5 KB (measured 11.39 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: filter-menu 35.15 KB → 35.9 KB (measured 35.79 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: filter-menu-root 31.45 KB → 32.2 KB (measured 32.06 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: filter-menu-chip-group 21.45 KB → 21.75 KB (measured 21.63 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: copy-button 9.15 KB → 9.5 KB (measured 9.38 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: split-button 15.1 KB → 15.25 KB (measured 15.14 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: log-viewer 42.15 KB → 42.35 KB (measured 42.25 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: log-viewer-steps 40 KB → 40.25 KB (measured 40.13 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: table-export-button 8.3 KB → 8.55 KB (measured 8.43 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: table-refresh-button 8.3 KB → 8.55 KB (measured 8.41 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: toast 10.6 KB → 11.1 KB (measured 11.00 KB): Roadmap 1 toast: start and end positions follow the reading direction (useDirection, RTL corners).
Budget-raise: toast-root 10.3 KB → 10.85 KB (measured 10.71 KB): Roadmap 1 toast: start and end positions follow the reading direction (useDirection, RTL corners).
Budget-raise: hint 5.8 KB → 6 KB (measured 5.88 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: theme-switcher 17.75 KB → 17.95 KB (measured 17.84 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: context-menu-root 6.8 KB → 7 KB (measured 6.86 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: dropdown-menu 11.15 KB → 11.3 KB (measured 11.17 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: dropdown-menu-root 6.55 KB → 6.85 KB (measured 6.74 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: dropdown-menu-sub-content 4.8 KB → 4.95 KB (measured 4.83 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: multi-select-trigger 9.65 KB → 10.05 KB (measured 9.92 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: multi-select-content 20.6 KB → 20.95 KB (measured 20.86 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: select-content 18.7 KB → 18.95 KB (measured 18.81 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: console-layout 74.1 KB → 74.3 KB (measured 74.20 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: sidebar 24.55 KB → 24.7 KB (measured 24.56 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: sidebar-root 24.35 KB → 24.5 KB (measured 24.36 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: tooltip 5.3 KB → 5.65 KB (measured 5.51 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: hover-card 5.35 KB → 5.6 KB (measured 5.50 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: hover-card-root 4.1 KB → 4.35 KB (measured 4.25 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: popover 10.6 KB → 10.8 KB (measured 10.69 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: popover-root 4.95 KB → 5.15 KB (measured 5.04 KB): Roadmap 1 overlays: usePlacement resolves side (start/end), align and sideOffset against the text direction, reached through Tooltip, Popover, HoverCard or the menus.
Budget-raise: css-button 10.5 KB → 10.65 KB (measured 10.51 KB, gzipped CSS of a Button-only app): Roadmap 1 fixes: the theme ships its fonts, so fonts.css declares @font-face rules with unicode-range for the local woff2 files instead of pointing at a font host.
Budget-raise: site-page 8.15 → 8.55 KB (measured 8.41): old page-JSON section ids keep resolving after the 37 -section renames.
Budget-raise: date-picker-root 17.6 → 17.75 KB (measured 17.61 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: date-picker 17.8 → 17.95 KB (measured 17.82 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: date-range-picker 34.45 → 34.6 KB (measured 34.47 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: data-table 56.25 → 56.4 KB (measured 56.28 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: confirm-dialog 25.05 → 25.2 KB (measured 25.07 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: site-header-section 57.05 → 57.2 KB (measured 57.07 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: pricing-plans-section 21.4 → 21.55 KB (measured 21.41 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: client-quotes-section 26.25 → 26.4 KB (measured 26.26 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: listing-index-section 39.7 → 39.85 KB (measured 39.73 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: architecture-tabs-section 21.6 → 21.75 KB (measured 21.62 KB): the Button label renders in a span that clips with an ellipsis and its wrapper takes min-w-0 max-w-full, so a Button shrinks inside a narrow container at 200% text size (fix-ci lane); merging the anchor and button roots into one element saved only 0.03 KB.
Budget-raise: plan-comparison-section 36.8 → 37.15 KB (measured 37.04 KB): each feature category opens in its own tbody with a start-aligned head (+0.24 KB), plus the Button label span.
Budget-raise: site-page 8.55 → 9.95 KB (measured 9.83 KB): SitePage translates old section props and values from the 6.0 rename map (+0.88 KB) and routes media bands with no picture to feature-scroll or console-showcase, drawing scenes through the static scene registry (+0.54 KB). Every section stays a lazy chunk; the growth is the translation tables in site-page-sections.ts, which run synchronously before a section resolves.
Budget-raise: browser-frame 14.3 KB → 14.45 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: copy-prompt-button 8.9 KB → 9.05 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: doc-agent-card 14.05 KB → 14.3 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: doc-prose 3.5 KB → 3.65 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: doc-code-group 31.85 KB → 32 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: doc-prompt 12.1 KB → 12.3 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: console-trace-scene 69.05 KB → 69.25 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: article-body-section 44.6 KB → 44.7 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: copy-command-section 10.85 KB → 11.05 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: timestamp 18.95 KB → 19.1 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: section-header 10.2 KB → 10.4 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: code-block 31.4 KB → 31.55 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: log-viewer-content 28.2 KB → 28.4 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: trace 20.85 KB → 21.1 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: topology-diagram 27.25 KB → 27.35 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: artifact-canvas 11.3 KB → 11.5 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: artifact-preview 11.1 KB → 11.3 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: streaming-response 35.1 KB → 35.25 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: table-cell-link 18.7 KB → 18.95 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: table-cell-id 9.85 KB → 10 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: copy-button 9.5 KB → 9.65 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: log-viewer 42.35 KB → 42.55 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).
Budget-raise: log-viewer-steps 40.25 KB → 40.45 KB (+0.1 to +0.25 KB): copying falls back to a hidden selected field when the clipboard API is missing or refuses (a page served over plain http), so CopyButton and every copy control copy instead of opening the manual-copy popover (utils/clipboard, 2026-11-16).

Budget-raise: site-layout 76.8 KB → 76.95 KB (measured 76.91 KB): the site footer is a one-row bar that spans like the header, and the brand is the home link through AppHeader.Brand (moved from review/impeccable, 2026-11-17).
Budget-raise: doc-layout 68.55 KB → 68.9 KB (measured 68.85 KB): the DocLayout search sits at the header end, the brand is the home link with its product label, and pages close with the console footer bar (moved from review/impeccable, 2026-11-17).
Budget-raise: diagram 11.25 KB → 11.3 KB (measured 11.26 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: data-grid 10.25 KB → 10.5 KB (measured 10.49 KB): DataGrid pastes a cell block or fills a range, typed and clipped, and copies through the native copy event (moved from review/impeccable, 2026-11-17).
Budget-raise: collection-preferences 31.6 KB → 31.65 KB (measured 31.60 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: doc-prose 3.65 KB → 3.75 KB (measured 3.70 KB): DocProse styles tables, scrolls wide ones sideways, and keeps a code chip inside a link a link (moved from review/impeccable, 2026-11-17).
Budget-raise: media-tabs 8.65 KB → 8.7 KB (measured 8.66 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: article-body-section 44.7 KB → 44.85 KB (measured 44.84 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: article-cards-section 5.85 KB → 5.9 KB (measured 5.87 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: article-highlight-section 11.65 KB → 11.7 KB (measured 11.68 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: story-index-section 33.3 KB → 33.35 KB (measured 33.31 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: capability-grid-section 7.2 KB → 7.3 KB (measured 7.25 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: console-showcase-section 21.4 KB → 21.45 KB (measured 21.41 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: site-header-section 57.2 KB → 57.45 KB (measured 57.42 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: network-section 26.5 KB → 26.55 KB (measured 26.50 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: job-posting-section 51.4 KB → 51.5 KB (measured 51.47 KB): framed parts share one hairline where they meet (never double a line: SectionModule data-frame-edges), with the footer, header and DocProse changes it imports (moved from review/impeccable, 2026-11-17).
Budget-raise: settings-section 7.95 KB → 8.05 KB (measured 8.01 KB): copy goes through the shared utils/clipboard helper, which also works on plain http pages (moved from review/impeccable, 2026-11-17).
Budget-raise: locales-pt-BR 10.05 KB → 10.35 KB (measured 10.33 KB): new strings for CopyText, SkipLink, PromptInput (attach, dictate, model, tools), DataGrid paste and the topology confirm (moved from review/impeccable, 2026-11-17).
Budget-raise: locales-es 10.2 KB → 10.5 KB (measured 10.47 KB): new strings for CopyText, SkipLink, PromptInput (attach, dictate, model, tools), DataGrid paste and the topology confirm (moved from review/impeccable, 2026-11-17).
Budget-raise: topology-diagram 27.35 KB → 27.8 KB (measured 27.75 KB): a binding applies only after Apply, with Cancel to drop it (confirm step), and the node header band is separated from its name row (moved from review/impeccable, 2026-11-17).
Budget-raise: app-header 1.85 KB → 2.4 KB (measured 2.38 KB): AppHeader.Brand is the home link (href, aria-label) and draws the product label beside the mark (moved from review/impeccable, 2026-11-17).
Budget-raise: console-layout-root 73 KB → 73.3 KB (measured 73.29 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: site-layout 76.95 KB → 77.05 KB (measured 77.01 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: doc-layout 68.9 KB → 69.05 KB (measured 69.04 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: diagram 11.3 KB → 11.55 KB (measured 11.50 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: doc-page-header 30.5 KB → 30.6 KB (measured 30.56 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: media-tabs 8.7 KB → 8.75 KB (measured 8.72 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: console-trace-scene 69.25 KB → 69.35 KB (measured 69.31 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: article-body-section 44.85 KB → 45 KB (measured 44.96 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: article-index-section 34.85 KB → 34.9 KB (measured 34.86 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: console-showcase-section 21.45 KB → 21.6 KB (measured 21.58 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: site-header-section 57.45 KB → 57.5 KB (measured 57.48 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: competitor-comparison-section 24.55 KB → 24.65 KB (measured 24.63 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: client-mosaic-section 7.1 KB → 7.2 KB (measured 7.16 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: recognition-marquee-section 21.1 KB → 21.15 KB (measured 21.11 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: architecture-tabs-section 21.75 KB → 22 KB (measured 21.99 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: topology-diagram 27.8 KB → 27.85 KB (measured 27.80 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: filter-menu 35.9 KB → 35.95 KB (measured 35.92 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: log-viewer 42.55 KB → 42.6 KB (measured 42.58 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: log-viewer-steps 40.45 KB → 40.5 KB (measured 40.45 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: console-layout 74.3 KB → 74.65 KB (measured 74.60 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: breadcrumb 25.15 KB → 25.3 KB (measured 25.26 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: breadcrumb-root 25.15 KB → 25.25 KB (measured 25.21 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: command 26.65 KB → 26.8 KB (measured 26.75 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: command-root 20.9 KB → 21.05 KB (measured 21.00 KB): the review/impeccable fixes and the ai-branch work each grew this entry on their own; merging the two adds both (2026-11-17).
Budget-raise: doc-code-group 32 KB → 32.85 KB (measured 32.83 KB): it renders a code-block, which gained JSON, SQL and Python highlighting merged from main (#1189) (2026-11-17).
Budget-raise: console-application-scene 115.7 KB → 115.8 KB (measured 115.76 KB): it draws a code-block, which gained JSON, SQL and Python highlighting from main (#1189) (2026-11-17).
Budget-raise: code-block 31.55 KB → 32.4 KB (measured 32.37 KB): JSON, SQL and Python highlighting merged from main (#1189), plus the copy-button backing so long lines do not show around it (#1187) (2026-11-17).
Budget-raise: streaming-response 35.25 KB → 36.15 KB (measured 36.10 KB): it renders a code-block, which gained JSON, SQL and Python highlighting merged from main (#1189) (2026-11-17).
Budget-raise: doc-frame 5.75 KB → 8.2 KB (measured 8.16 KB): an autoplaying clip now carries a pause control (an `IconButton`) and starts itself after mount so it can stay paused under a reduced-motion preference — WCAG 2.2.2, owner decision AU4 (2026-11-17).
Budget-raise: locales-pt-BR 10.35 KB → 10.4 KB (measured 10.37 KB): AvatarGroup (C-07) adds its two plural messages to the catalog, which had 15 bytes of headroom.
Budget-raise: console-layout-root 73.3 KB → 73.4 KB (measured 73.35 KB): the compact header keeps a page trail's control crumbs (the environment switch) in place of the brand, owner decision AU5 (2026-11-17).
Budget-raise: console-layout 74.65 KB → 74.75 KB (measured 74.67 KB): the same compact control crumbs, owner decision AU5 (2026-11-17).
Budget-raise: popover 10.8 KB → 10.85 KB (measured 10.82 KB): the shared overlay trigger host attaches its click and keydown listeners natively, so a click fired in the millisecond the trigger mounted is no longer dropped by Vue's listener timestamp guard (M2.10 row 73) (2026-11-17).
Budget-raise: doc-frame 8.2 KB → 8.3 KB (measured 8.26 KB): the autoplay pause control names its clip ("Pause animation: {alt}") so several frames on a page have distinct names (2026-11-17).
Budget-raise: locales-pt-BR 10.4 KB → 10.45 KB (measured 10.42 KB): the catalog adds DocFrame's two named pause and play messages (2026-11-17).
Budget-raise: locales-es 10.5 KB → 10.55 KB (measured 10.54 KB): the same two DocFrame messages (2026-11-17).
Budget-raise: trace 21.1 KB → 21.9 KB (measured 21.84 KB): the trace draws its critical path under the bars and shows self time and time on the path in the details (`highlightCriticalPath`, best-in-class tracing parity); the entry measured 21.13 KB before the change (2026-11-17).
Budget-raise: console-trace-scene 69.35 KB → 70.1 KB (measured 70.09 KB): the scene renders a trace, which gained the critical path and self time (2026-11-17).
Budget-raise: trace 21.9 KB → 36.3 KB (measured 36.21 KB): the toolbar holds a `ToggleGroup` that switches the Waterfall, Timeline and Tree views, and the timeline keeps hidden bars out of the keyboard order and labels only bars wide enough (owner request, 2026-11-17). Most of the growth is `tailwind-merge`, which `ToggleGroup` brings through `cn`; 51 components already import `cn` (ConsoleLayout and LogViewer among them), so in an app the shared chunk is already loaded and the trace adds about the toggle group's own code.
Budget-raise: console-trace-scene 70.1 KB → 73.9 KB (measured 73.82 KB): the scene renders a trace, which gained the view switch (2026-11-17).
Budget-raise: config-provider 11.25 KB → 11.35 KB (measured 11.31 KB): the English catalog it carries gained the trace's view, critical path and self time messages (2026-11-17).
Budget-raise: locales-pt-BR 10.45 KB → 10.5 KB (measured 10.49 KB): the same trace messages (2026-11-17).
Budget-raise: locales-es 10.6 KB → 10.65 KB (measured 10.62 KB): the same trace messages (2026-11-17).
Budget-raise: date-picker-root 17.75 KB → 17.9 KB (measured 17.84 KB): the trigger wraps a long value instead of cutting it off, and on a phone the panel opens as a full-width bottom sheet over a backdrop (owner request, 2026-11-18).
Budget-raise: date-range-picker 34.6 KB → 37.55 KB (measured 37.48 KB): the time range picker gains the Console parity features the owner asked for: Today and This week (ranges rounded to the start of the day or week in the zone), End at now (`since` ranges), auto refresh (`Switch`, interval, `refresh` event), the always-visible custom duration, the two-column quick ranges and the phone sheet (2026-11-18).
Budget-raise: config-provider 11.35 KB → 11.5 KB (measured 11.44 KB): the English catalog it carries gained the time range picker’s Today, This week, End at now and auto-refresh messages (2026-11-18).
Budget-raise: locales-pt-BR 10.5 KB → 10.7 KB (measured 10.62 KB): the same time range picker messages (2026-11-18).
Budget-raise: locales-es 10.65 KB → 10.8 KB (measured 10.74 KB): the same time range picker messages (2026-11-18).
Budget-raise: use-time-range 0.9 KB → 1.4 KB (measured 1.37 KB): `useTimeRange` rounds Today and This week in the time zone (option `timeZone`, else the ConfigProvider zone), which brings the wall-clock zone conversion it skipped before (2026-11-18).
Budget-raise: filter-menu 36.05 KB → 36.2 KB (measured 36.11 KB): its custom range is a `DateRangePicker`, which grew (2026-11-18).
Budget-raise: filter-menu-root 32.3 KB → 32.45 KB (measured 32.38 KB): the same `DateRangePicker` growth (2026-11-18).
Budget-raise: date-picker 17.95 KB → 18.1 KB (measured 18.05 KB): the same wrapping trigger and phone sheet (2026-11-18).
Budget-raise: date-range-picker 37.55 KB → 44.85 KB (measured 44.72 KB): round 2 of the time range proposal — each time field is now the existing `Combobox` (a typed time or a pick from a 30-minute list that opens under the field), so the panel stays as thin as the calendar; reusing Combobox instead of a new time list costs its code once (2026-11-18).
Budget-raise: date-picker 18.1 KB → 24.6 KB (measured 24.47 KB): the same `Combobox` time field, shared with DateRangePicker through the date fields part (2026-11-18).
Budget-raise: date-picker-root 17.9 KB → 24.4 KB (measured 24.24 KB): the same `Combobox` time field (2026-11-18).
Budget-raise: combobox 13.05 KB → 13.15 KB (measured 13.09 KB): the list opens scrolled to the committed option, and an `icon` prop lets a time field show a clock instead of the search glass, so a 48-entry time list shows the current time (2026-11-18).
Budget-raise: schema-form 60.8 KB → 61 KB (measured 60.89 KB): it renders `Combobox`, which grew by the scroll-to-current change (2026-11-18).
Budget-raise: table-filter 6.35 KB → 6.45 KB (measured 6.42 KB): the same `Combobox` growth (2026-11-18).

- llms-full.txt cap 2,080,000 → 2,100,000 bytes (2026-11-16): the Web Design Guide moved in from azion-ai-toolkit and the round-2 page guidance; measured 2,080,508.

## What an `entryOnly` budget leaves out (2026-11-17, M2.10 row 82)

`node scripts/check-size.mjs --lazy <entry>` lists, under each `entryOnly` entry, every chunk its initial code can request on render, with the gzipped size of what that request loads beyond the entry. For `media-split-section` (14.46 KB counted) and `media-split-stack-section` (14.79 KB counted) the excluded chunks are the scenes (`console-application-scene` 124.12 KB, `console-trace-scene` 71.53 KB, `brand-globe-scene` 15.13 KB, `diagram` 14.24 KB, `spinning-globe` 6.57 KB, `runtime-api-scene` 6.21 KB, `runtime-api-cloud` 5.44 KB), the console mockup (2.46 KB) and the illustration runtime (`registry` 1.56 KB, `scene` 1.32 KB). The scenes and the mockup load only when the page data names one and carry their own budgets, so leaving them out is right. The illustration runtime is the one real under-count: a section with an `illustration` loads 2.88 KB plus its drawing on top of the counted entry. The budgets stay as they are; a section page that always draws an illustration should read the `--lazy` line next to the entry.
Budget-raise: phone-input 29.1 KB → 33.25 KB (measured 33.13 KB): owner request 2026-11-18, PhoneInput offers every country and territory with a calling code (245, from libphonenumber metadata) instead of a curated 34, and the closed trigger shows the flag, name and dial code.
Budget-raise: hero-form-section 45.85 KB → 50.6 KB (measured 50.47 KB): its phone field is PhoneInput, which now offers every country and territory with a calling code (owner request 2026-11-18).
Budget-raise: job-posting-section 51.5 KB → 56.25 KB (measured 56.15 KB): its phone field is PhoneInput, which now offers every country and territory with a calling code (owner request 2026-11-18).
Budget-raise: listing-index-section 39.85 KB → 39.95 KB (measured 39.85 KB): Select's trigger gained the trailing slot PhoneInput uses for the dial code (owner request 2026-11-18), on a budget with no headroom.
Budget-raise: log-viewer-content 28.4 KB → 28.5 KB (measured 28.45 KB): owner request 2026-11-18, the time and level are columns of the whole log (each sized to its longest value), so every message starts at the same x; the search highlight was folded into one render helper to pay for most of it, on a budget with 0.01 KB headroom.
Budget-raise: log-viewer 42.6 KB → 42.7 KB (measured 42.65 KB): the LogViewer.Content log columns above.
Budget-raise: log-viewer-steps 40.5 KB → 40.6 KB (measured 40.53 KB): renders LogViewer.Content, the log columns above.
Budget-raise: console-trace-scene 73.9 KB → 74.05 KB (measured 73.97 KB): renders LogViewer.Content, the log columns above (+0.02 KB); it already measured 73.95 KB, over its budget, before this change.
Budget-raise: console-application-scene 115.8 KB → 115.95 KB (measured 115.9 KB): owner report 2026-11-18, Tabs.List placed its active indicator in on-screen pixels, so inside a CSS-scaled console mock-up the highlight sat off its label; it now measures in the list's own layout pixels and re-measures when any tab changes size (+0.12 KB on every Tabs.List, which is also the 73.95 KB console-trace-scene measured above).
Budget-raise: table-cell-time 18.7 KB → 18.75 KB (measured 18.70 KB): it renders Avatar, whose default pattern colors moved off the removed --text-primary to the logo orange and brand blue (owner decision RV-H1, 2026-11-18; +a few bytes).
Budget-raise: doc-markdown 26 KB → 26.05 KB (measured 26.00 KB, a few bytes over): owner report 2026-11-18, the inline code chip of DocProse, DocCallout and DocItem also matched `pre > code` and drew one pill per line of a code block; the chip selectors now exclude code inside `pre`.
Budget-raise: doc-callout 6.3 KB → 8.45 KB (measured 8.36 KB): owner request 2026-11-18, an inline command in a callout copies on click like DocProse chips do, and a chip marked data-command is a keyboard button with a polite Copied announcement; the callout now carries the shared useInlineCodeCopy composable, the clipboard helper, the copy tooltip and the copy messages.
Budget-raise: doc-prose 3.75 KB → 4.35 KB (measured 4.28 KB): the inline-code copy moved into the shared useInlineCodeCopy composable and gained the keyboard path for command chips (role, tabindex, accessible name, Enter and Space) and a polite live region.
Budget-raise: doc-markdown 26.05 KB → 28.1 KB (measured with both 2026-11-18 changes): renders DocCallout, which now copies its inline commands (the doc-callout raise above).
Budget-raise: article-body-section 45.1 KB → 45.75 KB (measured 45.62 KB): renders DocProse, whose inline-code copy gained the keyboard path for command chips and a polite live region (the doc-prose raise above).
Budget-raise: compliance-logos-section 7.9 KB → 7.95 KB (measured 7.91 KB): owner report 2026-11-18 (RV05, RV-C1), MediaSplit splits on its own width (a container query) instead of the window's and pads a large copy one step tighter in a narrow split, so TemplateGallerySection keeps its 50/50 split with a two-line headline; the band renders MediaSplit inline, on a budget with 0 KB headroom.
Budget-raise: tutorial-panel 9.55 KB → 9.75 KB (measured 9.72 KB): the hotspot's five locale strings moved into the shared `tutorialPanel` group when `Hotspot` became `TutorialPanelHotspot`, and the provider keeps one open tutorial step per page (owner report 2026-11-18, two step popovers opened at once on the Hotspot page).
Budget-raise: tutorial-panel-root 8.9 KB → 9 KB (measured 8.94 KB): the same five locale strings, now in the `tutorialPanel` group the panel reads.
Budget-raise: tutorial-panel-provider 1.1 KB → 1.15 KB (measured 1.13 KB): the one-open-step owner (`lib/open-step-owner.ts`), so starting a tutorial in one provider closes the step another provider had open.
Budget-raise: tutorial-panel-hotspot 13 KB → 13.25 KB (measured 13.21 KB): renamed from `hotspot` (13 KB); it now reads the whole `tutorialPanel` locale group instead of its own five strings.
Budget-raise: locales-pt-BR 10.5 KB → 10.55 KB (measured 10.50 KB): merging the website naming review with the owner review fixes of 2026-11-18 puts the `docTableOfContents` group (renamed from `docOnThisPage`) and the hotspot strings moved into `tutorialPanel` in one catalog, past a budget with no headroom.
Budget-raise: client-quotes-section 26.6 KB → 26.7 KB (measured 26.63 KB): WN-S02 moved the page frame (`container`, `spacer`, `module`, `module-header`) from `marketing/` to `layout/`; the import sort that follows reorders the bundled modules, which gzips slightly worse. No new code.
Budget-raise: photo-marquee-section 7.25 KB → 7.3 KB (measured 7.25 KB): WN-S02 moved the page frame (`container`, `spacer`, `module`, `module-header`) from `marketing/` to `layout/`; the import sort that follows reorders the bundled modules, which gzips slightly worse. No new code.
Budget-raise: template-gallery-section 28.45 KB → 28.65 KB (measured 28.58 KB): WN-S02 moved the page frame (`container`, `spacer`, `module`, `module-header`) from `marketing/` to `layout/`; the import sort that follows reorders the bundled modules, which gzips slightly worse. No new code.
Budget-raise: recognition-marquee-section 21.15 KB → 21.35 KB (measured 21.31 KB): WN-S02 moved the page frame (`container`, `spacer`, `module`, `module-header`) from `marketing/` to `layout/`; the import sort that follows reorders the bundled modules, which gzips slightly worse. No new code.
Budget-raise: tree 10.1 KB → 10.35 KB (measured 10.28 KB): owner report 2026-11-18 (RV-T1, RV-T2), the new `size` prop (small, medium, large rows with their padding, type and indent steps), the inset 1px focus border and the guard that keeps Shift and Ctrl+click from selecting label text.
Budget-raise: doc-markdown 28.1 KB → 28.25 KB (measured 28.10 KB): RV-M1, DocTabs and DocTab are removed and DocMarkdown renders the MDX `<Tabs><Tab title>` tags straight onto the four `Tabs` parts (four lazy imports and the panel mapping instead of two lazy DocTabs imports).
Budget-raise: locales-es 10.8 KB → 10.85 KB (measured 10.80 KB): merging the website naming review with the owner review fixes of 2026-11-18 puts the renamed `docTableOfContents` group and the new date picker and tree messages in one catalog.
Budget-raise: css-button 10.85 KB → 11.1 KB (measured 11.04 KB; the base branch already measured 10.94 KB, over its limit): owner report 2026-11-18 (RV-B1), the theme's three medium-weight `text-title-*` roles add their custom properties (size, line height, weight, tracking, wrap, and the two breakpoint sizes of `text-title-lg`) to every app's stylesheet.
Budget-raise: css-console 24 KB → 24.1 KB (measured 24.01 KB): the same `text-title-*` role properties (RV-B1).
Budget-raise: recognition-marquee-section 21.15 KB → 21.2 KB (measured 21.16 KB): `cn` now knows the `title`, `amount` and `tag` type roles, so it no longer drops them when a text colour follows (RV-B1).
Budget-raise: code-block 32.4 KB → 32.45 KB (measured 32.4 KB): the same `cn` role list (RV-B1).
Budget-raise: schema-form 61 KB → 61.05 KB: the same `cn` role list (RV-B1), on top of the date range picker raise.
Budget-raise: date-picker 24.6 KB → 41.7 KB (measured 41.57 KB): the calendar caption gains Month and Year selects between its arrows (owner 2026-11-18, decision RV-S2), built on the WebKit `Select` because the owner wants no native select; the Select's list brings `ScrollArea` and with it `cn` (tailwind-merge), which the date picker did not carry before.
Budget-raise: date-picker-root 24.4 KB → 41.5 KB (measured 41.36 KB): the same Month and Year `Select`s in the shared calendar caption (2026-11-18).
Budget-raise: date-range-picker 44.85 KB → 51.05 KB (measured 50.91 KB): the same Month and Year `Select`s, plus the Unit and Refresh every selects and the time zone selector moved from native selects to the WebKit `Select` and `Combobox` (owner 2026-11-18, decision RV-S4).
Budget-raise: locales-es 10.8 KB → 10.85 KB (measured 10.80 KB): the Month and Year names of the calendar caption selects (2026-11-18).
Budget-raise: flow-diagram-root 13.5 KB → 13.75 KB (measured 13.52 KB): the `uniform` prop (equal-size steps) the edge error page's request path needs (owner decision RV-D1, 2026-11-18).
Budget-raise: stats-section 4.5 KB → 4.65 KB (measured 4.63 KB): owner report 2026-11-18 (RV-U1), a Stats figure never wraps; the band counts the glyphs of its longest figure so the big-number role shrinks every figure to fit its cell.
Budget-raise: network-section 26.65 KB → 26.8 KB (measured 26.79 KB): the same Stats figure fit, which the network band renders (RV-U1).
Budget-raise: topology-diagram 27.95 KB → 28.1 KB (measured 28.03 KB): the `orientation` prop (`vertical` stacks the levels with a dashed line between them), so the edge error page draws its request path with TopologyDiagram and stacks it on a phone (owner decision RV-Z2, 2026-11-18).
Budget-raise: flow-diagram 14.5 KB → 21.35 KB (measured 21.27 KB): owner decision RV-Y1 (2026-11-18) merges TopologyDiagram into FlowDiagram; the compound gains the Header, Title, Description, Footer and Item parts and the data mode (`nodes` + `edges`: column ranking, labelled and coloured edges, the hidden connections list, the locale strings). The data card, the empty state and the loading skeleton are lazy chunks, so a composed diagram never downloads them; TopologyDiagram's own 28.1 KB entry is removed.
Budget-raise: flow-diagram-root 13.75 KB → 19.3 KB (measured 19.2 KB): the same data mode on the standalone root (RV-Y1, 2026-11-18).
Budget-raise: console-trace-scene 74.05 KB → 82 KB (measured 81.91 KB): the scene draws its path with the unified FlowDiagram (RV-Y1, 2026-11-18); the entry counts the diagram's lazy data card (copy button) and its locale strings although the scene composes its nodes by hand.
Budget-raise: hero-section 12 KB → 12.45 KB (measured 12.35 KB): the hero topology renders the unified FlowDiagram root (RV-Y1, 2026-11-18), which carries the data mode and the locale strings.
Budget-raise: date-range-picker 51.05 KB → 52.05 KB (measured 51.92 KB): the date limits the owner asked for (default `min` five years back and `max` the end of today, the new `maxDuration` applied to the calendar, the quick ranges, typed ranges and custom durations, with its message) and the Custom range row that opens the duration form on demand with Back to quick ranges (owner 2026-11-18, decisions RV-D2b and RV-D2c); removing the zone line saved part of it.
Budget-raise: console-layout-root 73.4 KB → 73.5 KB (measured 73.47 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: site-layout 77.05 KB → 77.15 KB (measured 77.09 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: doc-layout 69.05 KB → 69.15 KB (measured 69.11 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: article-index-section 34.9 KB → 34.95 KB (measured 34.91 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: story-index-section 33.35 KB → 33.4 KB (measured 33.36 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: site-header-section 57.5 KB → 57.55 KB (measured 57.51 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: context-menu 10.3 KB → 10.35 KB (measured 10.33 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: console-layout 74.75 KB → 74.85 KB (measured 74.78 KB): owner report 2026-11-18 (RV-N1), two filled list rows never touch; its sidebar and menu rows inset their fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`.
Budget-raise: breadcrumb-root 25.35 KB → 25.4 KB (measured 25.35 KB, over by a few bytes): owner report 2026-11-18 (RV-N1), the DropdownMenu rows its overflow menu renders inset their fill and their focus ring so two filled rows never touch.
Budget-raise: doc-markdown 28.25 KB → 28.8 KB (measured 28.70 KB): RV-F2-1, content channels; braced attribute values are read as JSON (a balanced-brace scanner and a relaxed JSON fallback), so `<FlowDiagram nodes={[…]} edges={[…]} />` carries the same data as the props and the page JSON. FlowDiagram itself is a lazy chunk, outside the entry.
Budget-raise: date-range-picker 52.05 KB → 52.65 KB (measured 52.54 KB): owner decision RV-P2-1 (2026-11-18), the Absolute tab opens on the calendar and a link button swaps it for the typed Start and End fields (End at now, now a checkbox, works in both views), Custom range is a link under the quick ranges, and Refresh every moves into the footer; the proposal options were removed, bringing the entry down from 54.29 KB.
Budget-raise: date-picker-root 41.5 KB → 41.6 KB (measured 41.55 KB): owner decision RV-P2-1, the shared date fields part can put its labels inline and the month grid can drop trailing empty weeks (`trimWeeks`), both used by DateRangePicker.
Budget-raise: date-picker 41.7 KB → 41.8 KB (measured 41.76 KB): owner decision RV-P2-1, the same inline labels and `trimWeeks` in the shared parts.
Budget-raise: table-filter 6.45 KB → 6.5 KB (measured 6.47 KB): owner decision RV-P2-1, the two DateRangePicker view-switch strings (`dateRangePicker.enterDates`, `showCalendar`) in the English catalog that the filter labels import statically.
Budget-raise: doc-markdown 28.8 KB → 31.2 KB (measured 31.12 KB): RV-C2-1, content channels: the chart tags (`<BarList>`, `<Chart>` and its mark tags, `<DonutChart>`, `<GaugeChart>`, `<MapChart>`, `<SparkChart>`, `<StatTile>`, `<StatTileGroup>`, `<Tracker>`) load through one lazy `src/assets/content-scenes.ts` import; the entry itself stays the same size, but the modules the charts share with it (Alert, Tag, the `en` catalog with the chart strings) now split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: site-page 9.95 KB → 10.25 KB (measured 10.21 KB): RV-C2-1, content channels: the chart scenes and `SitePageScene.children` (a Chart's marks, a StatTileGroup's tiles); the scenes load through one lazy `content-scenes.ts` import, and the modules the charts share with the page split into their own chunks.
Budget-raise: feature-scroll-section 17.35 KB → 17.9 KB (measured 17.86 KB): RV-C2-1, content channels: the scene registry it imports now names the chart scenes, loaded through one lazy `content-scenes.ts` import; the modules the charts share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: feature-widgets-section 17.95 KB → 18.1 KB (measured 18.05 KB): RV-C2-1, content channels: the scene registry it imports now names the chart scenes, loaded through one lazy `content-scenes.ts` import; the modules the charts share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: feature-tabs-section 54 KB → 54.6 KB (measured 54.54 KB): RV-C2-1, content channels: the scene registry it imports now names the chart scenes, loaded through one lazy `content-scenes.ts` import; the modules the charts share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: media-split-stack-section 15.5 KB → 15.8 KB (measured 15.77 KB): RV-C2-1, content channels: the scene registry it imports now names the chart scenes, loaded through one lazy `content-scenes.ts` import; the modules the charts share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: console-showcase-section 21.6 KB → 21.65 KB (measured 21.61 KB, over by a few bytes): RV-C2-1, content channels; the `diagram` cell gives its scene at least `min(100%, var(--container-3xl))`, so a chart or a stat strip that sizes to its container (BarList, MapChart, StatTile, StatTileGroup) is not drawn at zero width.
Budget-raise: doc-markdown 31.2 KB → 38.75 KB (measured 38.67 KB): RV-K2-1, content channels: the content tags (`<KeyValueList>` and its item tags, `<Quote>`, `<Stats>`, `<Faq>`, `<ThirdPartyLogo>`, `<PricingCard>`, `<IntegrationCard>`, `<PlanFeatureList>`, `<Embed>`, `<Illustration>`, `<Diagram>`, `<ConsoleMockup>`, `<NetworkMap>`, `<Carousel>`, `<AgentCard>`, `<CallToAction>`) and the pipe table rendered as the WebKit `Table` are all lazy chunks; the entry itself shrank (16.4 KB to 15.4 KB), but the modules the new chunks share with it (Link, RegistrationFrame, ItemList, Spinner, `use-translate`) now split into their own chunks, and the bundler's runtime helper lands in the `@vueuse/core` chunk the Carousel brings, which the static Alert to IconButton path then counts.
Budget-raise: site-page 10.25 KB → 10.4 KB (measured 10.36 KB): RV-K2-1, content channels: `SitePageScene.children` takes plain text, and the scene registry names the content scenes (`KeyValueList` and its parts, `Accordion` and its parts, `Card`, `CodeBlock`, `Embed`, `IntegrationCard`, `PlanFeatureList`), all loaded through the lazy `content-scenes.ts`.
Budget-raise: media-split-section 15.6 KB → 15.7 KB (measured 15.66 KB): RV-K2-1, content channels: the scene registry it imports names the content scenes (`KeyValueList`, `Accordion`, `Card`, `CodeBlock`, `Embed`, `IntegrationCard`, `PlanFeatureList` and their parts), loaded through the lazy `content-scenes.ts`; the modules they share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: feature-scroll-section 17.9 KB → 18.85 KB (measured 18.77 KB): RV-K2-1, content channels: the scene registry it imports names the content scenes (`KeyValueList`, `Accordion`, `Card`, `CodeBlock`, `Embed`, `IntegrationCard`, `PlanFeatureList` and their parts), loaded through the lazy `content-scenes.ts`; the modules they share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: feature-widgets-section 18.1 KB → 18.6 KB (measured 18.54 KB): RV-K2-1, content channels: the scene registry it imports names the content scenes (`KeyValueList`, `Accordion`, `Card`, `CodeBlock`, `Embed`, `IntegrationCard`, `PlanFeatureList` and their parts), loaded through the lazy `content-scenes.ts`; the modules they share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: feature-tabs-section 54.6 KB → 55.25 KB (measured 55.18 KB): RV-K2-1, content channels: the scene registry it imports names the content scenes (`KeyValueList`, `Accordion`, `Card`, `CodeBlock`, `Embed`, `IntegrationCard`, `PlanFeatureList` and their parts), loaded through the lazy `content-scenes.ts`; the modules they share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: media-split-stack-section 15.8 KB → 16.05 KB (measured 15.98 KB): RV-K2-1, content channels: the scene registry it imports names the content scenes (`KeyValueList`, `Accordion`, `Card`, `CodeBlock`, `Embed`, `IntegrationCard`, `PlanFeatureList` and their parts), loaded through the lazy `content-scenes.ts`; the modules they share with the section split into their own chunks, which the per-chunk gzip counts higher.
Budget-raise: media-split 5.2 KB → 5.28 KB (measured 5.21 KB): RV-T2-1, a texture is a backdrop for text only: the `Texture` it paints carries the `data-plain-ground` guard class (it hides itself beside a chart, diagram or content scene).
Budget-raise: site-page 10.4 KB → 10.55 KB (measured 10.50 KB): RV-T2-1, a texture is a backdrop for text only: `SitePage` stamps `data-plain-ground` on every page-JSON scene that is not a backdrop scene (`isBackdropScene` from the scene registry).
Budget-raise: media-tabs 8.75 KB → 8.83 KB (measured 8.76 KB): RV-T2-1, a texture is a backdrop for text only: the `Texture` it paints carries the `data-plain-ground` guard class (it hides itself beside a chart, diagram or content scene).
Budget-raise: console-showcase-section 21.65 KB → 21.75 KB (measured 21.67 KB): RV-T2-1, a texture is a backdrop for text only: the `Texture` it paints carries the `data-plain-ground` guard class (it hides itself beside a chart, diagram or content scene), and the diagram layout keeps its bottom padding at every width.
Budget-raise: hero-form-section 50.6 KB → 50.7 KB (measured 50.60 KB): RV-T2-1, a texture is a backdrop for text only: the `Texture` it paints carries the `data-plain-ground` guard class (it hides itself beside a chart, diagram or content scene).
Budget-raise: architecture-tabs-section 22.1 KB → 22.2 KB (measured 22.12 KB): RV-T2-1, a texture is a backdrop for text only: the `Texture` it paints carries the `data-plain-ground` guard class (it hides itself beside a chart, diagram or content scene).

Budget-raise: hero-section 12.45 KB → 12.6 KB (measured 12.53 KB): RV-H2-1, the hero keeps its dots behind the copy and off a diagram: `Hero`'s backdrop carries the guard classes that stop it above a marked `bottom` window and drop it beside a marked `top` or `media` window.
Budget-raise: hero-form-section 50.7 KB → 50.8 KB (measured 50.73 KB): RV-H2-1, the same `Hero` backdrop guard classes.
Budget-raise: tool-approval 11.65 KB → 14.2 KB (measured 13.77 KB): AI-A, editable arguments before approval (TanStack AI approvals with edited arguments): the opt-in arguments field composes `Field`, `Textarea` and `FieldError`.

Budget-raise: config-provider 11.6 KB → 12.3 KB (measured 12.21 KB): AI-A to AI-K, the English catalog it bundles gains the strings of the new AI components (AgentActivity, AgentQuestion, AudioPlayer, ImageGallery, McpAppFrame, PromptQueue, SubagentCard, VideoPlayer) and the new states of ToolCall, ToolApproval, Conversation and FilePreview.
Budget-raise: locales-pt-BR 10.8 KB → 11.55 KB (measured 11.47 KB): the same strings in Portuguese.
Budget-raise: locales-es 10.85 KB → 11.65 KB (measured 11.58 KB): the same strings in Spanish.
Budget-raise: conversation 4.75 KB → 6.4 KB (measured 6.25 KB): AI-B, Load earlier messages composes `Button` (sharing `Spinner` with `IconButton`) and keeps the reader's place when older messages are prepended.
Budget-raise: file-preview 6.9 KB → 7.6 KB (measured 7.52 KB): AI-K, the PDF viewer, base64 sources with their object-URL lifecycle, and the PDF, audio and video glyphs.
Budget-raise: config-provider 11.5 KB → 11.6 KB (measured 11.52 KB): RV-FL-1, the English catalog it carries gained the three `languageSelect` strings of the new `LanguageSelect`.
Budget-raise: locales-pt-BR 10.7 KB → 10.8 KB (measured 10.73 KB): RV-FL-1, the same three `languageSelect` strings in Portuguese.
Budget-raise: llms-full.txt 2,200,000 → 2,210,000 bytes: RV-FL-1, the `LanguageSelect` page (spec sections and examples) in the full AI bundle.
Budget-raise: package unpacked size 33,400,000 → 33,450,000 bytes (measured 33,402,105): RV-FL-1, the `LanguageSelect` source, examples, catalog and llms pages, merged with the TanStack AI message blocks.
Budget-raise: feature-tabs-section 55.25 KB → 55.3 KB (measured 55.25 KB, over by bytes): the CodeBlock it embeds no longer darkens an added or removed line on hover (two classes), because the hovered line dropped `--code-syntax-function` to 3.88:1 in light.
Budget-raise: accordion 3.25 KB → 3.35 KB, accordion-content 1.25 KB → 1.4 KB (measured 3.31 KB, 1.38 KB): RV-AC-1, the `padded` prop, the inner body wrapper and the inset classes that start the answer on the question's left edge, after the chevron when it leads.
Budget-raise: faq 4.7 KB → 4.8 KB, faq-section 7.2 KB → 7.3 KB, schema-form 61.05 KB → 61.2 KB (measured 4.73, 7.21 and 61.12 KB): RV-AC-1, the same Accordion classes in the components that bundle it.
Budget-raise: site-footer-section 36.9 KB → 43.6 KB, site-layout 78.3 KB → 85.8 KB (measured 41.53 KB and 81.69 KB, both now `entryOnly`): A3-L19, the site footer's language switch is the compact `LanguageSelect` (round flags, a search box and its composable) instead of a plain `Select`; the flag sprite stays a lazy chunk and is left out of the count, as for `language-select` and `phone-input`.
Budget-raise: doc-markdown 39.1 KB → 39.55 KB (measured 39.48 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: doc-agent-card 14.5 KB → 14.9 KB (measured 14.85 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: button 2.9 KB → 3.35 KB (measured 3.30 KB): the code-quality pilot (ROADMAP "Plan to launch" 1.7) added `disabledReason` (the button stays focusable and carries the reason as its description) and `loadingLabel`, announced through the new shared `useAnnouncer`; no new dependency.
Budget-raise: date-picker-root 42.2 KB → 42.75 KB (measured 42.71 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: date-range-picker 53.3 KB → 53.65 KB (measured 53.60 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: data-table 57.45 KB → 57.95 KB (measured 57.91 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: property-filter 33.8 KB → 34.15 KB (measured 34.12 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: collection-preferences 32.1 KB → 32.65 KB (measured 32.60 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: doc-call-to-action 12.25 KB → 12.55 KB (measured 12.48 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: doc-callout 8.65 KB → 9.05 KB (measured 9.02 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: doc-prompt 12.5 KB → 13 KB (measured 12.96 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: doc-page-header 31.2 KB → 31.6 KB (measured 31.53 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: console-application-scene 118.75 KB → 119.35 KB (measured 119.31 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: console-trace-scene 82.8 KB → 83.15 KB (measured 83.10 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: customer-use-cases-section 7.55 KB → 7.75 KB (measured 7.72 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: article-body-section 46.15 KB → 46.55 KB (measured 46.49 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: article-highlight-section 12 KB → 12.45 KB (measured 12.42 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: article-index-section 35.25 KB → 35.7 KB (measured 35.63 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: story-index-section 33.75 KB → 34.15 KB (measured 34.10 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: hero-section 12.9 KB → 13.25 KB (measured 13.20 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: capability-grid-section 7.5 KB → 7.9 KB (measured 7.83 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: console-showcase-section 21.95 KB → 22.25 KB (measured 22.22 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: hero-form-section 51.25 KB → 51.85 KB (measured 51.82 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: media-split-section 16.1 KB → 16.55 KB (measured 16.51 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: site-header-section 58.15 KB → 58.65 KB (measured 58.58 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: plan-comparison-section 37.6 KB → 38.2 KB (measured 38.13 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: pricing-plans-section 21.75 KB → 22.05 KB (measured 22.01 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: feature-scroll-section 19.2 KB → 19.65 KB (measured 19.60 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: feature-widgets-section 19 KB → 19.45 KB (measured 19.39 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: client-quotes-section 26.9 KB → 27.4 KB (measured 27.36 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: job-posting-section 57 KB → 57.85 KB (measured 57.79 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: logo-wall-section 23.9 KB → 24.3 KB (measured 24.25 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: listing-index-section 40.55 KB → 40.95 KB (measured 40.90 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: subject-grid-section 8.15 KB → 8.5 KB (measured 8.44 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: template-gallery-section 28.9 KB → 29.3 KB (measured 29.26 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: architecture-tabs-section 22.45 KB → 22.85 KB (measured 22.80 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: cli-terminal-section 45.7 KB → 45.8 KB (measured 45.74 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: feature-tabs-section 55.85 KB → 56.3 KB (measured 56.26 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: media-split-stack-section 16.45 KB → 16.9 KB (measured 16.83 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: contact-hub-section 9 KB → 9.4 KB (measured 9.33 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: listing-table-section 25.25 KB → 25.65 KB (measured 25.62 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: closing-call-to-action-section 9.3 KB → 9.75 KB (measured 9.68 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: newsletter-section 13 KB → 13.5 KB (measured 13.44 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: chart 24.65 KB → 25.2 KB (measured 25.15 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: chart-root 16.25 KB → 16.8 KB (measured 16.75 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: gauge-chart 10.75 KB → 11.15 KB (measured 11.09 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: map-chart 17.15 KB → 17.6 KB (measured 17.55 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: donut-chart 12.55 KB → 12.9 KB (measured 12.85 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: error-boundary 6.75 KB → 7.15 KB (measured 7.12 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: tutorial-panel 9.95 KB → 10.3 KB (measured 10.24 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: tutorial-panel-root 9.2 KB → 9.5 KB (measured 9.47 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: tutorial-panel-hotspot 13.45 KB → 14 KB (measured 13.93 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: wizard 7.9 KB → 8.3 KB (measured 8.23 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: wizard-root 7.25 KB → 7.7 KB (measured 7.63 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: confirm-dialog 27.45 KB → 27.8 KB (measured 27.77 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: locales-pt-BR 11.6 KB → 11.65 KB (measured 11.61 KB): code-quality pilot: the new `phoneInput.results` plural message that PhoneInput announces while searching.
Budget-raise: phone-input 33.55 KB → 34 KB (measured 33.94 KB): code-quality pilot: the search result count is announced through the shared `useAnnouncer` (new `phoneInput.results` message), and the Button inside it grew; see the `button` line.
Budget-raise: log-viewer-content 28.75 KB → 29.25 KB (measured 29.19 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: trace 36.55 KB → 37.1 KB (measured 37.05 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: tool-approval 14.2 KB → 14.35 KB (measured 14.29 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: artifact-preview 11.5 KB → 12.05 KB (measured 12.01 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: mcp-app-frame 9.4 KB → 9.9 KB (measured 9.86 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: chat-message 25.35 KB → 25.75 KB (measured 25.70 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: chat-message-root 18.55 KB → 18.9 KB (measured 18.86 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: conversation 6.6 KB → 7.05 KB (measured 6.99 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: prompt-input-model-picker 14.35 KB → 14.7 KB (measured 14.67 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: prompt-input-context-picker 14.25 KB → 14.6 KB (measured 14.54 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: prompt-input-tools 16.5 KB → 16.9 KB (measured 16.83 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: reasoning 4.85 KB → 5.15 KB (measured 5.10 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: feedback-reason-dialog 33.65 KB → 34.05 KB (measured 34.01 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: subagent-card 6.3 KB → 6.7 KB (measured 6.66 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: attribute-editor 17.95 KB → 18.5 KB (measured 18.43 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: tag-editor 19.85 KB → 20.35 KB (measured 20.31 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: schema-form 61.7 KB → 62.25 KB (measured 62.20 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: audio-player 9.95 KB → 10.5 KB (measured 10.43 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: file-preview 7.8 KB → 8.15 KB (measured 8.09 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: video-player 12.05 KB → 12.6 KB (measured 12.55 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: image-gallery 27 KB → 27.45 KB (measured 27.41 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: overflow-count 14.5 KB → 14.9 KB (measured 14.84 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: table-cell-link 19.3 KB → 19.85 KB (measured 19.78 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: table-cell-tags 15.55 KB → 15.95 KB (measured 15.89 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: file-token-group 7.65 KB → 8.05 KB (measured 8.02 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: filter-menu 36.2 KB → 36.65 KB (measured 36.59 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: filter-menu-root 32.45 KB → 32.9 KB (measured 32.83 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: upload-progress 9.7 KB → 10.2 KB (measured 10.16 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: split-button 15.85 KB → 16.35 KB (measured 16.31 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: pricing-card 4.95 KB → 5.25 KB (measured 5.21 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: log-viewer 42.7 KB → 42.95 KB (measured 42.90 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: log-viewer-steps 40.85 KB → 41.4 KB (measured 41.35 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: table-live-button 4.15 KB → 4.45 KB (measured 4.40 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: alert 5.95 KB → 6.45 KB (measured 6.41 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: toast 11.3 KB → 11.85 KB (measured 11.81 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: toast-root 11.05 KB → 11.55 KB (measured 11.51 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: toast-action 3.1 KB → 3.45 KB (measured 3.41 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: date-picker 42.4 KB → 42.95 KB (measured 42.91 KB): the Button inside it gained `disabledReason` and the loading announcement (code-quality pilot); see the `button` line.
Budget-raise: date-range-picker 53.65 KB → 54.95 KB (measured 54.86 KB): owner decision AU-03 (2026-11-21), `Input` no longer takes `type="number"`, so the custom Duration field is a `NumberInput` instead of a text `Input` with a native type.
Budget-raise: table-filter 6.5 KB → 6.55 KB (measured 6.51 KB): the same `NumberInput` in the DateRangePicker it opens (AU-03).
Budget-raise: data-table 57.95 KB → 58 KB (measured 57.96 KB): its table cells and head cells now bind their class from a grouped constant in the script instead of one long line in the template, which costs a few bytes per element; the class strings themselves are unchanged.
Budget-raise: media-tabs 9.05 KB → 9.1 KB (measured 9.07 KB): the Texture inside it now bind their class from a grouped constant in the script instead of one long line in the template, which costs a few bytes per element; the class strings themselves are unchanged.
Budget-raise: multi-select 29.85 KB → 29.9 KB (measured 29.86 KB): the Chip and Checkbox inside it now bind their class from a grouped constant in the script instead of one long line in the template, which costs a few bytes per element; the class strings themselves are unchanged.
Budget-raise: table-cell-actions 11.9 KB → 11.95 KB (measured 11.90 KB): the IconButton inside it now bind their class from a grouped constant in the script instead of one long line in the template, which costs a few bytes per element; the class strings themselves are unchanged.
Budget-raise: dialog-content 18.05 KB → 18.1 KB (measured 18.06 KB): the IconButton inside it now bind their class from a grouped constant in the script instead of one long line in the template, which costs a few bytes per element; the class strings themselves are unchanged.
Budget-raise: console-application-scene 119.35 KB → 119.75 KB (measured 119.72 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: schema-form 62.25 KB → 62.55 KB (measured 62.54 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: console-trace-scene 83.15 KB → 83.45 KB (measured 83.41 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: date-range-picker 53.65 KB → 53.9 KB (measured 53.89 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: job-posting-section 57.85 KB → 58.05 KB (measured 58.04 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: console-layout 79.95 KB → 80.1 KB (measured 80.09 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: console-layout-root 78.65 KB → 78.8 KB (measured 78.78 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: log-viewer 42.95 KB → 43.1 KB (measured 43.08 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: feature-tabs-section 56.3 KB → 56.45 KB (measured 56.42 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: hero-form-section 51.85 KB → 52 KB (measured 51.97 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: trace 37.1 KB → 37.25 KB (measured 37.22 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: client-quotes-section 27.4 KB → 27.55 KB (measured 27.51 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: article-body-section 46.55 KB → 46.7 KB (measured 46.66 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: architecture-tabs-section 22.85 KB → 23 KB (measured 22.96 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: log-viewer-steps 41.4 KB → 41.55 KB (measured 41.50 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: article-index-section 35.7 KB → 35.8 KB (measured 35.79 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: listing-index-section 40.95 KB → 41.05 KB (measured 41.04 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: cli-terminal-section 45.8 KB → 45.9 KB (measured 45.88 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: collection-preferences 32.65 KB → 32.75 KB (measured 32.73 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: site-header-section 58.65 KB → 58.75 KB (measured 58.73 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: logo-wall-section 24.3 KB → 24.4 KB (measured 24.38 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: template-gallery-section 29.3 KB → 29.4 KB (measured 29.38 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: date-picker-root 42.75 KB → 42.85 KB (measured 42.82 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: story-index-section 34.15 KB → 34.25 KB (measured 34.22 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: plan-comparison-section 38.2 KB → 38.3 KB (measured 38.27 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: doc-layout 70.25 KB → 70.35 KB (measured 70.31 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: tag-editor 20.35 KB → 20.45 KB (measured 20.41 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: date-picker 42.95 KB → 43.05 KB (measured 43.01 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: network-section 27 KB → 27.1 KB (measured 27.05 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: map-chart 17.6 KB → 17.7 KB (measured 17.65 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: feedback-reason-dialog 34.05 KB → 34.1 KB (measured 34.09 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: listing-table-section 25.65 KB → 25.7 KB (measured 25.69 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: button-group 15.95 KB → 16 KB (measured 15.99 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: save-bar 4.5 KB → 4.55 KB (measured 4.54 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: console-showcase-section 22.25 KB → 22.3 KB (measured 22.29 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: newsletter-section 13.5 KB → 13.55 KB (measured 13.54 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: phone-input 34 KB → 34.05 KB (measured 34.04 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: log-viewer-content 29.25 KB → 29.3 KB (measured 29.29 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: drawer-content 18.2 KB → 18.25 KB (measured 18.24 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: competitor-comparison-section 24.95 KB → 25 KB (measured 24.98 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: multi-select 29.9 KB → 29.95 KB (measured 29.93 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: video-player 12.6 KB → 12.65 KB (measured 12.63 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: image-gallery 27.45 KB → 27.5 KB (measured 27.48 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: filter-menu 36.65 KB → 36.7 KB (measured 36.68 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: context-menu 10.85 KB → 10.9 KB (measured 10.88 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: customer-use-cases-section 7.75 KB → 7.8 KB (measured 7.78 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: data-grid 11.15 KB → 11.2 KB (measured 11.18 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: dropdown-menu 11.8 KB → 11.85 KB (measured 11.83 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: media-split-section 16.55 KB → 16.6 KB (measured 16.58 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: confirm-dialog 27.8 KB → 27.85 KB (measured 27.83 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: feature-scroll-section 19.65 KB → 19.7 KB (measured 19.67 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: upload-progress 10.2 KB → 10.25 KB (measured 10.22 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: app-layout 23.85 KB → 23.9 KB (measured 23.87 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: pricing-plans-section 22.05 KB → 22.1 KB (measured 22.07 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: stats-section 4.65 KB → 4.7 KB (measured 4.67 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: client-mosaic-section 7.4 KB → 7.45 KB (measured 7.42 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: compliance-logos-section 8.15 KB → 8.2 KB (measured 8.17 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: contact-hub-section 9.4 KB → 9.45 KB (measured 9.42 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: chart 25.2 KB → 25.25 KB (measured 25.22 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: timestamp 19.5 KB → 19.55 KB (measured 19.52 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: tutorial-panel-root 9.5 KB → 9.55 KB (measured 9.52 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: select 22.45 KB → 22.5 KB (measured 22.47 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: attribute-editor 18.5 KB → 18.55 KB (measured 18.52 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: file-token-group 8.05 KB → 8.1 KB (measured 8.07 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: table 7.9 KB → 7.95 KB (measured 7.92 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: flow-diagram 21.95 KB → 22 KB (measured 21.97 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: breadcrumb-root 25.85 KB → 25.9 KB (measured 25.87 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: command 27.25 KB → 27.3 KB (measured 27.27 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: doc-markdown 39.55 KB → 39.6 KB (measured 39.56 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: breadcrumb 25.9 KB → 25.95 KB (measured 25.91 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: sidebar-menu 21.7 KB → 21.75 KB (measured 21.71 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: input-group 2.15 KB → 2.2 KB (measured 2.16 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: select-trigger 1.95 KB → 2 KB (measured 1.96 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: doc-agent-card 14.9 KB → 14.95 KB (measured 14.91 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: doc-prompt 13 KB → 13.05 KB (measured 13.01 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: hero 5 KB → 5.05 KB (measured 5.01 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: media-tabs 9.1 KB → 9.15 KB (measured 9.11 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: tool-approval 14.35 KB → 14.4 KB (measured 14.36 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: subagent-card 6.7 KB → 6.75 KB (measured 6.71 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: pricing-card 5.25 KB → 5.3 KB (measured 5.26 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: flow-diagram-bind 15.35 KB → 15.4 KB (measured 15.36 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: toast 11.85 KB → 11.9 KB (measured 11.86 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: toast-root 11.55 KB → 11.6 KB (measured 11.56 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: property-filter 34.15 KB → 34.2 KB (measured 34.16 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: recognition-marquee-section 21.55 KB → 21.6 KB (measured 21.56 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: streaming-response 36.25 KB → 36.3 KB (measured 36.26 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: table-cell-link 19.85 KB → 19.9 KB (measured 19.86 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: split-button 16.35 KB → 16.4 KB (measured 16.36 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: table-root 2.3 KB → 2.35 KB (measured 2.30 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: data-table 58 KB → 58.05 KB (measured 58.00 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: doc-callout 9.05 KB → 9.1 KB (measured 9.05 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: article-highlight-section 12.45 KB → 12.5 KB (measured 12.45 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: hero-section 13.25 KB → 13.3 KB (measured 13.25 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: subject-grid-section 8.5 KB → 8.55 KB (measured 8.50 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: gauge-chart 11.15 KB → 11.2 KB (measured 11.15 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: tutorial-panel 10.3 KB → 10.35 KB (measured 10.30 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: chat-message-root 18.9 KB → 18.95 KB (measured 18.90 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: accordion 3.35 KB → 3.4 KB (measured 3.35 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: command-root 21.45 KB → 21.5 KB (measured 21.45 KB): long class strings in it, or in a component inside it, moved from one line in the template to a grouped constant in the script (line-length rule, decision CQ-E); binding the class costs a few bytes per element and the class strings are unchanged.
Budget-raise: app-layout 23.9 KB → 24.1 KB (measured 24.06 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: console-layout-root 78.8 KB → 79.05 KB (measured 79.03 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-layout 70.35 KB → 70.45 KB (measured 70.40 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-markdown 39.6 KB → 40 KB (measured 39.95 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: browser-frame 14.65 KB → 14.75 KB (measured 14.74 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: search-trigger 9.65 KB → 9.7 KB (measured 9.66 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: copy-prompt-button 9.05 KB → 9.2 KB (measured 9.15 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-agent-card 14.95 KB → 15.05 KB (measured 15.03 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: diagram 11.55 KB → 11.65 KB (measured 11.63 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: input 2.2 KB → 2.4 KB (measured 2.38 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: date-picker-root 42.85 KB → 43.15 KB (measured 43.12 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: date-range-picker 53.9 KB → 54.3 KB (measured 54.25 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: data-grid 11.2 KB → 11.5 KB (measured 11.48 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: property-filter 34.2 KB → 34.3 KB (measured 34.27 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: collection-preferences 32.75 KB → 32.8 KB (measured 32.79 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chip 7.75 KB → 7.85 KB (measured 7.80 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-prose 4.35 KB → 4.45 KB (measured 4.40 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-callout 9.1 KB → 9.2 KB (measured 9.17 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-code-group 33.15 KB → 33.25 KB (measured 33.20 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-prompt 13.05 KB → 13.1 KB (measured 13.07 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: doc-page-header 31.6 KB → 31.8 KB (measured 31.75 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: media-tabs 9.15 KB → 9.45 KB (measured 9.41 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: quote-tabs 24.25 KB → 24.5 KB (measured 24.46 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: console-application-scene 119.75 KB → 119.9 KB (measured 119.86 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: console-trace-scene 83.45 KB → 83.85 KB (measured 83.80 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: article-body-section 46.7 KB → 46.9 KB (measured 46.89 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: story-index-section 34.25 KB → 34.75 KB (measured 34.73 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: capability-grid-section 7.9 KB → 7.95 KB (measured 7.92 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: copy-command-section 11.25 KB → 11.35 KB (measured 11.32 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: hero-form-section 52 KB → 52.4 KB (measured 52.35 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: site-header-section 58.75 KB → 58.85 KB (measured 58.84 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: competitor-comparison-section 25 KB → 25.15 KB (measured 25.14 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: plan-comparison-section 38.3 KB → 38.7 KB (measured 38.65 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: client-story-columns-section 8.5 KB → 8.7 KB (measured 8.67 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: client-quotes-section 27.55 KB → 27.7 KB (measured 27.67 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: job-posting-section 58.05 KB → 58.55 KB (measured 58.51 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: logo-wall-section 24.4 KB → 24.45 KB (measured 24.41 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: listing-index-section 41.05 KB → 41.4 KB (measured 41.39 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: template-gallery-section 29.4 KB → 29.55 KB (measured 29.54 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: cli-terminal-section 45.9 KB → 46.3 KB (measured 46.28 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: feature-tabs-section 56.45 KB → 57.25 KB (measured 57.23 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: listing-table-section 25.7 KB → 25.75 KB (measured 25.73 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: newsletter-section 13.55 KB → 13.65 KB (measured 13.63 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chart 25.25 KB → 25.35 KB (measured 25.34 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chart-root 16.8 KB → 16.9 KB (measured 16.89 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: map-chart 17.7 KB → 17.8 KB (measured 17.76 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: donut-chart 12.9 KB → 13.1 KB (measured 13.05 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chart-card 5.15 KB → 5.25 KB (measured 5.21 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chart-card-root 2 KB → 2.1 KB (measured 2.06 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chart-card-resize-handle 2.75 KB → 2.8 KB (measured 2.76 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: dashboard-grid 3.75 KB → 3.85 KB (measured 3.83 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: bar-list 5.7 KB → 5.8 KB (measured 5.79 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: spark-chart 4.55 KB → 4.65 KB (measured 4.60 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: tracker 5.95 KB → 6 KB (measured 5.98 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: timestamp 19.55 KB → 19.7 KB (measured 19.69 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: error-boundary 7.15 KB → 7.25 KB (measured 7.23 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: field 8.8 KB → 8.9 KB (measured 8.85 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: field-label 7.25 KB → 7.3 KB (measured 7.27 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: input-group-input 1.3 KB → 1.35 KB (measured 1.32 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: subheader 10.6 KB → 10.65 KB (measured 10.64 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: settings-group 8.05 KB → 8.15 KB (measured 8.13 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: confirm-dialog 27.85 KB → 28.15 KB (measured 28.10 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: phone-input 34.05 KB → 34.35 KB (measured 34.34 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: select 22.5 KB → 22.85 KB (measured 22.80 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: multi-select 29.95 KB → 30.7 KB (measured 30.66 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: code-block 32.65 KB → 32.8 KB (measured 32.75 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: log-viewer-content 29.3 KB → 29.4 KB (measured 29.35 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: trace 37.25 KB → 37.4 KB (measured 37.38 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: tool-approval 14.4 KB → 14.75 KB (measured 14.74 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: agent-question 16 KB → 16.4 KB (measured 16.37 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: artifact-canvas 11.7 KB → 11.8 KB (measured 11.76 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: artifact-preview 12.05 KB → 12.1 KB (measured 12.08 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: mcp-app-frame 9.9 KB → 10 KB (measured 9.96 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chat-message 25.75 KB → 25.85 KB (measured 25.83 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: chat-message-feedback 9.2 KB → 9.25 KB (measured 9.21 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: conversation 7.05 KB → 7.15 KB (measured 7.12 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: prompt-input 12.8 KB → 13.1 KB (measured 13.06 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: prompt-input-root 9.65 KB → 10 KB (measured 9.96 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: prompt-input-model-picker 14.7 KB → 14.75 KB (measured 14.72 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: prompt-input-tools 16.9 KB → 17.1 KB (measured 17.06 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: streaming-response 36.3 KB → 36.4 KB (measured 36.39 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: conversation-history 6.65 KB → 6.7 KB (measured 6.66 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: feedback-reason-dialog 34.1 KB → 34.35 KB (measured 34.30 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: subagent-card 6.75 KB → 6.8 KB (measured 6.77 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: attribute-editor 18.55 KB → 18.75 KB (measured 18.74 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: button-group 16 KB → 16.15 KB (measured 16.13 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: combobox 13.35 KB → 13.45 KB (measured 13.42 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: tag-editor 20.45 KB → 20.65 KB (measured 20.64 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: image-gallery 27.5 KB → 27.6 KB (measured 27.58 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: overflow-count 14.9 KB → 15.05 KB (measured 15.01 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: table-cell-id 10.2 KB → 10.3 KB (measured 10.27 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: table-cell-time 18.75 KB → 18.85 KB (measured 18.84 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: table-cell-tags 15.95 KB → 16.1 KB (measured 16.06 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: filter-menu 36.7 KB → 36.8 KB (measured 36.79 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: filter-menu-root 32.9 KB → 33 KB (measured 32.97 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: filter-menu-chip-group 21.75 KB → 21.85 KB (measured 21.82 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: copy-button 9.85 KB → 9.95 KB (measured 9.94 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: copy-text 10.2 KB → 10.3 KB (measured 10.26 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: icon-button 2.65 KB → 2.7 KB (measured 2.67 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: log-viewer 43.1 KB → 43.25 KB (measured 43.21 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: log-viewer-steps 41.55 KB → 41.65 KB (measured 41.62 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: table 7.95 KB → 8 KB (measured 7.99 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: table-sort-button 3.75 KB → 3.8 KB (measured 3.75 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: table-search 4.9 KB → 5.05 KB (measured 5.00 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: flow-diagram-bind 15.4 KB → 15.5 KB (measured 15.49 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: alert 6.45 KB → 6.6 KB (measured 6.55 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: date-picker 43.05 KB → 43.35 KB (measured 43.32 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: input-group 2.2 KB → 2.25 KB (measured 2.23 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: number-input 3.3 KB → 3.35 KB (measured 3.31 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: hint 6 KB → 6.05 KB (measured 6.00 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: theme-switcher 18.05 KB → 18.15 KB (measured 18.11 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: context-menu 10.9 KB → 11 KB (measured 10.99 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: context-menu-trigger 1.2 KB → 1.35 KB (measured 1.30 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: dropdown-menu 11.85 KB → 11.9 KB (measured 11.86 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: multi-select-root 3.5 KB → 3.55 KB (measured 3.52 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: multi-select-trigger 10.05 KB → 10.15 KB (measured 10.12 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: multi-select-content 20.95 KB → 21.35 KB (measured 21.32 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: multi-select-group 0.8 KB → 0.9 KB (measured 0.85 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: multi-select-item 3.3 KB → 3.45 KB (measured 3.44 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: select-content 18.95 KB → 19.15 KB (measured 19.13 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: select-item 1.35 KB → 1.5 KB (measured 1.46 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: console-layout 80.1 KB → 80.35 KB (measured 80.34 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: dashboard-grid-item 1.7 KB → 1.75 KB (measured 1.70 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: resizable-handle 3.15 KB → 3.2 KB (measured 3.17 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: scroll-area 12.25 KB → 12.3 KB (measured 12.26 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: sidebar 24.9 KB → 24.95 KB (measured 24.92 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: breadcrumb-root 25.9 KB → 25.95 KB (measured 25.90 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: sidebar-menu 21.75 KB → 21.9 KB (measured 21.87 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: sidebar-menu-root 21.35 KB → 21.5 KB (measured 21.45 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: command 27.3 KB → 27.5 KB (measured 27.46 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: command-root 21.5 KB → 21.55 KB (measured 21.52 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: command-input 4.85 KB → 5.05 KB (measured 5.00 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: command-item 4.8 KB → 4.85 KB (measured 4.81 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: dialog 23 KB → 23.25 KB (measured 23.20 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: dialog-content 18.1 KB → 18.15 KB (measured 18.12 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: drawer 23.1 KB → 23.4 KB (measured 23.35 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: drawer-content 18.25 KB → 18.3 KB (measured 18.27 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: panel 14.6 KB → 14.65 KB (measured 14.63 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: hover-card 5.6 KB → 5.65 KB (measured 5.61 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: hover-card-trigger 1.05 KB → 1.2 KB (measured 1.18 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: hover-card-content 1.45 KB → 1.55 KB (measured 1.50 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: shortcuts-dialog 27 KB → 27.2 KB (measured 27.15 KB): the duplication and accessibility lint (decision CQ-E): repeated code moved into shared composables and helpers (one module per behaviour instead of a copy per component), and handlers moved off static elements onto the real control or onto an element listener (useElementListener); a shared module costs a few bytes of import wiring in each entry.
Budget-raise: date-picker-root 43.15 KB → 43.65 KB (measured 43.60 KB): DatePicker and DateRangePicker now build their trigger control, trigger button, control buttons and panel from four shared private parts in date-picker/parts (the look-alike pair date-picker::date-range-picker, decision CQ-E); each part is its own small component, which costs a few hundred bytes of component wiring in each entry. Dropping cn (tailwind-merge) from the parts kept the raise to this.
Budget-raise: date-range-picker 54.3 KB → 54.7 KB (measured 54.63 KB): DatePicker and DateRangePicker now build their trigger control, trigger button, control buttons and panel from four shared private parts in date-picker/parts (the look-alike pair date-picker::date-range-picker, decision CQ-E); each part is its own small component, which costs a few hundred bytes of component wiring in each entry. Dropping cn (tailwind-merge) from the parts kept the raise to this.
Budget-raise: date-picker 43.35 KB → 43.85 KB (measured 43.78 KB): DatePicker and DateRangePicker now build their trigger control, trigger button, control buttons and panel from four shared private parts in date-picker/parts (the look-alike pair date-picker::date-range-picker, decision CQ-E); each part is its own small component, which costs a few hundred bytes of component wiring in each entry. Dropping cn (tailwind-merge) from the parts kept the raise to this.
Budget-raise: capability-grid-section 7.95 KB → 8.1 KB (measured 8.08 KB): six page sections (feature-tabs, architecture-tabs, cli-terminal, feature-scroll, feature-widgets, capability-grid) now render one private section frame (FeatureTabsSectionShell: the band landmark, the module, the section title and its large buttons) instead of a copy each, clearing three look-alike pairs (decision CQ-E); measured alone each entry carries that shared component, which a page loads once.
Budget-raise: feature-scroll-section 19.7 KB → 20.05 KB (measured 20.01 KB): six page sections (feature-tabs, architecture-tabs, cli-terminal, feature-scroll, feature-widgets, capability-grid) now render one private section frame (FeatureTabsSectionShell: the band landmark, the module, the section title and its large buttons) instead of a copy each, clearing three look-alike pairs (decision CQ-E); measured alone each entry carries that shared component, which a page loads once.
Budget-raise: feature-widgets-section 19.45 KB → 19.8 KB (measured 19.74 KB): six page sections (feature-tabs, architecture-tabs, cli-terminal, feature-scroll, feature-widgets, capability-grid) now render one private section frame (FeatureTabsSectionShell: the band landmark, the module, the section title and its large buttons) instead of a copy each, clearing three look-alike pairs (decision CQ-E); measured alone each entry carries that shared component, which a page loads once.
Budget-raise: cli-terminal-section 46.3 KB → 46.5 KB (measured 46.45 KB): six page sections (feature-tabs, architecture-tabs, cli-terminal, feature-scroll, feature-widgets, capability-grid) now render one private section frame (FeatureTabsSectionShell: the band landmark, the module, the section title and its large buttons) instead of a copy each, clearing three look-alike pairs (decision CQ-E); measured alone each entry carries that shared component, which a page loads once.
Budget-raise: feature-tabs-section 57.25 KB → 57.4 KB (measured 57.37 KB): six page sections (feature-tabs, architecture-tabs, cli-terminal, feature-scroll, feature-widgets, capability-grid) now render one private section frame (FeatureTabsSectionShell: the band landmark, the module, the section title and its large buttons) instead of a copy each, clearing three look-alike pairs (decision CQ-E); measured alone each entry carries that shared component, which a page loads once.
Budget-raise: article-index-section 35.8 KB → 36.3 KB (measured 36.13 KB): its facet dropdowns now render the shared StoryIndexSectionFacetSelect part that StoryIndexSection and ListingIndexSection also use (look-alike pair article-index-section::story-index-section, decision CQ-E); a separate part compiles to its own component, a few hundred bytes in each entry, while a page holding several index sections ships one copy.
Budget-raise: story-index-section 34.75 KB → 35.5 KB (measured 35.32 KB): its toolbar and facet dropdowns now render the shared StoryIndexSectionToolbar and StoryIndexSectionFacetSelect parts that ListingIndexSection (and ArticleIndexSection for the dropdowns) also use (look-alike pairs with article-index-section and listing-index-section, decision CQ-E); a separate part compiles to its own component, a few hundred bytes in each entry, while a page holding several index sections ships one copy.
Budget-raise: listing-index-section 41.4 KB → 41.8 KB (measured 41.64 KB): its toolbar and facet and order dropdowns now render the shared StoryIndexSectionToolbar and StoryIndexSectionFacetSelect parts (look-alike pair listing-index-section::story-index-section, decision CQ-E); a separate part compiles to its own component, a few hundred bytes in each entry, while a page holding several index sections ships one copy.
Budget-raise: media-split-section 16.6 KB → 16.95 KB (measured 16.78 KB): its media cell now renders the shared MediaSplitSectionMedia part and resolveMedia helper that MediaSplitStackSection also uses (look-alike pair media-split-section::media-split-stack-section, decision CQ-E); a separate part compiles to its own component, a few hundred bytes in each entry.
Budget-raise: media-split-stack-section 16.9 KB → 17.3 KB (measured 17.11 KB): its media cells now render the shared MediaSplitSectionMedia part and resolveMedia helper from MediaSplitSection (look-alike pair media-split-section::media-split-stack-section, decision CQ-E); a separate part compiles to its own component, a few hundred bytes in each entry.
Budget-raise: chart 25.35 KB → 26.3 KB (measured 26.29 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: chart-root 16.9 KB → 17.5 KB (measured 17.48 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: chart-line 2.25 KB → 2.3 KB (measured 2.28 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: chart-area 2.5 KB → 2.55 KB (measured 2.54 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: chart-tooltip 2.85 KB → 2.9 KB (measured 2.86 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: map-chart 17.8 KB → 18.55 KB (measured 18.54 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: donut-chart 13.1 KB → 13.9 KB (measured 13.86 KB): the chart look-alikes (decision CQ-E): Chart, DonutChart and MapChart now share one frame (state attributes, error and empty states, screen-reader summary and live region), one data table, one legend button and one tooltip panel, and ChartArea and ChartLine share one series layer; each shared part is a component boundary that a single entry pays for, while an app that uses several charts ships the markup once.
Budget-raise: browser-frame 14.75 KB → 14.8 KB (measured 14.76 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: doc-agent-card 15.05 KB → 15.15 KB (measured 15.10 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: hero-section 13.3 KB → 13.4 KB (measured 13.35 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: media-split-section 16.6 KB → 16.65 KB (measured 16.62 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: feature-scroll-section 19.7 KB → 19.75 KB (measured 19.71 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: media-split-stack-section 16.9 KB → 17 KB (measured 16.94 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: timestamp 19.7 KB → 19.75 KB (measured 19.71 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: subheader 10.65 KB → 10.7 KB (measured 10.66 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: tool-approval 14.75 KB → 14.8 KB (measured 14.76 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: prompt-input-context-picker 14.6 KB → 14.65 KB (measured 14.62 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: button-group 16.15 KB → 16.2 KB (measured 16.17 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: table 8 KB → 8.05 KB (measured 8.02 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: flow-diagram-bind 15.5 KB → 15.55 KB (measured 15.51 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: console-layout 80.35 KB → 80.4 KB (measured 80.37 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: sidebar-menu 21.9 KB → 21.95 KB (measured 21.91 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: streaming-response 36.4 KB → 36.45 KB (measured 36.40 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: table-head-cell 5.35 KB → 5.4 KB (measured 5.35 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: table-export-button 8.75 KB → 8.8 KB (measured 8.75 KB): IconButton, HighlightButton and Button build on one shared root composable (useButtonRoot: link-or-button root, inert state, safe href, click guard; decision CQ-E look-alikes); a shared module costs a few bytes of import and chunk wiring in an entry that holds only one of the three, while entries that hold several shrink (net -8.8 KB over all budgeted entries).
Budget-raise: number-input 3.35 KB → 3.75 KB (measured 3.73 KB): the look-alike work (decision CQ-E): NumberInput now renders the shared input frame of Input and PasswordInput (one border, fill, hover, focus ring, size and disabled / readonly / invalid treatment, adornment boxes, coarse-pointer touch target and press-to-focus), and gains the readonly look, the touch target and the press-to-focus Input already had.
Budget-raise: password-input 5.15 KB → 5.35 KB (measured 5.31 KB): the look-alike work (decision CQ-E): PasswordInput now renders the shared input frame of Input and NumberInput (one border, fill, hover, focus ring, size and disabled / readonly / invalid treatment, adornment boxes, coarse-pointer touch target and press-to-focus), and gains the readonly look, the touch target and the press-to-focus Input already had.
Budget-raise: console-layout-root 79.05 KB → 79.45 KB (measured 79.42 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: doc-page-header 31.8 KB → 32.25 KB (measured 32.22 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: article-body-section 46.9 KB → 47.3 KB (measured 47.27 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: competitor-comparison-section 25.15 KB → 25.35 KB (measured 25.31 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: plan-comparison-section 38.7 KB → 38.85 KB (measured 38.82 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: timestamp 19.7 KB → 19.9 KB (measured 19.85 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: tutorial-panel-hotspot 14 KB → 14.1 KB (measured 14.08 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: prompt-input-model-picker 14.75 KB → 15.15 KB (measured 15.13 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: prompt-input-context-picker 14.6 KB → 15.05 KB (measured 15.01 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: prompt-input-tools 17.1 KB → 17.55 KB (measured 17.51 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: button-group 16.15 KB → 16.65 KB (measured 16.62 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: overflow-count 15.05 KB → 15.2 KB (measured 15.17 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: table-cell-link 19.9 KB → 20.1 KB (measured 20.05 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: table-cell-tags 16.1 KB → 16.25 KB (measured 16.23 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: table-cell-actions 11.95 KB → 12.35 KB (measured 12.34 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: filter-menu 36.8 KB → 37 KB (measured 36.96 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: filter-menu-root 33 KB → 33.15 KB (measured 33.14 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: split-button 16.4 KB → 16.85 KB (measured 16.81 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: flow-diagram-bind 15.5 KB → 16 KB (measured 15.95 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: context-menu 11 KB → 11.35 KB (measured 11.30 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: context-menu-root 7.2 KB → 7.6 KB (measured 7.58 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: dropdown-menu 11.9 KB → 12.35 KB (measured 12.32 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: dropdown-menu-root 7.05 KB → 7.5 KB (measured 7.46 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: console-layout 80.35 KB → 80.75 KB (measured 80.74 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: breadcrumb 25.95 KB → 26.45 KB (measured 26.40 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: breadcrumb-root 25.95 KB → 26.4 KB (measured 26.35 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: popover 11.05 KB → 11.2 KB (measured 11.17 KB): the look-alike check (decision CQ-E): ContextMenu and DropdownMenu render one shared menu panel part, and DropdownMenu.Trigger and Popover.Trigger one shared overlay trigger part, instead of a copy of the markup, state and ARIA in each; a part costs its component definition in each entry that pulls in a menu or popover.
Budget-raise: console-layout-root 79.45 KB → 79.65 KB (measured 79.63 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: doc-layout 70.45 KB → 70.65 KB (measured 70.63 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: date-picker-root 43.65 KB → 43.7 KB (measured 43.69 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: data-grid 11.5 KB → 11.55 KB (measured 11.53 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: property-filter 34.3 KB → 34.55 KB (measured 34.51 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: card-list 8.25 KB → 8.35 KB (measured 8.30 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: article-index-section 36.3 KB → 36.35 KB (measured 36.32 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: story-index-section 35.5 KB → 35.55 KB (measured 35.50 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: capability-grid-section 8.1 KB → 8.15 KB (measured 8.11 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: copy-command-section 11.35 KB → 11.4 KB (measured 11.37 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: plan-comparison-section 38.85 KB → 38.95 KB (measured 38.90 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: feature-scroll-section 20.05 KB → 20.1 KB (measured 20.06 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: job-posting-section 58.55 KB → 58.6 KB (measured 58.55 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: newsletter-section 13.65 KB → 13.75 KB (measured 13.72 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: timestamp 19.9 KB → 20.05 KB (measured 20.04 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: phone-input 34.35 KB → 34.55 KB (measured 34.52 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: multi-select 30.7 KB → 30.75 KB (measured 30.72 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: trace 37.4 KB → 37.5 KB (measured 37.48 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: agent-question 16.4 KB → 16.6 KB (measured 16.56 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: artifact-canvas 11.8 KB → 11.85 KB (measured 11.83 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: attribute-editor 18.75 KB → 18.85 KB (measured 18.84 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: button-group 16.65 KB → 16.7 KB (measured 16.66 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: combobox 13.45 KB → 13.55 KB (measured 13.51 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: tag-editor 20.65 KB → 20.8 KB (measured 20.76 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: overflow-count 15.2 KB → 15.3 KB (measured 15.28 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: table-cell-link 20.1 KB → 20.25 KB (measured 20.20 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: table-cell-id 10.3 KB → 10.35 KB (measured 10.31 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: table-cell-tags 16.25 KB → 16.35 KB (measured 16.33 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: filter-menu 37 KB → 37.05 KB (measured 37.02 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: filter-menu-root 33.15 KB → 33.25 KB (measured 33.20 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: copy-button 9.95 KB → 10 KB (measured 9.98 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: copy-text 10.3 KB → 10.35 KB (measured 10.32 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: log-viewer 43.25 KB → 43.3 KB (measured 43.28 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: log-viewer-steps 41.65 KB → 41.7 KB (measured 41.68 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: date-picker 43.85 KB → 43.9 KB (measured 43.87 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: multi-select-item 3.45 KB → 3.5 KB (measured 3.48 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: console-layout 80.75 KB → 81 KB (measured 80.96 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: command 27.5 KB → 27.6 KB (measured 27.58 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: command-input 5.05 KB → 5.1 KB (measured 5.08 KB): it takes in several of the shared parts added to clear the look-alike pairs (the button root, the input frame, the menu panel, the overlay trigger, the date picker parts, the section frames), each of which costs a little import and component wiring; an app that uses several of them ships each part once.
Budget-raise: tool-approval 14.8 KB → 14.81 KB (measured 14.81 KB): the unused-code check (knip) made private constants and helpers module-local (SERVER_LOCALE in use-translate, TRIGGER_CONTROL_SELECTOR in trigger-control, isTabbable, menuItems and parseShortcut in use-menu-root); the minified output is 2 bytes smaller, but esbuild mangles and orders the names differently and the gzipped output grows by under 10 bytes.
Budget-raise: prompt-input-model-picker 15.15 KB → 15.16 KB (measured 15.15 KB): the unused-code check (knip) made private constants and helpers module-local (SERVER_LOCALE in use-translate, TRIGGER_CONTROL_SELECTOR in trigger-control, isTabbable, menuItems and parseShortcut in use-menu-root); the minified output is 2 bytes smaller, but esbuild mangles and orders the names differently and the gzipped output grows by under 10 bytes.
Budget-raise: table-cell-actions 12.35 KB → 12.36 KB (measured 12.36 KB): the unused-code check (knip) made private constants and helpers module-local (SERVER_LOCALE in use-translate, TRIGGER_CONTROL_SELECTOR in trigger-control, isTabbable, menuItems and parseShortcut in use-menu-root); the minified output is 2 bytes smaller, but esbuild mangles and orders the names differently and the gzipped output grows by under 10 bytes.
Budget-raise: console-layout-root 79.65 KB → 81.5 KB (measured 81.47 KB): its home links render AppHeader.Brand instead of a hand-written anchor (no-unowned-element).
Budget-raise: doc-layout 70.65 KB → 72.15 KB (measured 72.11 KB): DocFrame, which it renders, closes its zoom with Button instead of a hand-written button (no-unowned-element).
Budget-raise: doc-frame 8.7 KB → 9.85 KB (measured 9.83 KB): the zoom close is a Button instead of a hand-written button (no-unowned-element).
Budget-raise: copy-command-section 11.4 KB → 12.05 KB (measured 12.01 KB): the command field is InputGroup.Input instead of a hand-written input (no-unowned-element).
Budget-raise: card-carousel-section 7.65 KB → 9.3 KB (measured 9.27 KB): the carousel controls it renders are IconButton instead of hand-written buttons (no-unowned-element).
Budget-raise: tool-approval 14.8 KB → 15.8 KB (measured 15.77 KB): the confirm phrase field is Input instead of a hand-written input (no-unowned-element).
Budget-raise: streaming-response 36.45 KB → 36.85 KB (measured 36.83 KB): the markdown rule block is Separator instead of a hand-written hr (no-unowned-element).
Budget-raise: date-picker-clear 0.8 KB → 3.5 KB (measured 3.48 KB): the clear control is a Button instead of a hand-written button (no-unowned-element).
Budget-raise: console-layout 81 KB → 82.8 KB (measured 82.78 KB): its home links render AppHeader.Brand instead of a hand-written anchor (no-unowned-element).
Budget-raise: carousel 4.95 KB → 6.65 KB (measured 6.63 KB): Carousel.Previous and Carousel.Next are IconButton instead of hand-written buttons (no-unowned-element).
Budget-raise: carousel-previous 1.8 KB → 3.75 KB (measured 3.74 KB): the control is an IconButton instead of a hand-written button (no-unowned-element).
Budget-raise: carousel-next 1.8 KB → 3.75 KB (measured 3.74 KB): the control is an IconButton instead of a hand-written button (no-unowned-element).
Budget-raise: command 27.6 KB → 28.7 KB (measured 28.66 KB): Command.Input, which it renders, has a Button back control instead of a hand-written button (no-unowned-element).
Budget-raise: command-input 5.1 KB → 7.5 KB (measured 7.49 KB): the back control is a Button instead of a hand-written button (no-unowned-element).
Budget-raise: link 2.35 KB → 2.45 KB (measured 2.40 KB): the new `inline` mode, a second anchor branch for links inside a sentence, so blocks stop writing raw `<a class="text-link">`.
Budget-raise: plan-comparison-section 38.95 KB → 39.05 KB (measured 39.00 KB): it renders Link, which gained the `inline` mode.
Budget-raise: client-mosaic-section 7.45 KB → 7.55 KB (measured 7.48 KB): it renders Link, which gained the `inline` mode.
Budget-raise: transfer-list-controls 2.15 KB → 4.15 KB (measured 4.11 KB): the four move controls are IconButtons (the shared button root, its spinner and its focus and disabled states) instead of hand-written buttons with inline SVG arrows (no-unowned-element); the arrows are now font glyphs that mirror in right-to-left.
Budget-raise: transfer-list 6.75 KB → 7.9 KB (measured 7.85 KB): it renders TransferList.Controls, which now builds on IconButton.
Budget-raise: console-layout-root 81.5 KB → 81.6 KB (measured 81.59 KB): the account trigger is now the AppHeaderAccount part, and TriggerHost recognises it as a control.
Budget-raise: card 11.15 KB → 11.45 KB (measured 11.43 KB): Card href: the whole card renders as one link (safeHref and the link classes).
Budget-raise: doc-page-header 32.25 KB → 32.3 KB (measured 32.26 KB): TriggerHost recognises AppHeaderAccount as a control (shared overlay trigger).
Budget-raise: client-mosaic-section 7.55 KB → 7.65 KB (measured 7.62 KB): builds on BentoGrid.Cell, which gained href.
Budget-raise: investor-marks-section 4.7 KB → 4.8 KB (measured 4.77 KB): builds on BentoGrid.Cell, which gained href.
Budget-raise: timestamp 20.05 KB → 20.1 KB (measured 20.05 KB): TriggerHost recognises AppHeaderAccount as a control (shared overlay trigger).
Budget-raise: prompt-input-model-picker 15.16 KB → 15.2 KB (measured 15.17 KB): TriggerHost recognises AppHeaderAccount as a control (shared overlay trigger).
Budget-raise: overflow-count 15.3 KB → 15.35 KB (measured 15.31 KB): TriggerHost recognises AppHeaderAccount as a control (shared overlay trigger).
Budget-raise: table-cell-tags 16.35 KB → 16.4 KB (measured 16.37 KB): TriggerHost recognises AppHeaderAccount as a control (shared overlay trigger).
Budget-raise: table-cell-actions 12.36 KB → 12.4 KB (measured 12.37 KB): TriggerHost recognises AppHeaderAccount as a control (shared overlay trigger).
Budget-raise: footer 3.7 KB → 3.85 KB (measured 3.81 KB): Footer homeHref: the brand renders inside one home link (safeHref, the link classes, the footer.home string).
Budget-raise: console-layout 82.8 KB → 82.95 KB (measured 82.90 KB): the account trigger is now the AppHeaderAccount part, and TriggerHost recognises it as a control.
Budget-raise: bento-grid 2.25 KB → 2.4 KB (measured 2.38 KB): BentoGrid.Cell href: the whole tile renders as one link.
Budget-raise: bento-grid-cell 1.75 KB → 1.95 KB (measured 1.93 KB): BentoGrid.Cell href: the whole tile renders as one link.
Budget-raise: popover-trigger 2.5 KB → 2.55 KB (measured 2.51 KB): TriggerHost recognises AppHeaderAccount as a control so the trigger state reaches it in the server render.
Budget-raise: backdrop 10.65 KB → 10.8 KB (measured 10.78 KB): SpinningGlobe's drawing moved to `assets/globe/lib/draw-globe.ts` in small functions to meet the function limits of CODE_QUALITY 3.1.
Budget-raise: console-application-scene 119.9 KB → 120.4 KB (measured 120.39 KB): the drawer fields moved to a private part (`parts/console-application-drawer-field.vue`) to bring the scene under the 400-line limit of CODE_QUALITY 3.1.
Budget-raise: console-layout-root 81.5 KB → 81.65 KB (measured 81.64 KB, base 81.46 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-layout 72.15 KB → 72.3 KB (measured 72.27 KB, base 72.11 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: browser-frame 14.8 KB → 14.9 KB (measured 14.88 KB, base 14.76 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: search-trigger 9.7 KB → 9.8 KB (measured 9.79 KB, base 9.66 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: copy-prompt-button 9.2 KB → 9.35 KB (measured 9.31 KB, base 9.20 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-agent-card 15.15 KB → 15.3 KB (measured 15.28 KB, base 15.15 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: diagram 11.65 KB → 11.8 KB (measured 11.78 KB, base 11.64 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: date-picker-root 43.7 KB → 43.8 KB (measured 43.76 KB, base 43.56 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: property-filter 34.55 KB → 34.65 KB (measured 34.62 KB, base 34.51 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: use-collection 6.3 KB → 6.65 KB (measured 6.62 KB, base 6.01 KB): it bundles useCollection (+631 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: chip 7.85 KB → 7.95 KB (measured 7.92 KB, base 7.80 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-prose 4.45 KB → 4.55 KB (measured 4.54 KB, base 4.40 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-callout 9.2 KB → 9.25 KB (measured 9.23 KB, base 9.07 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-code-group 33.25 KB → 33.35 KB (measured 33.33 KB, base 33.19 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-prompt 13.1 KB → 13.15 KB (measured 13.13 KB, base 13.00 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: doc-page-header 32.25 KB → 32.4 KB (measured 32.38 KB, base 32.25 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: customer-use-cases-section 7.8 KB → 7.85 KB (measured 7.82 KB, base 7.80 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: article-body-section 47.3 KB → 47.35 KB (measured 47.32 KB, base 47.07 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: article-index-section 36.35 KB → 36.6 KB (measured 36.59 KB, base 36.31 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: story-index-section 35.55 KB → 35.75 KB (measured 35.70 KB, base 35.50 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: copy-command-section 12.05 KB → 12.15 KB (measured 12.14 KB, base 12.02 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: hero-form-section 52.4 KB → 52.55 KB (measured 52.50 KB, base 52.21 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: site-header-section 58.85 KB → 58.9 KB (measured 58.89 KB, base 58.78 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: competitor-comparison-section 25.35 KB → 25.45 KB (measured 25.44 KB, base 25.30 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: plan-comparison-section 39.05 KB → 39.25 KB (measured 39.23 KB, base 39.01 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: job-posting-section 58.6 KB → 58.85 KB (measured 58.82 KB, base 58.56 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: photo-marquee-section 7.5 KB → 7.55 KB (measured 7.51 KB, base 7.50 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: closing-call-to-action-section 9.75 KB → 9.8 KB (measured 9.75 KB, base 9.73 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: timestamp 20.05 KB → 20.25 KB (measured 20.20 KB, base 20.04 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: tree 10.35 KB → 10.45 KB (measured 10.40 KB, base 10.34 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: field 8.9 KB → 9 KB (measured 8.98 KB, base 8.84 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: field-label 7.3 KB → 7.45 KB (measured 7.40 KB, base 7.27 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: subheader 10.7 KB → 10.85 KB (measured 10.83 KB, base 10.70 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: settings-group 8.15 KB → 8.3 KB (measured 8.26 KB, base 8.14 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: settings-row 17.7 KB → 17.85 KB (measured 17.83 KB, base 17.69 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: save-bar 4.55 KB → 4.6 KB (measured 4.56 KB, base 4.54 KB): it bundles useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: phone-input 34.55 KB → 34.75 KB (measured 34.71 KB, base 34.51 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: select 22.85 KB → 23 KB (measured 22.99 KB, base 22.80 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: multi-select 30.75 KB → 30.95 KB (measured 30.93 KB, base 30.72 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: code-block 32.8 KB → 32.9 KB (measured 32.86 KB, base 32.73 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: trace 37.5 KB → 37.65 KB (measured 37.60 KB, base 37.49 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: tool-approval 15.8 KB → 16 KB (measured 15.95 KB, base 15.78 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: agent-question 16.6 KB → 16.7 KB (measured 16.68 KB, base 16.56 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: artifact-canvas 11.85 KB → 12 KB (measured 11.97 KB, base 11.83 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: artifact-preview 12.1 KB → 12.15 KB (measured 12.13 KB, base 12.00 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: chat-message-feedback 9.25 KB → 9.4 KB (measured 9.37 KB, base 9.22 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: citation 7 KB → 7.15 KB (measured 7.11 KB, base 6.96 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: prompt-input 13.1 KB → 13.15 KB (measured 13.11 KB, base 13.10 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: prompt-input-model-picker 15.16 KB → 15.3 KB (measured 15.29 KB, base 15.15 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: prompt-input-context-picker 15.05 KB → 15.2 KB (measured 15.17 KB, base 15.03 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: prompt-input-tools 17.55 KB → 17.7 KB (measured 17.65 KB, base 17.50 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: streaming-response 36.85 KB → 37 KB (measured 36.95 KB, base 36.81 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: attribute-editor 18.85 KB → 18.9 KB (measured 18.88 KB, base 18.74 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: button-group 16.7 KB → 16.85 KB (measured 16.82 KB, base 16.67 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: combobox 13.55 KB → 13.7 KB (measured 13.66 KB, base 13.51 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: file-preview 8.15 KB → 8.2 KB (measured 8.16 KB, base 8.14 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: overflow-count 15.3 KB → 15.5 KB (measured 15.45 KB, base 15.28 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-cell-link 20.25 KB → 20.4 KB (measured 20.35 KB, base 20.21 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-cell-id 10.35 KB → 10.5 KB (measured 10.46 KB, base 10.32 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-cell-time 18.85 KB → 19 KB (measured 18.96 KB, base 18.84 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-cell-tags 16.35 KB → 16.55 KB (measured 16.51 KB, base 16.35 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-cell-actions 12.36 KB → 12.5 KB (measured 12.47 KB, base 12.36 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: filter-menu 37.05 KB → 37.2 KB (measured 37.15 KB, base 37.03 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: filter-menu-root 33.25 KB → 33.35 KB (measured 33.33 KB, base 33.21 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: filter-menu-chip-group 21.85 KB → 21.95 KB (measured 21.90 KB, base 21.82 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: copy-button 10 KB → 10.15 KB (measured 10.13 KB, base 9.99 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: copy-text 10.35 KB → 10.5 KB (measured 10.47 KB, base 10.33 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: log-viewer 43.3 KB → 43.5 KB (measured 43.45 KB, base 43.29 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: log-viewer-steps 41.7 KB → 41.9 KB (measured 41.87 KB, base 41.69 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-search 5.05 KB → 5.1 KB (measured 5.05 KB, base 5.03 KB): it bundles useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-export-button 8.8 KB → 8.95 KB (measured 8.90 KB, base 8.76 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: table-refresh-button 8.75 KB → 8.9 KB (measured 8.89 KB, base 8.75 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: flow-diagram-bind 16 KB → 16.2 KB (measured 16.16 KB, base 15.97 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: date-picker 43.9 KB → 43.95 KB (measured 43.91 KB, base 43.70 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: date-picker-clear 3.5 KB → 3.55 KB (measured 3.51 KB, base 3.48 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: hint 6.05 KB → 6.15 KB (measured 6.14 KB, base 6.01 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: theme-switcher 18.15 KB → 18.25 KB (measured 18.24 KB, base 18.11 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: context-menu 11.35 KB → 11.5 KB (measured 11.45 KB, base 11.30 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: context-menu-root 7.6 KB → 7.75 KB (measured 7.72 KB, base 7.58 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: dropdown-menu 12.35 KB → 12.5 KB (measured 12.46 KB, base 12.32 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: dropdown-menu-root 7.5 KB → 7.65 KB (measured 7.60 KB, base 7.46 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: dropdown-menu-sub-content 4.95 KB → 5.05 KB (measured 5.02 KB, base 4.90 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: multi-select-trigger 10.15 KB → 10.3 KB (measured 10.25 KB, base 10.13 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: multi-select-content 21.35 KB → 21.55 KB (measured 21.51 KB, base 21.31 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: select-content 19.15 KB → 19.35 KB (measured 19.33 KB, base 19.13 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: console-layout 82.8 KB → 83 KB (measured 82.95 KB, base 82.78 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: sidebar 24.95 KB → 25.1 KB (measured 25.09 KB, base 24.93 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: sidebar-root 24.75 KB → 24.9 KB (measured 24.89 KB, base 24.73 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: carousel 6.65 KB → 6.7 KB (measured 6.66 KB, base 6.63 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: carousel-previous 3.75 KB → 3.8 KB (measured 3.75 KB, base 3.73 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: carousel-next 3.75 KB → 3.8 KB (measured 3.75 KB, base 3.73 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: breadcrumb 26.45 KB → 26.55 KB (measured 26.54 KB, base 26.41 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: breadcrumb-root 26.4 KB → 26.55 KB (measured 26.51 KB, base 26.36 KB): it bundles usePlacement (+127 B), useMenuRoot/useShortcuts (+29/+22 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: sidebar-menu-root 21.5 KB → 21.55 KB (measured 21.51 KB, base 21.47 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: navigation-menu 26.1 KB → 26.15 KB (measured 26.12 KB, base 26.05 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: navigation-menu-viewport 18.35 KB → 18.45 KB (measured 18.40 KB, base 18.33 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: tooltip 5.65 KB → 5.8 KB (measured 5.77 KB, base 5.64 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: command-root 21.55 KB → 21.6 KB (measured 21.57 KB, base 21.55 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: command-input 7.5 KB → 7.55 KB (measured 7.51 KB, base 7.49 KB): it bundles the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: hover-card 5.65 KB → 5.75 KB (measured 5.72 KB, base 5.62 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: hover-card-root 4.35 KB → 4.4 KB (measured 4.37 KB, base 4.26 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: popover 11.2 KB → 11.3 KB (measured 11.29 KB, base 11.18 KB): it bundles usePlacement (+127 B), the listbox, select-search, lazy-chunks, inline-copy and button-root composables (+11 to +141 B each); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: popover-root 5.15 KB → 5.25 KB (measured 5.21 KB, base 5.07 KB): it bundles usePlacement (+127 B); the bytes are the function boundaries of the CODE_QUALITY 3.1 split (step 6, no baseline), after the shrink pass removed the option and return objects.
Budget-raise: property-filter 34.55 KB → 36.4 KB (measured 36.36 KB): CODE_QUALITY 3.1 split of the 947-line root into six composables, two private parts and lib modules; the option and return keys between them and the two part components are not mangled by the minifier.
Budget-raise: tree 10.35 KB → 10.9 KB (measured 10.85 KB): CODE_QUALITY 3.1 split of the 600-line root into five composables and lib modules; the option and return keys between them are not mangled by the minifier.
Budget-raise: data-grid 11.55 KB → 13.25 KB (measured 13.22 KB): CODE_QUALITY 3.1 split of the 844-line root into six composables, two private parts and lib modules; the option and return keys between them and the two part components are not mangled by the minifier.
Budget-raise: data-table 58.05 KB → 58.5 KB (measured 58.46 KB): CODE_QUALITY 3.1 first split of the 2,156-line root (filter matchers as a table, row heights and row focus composables, lib helpers); the host and return keys between them are not mangled by the minifier.
Budget-raise: navigation-menu 26.1 KB → 26.55 KB (measured 26.52 KB): split of the root, positioner and highlight composables into sub-60-line functions (CODE_QUALITY 3.1); esbuild cannot mangle the context keys the split functions share.
Budget-raise: navigation-menu-root 15.55 KB → 15.8 KB (measured 15.76 KB): same split: the 290-line root composable becomes trigger registry, element slots, value state, popup state, timers and a keyboard composable that share their state through object keys.
Budget-raise: navigation-menu-viewport 18.35 KB → 18.4 KB (measured 18.38 KB): carries the navigation menu root composable split.
Budget-raise: sidebar-menu 21.95 KB → 22 KB (measured 21.98 KB): drill levels moved to use-sidebar-menu-levels to bring the script under 200 lines; the levels object is spread into the context.
Budget-raise: sidebar-menu-root 21.5 KB → 21.6 KB (measured 21.55 KB): same levels composable split as sidebar-menu.
Budget-raise: console-layout-root 81.6 KB → 81.7 KB (measured 81.66 KB): carries the sidebar menu and navigation menu splits.
Budget-raise: console-layout 82.95 KB → 83 KB (measured 82.97 KB): carries the sidebar menu and navigation menu splits.
Budget-raise: doc-layout 72.15 KB → 72.4 KB (measured 72.36 KB): carries the navigation menu, sidebar menu and command splits and the outline composable.
Budget-raise: site-header-section 58.85 KB → 59.35 KB (measured 59.32 KB): carries the navigation menu composable split.
Budget-raise: job-posting-section 58.6 KB → 58.65 KB (measured 58.61 KB): form state moved to use-job-posting-form and the rail to a part to bring the section under 400 lines.
Budget-raise: diagram 11.65 KB → 11.7 KB (measured 11.65 KB): connector layout moved out of the measure callback into module functions (function limit 60).
Budget-raise: button-group 16.7 KB → 16.75 KB (measured 16.70 KB): carries the popover and trigger-host keydown and attribute splits (complexity 12).
Budget-raise: flow-diagram-bind 16 KB → 16.05 KB (measured 16.01 KB): carries the popover keydown split (complexity 12).
Budget-raise: doc-markdown 40 KB → 40.2 KB (measured 40.15 KB): the renderer and the block parser move to lib/ (script 200, module 300, function 60 lines); the tag registry stays per instance so a resolved async tag never changes the hydration order, and the render functions read it through a context object esbuild cannot shorten.
Budget-raise: command-root 21.55 KB → 21.6 KB (measured 21.57 KB): the base was already over at 21.56 KB; pages and roving move to use-command-pages and use-command-active, and the active value is returned read-only with a setter (composables rule).
Budget-raise: doc-code-group 33.25 KB → 34.1 KB (measured 34.09 KB): it renders CodeBlock, whose tabs, lines and motion moved to parts and a composable to meet the 400/200-line limits (CODE_QUALITY 3.1).
Budget-raise: console-application-scene 119.9 KB → 120.6 KB (measured 120.58 KB): it renders CodeBlock and Chart, split into parts and composables to meet the 400/200-line limits (CODE_QUALITY 3.1).
Budget-raise: console-trace-scene 83.85 KB → 84.5 KB (measured 84.45 KB): it renders Trace and CodeBlock, split into parts and composables to meet the 400/200-line limits (CODE_QUALITY 3.1).
Budget-raise: cli-terminal-section 46.5 KB → 47 KB (measured 46.98 KB): it renders CodeBlock, split into parts and a composable to meet the 400/200-line limits (CODE_QUALITY 3.1).
Budget-raise: feature-tabs-section 57.4 KB → 58 KB (measured 57.98 KB): it renders CodeBlock, split into parts and a composable to meet the 400/200-line limits (CODE_QUALITY 3.1).
Budget-raise: chart 26.3 KB → 27 KB (measured 26.95 KB): the Chart root (528 script lines) split into series, scales, readout, interaction, pointer and keyboard composables to meet the 200-line script and 60-line function limits (CODE_QUALITY 3.1); each module adds its option object and return object.
Budget-raise: chart-root 17.5 KB → 18.15 KB (measured 18.15 KB): the same Chart split, measured on the standalone root.
Budget-raise: code-block 32.8 KB → 33.7 KB (measured 33.66 KB): the CodeBlock root (858 lines) split into the tabs and lines parts, the lines and motion composables and one grammar file per language to meet the 400/200-line, 60-line and complexity-12 limits (CODE_QUALITY 3.1); each part adds a component definition and its props.
Budget-raise: trace 37.5 KB → 38.9 KB (measured 38.85 KB): the Trace root (1,274 lines) split into the minimap, timeline, rows and detail parts, the detail and navigation composables and the model lib to meet the 400/200-line limits (CODE_QUALITY 3.1); each part adds a component definition and its props.
Budget-raise: tool-approval 15.8 KB → 15.95 KB (measured 15.94 KB): it renders the AI markdown parser and inline renderer, split into one scanner per syntax to meet the 60-line and complexity-12 limits (CODE_QUALITY 3.1).
Budget-raise: agent-question 16.6 KB → 16.75 KB (measured 16.71 KB): the same AI markdown parser and inline renderer split.
Budget-raise: prompt-input 13.1 KB → 13.85 KB (measured 13.84 KB): the PromptInput root (612 lines) split into the menu list part and the menu, submit, attach and autosize composables to meet the 400/200-line limits (CODE_QUALITY 3.1).
Budget-raise: prompt-input-root 10 KB → 10.7 KB (measured 10.69 KB): the same PromptInput split, measured on the standalone root.
Budget-raise: streaming-response 36.85 KB → 37.95 KB (measured 37.92 KB): it renders CodeBlock and the AI markdown parser, both split to meet the CODE_QUALITY 3.1 limits.
Budget-raise: code-editor 10.6 KB → 11.5 KB (measured 11.49 KB): the CodeEditor root (737 lines) split into the pane and problems parts, the Monaco composable and session lib to meet the 400/200-line, 60-line and complexity-12 limits (CODE_QUALITY 3.1).
Budget-raise: app-layout 24.1 KB → 24.4 KB (measured 24.37 KB): CODE_QUALITY 3.1/3.3 split: the split panel, written twice (bottom and side), renders once from a private part, and the localStorage sync moved to a composable; the part boundary costs more than the duplicate template, which gzip had nearly for free.
Budget-raise: console-layout-root 81.6 KB → 82.45 KB (measured 82.40 KB): carries the Sidebar and AppLayout splits (0.45 KB), plus the 3.1 split of ConsoleLayout (palette and header-start parts, nav audit composable, reveal helper) to bring the root under 400 lines.
Budget-raise: console-layout 82.95 KB → 83.7 KB (measured 83.68 KB): same as console-layout-root.
Budget-raise: doc-layout 72.15 KB → 72.4 KB (measured 72.38 KB): carries the Sidebar and AppLayout splits.
Budget-raise: sidebar 24.95 KB → 25.1 KB (measured 25.08 KB): CODE_QUALITY 3.1 split of useSidebarRail (164-line function) into drag, preview and key composables; the shared refs passed between them and the extra return objects cost the bytes, and splitting the Sidebar setup below 200 lines moved code out of the gzip window of its template.
Budget-raise: sidebar-root 24.75 KB → 24.9 KB (measured 24.88 KB): same split of useSidebarRail and the Sidebar setup as the sidebar entry.
Budget-raise: combobox 13.55 KB → 13.85 KB (measured 13.80 KB): split into rows, commit, scroll and keyboard composables for the CODE_QUALITY 3.1 limits; the function boundaries and the names they return cost 0.28 KB that inlining would have saved.
Budget-raise: date-picker-root 43.7 KB → 43.8 KB (measured 43.78 KB): the date picker fields and time zone render Combobox, which grew 0.28 KB in its split.
Budget-raise: date-picker 43.9 KB → 43.95 KB (measured 43.93 KB): the date picker fields and time zone render Combobox, which grew 0.28 KB in its split.
Budget-raise: attribute-editor 18.85 KB → 20.45 KB (measured 20.42 KB, base 18.75 KB): split for the CODE_QUALITY 3.1 limits (CQ-E) into one rows composable, one drag composable, lib/rows.ts and two private parts (group bar, row); the call boundaries and the parts' context cost 1.67 KB.
Budget-raise: tag-editor 20.8 KB → 22.25 KB (measured 22.21 KB, base 20.64 KB): renders AttributeEditor, which grew 1.67 KB in its split for the CODE_QUALITY 3.1 limits.
Budget-raise: schema-form 62.55 KB → 63.45 KB (measured 63.40 KB, base 61.33 KB): split for the CODE_QUALITY 3.1 limits into parts, composables and lib modules (+0.22 KB), and it renders Combobox (+0.28 KB) and AttributeEditor (+1.57 KB), both split for the same limits.
Budget-raise: date-range-picker 54.7 KB → 56.15 KB (measured 56.10 KB, base 54.34 KB): split for the CODE_QUALITY 3.1 limits (CQ-E) into lib modules (labels, bounds, draft, panel actions), five composables (clock and refresh, open state, grid context, draft, trigger and step) and two private parts with props and events (relative panel, footer) (+1.54 KB), and it renders Combobox in the date fields (+0.22 KB).
Budget-raise: package packedBytes 8400000 → 8500000 (measured 8465155): the CODE_QUALITY 3.1 splits of components and blocks into parts/, lib/ and composables/ add hundreds of small files, and each costs a tar header and its own compression window in the packed tarball.
Budget-raise: table-search 5.1 KB → 5.15 KB (measured 5.12 KB): it now holds the search text as its v-model (moved off DataTable, CODE_QUALITY 3.4) and syncs it with the table both ways.
Budget-raise: table-filter 6.5 KB → 6.65 KB (measured 6.64 KB): it now holds the structured filters as its v-model and registers its fields with the table (both moved off DataTable, CODE_QUALITY 3.4).
Budget-raise: table-export-button 8.95 KB → 9 KB (measured 8.97 KB): it now takes the export rows (moved off DataTable's exportRows, CODE_QUALITY 3.4) and awaits them before the export.
Budget-raise: table-live-button 4.45 KB → 4.6 KB (measured 4.55 KB): it now holds the live tail as its v-model (moved off DataTable, CODE_QUALITY 3.4) and syncs it with the table both ways.
Budget-raise: console-layout-root 82.45 KB → 82.6 KB (measured 82.56 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: doc-layout 72.4 KB → 72.9 KB (measured 72.89 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: doc-markdown 40.2 KB → 40.55 KB (measured 40.50 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: browser-frame 14.9 KB → 14.95 KB (measured 14.92 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: date-picker-root 43.8 KB → 44 KB (measured 44.00 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: date-range-picker 56.15 KB → 56.35 KB (measured 56.31 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: table-root 2.35 KB → 2.6 KB (measured 2.57 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: data-table 57.3 KB → 57.7 KB (measured 57.67 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: property-filter 36.4 KB → 36.5 KB (measured 36.49 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: doc-frame 9.85 KB → 9.9 KB (measured 9.85 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: doc-code-group 34.1 KB → 34.3 KB (measured 34.25 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: media-tabs 9.45 KB → 9.5 KB (measured 9.46 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: console-application-scene 120.6 KB → 121.95 KB (measured 121.91 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: console-trace-scene 84.5 KB → 84.65 KB (measured 84.64 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: copy-command-section 12.15 KB → 12.2 KB (measured 12.15 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: site-header-section 59.35 KB → 59.45 KB (measured 59.43 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: competitor-comparison-section 25.45 KB → 25.5 KB (measured 25.47 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: job-posting-section 58.85 KB → 58.95 KB (measured 58.90 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: logo-wall-section 24.45 KB → 24.5 KB (measured 24.46 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: listing-index-section 41.8 KB → 42.1 KB (measured 42.06 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: cli-terminal-section 47 KB → 47.15 KB (measured 47.12 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: feature-tabs-section 58 KB → 58.15 KB (measured 58.13 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: chart-root 18.15 KB → 18.2 KB (measured 18.17 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: code-block 33.7 KB → 33.85 KB (measured 33.84 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: log-viewer-content 29.4 KB → 29.45 KB (measured 29.41 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: trace 38.9 KB → 39 KB (measured 38.99 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: tool-approval 16 KB → 16.15 KB (measured 16.10 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: agent-question 16.75 KB → 16.85 KB (measured 16.84 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: prompt-input 13.85 KB → 13.9 KB (measured 13.86 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: prompt-input-root 10.7 KB → 10.75 KB (measured 10.71 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: prompt-input-model-picker 15.3 KB → 15.35 KB (measured 15.32 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: reasoning 5.15 KB → 5.2 KB (measured 5.16 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: streaming-response 37.95 KB → 38.1 KB (measured 38.10 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: subagent-card 6.8 KB → 6.85 KB (measured 6.80 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: attribute-editor 20.45 KB → 20.55 KB (measured 20.55 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: code-editor 11.5 KB → 11.55 KB (measured 11.54 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: combobox 13.85 KB → 13.95 KB (measured 13.92 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: tag-editor 22.25 KB → 22.4 KB (measured 22.39 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: schema-form 63.45 KB → 63.7 KB (measured 63.67 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: table-cell-actions 12.5 KB → 12.55 KB (measured 12.50 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: split-button 16.85 KB → 16.9 KB (measured 16.88 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: table 8.05 KB → 8.3 KB (measured 8.28 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: date-picker 43.95 KB → 44.15 KB (measured 44.14 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: console-layout 83.7 KB → 83.9 KB (measured 83.86 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: sidebar 25.1 KB → 25.25 KB (measured 25.25 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: sidebar-root 24.9 KB → 25.05 KB (measured 25.04 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: breadcrumb 26.55 KB → 26.6 KB (measured 26.56 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: sidebar-menu 22 KB → 22.05 KB (measured 22.01 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: navigation-menu 26.55 KB → 26.6 KB (measured 26.59 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: drawer-content 18.3 KB → 18.35 KB (measured 18.31 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: popover 11.3 KB → 11.35 KB (measured 11.31 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: shortcuts-dialog 27.2 KB → 27.25 KB (measured 27.22 KB): after every step-6 lane merged, it carries the split cost of more than one shared piece at once (placement, listbox, combobox, navigation menu, sidebar, table parts); each lane measured its own share alone (decision CQ-E8).
Budget-raise: package packedBytes 8,500,000 → 8,550,000 bytes (measured 8,502,714): the DataTable companion parts, the block parts, lib and composable files of step 6 and their llms pages are many more small files in the tarball once every lane is merged.
Budget-raise: marquee 8 KB → 8.7 KB (measured 8.66 KB): audit 5 (A5-149) draws each brand mark once as an SVG symbol and points every copy at it, which cuts a 13-mark strip from about 3,600 DOM nodes to a few hundred; the measuring composable is the cost.
Budget-raise: template-gallery-section 29.55 KB → 29.9 KB (measured 29.88 KB): it carries the Marquee symbol drawing (A5-149).
Budget-raise: logo-wall 4.9 KB → 4.95 KB (measured 4.92 KB): audit 5 (A5-038) adds the optional dark-theme file (`srcDark`) so a colour mark stays legible on a dark cell.
Budget-raise: hero 5.05 KB → 5.1 KB (measured 5.05 KB): audit 5 (A5-241) shortens the floor below `md` when the brand strip follows it.
Budget-raise: hero-section 13.4 KB → 13.45 KB (measured 13.42 KB): it carries the Hero floor change (A5-241).
Budget-raise: hero-form-section 52.55 KB → 52.6 KB (measured 52.58 KB): it carries the Hero floor change (A5-241).
Budget-raise: capability-grid-section 8.15 KB → 8.2 KB (measured 8.16 KB): it carries the FeatureItem fixes of audit 5 (A5-123 self-positioned link, A5-184 description measure).
Budget-raise: network-section 27.1 KB → 27.15 KB (measured 27.10 KB): it carries the FeatureItem fixes of audit 5 (A5-123, A5-184).
Budget-raise: stats-section 4.7 KB → 4.75 KB (measured 4.72 KB): it carries the Stats left-to-right figure run (A5-170).
Budget-raise: client-story-columns-section 8.7 KB → 8.8 KB (measured 8.76 KB): it carries the LogoWall dark-theme file (A5-038).
Budget-raise: logo-wall-section 24.5 KB → 24.6 KB (measured 24.55 KB): it carries the LogoWall dark-theme file (A5-038).
Budget-raise: subject-grid-section 8.55 KB → 8.6 KB (measured 8.56 KB): it carries the CallToAction panel layout (A5-183).
Budget-raise: template-gallery-section 29.9 KB → 29.95 KB (measured 29.91 KB): the Marquee symbol drawing (A5-149), remeasured with every lane fix in.
Budget-raise: article-index-section 36.6 KB → 36.65 KB (measured 36.64 KB): "Load more" moves keyboard focus to the first revealed item (audit round 5, A5-043, lane F09).
Budget-raise: story-index-section 35.75 KB → 35.8 KB (measured 35.79 KB): "Load more" moves keyboard focus to the first revealed item (audit round 5, A5-043, lane F09).
Budget-raise: hero-form-section 52.55 KB → 53.25 KB (measured 53.23 KB): the sent state is an EmptyState confirmation in the form's footprint instead of a one-line Alert (audit round 5, A5-086, lane F09).
Budget-raise: subject-grid-section 8.55 KB → 8.65 KB (measured 8.62 KB): the closing cell spans the cells left in the last row for any subject count (audit round 5, A5-090, lane F09).
Budget-raise: illustration 1.25 KB → 1.5 KB (measured 1.49 KB): the root reserves its final box before the scene loads, so it statically imports the canvas size of every scene drawn off the shared 592×300 canvas (19 names); it fixes a cumulative layout shift of 2.37 on the assets example (A5-003, decision A5-F03-1).
Budget-raise: doc-markdown 40.55 KB → 40.7 KB (measured 40.65 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: hero-section 13.4 KB → 13.75 KB (measured 13.71 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: media-split-section 16.95 KB → 17.2 KB (measured 17.19 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: plan-comparison-section 39.25 KB → 39.5 KB (measured 39.45 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: pricing-plans-section 22.1 KB → 22.15 KB (measured 22.12 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: feature-scroll-section 20.1 KB → 20.45 KB (measured 20.44 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: feature-tiles-section 5.9 KB → 6.3 KB (measured 6.27 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: feature-widgets-section 19.8 KB → 19.95 KB (measured 19.93 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: client-mosaic-section 7.65 KB → 7.9 KB (measured 7.86 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: feature-tabs-section 58.15 KB → 58.65 KB (measured 58.63 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: media-split-stack-section 17.3 KB → 17.55 KB (measured 17.52 KB): it can show an Illustration, which now reserves its final box before the scene loads by importing the canvas size of the scenes off the shared canvas (A5-003, decision A5-F03-1).
Budget-raise: config-provider 12.4 KB → 12.45 KB (measured 12.44 KB): a provider with no `locale` inherits the direction around it (A5-168).
Budget-raise: overflow-count 15.5 KB → 15.7 KB (measured 15.65 KB): the +N trigger has a coarse-pointer hit area and focuses the panel on a touch open (A5-214).
Budget-raise: table-cell-link 20.4 KB → 20.55 KB (measured 20.54 KB): it shows OverflowCount and Link, which grew for touch and the new-tab text (A5-214, A5-016).
Budget-raise: table-cell-tags 16.55 KB → 16.7 KB (measured 16.69 KB): it shows OverflowCount and Link, which grew for touch and the new-tab text (A5-214, A5-016).
Budget-raise: pricing-card 5.3 KB → 5.35 KB (measured 5.33 KB): no empty slot band, and a primary action on the tagged plan (A5-069).
Budget-raise: link 2.45 KB → 2.7 KB (measured 2.68 KB): a `_blank` link carries visually hidden "(opens in a new tab)" text from the shared `common` catalog (A5-016).
Budget-raise: dialog-content 18.15 KB → 18.2 KB (measured 18.19 KB): the parts take their own test id with a consumer override, and the close button the root adds keeps the root's test id through a small render function (audit A5-161, decision A5-F19-1).
Budget-raise: command 28.7 KB → 28.75 KB (measured 28.72 KB): Command renders DialogContent, so it carries the same own-test-id change, plus the ids it now passes to the parts so its own test ids stay the same (audit A5-161, decision A5-F19-1).

Budget-raise: table-root 2.6 KB → 3.2 KB (measured 3.18 KB): the end fade covers a column cut at the edge (A5-008): the scroll-edge composable now reads the column headers once per frame.
Budget-raise: data-table 57.7 KB → 58.25 KB (measured 58.24 KB): same column cover (A5-008) through the shared scroll-edge composable.
Budget-raise: data-grid 13.25 KB → 13.8 KB (measured 13.79 KB): same column cover (A5-008), and a range paints only when it spans two cells (A5-070).
Budget-raise: table 8.3 KB → 9 KB (measured 8.96 KB): same column cover (A5-008) and the sort-state description on sortable heads (A5-018).
Budget-raise: listing-table-section 25.75 KB → 26.45 KB (measured 26.41 KB): renders a DataTable, so it carries the column cover (A5-008).
Budget-raise: table-head-cell 5.4 KB → 5.45 KB (measured 5.45 KB): describes the sort state (A5-018).
Budget-raise: chart-card 5.25 KB → 5.85 KB (measured 5.81 KB): the drag handle names itself after the card and announces keyboard moves through the shared announcer (A5-021).
Budget-raise: chart-card-drag-handle 2.15 KB → 2.7 KB (measured 2.70 KB): same (A5-021).
Budget-raise: chart-card-resize-handle 2.8 KB → 2.85 KB (measured 2.81 KB): shares the ChartCard context and locale strings that grew with A5-021.
Budget-raise: chart 27 KB → 27.25 KB (measured 27.21 KB): the tooltip measures itself and stays inside the chart on a phone (A5-220).
Budget-raise: chart-tooltip 2.9 KB → 3.1 KB (measured 3.09 KB): same (A5-220).
Budget-raise: gauge-chart 11.2 KB → 11.25 KB (measured 11.21 KB): sets a unit word apart from the display figure (A5-074).
Budget-raise: bar-list 5.8 KB → 5.85 KB (measured 5.80 KB): the 2px end cap in the full hue (A5-023).
Budget-raise: tracker 6 KB → 6.4 KB (measured 6.39 KB): merges periods into worst-state buckets on a narrow strip and shows a visible No data (A5-222).
Budget-raise: tree 10.9 KB → 11 KB (measured 11.00 KB): row tap opens a folder without selection, and the 44px chevron hit area (A5-218).
Budget-raise: config-provider 12.4 KB → 12.45 KB (measured 12.41 KB): carries the locale catalogs, which gained the three ChartCard move strings (A5-021).
Budget-raise: code-block 33.85 KB → 33.95 KB (measured 33.93 KB): draws a split diff unified below 640px, measured with one ResizeObserver (A5-223).
Budget-raise: doc-code-group 34.3 KB → 34.35 KB (measured 34.34 KB): renders CodeBlock (A5-223).
Budget-raise: cli-terminal-section 47.15 KB → 47.25 KB (measured 47.23 KB): renders CodeBlock (A5-223).
Budget-raise: streaming-response 38.1 KB → 38.2 KB (measured 38.19 KB): renders CodeBlock (A5-223).
Budget-raise: listing-index-section 42.1 KB → 42.8 KB (measured 42.76 KB): renders CodeBlock and a table with the column cover (A5-223, A5-008).
Budget-raise: feature-tabs-section 58.15 KB → 58.25 KB (measured 58.24 KB): renders CodeBlock and CodeEditor (A5-223, A5-224).
Budget-raise: code-editor 11.55 KB → 11.6 KB (measured 11.58 KB): a stacked diff gives each pane the full height (A5-224).
Budget-raise: trace 39 KB → 39.1 KB (measured 39.10 KB): two-line rows on a phone and isolated quantities in right-to-left (A5-225, A5-169).
Budget-raise: console-trace-scene 84.65 KB → 84.75 KB (measured 84.75 KB): renders Trace (A5-225, A5-169).
Budget-raise: console-application-scene 121.95 KB → 122.6 KB (measured 122.57 KB): renders tables and charts that carry the column cover and the tooltip clamp (A5-008, A5-220).
Budget-raise: transfer-list 7.9 KB → 8.05 KB (measured 8.04 KB): keeps keyboard focus on the controls after a move disables the pressed button (A5-020).
Budget-raise: transfer-list-controls 4.15 KB → 4.35 KB (measured 4.33 KB): same (A5-020).
Budget-raise: doc-layout 72.9 KB → 74.35 KB: below xl the outline opens from an On this page disclosure and the aside renders under the article (audit round 5, lane F01).
Budget-raise: doc-markdown 40.55 KB → 40.7 KB: renders DocCard, DocItem, DocSteps and DocCallout, which grew for accessibility (audit round 5, lane F01).
Budget-raise: date-range-picker 56.35 KB → 56.4 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: property-filter 36.5 KB → 36.55 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: doc-prose 4.55 KB → 4.6 KB: reading measure on running text (audit round 5, lane F01).
Budget-raise: doc-callout 9.25 KB → 9.4 KB: body copy style and the Alert life-timer pause (audit round 5, lane F01).
Budget-raise: doc-card 1.6 KB → 2.45 KB: announces a new-tab link to assistive technology (common.newTab through useTranslate) (audit round 5, lane F01).
Budget-raise: doc-item 12.9 KB → 13.8 KB: announces a new-tab link to assistive technology (common.newTab through useTranslate) (audit round 5, lane F01).
Budget-raise: doc-prompt 13.15 KB → 13.2 KB: aria-expanded and aria-controls on the show-more toggle (audit round 5, lane F01).
Budget-raise: doc-page-header 32.4 KB → 32.6 KB: names a new-tab action for assistive technology (audit round 5, lane F01).
Budget-raise: console-application-scene 121.95 KB → 122.05 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: console-trace-scene 84.65 KB → 84.9 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: article-index-section 36.6 KB → 36.65 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: hero-form-section 52.55 KB → 52.65 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: pricing-plans-section 22.1 KB → 22.15 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: job-posting-section 58.95 KB → 59.05 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: newsletter-section 13.75 KB → 13.9 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: chart 27 KB → 27.1 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: chart-root 18.2 KB → 18.3 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: map-chart 18.55 KB → 18.65 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: error-boundary 7.25 KB → 7.3 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: code-block 33.85 KB → 33.9 KB: 44px code tabs on a coarse pointer (audit round 5, lane F01).
Budget-raise: log-viewer-content 29.45 KB → 29.55 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: trace 39 KB → 39.05 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: mcp-app-frame 10 KB → 10.05 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: streaming-response 38.1 KB → 38.15 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: highlight-button 2.45 KB → 2.55 KB: 44px touch target on a coarse pointer and the glow clipped by an inner layer (audit round 5, lane F01).
Budget-raise: log-viewer 43.5 KB → 43.6 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: log-viewer-steps 41.9 KB → 42.05 KB: its ToggleGroup wraps instead of truncating, or its Alert pauses its life timer while hovered or focused (audit round 5, lane F01).
Budget-raise: link 2.45 KB → 2.65 KB (measured 2.63 KB): a `target="_blank"` Link now tells assistive technology it opens a new tab with the visually hidden `common.newTab` text (audit 5, A5-054, decision A5-F14-1).
Budget-raise: client-mosaic-section 7.65 KB → 7.85 KB (measured 7.82 KB): it renders Link, which now announces a new tab (A5-054).
Budget-raise: plan-comparison-section 39.25 KB → 39.4 KB (measured 39.38 KB): it renders Link, which now announces a new tab (A5-054).
Budget-raise: feature-tabs-section 58.15 KB → 58.25 KB (measured 58.23 KB): Link's new-tab text and the CodeBlock selector in the prose code rules (A5-054, A5-105).
Budget-raise: doc-markdown 40.55 KB → 40.65 KB (measured 40.61 KB): Link's new-tab text and the prose rule that keeps the inline-code chip off CodeBlock lines (A5-054, A5-105).
Budget-raise: trace 39 KB → 39.05 KB (measured 39.02 KB): each span name carries its full name as a `title`, and the name column takes 55% of a narrow trace (A5-282).
Budget-raise: console-trace-scene 84.65 KB → 84.7 KB (measured 84.68 KB): it renders Trace (A5-282).
Budget-raise: doc-page-header 32.4 KB → 32.45 KB (measured 32.41 KB): the Breadcrumb root spans its own start margin, so a shrink-wrapped trail no longer clips its last crumb by 8px (A5-286).
Budget-raise: console-layout-root 82.6 KB → 82.65 KB (measured 82.63 KB): the account trigger name uses the shared initials helper (decision A5-F08-2).
Budget-raise: media-tabs 9.5 KB → 10.2 KB (measured 10.19 KB): the rows follow the WAI-ARIA tab pattern from lg (roving tabindex, arrow keys, tabpanels) and are disclosures below it (decision A5-F08-1).
Budget-raise: quote-tabs 24.5 KB → 24.6 KB (measured 24.57 KB): its Carousel peeks the next card on phones and its Avatar draws word initials (A5-F08-2, A5-F08-4).
Budget-raise: console-application-scene 121.95 KB → 122 KB (measured 121.99 KB): its Avatars draw initials from the first and last word (decision A5-F08-2).
Budget-raise: console-trace-scene 84.65 KB → 84.75 KB (measured 84.71 KB): its Avatars draw initials from the first and last word (decision A5-F08-2).
Budget-raise: article-index-section 36.6 KB → 37 KB (measured 36.96 KB): it announces the match count, draws large controls on a coarse pointer and fades the category strip (decision A5-F08-4).
Budget-raise: copy-command-section 12.2 KB → 12.4 KB (measured 12.38 KB): a prompt is a wrapping read-only block shown in full beside the command line (decision A5-F08-3).
Budget-raise: competitor-comparison-section 25.5 KB → 25.7 KB (measured 25.66 KB): a visible legend keys the support glyphs (decision A5-F08-6).
Budget-raise: feature-scroll-section 20.1 KB → 20.55 KB (measured 20.54 KB): it keeps only the layout that matches the width mounted, halving the DOM of the band (decision A5-F08-5).
Budget-raise: card-carousel-section 9.3 KB → 9.35 KB (measured 9.32 KB): its Carousel peeks the next card on phones with an end-only fade (decision A5-F08-4).
Budget-raise: client-story-columns-section 8.7 KB → 8.75 KB (measured 8.74 KB): a closed hover card shows its link label at rest (decision A5-F08-6).
Budget-raise: logo-wall-section 24.5 KB → 24.55 KB (measured 24.53 KB): its Carousel peeks the next card on phones with an end-only fade (decision A5-F08-4).
Budget-raise: recognition-marquee-section 21.6 KB → 21.7 KB (measured 21.68 KB): its Carousel peeks the next card on phones with an end-only fade (decision A5-F08-4).
Budget-raise: architecture-tabs-section 23 KB → 23.3 KB (measured 23.29 KB): its MediaTabs follow the WAI-ARIA tab pattern (decision A5-F08-1).
Budget-raise: feature-tabs-section 58.15 KB → 58.75 KB (measured 58.72 KB): its MediaTabs follow the WAI-ARIA tab pattern (decision A5-F08-1).
Budget-raise: chat-message-root 18.95 KB → 19 KB (measured 19.00 KB): its Avatar draws initials from the first and last word (decision A5-F08-2).
Budget-raise: table-cell-time 19 KB → 19.05 KB (measured 19.03 KB): its Avatar draws initials from the first and last word (decision A5-F08-2).
Budget-raise: filter-menu-chip-group 21.95 KB → 22 KB (measured 21.97 KB): its Avatar draws initials from the first and last word (decision A5-F08-2).
Budget-raise: console-layout 83.9 KB → 83.95 KB (measured 83.92 KB): the account trigger name uses the shared initials helper (decision A5-F08-2).
Budget-raise: app-header-account 13.7 KB → 13.75 KB (measured 13.74 KB): its Avatar draws initials from the first and last word (decision A5-F08-2).
Budget-raise: app-layout 24.4 KB → 24.45 KB (measured 24.44 KB): the navigation rail and the tools region carry a container query so a server-rendered page paints compact on a phone before the script measures the root (audit 5, A5-154).
Budget-raise: console-layout-root 82.6 KB → 82.65 KB (measured 82.62 KB): it renders AppLayout, which now paints compact on a phone from the server HTML (A5-154).
Budget-raise: console-layout 83.9 KB → 83.95 KB (measured 83.92 KB): it renders AppLayout, which now paints compact on a phone from the server HTML (A5-154).
Budget-raise: console-application-scene 121.95 KB → 122.1 KB (measured 122.09 KB): lane F11 (audit round 5, A5-266) makes Tabs.List scroll the active tab into view on mount and on change; the scene renders a Tabs strip.
Budget-raise: console-trace-scene 84.65 KB → 84.8 KB (measured 84.78 KB): the same Tabs.List active-tab reveal (lane F11, A5-266).
Budget-raise: conversation-history 6.7 KB → 6.75 KB (measured 6.71 KB): lane F11 (A5-095) caps a Skeleton rectangle at its container width (`data-[variant=rectangle]:max-w-full`).

## Audit-5 lane F05 (layout and navigation), 2026-11-22

Budget-raise: app-layout 24.4 KB → 24.45 KB (measured 24.41 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: console-layout-root 82.6 KB → 83.05 KB (measured 83.03 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: doc-layout 72.9 KB → 73.2 KB (measured 73.17 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: date-picker-root 44 KB → 44.05 KB (measured 44.03 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: data-table 57.7 KB → 57.75 KB (measured 57.70 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: doc-page-header 32.4 KB → 32.65 KB (measured 32.63 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: quote 15.2 KB → 15.25 KB (measured 15.21 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: quote-tabs 24.5 KB → 24.6 KB (measured 24.58 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: console-application-scene 121.95 KB → 122.1 KB (measured 122.05 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: console-trace-scene 84.65 KB → 84.8 KB (measured 84.76 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: article-index-section 36.6 KB → 36.7 KB (measured 36.65 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: site-header-section 59.45 KB → 59.8 KB (measured 59.75 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230); the menu bar arrow keys also reach its plain link triggers (A5-027).
Budget-raise: plan-comparison-section 39.25 KB → 39.3 KB (measured 39.25 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: network-section 27.1 KB → 27.15 KB (measured 27.10 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: logo-wall-section 24.5 KB → 24.55 KB (measured 24.54 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: recognition-marquee-section 21.6 KB → 21.7 KB (measured 21.69 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: cli-terminal-section 47.15 KB → 47.2 KB (measured 47.15 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: feature-tabs-section 58.15 KB → 58.2 KB (measured 58.16 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: settings-group 8.3 KB → 8.35 KB (measured 8.32 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: select 23 KB → 23.05 KB (measured 23.02 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: code-block 33.85 KB → 33.9 KB (measured 33.87 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: chat-message-root 18.95 KB → 19.05 KB (measured 19.01 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: streaming-response 38.1 KB → 38.15 KB (measured 38.14 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: table-cell-time 19 KB → 19.05 KB (measured 19.04 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: filter-menu-chip-group 21.95 KB → 22 KB (measured 21.98 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: split-button 16.9 KB → 17.1 KB (measured 17.09 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: avatar 12.25 KB → 12.3 KB (measured 12.26 KB): Avatar draws a full name as first and last initials through the shared initials helper (A5-024).
Budget-raise: date-picker 44.15 KB → 44.2 KB (measured 44.18 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: context-menu 11.5 KB → 11.7 KB (measured 11.67 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: dropdown-menu 12.5 KB → 12.75 KB (measured 12.71 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: dropdown-menu-sub-content 5.05 KB → 5.3 KB (measured 5.25 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: select-content 19.35 KB → 19.4 KB (measured 19.35 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: footer 3.85 KB → 3.9 KB (measured 3.88 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: console-layout 83.9 KB → 84.35 KB (measured 84.33 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: app-header-account 13.7 KB → 13.9 KB (measured 13.85 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: sidebar 25.25 KB → 25.3 KB (measured 25.26 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: sidebar-root 25.05 KB → 25.1 KB (measured 25.06 KB): the ConsoleLayout and AppLayout fixes: account name in the trigger, compact breadcrumbs, touch areas, inline sub-menu in its menus (A5-024, A5-228, A5-231, A5-232); a named ScrollArea exposes role region (A5-028).
Budget-raise: breadcrumb 26.6 KB → 26.8 KB (measured 26.79 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: breadcrumb-root 26.55 KB → 26.8 KB (measured 26.75 KB): a sub-menu with no room beside its parent opens inline under its sub-trigger on a phone (A5-230).
Budget-raise: navigation-menu 26.6 KB → 26.9 KB (measured 26.89 KB): the menu bar arrow keys also reach its plain link triggers (A5-027).
Budget-raise: navigation-menu-root 15.8 KB → 16.05 KB (measured 16.00 KB): the menu bar arrow keys also reach its plain link triggers (A5-027).
Budget-raise: dialog 23.25 KB → 23.3 KB (measured 23.25 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: dialog-body 13.9 KB → 13.95 KB (measured 13.91 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: drawer 23.4 KB → 23.45 KB (measured 23.42 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: drawer-body 13.9 KB → 13.95 KB (measured 13.91 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).
Budget-raise: panel-body 13.9 KB → 13.95 KB (measured 13.91 KB): a named ScrollArea exposes role region (A5-028) (inherited through ScrollArea or Avatar).

### Audit-5 input lane (F02), 2026-11-22

Budget-raise: console-layout-root 82.6 KB → 82.65 KB (measured 82.60 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: doc-layout 72.9 KB → 72.95 KB (measured 72.93 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: input 2.4 KB → 2.5 KB (measured 2.45 KB): spellcheck false also turns off phone autocapitalize and autocorrect (A5-213).
Budget-raise: date-picker-root 44 KB → 44.35 KB (measured 44.31 KB): Cancel button beside Apply and focus on the selected day at open (A5-014, A5-067).
Budget-raise: date-range-picker 56.35 KB → 56.6 KB (measured 56.58 KB): shares the date-picker grid focus change and the larger datePicker locale group (A5-014).
Budget-raise: property-filter 36.5 KB → 36.55 KB (measured 36.53 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: password-requirements 3.9 KB → 4.1 KB (measured 4.05 KB): ties the rules to the Field description and adds a debounced polite progress line (A5-013).
Budget-raise: password-requirements-root 3.8 KB → 4.05 KB (measured 4.01 KB): same as password-requirements (A5-013).
Budget-raise: console-application-scene 121.95 KB → 122.2 KB (measured 122.19 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: console-trace-scene 84.65 KB → 84.75 KB (measured 84.70 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: article-index-section 36.6 KB → 36.95 KB (measured 36.92 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: story-index-section 35.75 KB → 36.1 KB (measured 36.08 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: hero-form-section 52.55 KB → 53.15 KB (measured 53.10 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: plan-comparison-section 39.25 KB → 39.6 KB (measured 39.56 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: job-posting-section 58.95 KB → 59.55 KB (measured 59.51 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: listing-index-section 42.1 KB → 42.45 KB (measured 42.42 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: newsletter-section 13.75 KB → 13.8 KB (measured 13.79 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: timestamp 20.25 KB → 20.35 KB (measured 20.30 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: file-dropzone 4.85 KB → 5 KB (measured 4.96 KB): touch screens read Choose files to upload (A5-209).
Budget-raise: field 9 KB → 9.2 KB (measured 9.18 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: field-label 7.45 KB → 7.6 KB (measured 7.59 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: settings-group 8.3 KB → 8.5 KB (measured 8.45 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: settings-row 17.85 KB → 18.1 KB (measured 18.05 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: config-provider 12.4 KB → 12.45 KB (measured 12.42 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: phone-input 34.75 KB → 35.1 KB (measured 35.06 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: language-select 28.75 KB → 29.05 KB (measured 29.00 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: select 23 KB → 23.3 KB (measured 23.29 KB): Tab moves through the panel controls before closing (A5-015).
Budget-raise: multi-select 30.95 KB → 31.25 KB (measured 31.23 KB): panel Tab handling and the search field autocapitalize hints (A5-015, A5-213).
Budget-raise: trace 39 KB → 39.05 KB (measured 39.03 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: tool-approval 16.15 KB → 16.2 KB (measured 16.18 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: agent-question 16.85 KB → 16.9 KB (measured 16.88 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: feedback-reason-dialog 34.35 KB → 34.45 KB (measured 34.42 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: attribute-editor 20.55 KB → 20.85 KB (measured 20.80 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: combobox 13.95 KB → 14 KB (measured 13.97 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: tag-editor 22.4 KB → 22.65 KB (measured 22.63 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: schema-form 63.7 KB → 64.4 KB (measured 64.35 KB): pattern errors restate the field description, plus the Input, Hint and Field growth (A5-178).
Budget-raise: overflow-count 15.5 KB → 15.55 KB (measured 15.51 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: table-cell-link 20.4 KB → 20.45 KB (measured 20.42 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: table-cell-tags 16.55 KB → 16.6 KB (measured 16.56 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: table-search 5.15 KB → 5.2 KB (measured 5.17 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: date-picker 44.15 KB → 44.5 KB (measured 44.45 KB): Cancel button beside Apply and focus on the selected day at open (A5-014, A5-067).
Budget-raise: hint 6.15 KB → 6.35 KB (measured 6.33 KB): tap-to-toggle on touch screens (A5-210, A5-216).
Budget-raise: theme-switcher 18.25 KB → 18.3 KB (measured 18.26 KB): segments widen on touch so hit areas never overlap (A5-211).
Budget-raise: textarea 2 KB → 2.05 KB (measured 2.01 KB): monospace keeps lines whole with wrap off (A5-212).
Budget-raise: multi-select-content 21.55 KB → 21.85 KB (measured 21.81 KB): Tab moves through the panel controls before closing (A5-015).
Budget-raise: select-content 19.35 KB → 19.65 KB (measured 19.63 KB): Tab moves through the panel controls before closing (A5-015).
Budget-raise: console-layout 83.9 KB → 83.95 KB (measured 83.91 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).
Budget-raise: command-input 7.55 KB → 7.6 KB (measured 7.57 KB): carries the Input autocapitalize hints, the Hint tap toggle or the new locale strings of the input lane (A5-210, A5-213).

## Audit-5 merge (2026-11-23)

Several audit-5 lanes raised the same entry for their own fix; merged together, the entry carries all of those changes. Each limit below is the measured size of the merged branch rounded up to the next 0.05 KB. The AI bundle budgets also rose: `llms-full.txt` 2,360,000 → 2,400,000 bytes (measured 2,374,456) and `llms-full-site.txt` 750,000 → 760,000 bytes (measured 751,746), from the specs and guidelines the lanes extended.

Budget-raise: app-layout 24.4 KB → 24.55 KB (measured 24.52 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: console-layout-root 82.6 KB → 83.4 KB (measured 83.40 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: doc-layout 72.9 KB → 74.95 KB (measured 74.91 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: doc-markdown 40.55 KB → 40.85 KB (measured 40.81 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: search-trigger 9.8 KB → 9.85 KB (measured 9.82 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: date-range-picker 56.35 KB → 56.7 KB (measured 56.70 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: data-table 57.7 KB → 58.45 KB (measured 58.44 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: data-grid 13.25 KB → 13.85 KB (measured 13.81 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: property-filter 36.5 KB → 36.6 KB (measured 36.58 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: collection-preferences 32.8 KB → 32.95 KB (measured 32.91 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: card-list 8.35 KB → 8.4 KB (measured 8.37 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: doc-code-group 34.3 KB → 34.45 KB (measured 34.40 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: doc-page-header 32.4 KB → 32.9 KB (measured 32.88 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: console-application-scene 121.95 KB → 123.7 KB (measured 123.67 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: article-body-section 47.35 KB → 47.45 KB (measured 47.43 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: article-index-section 36.6 KB → 37.55 KB (measured 37.52 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: story-index-section 35.75 KB → 36.25 KB (measured 36.20 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: hero-form-section 52.55 KB → 54.15 KB (measured 54.12 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: media-split-section 16.95 KB → 17.25 KB (measured 17.21 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: site-header-section 59.45 KB → 59.9 KB (measured 59.87 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: pricing-plans-section 22.1 KB → 22.2 KB (measured 22.16 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: feature-widgets-section 19.8 KB → 20.2 KB (measured 20.16 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: network-section 27.1 KB → 27.2 KB (measured 27.16 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: job-posting-section 58.95 KB → 59.8 KB (measured 59.75 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: listing-index-section 42.1 KB → 43.2 KB (measured 43.16 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: template-gallery-section 29.55 KB → 30 KB (measured 29.97 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: chart 27 KB → 27.55 KB (measured 27.55 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: chart-axis 1.9 KB → 2.05 KB (measured 2.02 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: gauge-chart 11.2 KB → 11.35 KB (measured 11.32 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: stat-tile 9.3 KB → 9.35 KB (measured 9.31 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: settings-row 17.85 KB → 18.95 KB (measured 18.94 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: confirm-dialog 28.15 KB → 28.25 KB (measured 28.22 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: config-provider 12.4 KB → 12.6 KB (measured 12.55 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: locales-pt-BR 11.65 KB → 11.75 KB (measured 11.71 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: locales-es 11.8 KB → 11.85 KB (measured 11.82 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: phone-input 34.75 KB → 35.15 KB (measured 35.12 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: multi-select 30.95 KB → 31.3 KB (measured 31.29 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: log-viewer-content 29.45 KB → 29.6 KB (measured 29.56 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: tool-approval 16.15 KB → 16.75 KB (measured 16.73 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: agent-question 16.85 KB → 17.25 KB (measured 17.20 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: artifact-canvas 12 KB → 12.15 KB (measured 12.12 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: citation 7.15 KB → 7.25 KB (measured 7.22 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: prompt-input 13.9 KB → 14.2 KB (measured 14.17 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: prompt-input-root 10.75 KB → 11.05 KB (measured 11.03 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: sources 2.9 KB → 3.1 KB (measured 3.08 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: streaming-response 38.1 KB → 38.5 KB (measured 38.48 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: feedback-reason-dialog 34.35 KB → 34.55 KB (measured 34.52 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: response-branches 4.35 KB → 4.5 KB (measured 4.45 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: schema-form 63.7 KB → 64.45 KB (measured 64.43 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: table-cell-tags 16.55 KB → 16.85 KB (measured 16.84 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: log-viewer 43.5 KB → 43.8 KB (measured 43.76 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: log-viewer-steps 41.9 KB → 42.15 KB (measured 42.13 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: multi-select-content 21.55 KB → 21.9 KB (measured 21.86 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: multi-select-item 3.5 KB → 3.55 KB (measured 3.51 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: console-layout 83.9 KB → 84.7 KB (measured 84.69 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: scroll-area 12.3 KB → 12.35 KB (measured 12.32 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: breadcrumb 26.6 KB → 26.9 KB (measured 26.89 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: breadcrumb-root 26.55 KB → 26.85 KB (measured 26.85 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: command 28.7 KB → 28.8 KB (measured 28.77 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: command-root 21.6 KB → 21.65 KB (measured 21.61 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: shortcuts-dialog 27.25 KB → 27.3 KB (measured 27.28 KB): the audit-5 lanes that each raised this entry for their own fix landed together, so the merged entry carries all of their changes (see the lane lines above).
Budget-raise: password-requirements 3.9 KB → 4.1 KB (measured 4.05 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: doc-card 1.6 KB → 2.45 KB (measured 2.40 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: map-chart 18.55 KB → 18.7 KB (measured 18.65 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: bar-list 5.8 KB → 5.85 KB (measured 5.80 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: pricing-card 5.3 KB → 5.4 KB (measured 5.35 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: checkbox 2.3 KB → 2.35 KB (measured 2.30 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: dropdown-menu-sub-content 5.05 KB → 5.3 KB (measured 5.25 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: navigation-menu-root 15.8 KB → 16.05 KB (measured 16.00 KB, rounded up): the audit-5 lanes that each raised this entry landed together (see the lane lines above).
Budget-raise: customer-use-cases-section 7.85 KB → 7.9 KB (measured 7.86 KB): it renders Link and FeatureItem, which grew in the audit-5 lanes (new-tab text, linked click area).
Budget-raise: chat-message-actions 1.7 KB → 9.7 KB (measured 9.59 KB): the action row now holds Read aloud (speech synthesis toggle), which composes IconButton and Tooltip like ChatMessage.Feedback; the compound chat-message fell from 25.85 KB to 14 KB (measured 13.49 KB) with the avatar gone, so the AI message costs less overall (chat look proposal, 2026-11-22).
Budget-raise: chat-message-feedback 9.4 KB → 9.45 KB (measured 9.40 KB): the thumbs are 40 px IconButtons and the empty status line drops its padding (chat look proposal, 2026-11-22).
Budget-raise: citation 7.15 KB → 7.25 KB (measured 7.20 KB): the chip shows the source's site and names it in the accessible name (chat look proposal, 2026-11-22).
Budget-raise: sources 2.9 KB → 3.4 KB (measured 3.33 KB): the Sources pill draws the overlapping site marks (a private SourcesMark part) and the list shows each source's site (chat look proposal, 2026-11-22).
Budget-raise: streaming-response 38.1 KB → 38.35 KB (measured 38.27 KB): citations carry the source's site, read from its href (chat look proposal, 2026-11-22).
Budget-raise: conversation 7.15 KB → 7.5 KB (measured 7.47 KB): the floating composer area (the `composer` slot, its fade, the ResizeObserver that pads the thread by the composer's height) and the round blurred Scroll to latest button of the chat look proposal.
Budget-raise: prompt-input-root 10.75 KB → 11.35 KB (measured 11.32 KB): the single floating pill that stacks into a rounded rectangle on a second line (the multiline state, the send part split out of the root to keep it under the size limits, the translucent blurred surface).
Budget-raise: prompt-input 13.9 KB → 14.5 KB (measured 14.44 KB): the same floating pill as prompt-input-root, plus round Attach and Dictate controls.
Budget-raise: prompt-input-context-picker 15.2 KB → 15.25 KB (measured 15.20 KB): its trigger is now round to sit in the composer pill.
Budget-raise: prompt-queue 4.7 KB → 4.75 KB (measured 4.71 KB): the queue box takes the composer's translucent surface and backdrop blur (chat look proposal), so it reads as one floating surface with the pill composer below it.
Budget-raise: conversation-history 6.7 KB → 9 KB (measured 8.94 KB): the ChatGPT-style side list adds New chat and a search field (`creatable`, `searchable`); the search field is the package `Input` (frame, field attributes, autofill hints), which a native input may not replace (owners.json).
Budget-raise: config-provider 12.4 KB → 12.45 KB (measured 12.43 KB): the English catalog it carries gained the chat look keys (conversation history New chat and search, Read aloud and Stop reading, the citation label with the site) when the proposal lanes merged.
Budget-raise: locales-pt-BR 11.65 KB → 11.7 KB (measured 11.67 KB): the same chat look keys, translated.
Budget-raise: tool-approval 16.15 KB → 16.55 KB (measured 16.48 KB): the approval card of the chat look proposal (quiet row in the assistant column, round controls) with its typed-confirmation line from the catalog, merged from the proposal lanes.
Budget-raise: agent-question 16.85 KB → 17.3 KB (measured 17.24 KB): the question heading split into its own part renders inline Markdown with citation chips (the chat look proposal), and the chips now take one space from the word before and none before punctuation.
Budget-raise: prompt-input 14.5 KB → 14.65 KB (measured 14.60 KB): the counter shows only from 80% of maxLength, and a native ResizeObserver (released on scope dispose) re-measures the text area when its width changes, so a composer in a pane that opens near zero width settles to one row.
Budget-raise: prompt-input-root 11.35 KB → 11.55 KB (measured 11.49 KB): the same near-limit counter and width-change re-measure as prompt-input.
Budget-raise: streaming-response 38.35 KB → 38.5 KB (measured 38.46 KB): citation chips take one normal space from the word before them, none before the punctuation after them, and one between two chips.
Budget-raise: llms-full.txt 2,360,000 → 2,391,000 bytes (measured 2,367,236): the chat look proposal's spec, block and example changes in the full AI bundle.
Budget-raise: chat-message 14 KB → 20.35 KB (measured 20.28 KB, entry only): the action row builds in Copy (CopyButton) instead of taking it from the slot, and a user message opens as an inline editor (Textarea, Cancel, Send) for ChatGPT's Edit; the More menu (DropdownMenu, 8.5 KB) is a lazy chunk loaded on mount, so it is not counted (chat look round 2, 2026-11-22).
Budget-raise: chat-message-root 7.1 KB → 8.95 KB (measured 8.89 KB): the inline prompt editor (Textarea with auto-resize, Cancel and Send, Escape and Ctrl+Enter, focus return) of ChatGPT's Edit (chat look round 2, 2026-11-22).
Budget-raise: chat-message-actions 9.7 KB → 14.25 KB (measured 14.20 KB, entry only): the row builds in Copy, Edit, the thumbs, Share and Try again in one order and measures its width to move the thumbs and Try again into More on a phone; More itself (DropdownMenu) is a lazy chunk (chat look round 2, 2026-11-22).
Budget-raise: chat-message-feedback 9.45 KB → 9.5 KB (measured 9.47 KB): a chosen thumb hides the other and clears on a second press, and the status line is visually hidden (chat look round 2, 2026-11-22).
Budget-raise: config-provider 12.45 KB → 12.55 KB (measured 12.51 KB): the English catalog gained the message action keys (Share, More actions, Branch in new chat, Edit message, the editor, the response versions label) of chat look round 2.
Budget-raise: locales-pt-BR 11.7 KB → 11.8 KB (measured 11.76 KB): the same message action keys, translated.
Budget-raise: locales-es 11.8 KB → 11.9 KB (measured 11.88 KB): the same message action keys, translated.
Budget-raise: artifact-canvas 12 KB → 12.05 KB (measured 12.02 KB): its ResponseBranches pager shows `2/3` with a visually hidden `Version 2 of 3` live region (chat look round 2, 2026-11-22).
Budget-raise: prompt-input 14.65 KB → 15.1 KB (measured 15.08 KB): the attach control's "+" menu (chat look round 2): with `tools` it loads a menu part after mount (Camera, Photos, Files, then the tools as checkboxes, the turned-on tools as chips) and stacks the box while a chip shows; the menu, DropdownMenu and Chip stay in a lazy chunk.
Budget-raise: prompt-input-attach-button 5.6 KB → 6.7 KB (measured 6.68 KB): the same "+" menu; the entry now holds the loader of the lazy menu part (the dynamic import wiring a standalone entry did not carry before) and the tools model.
Budget-raise: code-block 33.85 KB → 34.0 KB (measured 33.99 KB): the label header holds the copy control at its end and sticks to the top of the scroller (chat look round 2), so a second CopyButton placement and the copy-gutter switch ship with the block.
Budget-raise: doc-code-group 34.3 KB → 34.45 KB (measured 34.42 KB): the same CodeBlock label-header copy and sticky header, carried by the docs code group.
Budget-raise: console-application-scene 121.95 KB → 122.15 KB (measured 122.12 KB): the same CodeBlock label-header copy, carried by the scene's code panel.
Budget-raise: cli-terminal-section 47.15 KB → 47.3 KB (measured 47.28 KB): the same CodeBlock label-header copy, carried by the section.
Budget-raise: feature-tabs-section 58.15 KB → 58.3 KB (measured 58.29 KB): the same CodeBlock label-header copy, carried by the section's code tab.
Budget-raise: streaming-response 38.5 KB → 39.15 KB (measured 39.09 KB): nested lists (parser and recursive list renderer), bold headings and the filled code card with its language header, also while a fence is still open (chat look round 2).
Budget-raise: citation 7.25 KB → 11.25 KB (measured 11.13 KB): chat round 2 (ChatGPT parity) — the citation chip opens a HoverCard card with the source's site, title, snippet and a pager (IconButton), and draws the site's favicon or coloured letter.
Budget-raise: sources 3.4 KB → 4 KB (measured 3.91 KB, entry only): chat round 2 — the pill draws favicons and coloured letters; the new side panel (Drawer) is a lazy chunk loaded when the pill is hovered, focused or opened.
Budget-raise: streaming-response 38.5 KB → 42.15 KB (measured 42.10 KB): chat round 2 — every citation is the new Citation chip and card (HoverCard, IconButton, favicon mark).
Budget-raise: doc-markdown 40.55 KB → 40.65 KB (measured 40.58 KB): chat round 2 — the citation and sources messages (pager, Citations and More groups) in the shared English catalog.
Budget-raise: config-provider 12.45 KB → 12.55 KB (measured 12.49 KB): chat round 2 — the citation and sources messages in the shared catalogs.
Budget-raise: locales-pt-BR 11.7 KB → 11.8 KB (measured 11.72 KB): chat round 2 — the citation and sources messages.
Budget-raise: locales-es 11.8 KB → 11.9 KB (measured 11.84 KB): chat round 2 — the citation and sources messages.
Budget-raise: config-provider 12.55 KB → 12.65 KB (measured 12.59 KB): chat look round 2 merged — the message action keys (lane msg) and the citation and sources keys (lane sources) in one English catalog.
Budget-raise: locales-pt-BR 11.8 KB → 11.9 KB (measured 11.85 KB): the same merged chat look round 2 keys, translated.
Budget-raise: locales-es 11.9 KB → 12 KB (measured 11.96 KB): the same merged chat look round 2 keys, translated.
Budget-raise: prompt-input-dictate-button 5.55 KB → 5.6 KB (measured 5.57 KB): chat look round 2 merged — it carries the English catalog, which gained the message action keys.
Budget-raise: prompt-input-tools 17.7 KB → 17.75 KB (measured 17.72 KB): chat look round 2 merged — the same larger English catalog.
Budget-raise: streaming-response 42.15 KB → 42.85 KB (measured 42.81 KB): chat look round 2 merged — the code-block header and the citation popover land together, with the larger English catalog.
Budget-raise: catalog/ 1,405,000 → 1,410,000 bytes (measured 1,406,841): chat look round 2 — the message actions, prompt editing, versions, site citations, the sources panel and the code-card header are new public API, documented in the catalog; the longest new spec passages were already shortened.
Budget-raise: package unpacked 34,500,000 → 34,650,000 bytes and packed 8,550,000 → 8,600,000 bytes (measured 34,570,732 and 8,567,348 before the trims): chat look round 2 — the same new chat components and their llms and catalog pages.
Budget-raise: prompt-input 15.1 KB → 15.15 KB (measured 15.10 KB): chat look round 2 — the file inputs are checked with `instanceof` instead of a type assertion, to keep the assertion count at its limit.
Budget-raise: streaming-response 42.85 KB → 42.9 KB (measured 42.86 KB): chat look round 2 — the citation reads the pointer type and the event target without type assertions, for the same reason.
Budget-raise: hero-title 1.65 KB → 1.7 KB (measured 1.68 KB): brand text (BRAND-1) — the hero highlight is an orange fill with black text and the eyebrow carries its orange bar, so no contrast exception is needed.
Budget-raise: marquee 8 KB → 8.05 KB (measured 8.01 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: hero 5.05 KB → 5.1 KB (measured 5.06 KB): brand text (BRAND-1) — the hero highlight is an orange fill with black text and the eyebrow carries its orange bar, so no contrast exception is needed.
Budget-raise: module 2.9 KB → 2.95 KB (measured 2.92 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: call-to-action 3.65 KB → 3.7 KB (measured 3.66 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: quote-tabs 24.5 KB → 24.55 KB (measured 24.51 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: customer-use-cases-section 7.85 KB → 7.9 KB (measured 7.87 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: article-cards-section 6.1 KB → 6.3 KB (measured 6.29 KB): look-alike fix (CQ-E4) — the section now renders the shared SectionBand frame and linkedCell, so the pair shares code and the accepted look-alike entry is gone.
Budget-raise: hero-section 13.4 KB → 13.45 KB (measured 13.41 KB): brand text (BRAND-1) — the hero highlight is an orange fill with black text and the eyebrow carries its orange bar, so no contrast exception is needed.
Budget-raise: capability-grid-section 8.15 KB → 8.2 KB (measured 8.19 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: hero-form-section 52.55 KB → 52.6 KB (measured 52.56 KB): brand text (BRAND-1) — the hero highlight is an orange fill with black text and the eyebrow carries its orange bar, so no contrast exception is needed.
Budget-raise: competitor-comparison-section 25.5 KB → 25.55 KB (measured 25.51 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: plan-comparison-section 39.25 KB → 39.3 KB (measured 39.26 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: feature-scroll-section 20.1 KB → 20.15 KB (measured 20.12 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: feature-tiles-section 5.9 KB → 5.95 KB (measured 5.93 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: stats-section 4.7 KB → 4.75 KB (measured 4.71 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: card-carousel-section 9.3 KB → 9.35 KB (measured 9.33 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: client-mosaic-section 7.65 KB → 7.7 KB (measured 7.67 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: client-story-columns-section 8.7 KB → 8.75 KB (measured 8.70 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: compliance-logos-section 8.2 KB → 8.25 KB (measured 8.20 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: investor-marks-section 4.8 KB → 5 KB (measured 4.96 KB): look-alike fix (CQ-E4) — the section now renders the shared SectionBand frame and linkedCell, so the pair shares code and the accepted look-alike entry is gone.
Budget-raise: logo-wall-section 24.5 KB → 24.55 KB (measured 24.50 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: listing-index-section 42.1 KB → 42.15 KB (measured 42.10 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: platform-directory-section 4.7 KB → 4.8 KB (measured 4.75 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: subject-grid-section 8.55 KB → 8.6 KB (measured 8.58 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: recognition-marquee-section 21.6 KB → 21.65 KB (measured 21.64 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: cli-terminal-section 47.3 KB → 47.35 KB (measured 47.32 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: feature-tabs-section 58.3 KB → 58.35 KB (measured 58.32 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: contact-hub-section 9.45 KB → 9.5 KB (measured 9.46 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: listing-table-section 25.75 KB → 25.8 KB (measured 25.78 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: newsletter-section 13.75 KB → 13.8 KB (measured 13.78 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: link-directory 1.85 KB → 1.9 KB (measured 1.85 KB): brand text (BRAND-1) — the eyebrow (or the part it marks) carries an orange bar or underline in place of orange text, so no contrast exception is needed.
Budget-raise: doc-markdown 40.85 KB → 40.9 KB (measured 40.89 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: doc-code-group 34.45 KB → 34.6 KB (measured 34.57 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: hero 5.1 KB → 5.15 KB (measured 5.11 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: site-page 10.55 KB → 10.6 KB (measured 10.55 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: quote 15.2 KB → 15.25 KB (measured 15.22 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: console-application-scene 123.7 KB → 123.85 KB (measured 123.82 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: article-index-section 37.55 KB → 37.6 KB (measured 37.57 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: hero-section 13.75 KB → 13.8 KB (measured 13.77 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: capability-grid-section 8.2 KB → 8.25 KB (measured 8.22 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: hero-form-section 54.15 KB → 54.2 KB (measured 54.18 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: competitor-comparison-section 25.7 KB → 25.75 KB (measured 25.71 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: feature-scroll-section 20.9 KB → 20.95 KB (measured 20.93 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: feature-tiles-section 6.3 KB → 6.35 KB (measured 6.31 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: network-section 27.2 KB → 27.25 KB (measured 27.23 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: stats-section 4.75 KB → 4.8 KB (measured 4.76 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: client-mosaic-section 7.9 KB → 7.95 KB (measured 7.90 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: client-story-columns-section 8.85 KB → 8.9 KB (measured 8.88 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: logo-wall-section 24.65 KB → 24.7 KB (measured 24.67 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: listing-index-section 43.2 KB → 43.25 KB (measured 43.21 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: subject-grid-section 8.65 KB → 8.7 KB (measured 8.66 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: recognition-marquee-section 21.7 KB → 21.75 KB (measured 21.72 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: cli-terminal-section 47.35 KB → 47.5 KB (measured 47.47 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: feature-tabs-section 59.35 KB → 59.55 KB (measured 59.52 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: media-split-stack-section 17.55 KB → 17.6 KB (measured 17.56 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: listing-table-section 26.45 KB → 26.5 KB (measured 26.46 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: config-provider 12.65 KB → 12.8 KB (measured 12.77 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: locales-pt-BR 11.9 KB → 12 KB (measured 11.95 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: locales-es 12 KB → 12.1 KB (measured 12.08 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: code-block 34 KB → 34.2 KB (measured 34.15 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: artifact-canvas 12.15 KB → 12.2 KB (measured 12.16 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: citation 11.25 KB → 11.45 KB (measured 11.44 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: prompt-input 15.15 KB → 15.6 KB (measured 15.59 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: prompt-input-root 11.55 KB → 11.85 KB (measured 11.82 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: sources 4 KB → 4.05 KB (measured 4.01 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: streaming-response 42.9 KB → 43.35 KB (measured 43.32 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: conversation-history 9 KB → 9.05 KB (measured 9.01 KB): the merge of the chat redesign, BRAND-1 and LA-1 onto the audit-5 fixes carries the changes of both sides.
Budget-raise: media-tabs 10.2 KB → 10.25 KB (measured 10.21 KB): once mounted MediaTabs keeps only the media copy that fits the width, so a slotted scene is never drawn twice (A5-FU-C-4).
Budget-raise: feature-tabs-section 59.55 KB → 59.6 KB (measured 59.58 KB): carries the MediaTabs single-copy media change (A5-FU-C-4).
Budget-raise: hint 6.35 KB → 6.4 KB (measured 6.35 KB, base 6.33 KB): the Tooltip it wraps now stays closed after Escape until the pointer leaves the trigger, so a stray mouseenter does not reopen it and swallow the next Escape (A5 follow-ups, lane B1).
Budget-raise: command 28.8 KB → 29.3 KB (measured 29.27 KB): ranked results move into the ranked order in the DOM so a screen reader reads them as seen (A5-299), and keyword-only matches are capped per group while a label matches.
Budget-raise: command-root 21.65 KB → 22.15 KB (measured 22.12 KB): same as command (A5-299).
Budget-raise: command-item 4.85 KB → 4.95 KB (measured 4.90 KB): the item reports whether it matched only through a keyword, for the per-group cap (A5-299).

## Audit-5 follow-ups, after the merge (2026-11-23)

Every entry below was within its budget on 30d1ab447; the follow-up lanes (and the splits that bring command.vue and date-picker.vue under the CODE_QUALITY 3.1 script limit) grow each a little. Each line names the changes the entry statically imports.

Budget-raise: console-layout-root 83.4 KB → 84.15 KB (measured 84.10 KB, within budget on 30d1ab447): Command moves ranked results into the ranked DOM order (A5-299), and its ordering logic moves into useCommandOrder to meet the CODE_QUALITY 3.1 script limit; the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: doc-layout 74.95 KB → 75.6 KB (measured 75.58 KB, within budget on 30d1ab447): Command moves ranked results into the ranked DOM order (A5-299), and its ordering logic moves into useCommandOrder to meet the CODE_QUALITY 3.1 script limit; the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: doc-markdown 40.9 KB → 41.05 KB (measured 41.03 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: date-picker-root 14.85 KB → 14.9 KB (measured 14.86 KB, within budget on 30d1ab447): the DatePicker lazy calendar panel moves into useDatePickerPanel to meet the CODE_QUALITY 3.1 script limit (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: date-range-picker 56.7 KB → 56.75 KB (measured 56.72 KB, within budget on 30d1ab447): joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: property-filter 36.6 KB → 36.65 KB (measured 36.62 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: marquee 8.7 KB → 8.75 KB (measured 8.71 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: console-application-scene 123.85 KB → 123.95 KB (measured 123.94 KB, within budget on 30d1ab447): the console scene shows its focal part on a phone; the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); the SaveBar publishes its height for the Toaster (A5-FU-B1-1); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: console-trace-scene 85.4 KB → 85.5 KB (measured 85.46 KB, within budget on 30d1ab447): the console scene shows its focal part on a phone; the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection); joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: customer-use-cases-section 7.9 KB → 7.95 KB (measured 7.91 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: article-body-section 47.45 KB → 47.5 KB (measured 47.49 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); the Eyebrow cursor stays after the last word of a wrapped label; joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: article-cards-section 6.3 KB → 6.35 KB (measured 6.31 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: article-index-section 37.6 KB → 37.65 KB (measured 37.60 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label; joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: copy-command-section 12.4 KB → 12.45 KB (measured 12.40 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: hero-form-section 54.2 KB → 54.25 KB (measured 54.22 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: site-header-section 59.9 KB → 59.95 KB (measured 59.93 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: plan-comparison-section 39.85 KB → 39.95 KB (measured 39.91 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection); the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: pricing-plans-section 22.2 KB → 22.25 KB (measured 22.21 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection); joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: feature-widgets-section 20.2 KB → 20.25 KB (measured 20.21 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: network-section 27.25 KB → 27.3 KB (measured 27.26 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: card-carousel-section 9.35 KB → 9.4 KB (measured 9.36 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: job-posting-section 59.8 KB → 59.85 KB (measured 59.82 KB, within budget on 30d1ab447): a nested ConfigProvider inherits the locale, catalogs, messages, clock and time zone it does not set; the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: photo-marquee-section 7.55 KB → 7.6 KB (measured 7.56 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: template-gallery-section 30 KB → 30.05 KB (measured 30.02 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: cli-terminal-section 47.5 KB → 47.55 KB (measured 47.52 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: faq-section 7.5 KB → 7.55 KB (measured 7.51 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: contact-hub-section 9.5 KB → 9.55 KB (measured 9.51 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: closing-call-to-action-section 9.8 KB → 9.85 KB (measured 9.82 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: newsletter-section 13.95 KB → 14 KB (measured 13.97 KB, within budget on 30d1ab447): the Eyebrow cursor stays after the last word of a wrapped label (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: tutorial-panel 10.35 KB → 10.4 KB (measured 10.35 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: tutorial-panel-root 9.55 KB → 9.6 KB (measured 9.58 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: field-label 7.6 KB → 7.65 KB (measured 7.61 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: subheader 10.85 KB → 10.9 KB (measured 10.85 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: settings-group 8.55 KB → 8.6 KB (measured 8.55 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: settings-row 18.95 KB → 19 KB (measured 18.95 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: config-provider 12.8 KB → 12.9 KB (measured 12.85 KB, within budget on 30d1ab447): a nested ConfigProvider inherits the locale, catalogs, messages, clock and time zone it does not set (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: multi-select 31.3 KB → 31.35 KB (measured 31.33 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: trace 39.25 KB → 39.3 KB (measured 39.27 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection); joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: artifact-preview 12.15 KB → 12.2 KB (measured 12.15 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: button-group 16.85 KB → 16.9 KB (measured 16.89 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: tag-editor 22.65 KB → 22.7 KB (measured 22.65 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: schema-form 64.45 KB → 64.5 KB (measured 64.46 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: overflow-count 15.7 KB → 15.75 KB (measured 15.73 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: table-cell-link 20.6 KB → 20.65 KB (measured 20.63 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: table-cell-tags 16.85 KB → 16.9 KB (measured 16.88 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: copy-button 10.15 KB → 10.2 KB (measured 10.15 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: split-button 17.1 KB → 17.15 KB (measured 17.11 KB, within budget on 30d1ab447): joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: badge 0.95 KB → 1 KB (measured 0.96 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: log-viewer-steps 42.15 KB → 42.2 KB (measured 42.17 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); joined controls grow their tap area only vertically, so neighbours never overlap (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: table-export-button 9 KB → 9.05 KB (measured 9.00 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: table-refresh-button 8.9 KB → 8.95 KB (measured 8.92 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: date-picker 15 KB → 15.05 KB (measured 15.02 KB, within budget on 30d1ab447): the DatePicker lazy calendar panel moves into useDatePickerPanel to meet the CODE_QUALITY 3.1 script limit (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: console-layout 84.7 KB → 85.4 KB (measured 85.39 KB, within budget on 30d1ab447): Command moves ranked results into the ranked DOM order (A5-299), and its ordering logic moves into useCommandOrder to meet the CODE_QUALITY 3.1 script limit; the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2); numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: sidebar 25.3 KB → 25.35 KB (measured 25.31 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: sidebar-root 25.1 KB → 25.15 KB (measured 25.11 KB, within budget on 30d1ab447): the Tooltip it carries stays closed after Escape until the pointer leaves the trigger (A5-FU-B1-2) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: sidebar-menu-root 21.6 KB → 21.65 KB (measured 21.60 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: sidebar-menu-item 12.9 KB → 12.95 KB (measured 12.92 KB, within budget on 30d1ab447): numeric Tag, Badge and +N labels stay left to right in rtl (labelDirection) (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: command 29.3 KB → 29.4 KB (measured 29.36 KB, within budget on 30d1ab447): Command moves ranked results into the ranked DOM order (A5-299), and its ordering logic moves into useCommandOrder to meet the CODE_QUALITY 3.1 script limit (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: command-root 22.15 KB → 22.25 KB (measured 22.20 KB, within budget on 30d1ab447): Command moves ranked results into the ranked DOM order (A5-299), and its ordering logic moves into useCommandOrder to meet the CODE_QUALITY 3.1 script limit (merge of the audit-5 follow-up lanes, A5-FU-POST-1).
Budget-raise: css-button 10.9 KB → 11 KB (measured 10.98 KB gzip, 10.86 KB on 30d1ab447): the theme now declares a metric-matched fallback face for Rubik (`fonts.css`), which every app stylesheet carries (A5-FU-POST-1).
Budget-raise: package packedBytes 8,620,000 → 8,640,000 bytes (measured 8,621,819 on this branch, 8,622,038 at the merged follow-ups 4e32ae6b6, 8,610,324 on 30d1ab447): the follow-up lanes add the radio-list, text-direction and leave-link helpers, the data stream header rows, the NoDeployment variant and their catalog and llms pages (A5-FU-POST-1).
Budget-raise: date-picker-root 44.35 KB → 44.4 KB (measured 44.38 KB): a date trigger is a button and cannot take aria-required, so a required Field adds its hidden "Required" text to its description (REQ-1).
Budget-raise: date-picker 44.5 KB → 44.55 KB (measured 44.53 KB): a date trigger is a button and cannot take aria-required, so a required Field adds its hidden "Required" text to its description (REQ-1).
Budget-raise: date-range-picker 56.7 KB → 56.75 KB (measured 56.72 KB): a date trigger is a button and cannot take aria-required, so a required Field adds its hidden "Required" text to its description (REQ-1).
Budget-raise: tag-editor 22.65 KB → 22.75 KB (measured 22.71 KB): the TagEditor group cannot take aria-required, so a required Field adds its hidden "Required" text to its description (REQ-1).
Budget-raise: attribute-editor 20.8 KB → 20.85 KB (measured 20.82 KB): carries FieldLabel and TagEditor: a required field is a lone `*` plus a hidden "Required" text that controls without aria-required point to (REQ-1).
Budget-raise: schema-form 64.45 KB → 64.5 KB (measured 64.47 KB): carries FieldLabel and TagEditor: a required field is a lone `*` plus a hidden "Required" text that controls without aria-required point to (REQ-1).
Budget-raise: field-label 7.6 KB → 7.65 KB (measured 7.60 KB): carries FieldLabel, which now renders the hidden "Required" text a control without aria-required points to; the visible "(Required)" word is gone (REQ-1).
Budget-raise: hero-form-section 54.2 KB → 54.25 KB (measured 54.20 KB): carries FieldLabel, which now renders the hidden "Required" text a control without aria-required points to; the visible "(Required)" word is gone (REQ-1).
Budget-raise: job-posting-section 59.8 KB → 59.9 KB (measured 59.85 KB): carries FieldLabel, which now renders the hidden "Required" text a control without aria-required points to; the visible "(Required)" word is gone (REQ-1).
Budget-raise: newsletter-section 13.95 KB → 14 KB (measured 13.96 KB): carries FieldLabel, which now renders the hidden "Required" text a control without aria-required points to; the visible "(Required)" word is gone (REQ-1).
Budget-raise: feedback-reason-dialog 34.55 KB → 34.6 KB (measured 34.56 KB): carries FieldLabel, which now renders the hidden "Required" text a control without aria-required points to; the visible "(Required)" word is gone (REQ-1).
Budget-raise: console-layout-root 83.4 KB → 83.9 KB (measured 83.87 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: doc-markdown 40.9 KB → 41 KB (measured 40.93 KB): the shared locale catalogs gain the five Avatar presence strings (SUP-04).
Budget-raise: quote 15.25 KB → 15.75 KB (measured 15.69 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: quote-tabs 24.6 KB → 25.1 KB (measured 25.05 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: console-application-scene 123.85 KB → 124.3 KB (measured 124.24 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: console-trace-scene 85.4 KB → 85.9 KB (measured 85.83 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: article-body-section 47.45 KB → 47.95 KB (measured 47.88 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: article-index-section 37.6 KB → 38.05 KB (measured 37.99 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: network-section 27.25 KB → 27.7 KB (measured 27.67 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: client-quotes-section 27.7 KB → 28.15 KB (measured 28.10 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: logo-wall-section 24.7 KB → 25.2 KB (measured 25.13 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: recognition-marquee-section 21.75 KB → 22.2 KB (measured 22.17 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: config-provider 12.8 KB → 12.85 KB (measured 12.82 KB): the locale catalogs gain the five Avatar presence strings (SUP-04).
Budget-raise: locales-pt-BR 12 KB → 12.05 KB (measured 12.00 KB): the locale catalogs gain the five Avatar presence strings (SUP-04).
Budget-raise: locales-es 12.1 KB → 12.2 KB (measured 12.15 KB): the locale catalogs gain the five Avatar presence strings (SUP-04).
Budget-raise: table-cell-time 19.05 KB → 19.55 KB (measured 19.52 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: filter-menu 37.2 KB → 37.6 KB (measured 37.55 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: filter-menu-root 33.35 KB → 33.7 KB (measured 33.65 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: filter-menu-chip-group 22 KB → 22.5 KB (measured 22.45 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: avatar 12.25 KB → 12.8 KB (measured 12.77 KB): Avatar gains the `presence` prop (SUP-04): the presence dot, its shape cut-out and its name in the accessible label, with four presence words and a template in the locale catalogs.
Budget-raise: table-filter 6.65 KB → 6.75 KB (measured 6.69 KB): the shared locale catalogs gain the five Avatar presence strings (SUP-04).
Budget-raise: console-layout 84.7 KB → 85.2 KB (measured 85.15 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: app-header-account 13.85 KB → 14.4 KB (measured 14.34 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: locales-es 12.1 KB → 12.2 KB (measured 12.10 KB): the Timeline strings (`timeline.label`, `timeline.loading`, SUP-TL-1) in the shared catalog, a budget with no headroom.
Budget-raise: timestamp 20.35 KB → 20.5 KB (measured 20.41 KB): the shared minute clock now stops while the document is hidden (SUP-CD-2), and the English catalog it carries gained the `countdown` strings.
Budget-raise: table-cell-time 19.05 KB → 19.2 KB (measured 19.13 KB): the shared minute clock now stops while the document is hidden (SUP-CD-2), and the English catalog it carries gained the `countdown` strings.
Budget-raise: config-provider 12.8 KB → 12.9 KB (measured 12.85 KB): the English catalog gained the `countdown` strings (SUP-CD-1).
Budget-raise: locales-pt-BR 12 KB → 12.1 KB (measured 12.05 KB): the Portuguese catalog gained the `countdown` strings (SUP-CD-1).
Budget-raise: locales-es 12.1 KB → 12.25 KB (measured 12.18 KB): the Spanish catalog gained the `countdown` strings (SUP-CD-1).
Budget-raise: config-provider 12.8 KB → 12.85 KB (measured 12.81 KB): carries the three locale catalogs, which gain the `rating` strings (star names in plural forms, the score summary, "Not rated", "Clear rating"; SUP-RT).
Budget-raise: locales-pt-BR 12 KB → 12.05 KB (measured 12.00 KB): the `rating` strings (SUP-RT).
Budget-raise: locales-es 12.1 KB → 12.15 KB (measured 12.13 KB): the `rating` strings (SUP-RT).
Budget-raise: package packedBytes 8,620,000 → 8,630,000 bytes (measured 8,625,782): the `Rating` component, its test, five examples and its catalog and llms pages (SUP-RT).
Budget-raise: config-provider 12.8 KB → 12.85 KB (measured 12.81 KB): the English catalog it bundles gains the six PriorityTag strings, the hidden "Priority:" prefix and the five level names (SUP-PT-2).
Budget-raise: locales-es 12.1 KB → 12.15 KB (measured 12.13 KB): the Spanish catalog gains the six PriorityTag strings (SUP-PT-2).
Budget-raise: config-provider 12.8 KB → 13.05 KB (measured 12.95 KB): the 23 MessageThread strings (support-ticket conversation, SUP-01, preview) in the shared catalogs.
Budget-raise: locales-pt-BR 12 KB → 12.25 KB (measured 12.15 KB): the 23 MessageThread strings (support-ticket conversation, SUP-01, preview) in the shared catalogs.
Budget-raise: locales-es 12.1 KB → 12.4 KB (measured 12.28 KB): the 23 MessageThread strings (support-ticket conversation, SUP-01, preview) in the shared catalogs.
Budget-raise: config-provider 12.8 KB → 13.25 KB (measured 13.19 KB): combined, the English catalog it bundles gains the strings of all six support components (MessageThread, Timeline, Countdown, Rating, PriorityTag, Avatar presence; SUP-01, preview); supersedes the per-lane lines above.
Budget-raise: locales-pt-BR 12 KB → 12.45 KB (measured 12.40 KB): the same support-component strings in Portuguese, combined (SUP-01).
Budget-raise: locales-es 12.1 KB → 12.6 KB (measured 12.54 KB): the same support-component strings in Spanish, combined (SUP-01).
Budget-raise: table-cell-time 19.2 KB → 19.7 KB (measured 19.62 KB): the shared minute clock now pauses while the page is hidden (SUP-CD-2) and the catalog it reads grew with the support strings.
Budget-raise: markdown-editor 31.8 KB → 31.9 KB (measured 31.83 KB): the exposed `insert(text)` (caret or selection, one undo step, back to Write from Preview at the remembered selection) that blocks call instead of finding the textarea by id (SUP-PL-2); still under the 32 KB ceiling of its spec.
Budget-raise: config-provider 13.25 KB → 14.3 KB (measured 14.16 KB; 13.35 KB before this change, already over from the support strings): a provider now inherits every unset value from the provider above and reads the page's direction after mount through the shared `useDirection` observer (imported by ConfigProvider only, so no other entry grows), so overlays under `<html dir="rtl">` open on the correct side (SUP-CP-1).
Budget-raise: locales-pt-BR 12.45 KB → 12.65 KB (measured 12.57 KB): the final support-component strings (MarkdownEditor, Countdown right-to-left, MessageThread v2) in Portuguese, combined (SUP-01).
Budget-raise: locales-es 12.6 KB → 12.8 KB (measured 12.70 KB): the same strings in Spanish (SUP-01).
Budget-raise: llms-full.txt 2,400,000 → 2,600,000 bytes (measured 2,522,167): seven new components and five new blocks, all preview (SUP-01); the base had 43 bytes of headroom.
Budget-raise: catalog.json 1,400,000 → 1,470,000 bytes (measured 1,437,275) and catalog/ 1,415,000 → 1,490,000 (measured 1,453,840): the same components and blocks (SUP-01).
Budget-raise: package tarball packed 8,630,000 → 9,100,000 bytes (measured 8,888,476), unpacked 34,650,000 → 36,000,000 (measured 35,270,443): the same components, blocks, four editor icons and their generated docs (SUP-01).

Budget-raise: field 9.2 KB → 9.25 KB (measured 9.22 KB): the lone required asterisk (REQ-1) and the follow-up Tooltip fix, measured together after merging PR #1203's newer commits
Budget-raise: schema-form 64.5 KB → 64.55 KB (measured 64.50 KB): same combination (REQ-1 field marker with the follow-up fixes)
Budget-raise: date-picker 15.05 KB → 15.1 KB (measured 15.06 KB): REQ-1's required marker in the DatePicker trigger, on top of the lazy calendar entry
Budget-raise: console-layout-root 84.15 KB → 84.25 KB (measured 84.21 KB): the page context carries the tools region's state and actions (toolsOpen, openTools, closeTools, toggleTools) and its body gets a stable id, for the page Info trigger (in-product help level D, HELP-B-1).
Budget-raise: console-layout 85.4 KB → 85.95 KB (measured 85.91 KB): the compound attaches ConsoleLayout.ToolsTrigger, the page Info link that opens the tools region (in-product help level D, HELP-B-1); without it the entry measures 85.49 KB with the context change above.
Budget-raise: console-application-scene 123.95 KB → 126.4 KB (measured 126.32 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: hero-form-section 54.25 KB → 57.3 KB (measured 57.24 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: job-posting-section 59.9 KB → 63.05 KB (measured 62.97 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: field 9.25 KB → 12.8 KB (measured 12.76 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: field-label 7.65 KB → 11.2 KB (measured 11.14 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: settings-group 8.6 KB → 12.15 KB (measured 12.10 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: settings-row 19 KB → 22.4 KB (measured 22.33 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: feedback-reason-dialog 34.6 KB → 37.85 KB (measured 37.77 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: attribute-editor 20.85 KB → 25.25 KB (measured 25.17 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: tag-editor 22.75 KB → 27.2 KB (measured 27.12 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: schema-form 64.55 KB → 68.85 KB (measured 68.80 KB): renders Hint, which is now the click-open note built on Popover and Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).
Budget-raise: hint 6.4 KB → 10.7 KB (measured 10.64 KB): Hint is now the click-open note: it composes Popover (trigger, panel, focus return, light dismiss) and a docs Link instead of the hover Tooltip (in-product help level C, owner-approved 2026-11-23).

Budget-raise: llms-full.txt 2,400,000 → 2,415,000 bytes (measured 2,405,402): in-product help (HELP-1 to HELP-C-3), the click-open Hint, the ConsoleLayout.ToolsTrigger part and their spec, example and guidance pages in the full AI bundle.
Budget-raise: css-console 24.25 KB → 24.6 KB (measured 24.54 KB): Field and SettingsRow now carry the click-open Hint, so a console screen compiles the Popover and Link classes (in-product help, HELP-A-1).
Budget-raise: catalog/ 1,415,000 → 1,425,000 bytes (measured 1,417,876): the ConsoleLayout.ToolsTrigger part, the Hint and Info examples and the shell-console PageHelp state (in-product help).

## Page sections on the shared SectionBand frame (2026-11-23, roadmap 1.7)

Thirty-one page sections now draw their outer frame through the private `SectionBand` part (and `SectionHatch`, `SectionActions`) instead of a copy each. Measured alone, each entry carries the part; a page loads it once, and all 46 sections bundled together shrink from 1,615.95 KB to 1,615.56 KB.

Budget-raise: customer-use-cases-section 7.95 KB → 8.2 KB (measured 8.16 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: article-cards-section 6.35 KB → 6.45 KB (measured 6.42 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: article-index-section 37.65 KB → 37.95 KB (measured 37.92 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: plan-comparison-section 39.95 KB → 40.1 KB (measured 40.09 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: feature-widgets-section 20.25 KB → 20.3 KB (measured 20.28 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: network-section 27.3 KB → 27.6 KB (measured 27.59 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: job-posting-section 59.9 KB → 60.2 KB (measured 60.18 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: photo-marquee-section 7.6 KB → 7.8 KB (measured 7.76 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: template-gallery-section 30.05 KB → 30.4 KB (measured 30.37 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: cli-terminal-section 47.55 KB → 47.65 KB (measured 47.60 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: feature-tabs-section 59.6 KB → 59.85 KB (measured 59.83 KB): the section draws its frame and its code window (`SectionCodeWindow`, shared with FeatureScrollSection) through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: contact-hub-section 9.55 KB → 9.8 KB (measured 9.75 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: newsletter-section 14 KB → 14.3 KB (measured 14.25 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once.
Budget-raise: job-posting-section 63.05 KB → 63.35 KB (measured 63.32 KB): the click-open Hint (HELP-A-1) merged with the SectionBand frame (LA-2); both changes landed in the same entry.
Budget-raise: feature-tabs-section 59.85 KB → 59.9 KB (measured 59.85 KB, a rounding hair over): the SectionBand frame (LA-2) merged with the in-product help branch.
Budget-raise: doc-markdown 41.05 KB → 41.5 KB (measured 41.44 KB): the inline `<StatusIndicator>` tag (A5P3-L02-1, the component itself stays an async chunk) plus the DocCallout, DocCard, DocFrame and DocPrompt fixes of audit-5 P3 lane L02 that the entry imports statically.
Budget-raise: doc-card 2.45 KB → 2.5 KB (measured 2.48 KB): a linked card without `linkLabel` draws its link glyph so it differs from a plain card at rest (A5P3-032).
Budget-raise: doc-frame 9.9 KB → 9.95 KB (measured 9.91 KB): no zoom on a coarse pointer and lazy, async-decoded stills (A5P3-L02-4).
Budget-raise: doc-prompt 13.2 KB → 13.35 KB (measured 13.33 KB): the prompt drops the whitespace that opens and closes its slot, so a block prompt no longer starts one space in (A5P3-027).
Budget-raise: doc-page-header 32.9 KB → 32.95 KB (measured 32.92 KB): a free `lastUpdated` string renders alone, without "Last updated" and a `time` element whose `datetime` is not a date (A5P3-027).
Budget-raise: timestamp 20.35 KB → 20.4 KB (measured 20.39 KB): the 40 px coarse-pointer hit layer on the trigger (A5P3-034).
Budget-raise: file-preview 8.2 KB → 8.25 KB (measured 8.23 KB): the meta line splits the type and the size so the size never truncates on a phone (A5P3-033).
Budget-raise: copy-text 10.5 KB → 10.65 KB (measured 10.61 KB): middle truncation that keeps the end of a long value visible (A5P3-L02-3).

## StatTile loading keeps the loaded shape (2026-11-24, audit-5 P3, A5P3-138)

While `loading`, StatTile now reserves the delta line (when `deltaLabel` is set) and the sparkline (when `trend` has two or more points) with Skeletons, as its spec already promised, so a row of KPI tiles no longer grows by about 80 px when the data lands.

Budget-raise: stat-tile 9.35 KB → 9.4 KB (measured 9.39 KB): two loading Skeletons that reserve the delta line and the sparkline height (A5P3-138), so dashboards do not shift on arrival.
Budget-raise: context-menu 11.7 KB → 11.75 KB (measured 11.71 KB): its items gain the danger severity for destructive actions such as Delete (A5P3-066, A5P3-L04-2); the shared item row carries one more prop and one class.

## One reason per raised entry (2026-11-24, audit-5 P3 lane L13)

`check-size-ratchet.mjs` now asks for one `Budget-raise: <name> …: <reason>` line per raised entry, read from the PR body and from this file, instead of any single `Budget-raise:` line. Against `main` one raise had no line of its own:

Budget-raise: network-map 6.5 KB → 7.1 KB (measured 6.97 KB): NetworkMap traffic (MapMesh rays and packets, a still frame under reduced motion), on in BannerArt network (M2.10 row 43); it peaked at 7.5 KB and was lowered to 7.1 KB.

FlowDiagram's fit stops probing a row layout on every resize callback (A5P3-242): it remembers the scroller and list size it last probed at and skips the probe when they have not changed, and a step change cancels the pending frame instead of fitting twice. Measured on a height-only resize of the viewport, the row probes (two style and layout passes each) dropped from 2 to 0.

Budget-raise: flow-diagram 22 KB → 22.1 KB (measured 22.05 KB): FlowDiagram fit skips the row probe when the scroller and list size are unchanged (audit-5 P3 A5P3-242, resize-only layout work halved).
Budget-raise: flow-diagram-root 19.75 KB → 19.85 KB (measured 19.79 KB): FlowDiagram fit skips the row probe when the scroller and list size are unchanged (audit-5 P3 A5P3-242).
Budget-raise: console-trace-scene 85.5 KB → 85.6 KB (measured 85.56 KB): carries FlowDiagram, whose fit skips the row probe when the scroller and list size are unchanged (audit-5 P3 A5P3-242).

The autoplay hairline of QuoteTabs, MediaTabs and ArticleHighlightSection (A5P3-235) no longer re-renders ten times a second: one `setTimeout` per slide advances the band, the hairline is one catalogued `animate-autoplay-progress` (a `scale`, not a `width`) restarted per slide and held with `animation-play-state`, and an IntersectionObserver holds the rotation while the band is off screen. Before: 10 reactive updates and 10 style recalculations of the bar per second, off screen too; after: none between slides, none off screen.

Budget-raise: media-tabs 10.25 KB → 10.45 KB (measured 10.41 KB): MediaTabs autoplay advances on one timeout per slide with a CSS hairline and holds off screen (audit-5 P3 A5P3-235).
Budget-raise: quote-tabs 24.6 KB → 24.85 KB (measured 24.78 KB): QuoteTabs autoplay advances on one timeout per slide with a CSS hairline and holds off screen (audit-5 P3 A5P3-235).
Budget-raise: article-highlight-section 12.65 KB → 13.05 KB (measured 12.98 KB): ArticleHighlightSection, now on the shared useAutoplayProgress instead of its own copy, autoplay advances on one timeout per slide with a CSS hairline and holds off screen (audit-5 P3 A5P3-235).
Budget-raise: client-quotes-section 27.85 KB → 28.05 KB (measured 28.00 KB): carries QuoteTabs, whose autoplay advances on one timeout per slide with a CSS hairline and holds off screen (audit-5 P3 A5P3-235).
Budget-raise: feature-tabs-section 59.9 KB → 60.1 KB (measured 60.06 KB): carries MediaTabs, whose autoplay advances on one timeout per slide with a CSS hairline and holds off screen (audit-5 P3 A5P3-235).

## PR #1170 push 8e86a5b59 to e106f1a04 (copied from the PR body, audit A5P3-209)

Budget-raise: date-picker-root 42.15 KB → 42.2 KB — imports Select (list minimum width)
Budget-raise: date-range-picker 53.2 KB → 53.3 KB — imports Select (list minimum width)
Budget-raise: table-root 1.95 KB → 2.3 KB — scroll cue fade spans and wrapper (measured 1.89 → 2.25)
Budget-raise: data-table 57.05 KB → 57.45 KB — scroll cue fade spans and wrapper (57.02 → 57.40)
Budget-raise: data-grid 10.5 KB → 11.15 KB — scroll cue plus edge measuring the grid lacked before (10.50 → 11.12)
Budget-raise: console-application-scene 118.35 KB → 118.75 KB — includes DataTable scroll cue (118.34 → 118.70)
Budget-raise: console-trace-scene 82.35 KB → 82.8 KB — embeds FlowDiagram
Budget-raise: article-index-section 35.2 KB → 35.25 KB — imports Select (list minimum width)
Budget-raise: story-index-section 33.7 KB → 33.75 KB — imports Select (list minimum width)
Budget-raise: hero-form-section 51.15 KB → 51.25 KB — imports Select (list minimum width)
Budget-raise: plan-comparison-section 37.55 KB → 37.6 KB — imports Select (list minimum width)
Budget-raise: job-posting-section 56.95 KB → 57 KB — imports Select (list minimum width)
Budget-raise: listing-index-section 40.2 KB → 40.55 KB — includes DataTable scroll cue and the Select list minimum width (measured 40.48)
Budget-raise: listing-table-section 25.05 KB → 25.25 KB — includes Table scroll cue (24.92 → 25.19)
Budget-raise: timestamp 19.45 KB → 19.5 KB — date and time formatted separately so Safari and the server render the same text (hydration fix, measured 19.48)
Budget-raise: phone-input 33.5 KB → 33.55 KB — imports Select (list minimum width)
Budget-raise: select 22.4 KB → 22.45 KB — outline list gets a 256 px minimum width (R5 Type picker fix)
Budget-raise: attribute-editor 17.75 KB → 17.95 KB — rows stack until every column fits (data-fit breakpoints, R5 Type picker fix)
Budget-raise: tag-editor 19.65 KB → 19.85 KB — imports AttributeEditor (data-fit breakpoints)
Budget-raise: schema-form 61.4 KB → 61.7 KB — imports AttributeEditor (data-fit breakpoints)
Budget-raise: table 7.6 KB → 7.9 KB — scroll cue fade spans and wrapper (7.55 → 7.85)
Budget-raise: flow-diagram 21.55 KB → 21.95 KB — same code, the compound includes the root
Budget-raise: flow-diagram-root 19.3 KB → 19.75 KB — row-fit measuring, re-fit when lazy cards render, and inline-edge scroll fade (nodes were clipped off-screen)
Budget-raise: date-picker 42.35 KB → 42.4 KB — imports Select (list minimum width)

## Lines restored from history (audit A5P3-209, 2026-11-24)

The per-entry ratchet found raises whose line a later merge had dropped from this file. The SectionBand lines and the NetworkMap line come back as they were written in 5ec1d66d2; the two Select lines record the merge 7571abba9, which added the A5-015 and A5-028 raises (each measured from 23 KB and 19.35 KB on its own lane, both recorded above) together.

Budget-raise: article-highlight-section 12.5 KB → 12.65 KB (measured 12.61 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: capability-grid-section 8.25 KB → 8.35 KB (measured 8.33 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: client-mosaic-section 7.95 KB → 8.2 KB (measured 8.17 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: client-quotes-section 27.7 KB → 28.15 KB (measured 28.10 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: client-story-columns-section 8.9 KB → 9.2 KB (measured 9.16 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: competitor-comparison-section 25.75 KB → 25.95 KB (measured 25.94 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: compliance-logos-section 8.25 KB → 8.55 KB (measured 8.53 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: feature-tiles-section 6.35 KB → 6.55 KB (measured 6.54 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: investor-marks-section 5 KB → 5.1 KB (measured 5.09 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: listing-index-section 43.25 KB → 43.5 KB (measured 43.48 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: listing-table-section 26.5 KB → 26.7 KB (measured 26.68 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: logo-wall-section 24.7 KB → 25.2 KB (measured 25.13 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: media-split-section 17.25 KB → 17.6 KB (measured 17.56 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: media-split-stack-section 17.6 KB → 17.9 KB (measured 17.88 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: platform-directory-section 4.8 KB → 5 KB (measured 4.99 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: recognition-marquee-section 21.75 KB → 22.2 KB (measured 22.17 KB): carries Avatar, which gains the `presence` prop (SUP-04): the presence dot and its name in the accessible label, and five locale strings.
Budget-raise: stats-section 4.8 KB → 5.05 KB (measured 5.03 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: story-index-section 36.25 KB → 36.6 KB (measured 36.57 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: subject-grid-section 8.7 KB → 8.95 KB (measured 8.91 KB): the section draws its frame through the shared SectionBand part (roadmap 1.7, LA-2); measured alone it carries the part, while a page of sections loads it once (all 46 sections together: 1,615.95 KB → 1,615.56 KB).
Budget-raise: select 23.3 KB → 23.35 KB: the merge 7571abba9 carries both the A5-015 panel Tab order and the A5-028 named ScrollArea, each recorded above from 23 KB on its own lane.
Budget-raise: select-content 19.65 KB → 19.7 KB: the merge 7571abba9 carries both the A5-015 panel Tab order and the A5-028 named ScrollArea, each recorded above from 19.35 KB on its own lane.
Budget-raise: network-map 6.5 KB → 7.1 KB (measured 6.97 KB): NetworkMap traffic (MapMesh rays and packets, a still frame under reduced motion), on in BannerArt network (M2.10 row 43); it peaked at 7.5 KB and was lowered to 7.1 KB.
Budget-raise: embed 1.1 KB → 1.15 KB (measured 1.13 KB): Embed frames only https and decides allow-same-origin after mount, from the page origin, so a same-origin page cannot lift its sandbox (A5P3-223).
Budget-raise: doc-markdown 41.05 KB → 41.15 KB (measured 41.12 KB): it embeds CodeBlock and StreamingResponse text (A5P3-044, A5P3-046, A5P3-051).
Budget-raise: property-filter 36.65 KB → 36.8 KB (measured 36.78 KB): one Properties section heading and the 28rem cap from the field start (A5P3-036).
Budget-raise: doc-code-group 34.6 KB → 34.65 KB (measured 34.64 KB): it embeds CodeBlock, whose copy moves into the header (A5P3-051).
Budget-raise: console-application-scene 126.4 KB → 126.45 KB (measured 126.42 KB): it embeds CodeBlock, whose copy moves into the header, and the locale strings of lane L03 (A5P3-051).
Budget-raise: console-trace-scene 85.5 KB → 85.55 KB (measured 85.52 KB): it embeds CodeBlock, whose copy moves into the header, and the locale strings of lane L03 (A5P3-051).
Budget-raise: feature-widgets-section 20.3 KB → 20.35 KB (measured 20.30 KB): it embeds CodeBlock, whose copy moves into the header, and the locale strings of lane L03 (A5P3-051).
Budget-raise: cli-terminal-section 47.65 KB → 47.7 KB (measured 47.69 KB): it embeds CodeBlock, whose copy moves into the header, and the locale strings of lane L03 (A5P3-051).
Budget-raise: feature-tabs-section 59.9 KB → 59.95 KB (measured 59.93 KB): it embeds CodeBlock, whose copy moves into the header, and the locale strings of lane L03 (A5P3-051).
Budget-raise: config-provider 12.9 KB → 12.95 KB (measured 12.92 KB): it bundles the English catalog, which gains three strings (A5P3-045, A5P3-050).
Budget-raise: locales-pt-BR 12 KB → 12.05 KB (measured 12.01 KB): three new strings and the neutral DataTable empty copy (A5P3-043, A5P3-045, A5P3-050).
Budget-raise: locales-es 12.1 KB → 12.15 KB (measured 12.14 KB): three new strings and the neutral DataTable empty copy (A5P3-043, A5P3-045, A5P3-050).
Budget-raise: code-block 34.2 KB → 34.25 KB (measured 34.21 KB): the copy control moves into the tab strip or filename bar (A5P3-051).
Budget-raise: log-viewer-content 29.6 KB → 29.65 KB (measured 29.63 KB): the first two lines reserve the copy footprint (A5P3-051).
Budget-raise: streaming-response 43.35 KB → 43.55 KB (measured 43.52 KB): no-break space before a citation and balanced parentheses in link destinations (A5P3-044, A5P3-046).
Budget-raise: conversation-history 9.05 KB → 9.15 KB (measured 9.12 KB): the empty state gains its description line (A5P3-045).
Budget-raise: prompt-queue 4.75 KB → 5.4 KB (measured 5.37 KB): a clamped message gets a Show more / Show less toggle (A5P3-050); Button and VueUse were left out to keep it small.
Budget-raise: tool-call 3.5 KB → 3.55 KB (measured 3.52 KB): the tool name chip wraps instead of truncating (A5P3-053).
Budget-raise: log-viewer 43.8 KB → 43.85 KB (measured 43.84 KB): the first two lines reserve the copy footprint (A5P3-051).
Budget-raise: log-viewer-steps 42.2 KB → 42.25 KB (measured 42.22 KB): it embeds LogViewer content (A5P3-051).
Budget-raise: console-layout-root 84.25 KB → 84.35 KB (measured 84.34 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: doc-layout 75.6 KB → 75.65 KB (measured 75.64 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: doc-markdown 41.5 KB → 41.55 KB (measured 41.52 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: browser-frame 14.95 KB → 15 KB (measured 14.96 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: search-trigger 9.85 KB → 9.9 KB (measured 9.85 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: copy-prompt-button 9.35 KB → 9.4 KB (measured 9.35 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: doc-agent-card 15.3 KB → 15.35 KB (measured 15.33 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: date-picker-root 14.9 KB → 14.95 KB (measured 14.92 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: date-range-picker 56.75 KB → 56.8 KB (measured 56.76 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: property-filter 36.8 KB → 36.85 KB (measured 36.81 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: chip 7.95 KB → 8 KB (measured 7.96 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: doc-code-group 34.65 KB → 34.7 KB (measured 34.66 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: doc-prompt 13.35 KB → 13.4 KB (measured 13.35 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: doc-page-header 32.95 KB → 33.05 KB (measured 33.01 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: logo-wall 4.95 KB → 5.05 KB (measured 5.00 KB): square cells run three columns on phones and linked cells show a touch cue (A5P3-087).
Budget-raise: media-split 5.5 KB → 5.65 KB (measured 5.62 KB): the media link leaves the tab order when an action points at the same URL, and the phone description steps down (A5P3-070, A5P3-074).
Budget-raise: console-application-scene 126.45 KB → 126.55 KB (measured 126.50 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: console-trace-scene 85.6 KB → 85.7 KB (measured 85.66 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: article-body-section 47.5 KB → 47.9 KB (measured 47.88 KB): links say when they open a new tab and the phone trail becomes one back link (A5P3-088, A5P3-097).
Budget-raise: article-cards-section 6.45 KB → 6.5 KB (measured 6.47 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: article-index-section 37.95 KB → 38 KB (measured 37.99 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: capability-grid-section 8.35 KB → 8.4 KB (measured 8.35 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: hero-form-section 57.3 KB → 57.55 KB (measured 57.51 KB): shared section pieces it imports grew in the P3 run (new-tab notices, tracking, autoplay).
Budget-raise: media-split-section 17.6 KB → 17.9 KB (measured 17.88 KB): it embeds MediaSplit (A5P3-070, A5P3-074).
Budget-raise: site-header-section 59.95 KB → 60.05 KB (measured 60.01 KB): the menu button mirrors the sheet state and the navigations are named apart (A5P3-069).
Budget-raise: plan-comparison-section 40.1 KB → 40.15 KB (measured 40.11 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: feature-scroll-section 20.95 KB → 21 KB (measured 20.99 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: feature-widgets-section 20.35 KB → 20.5 KB (measured 20.49 KB): illustrations sit inset like the scenes, plus the merged scene fixes (A5P3-094).
Budget-raise: network-section 27.6 KB → 27.65 KB (measured 27.63 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: client-mosaic-section 8.2 KB → 8.3 KB (measured 8.26 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: client-story-columns-section 9.2 KB → 9.25 KB (measured 9.22 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: compliance-logos-section 8.55 KB → 8.75 KB (measured 8.70 KB): it embeds LogoWall, whose square cells run three columns on phones with a touch link cue (A5P3-087).
Budget-raise: job-posting-section 63.35 KB → 63.55 KB (measured 63.51 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: logo-wall-section 24.9 KB → 25 KB (measured 24.95 KB): it embeds LogoWall (A5P3-087).
Budget-raise: template-gallery-section 30.4 KB → 30.55 KB (measured 30.53 KB): colour logo lookups and shared section fixes of the P3 run (A5P3-243).
Budget-raise: cli-terminal-section 47.7 KB → 47.75 KB (measured 47.71 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: feature-tabs-section 60.1 KB → 60.35 KB (measured 60.33 KB): the autoplay hairline, the phone code-tile label strip and the merged lanes add up (A5P3-235, A5P3-098).
Budget-raise: media-split-stack-section 17.9 KB → 18.25 KB (measured 18.23 KB): each action is named with its band title and it embeds MediaSplit (A5P3-070).
Budget-raise: faq-section 7.55 KB → 8.5 KB (measured 8.47 KB): the answer slot renders in a padded block and answer links announce a new tab (A5P3-083, A5P3-088).
Budget-raise: contact-hub-section 9.8 KB → 9.85 KB (measured 9.81 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: chart-card-drag-handle 2.7 KB → 2.75 KB (measured 2.71 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: timestamp 20.4 KB → 20.45 KB (measured 20.43 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: tutorial-panel-hotspot 14.1 KB → 14.15 KB (measured 14.12 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: locales-es 12.15 KB → 12.2 KB (measured 12.17 KB): the message keys the P3 run added (new-tab notice, empty table, prompt queue, schema form, site header).
Budget-raise: phone-input 35.15 KB → 35.3 KB (measured 35.28 KB): its number field gains the 44px touch layer InputGroup no longer clips (A5P3-018).
Budget-raise: language-select 29.05 KB → 29.1 KB (measured 29.07 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: select 23.35 KB → 23.4 KB (measured 23.37 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: chat-message 20.35 KB → 20.4 KB (measured 20.38 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: chat-message-feedback 9.5 KB → 9.55 KB (measured 9.52 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: citation 11.45 KB → 11.5 KB (measured 11.46 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: prompt-input 15.6 KB → 15.65 KB (measured 15.62 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: prompt-input-attach-button 6.7 KB → 6.75 KB (measured 6.73 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: prompt-input-model-picker 15.35 KB → 15.45 KB (measured 15.40 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: prompt-input-context-picker 15.25 KB → 15.3 KB (measured 15.28 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: prompt-input-tools 17.75 KB → 17.85 KB (measured 17.80 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: button-group 16.9 KB → 17 KB (measured 16.95 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: schema-form 68.85 KB → 69.05 KB (measured 69.00 KB): a repeat names its Add button after the item and Advanced settings lines up with the fields (A5P3-008).
Budget-raise: file-preview 8.25 KB → 8.3 KB (measured 8.25 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: table-cell-link 20.65 KB → 20.7 KB (measured 20.66 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: table-cell-time 19.05 KB → 19.1 KB (measured 19.09 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: filter-menu 37.2 KB → 37.25 KB (measured 37.22 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: filter-menu-chip-group 22 KB → 22.1 KB (measured 22.05 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: split-button 17.15 KB → 17.2 KB (measured 17.16 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: log-viewer 43.85 KB → 43.9 KB (measured 43.85 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: table-filter 6.65 KB → 6.7 KB (measured 6.67 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: flow-diagram-bind 16.2 KB → 16.25 KB (measured 16.24 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: input-group 2.25 KB → 2.3 KB (measured 2.25 KB): inner touch layers reach past the frame instead of being clipped (A5P3-018).
Budget-raise: theme-switcher 18.3 KB → 18.35 KB (measured 18.32 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: dropdown-menu 12.75 KB → 12.8 KB (measured 12.76 KB): items take the danger severity for Delete (A5P3-066).
Budget-raise: multi-select-trigger 10.3 KB → 10.35 KB (measured 10.30 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: select-content 19.7 KB → 19.75 KB (measured 19.71 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: console-layout 85.95 KB → 86.05 KB (measured 86.01 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: breadcrumb 26.9 KB → 27 KB (measured 26.95 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: breadcrumb-root 26.85 KB → 26.95 KB (measured 26.91 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: navigation-menu 26.9 KB → 26.95 KB (measured 26.90 KB): shared parts it imports grew in the audit-5 P3 run (Tooltip start-aligned text, new catalog keys, the menu danger severity, InputGroup touch layers, Kbd hidden on touch screens).
Budget-raise: tooltip 5.8 KB → 5.85 KB (measured 5.80 KB): long content aligns to the start (A5P3-004).
Budget-raise: command-input 7.6 KB → 7.65 KB (measured 7.60 KB): the Esc keycap hides on a touch screen (A5P3-001).
Budget-raise: command-list 0.65 KB → 1.5 KB (measured 1.49 KB): the listbox takes its accessible name from the catalog (`command.title`), which brings the translator (A5P3-001).
Budget-raise: css-button 11 KB → 11.05 KB (measured 11.02 KB gzip): the theme stylesheet every app compiles gains the phone tracking step of the display headings (A5P3-080) and the `animate-autoplay-progress` keyframes (A5P3-235).
Budget-raise: css-icons 15.25 KB → 15.3 KB (measured 15.29 KB gzip): the same theme additions (A5P3-080, A5P3-235), plus `font-display: block` on the icon font face (A5P3-238).
Budget-raise: media-tabs 10.45 KB → 10.5 KB (measured 10.49 KB): `useAutoplayProgress` splits its slide timer and visibility observer into helpers to meet the 60-line function limit (CODE_QUALITY.md 3.1).
Budget-raise: quote-tabs 24.85 KB → 24.9 KB (measured 24.85 KB): `useAutoplayProgress` splits its slide timer and visibility observer into helpers to meet the 60-line function limit (CODE_QUALITY.md 3.1).
Budget-raise: client-quotes-section 28.05 KB → 28.1 KB (measured 28.07 KB): `useAutoplayProgress` splits its slide timer and visibility observer into helpers to meet the 60-line function limit (CODE_QUALITY.md 3.1).
Budget-raise: feature-tabs-section 60.35 KB → 60.45 KB (measured 60.40 KB): `useAutoplayProgress` splits its slide timer and visibility observer into helpers to meet the 60-line function limit (CODE_QUALITY.md 3.1).

Budget-raise: chat-message 20.35 KB → 20.45 KB (measured 20.37 KB): the chat reads at ChatGPT's measured sizes (2026-11-23): prose reading size, headings a step up with 24/8 px spacing, 14 px medium inline code, and a 32 px action row with 18 px muted icons.
Budget-raise: chat-message-actions 14.25 KB → 14.35 KB (measured 14.28 KB): the chat reads at ChatGPT's measured sizes (2026-11-23): prose reading size, headings a step up with 24/8 px spacing, 14 px medium inline code, and a 32 px action row with 18 px muted icons.
Budget-raise: sources 4.05 KB → 11.8 KB (measured 11.68 KB; entryOnly dropped, there is no lazy chunk any more): the Sources pill opens its list in place in an anchored Popover instead of a lazily loaded side Drawer (ChatGPT-style sources, owner 2026-11-23), and each row shows the publisher and the publication date.
Budget-raise: streaming-response 43.35 KB → 43.55 KB (measured 43.47 KB): the chat reads at ChatGPT's measured sizes, and the citation card stacks every cited source with its publisher and publication date instead of one source and a pager (owner 2026-11-23).

## Copilot projects (2026-11-23)

Budget-raise: conversation-history 9.05 KB → 11.85 KB (measured 11.81 KB): the ChatGPT-style Projects section (owner request 2026-11-23): `projects`, `projectCreatable`, `v-model:openKeys`, `v-model:projectsOpen` and `v-model:projectSort`, a collapsible Projects header with New project, folder rows that expand in place, a Recents label, search across projects and eight new locale strings; the row moves to a private part shared by project and Recents lists, and grouping, project filing and focus-after-delete move to three composables (CODE_QUALITY.md 3.1). The Organize menu (`DropdownMenu`, 11.28 KB) loads as a lazy chunk, so the budget becomes `entryOnly`.
Budget-raise: config-provider 12.8 KB → 12.85 KB (measured 12.81 KB): the English catalog it bundles gains the ConversationHistory project strings (Projects, Recents, New project, Organize projects, sort labels, empty project), owner 2026-11-23.
Budget-raise: locales-pt-BR 12 KB → 12.05 KB (measured 12.01 KB): the ConversationHistory project strings in Portuguese, owner 2026-11-23.
Budget-raise: locales-es 12.1 KB → 12.2 KB (measured 12.15 KB): the ConversationHistory project strings in Spanish, owner 2026-11-23.
Budget-raise: conversation-history 11.85 KB → 12.1 KB (measured 12.06 KB): every row moves to the SidebarMenuItem menu row (owner 2026-11-23): 32 px rows (44 px on touch) with the inset fill and no list gap, a 32 px icon box on New chat and the project rows, the SidebarMenuGroup label on Recents and the date groups, and a hover title that shows only on a cut-off title (a small private helper that measures the label).

## Sources list on DropdownMenu (2026-11-23)

The owner asked for the Sources list to be built from an existing component instead of an ad hoc popover list. It is now a `DropdownMenu` of link items, and `DropdownMenu.Item` gains `target` (`_blank`: `rel`, the external-link glyph and the translated `common.newTab` hint, which brings `useTranslate` into the item) and `description` (a second line named by `aria-describedby`). Every entry that bundles the item grows with it.

Budget-raise: sources 11.8 KB → 14.45 KB (measured 14.38 KB): the source list is a `DropdownMenu` (trigger, groups, link items, roving focus and typeahead) instead of a `Popover` with a hand-made list, owner 2026-11-23.
Budget-raise: dropdown-menu-item 2.2 KB → 3.4 KB (measured 3.35 KB): the `target` and `description` props, with `useTranslate` for the `common.newTab` hint of a new-tab link, owner 2026-11-23.
Budget-raise: console-layout-root 83.4 KB → 83.95 KB (measured 83.87 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: doc-page-header 32.9 KB → 33.3 KB (measured 33.25 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: article-body-section 47.45 KB → 47.9 KB (measured 47.82 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: prompt-input 15.6 KB → 15.75 KB (measured 15.69 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: prompt-input-attach-button 6.7 KB → 6.85 KB (measured 6.80 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: prompt-input-model-picker 15.35 KB → 15.85 KB (measured 15.77 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: prompt-input-context-picker 15.25 KB → 15.7 KB (measured 15.65 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: prompt-input-tools 17.75 KB → 18.2 KB (measured 18.15 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: conversation-history 11.85 KB → 11.95 KB (measured 11.91 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: button-group 16.85 KB → 17.3 KB (measured 17.24 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: split-button 17.1 KB → 17.6 KB (measured 17.56 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: flow-diagram-bind 16.2 KB → 16.65 KB (measured 16.57 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: context-menu 11.7 KB → 12.9 KB (measured 12.83 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: dropdown-menu 12.75 KB → 13.9 KB (measured 13.86 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: console-layout 84.7 KB → 85.2 KB (measured 85.16 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: breadcrumb 26.9 KB → 27.45 KB (measured 27.38 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: breadcrumb-root 26.85 KB → 27.4 KB (measured 27.34 KB): bundles `DropdownMenu.Item`, which gains `target` (new-tab link with its translated hint) and `description` for the Sources list, owner 2026-11-23.
Budget-raise: conversation-history 12.1 KB → 12.25 KB (measured 12.16 KB): the menu-row rows and the DropdownMenu item link support land together after the two lanes merge (owner 2026-11-23).
Budget-raise: chat-message-feedback 9.5 KB → 4.95 KB entry only (measured 4.90 KB, lazy menu chunk 11.74 KB): one Feedback button replaces the two thumbs with their tooltips; its `DropdownMenu` (Good response, Bad response) loads as a lazy chunk on mount, so the entry now counts only its static imports (owner 2026-11-23).
Budget-raise: conversation-history 12.25 KB → 17.25 KB (measured 17.21 KB): the chat panel of AI Copilot (owner 2026-11-23): a Pin button and a More menu per row, rich rows (a `Tag`, a description line, the age, a `Spinner` for running chats), a Pinned group, collapsible Recents, grouping by status (Working and Settled with counts), inline rename, project row actions and 26 new locale strings, split into private parts and a context composable (CODE_QUALITY.md 3.1). The row, project and Organize menus (`DropdownMenu`, 13 to 16 KB each) and the toolbar (`SearchTrigger` with its `Tooltip`, 9.9 KB) load as lazy chunks, so only the rows themselves count.
Budget-raise: config-provider 12.85 KB → 13.05 KB (measured 13 KB): the English catalog it bundles gains the 26 ConversationHistory row-action, section and status strings, owner 2026-11-23.
Budget-raise: locales-pt-BR 12.05 KB → 12.25 KB (measured 12.21 KB): the ConversationHistory row-action, section and status strings in Portuguese, owner 2026-11-23.
Budget-raise: locales-es 12.2 KB → 12.4 KB (measured 12.34 KB): the ConversationHistory row-action, section and status strings in Spanish, owner 2026-11-23.
Budget-raise: console-layout 85.2 KB → 85.25 KB (measured 85.21 KB): a route change now also closes the compact navigation drawer, so a chat chosen from the AI Copilot panel on a phone shows the chat (2026-11-23 device validation).
Budget-raise: conversation-history 17.25 KB → 17.4 KB (measured 17.35 KB): after Pin, Lock, Archive or Move to project, focus follows the chat to its new group instead of falling to the page (2026-11-23 device validation, keyboard and screen-reader users).
Budget-raise: console-layout-root 84.25 KB → 84.8 KB (measured 84.74 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: doc-markdown 41.05 KB → 41.15 KB (measured 41.09 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: console-application-scene 126.4 KB → 126.85 KB (measured 126.79 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: console-trace-scene 85.5 KB → 86 KB (measured 85.92 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: article-body-section 47.5 KB → 48 KB (measured 47.93 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: article-index-section 37.95 KB → 38.45 KB (measured 38.37 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: feature-widgets-section 20.3 KB → 20.4 KB (measured 20.34 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: network-section 27.6 KB → 28.15 KB (measured 28.06 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: client-quotes-section 27.85 KB → 28.35 KB (measured 28.30 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: logo-wall-section 24.9 KB → 25.4 KB (measured 25.34 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: recognition-marquee-section 21.85 KB → 22.35 KB (measured 22.30 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: cli-terminal-section 47.65 KB → 47.75 KB (measured 47.66 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: config-provider 12.9 KB → 14.25 KB (measured 14.18 KB): the ConfigProvider page-direction and inheritance fix (SUP-CP-1) on top of #1203's own fix.
Budget-raise: streaming-response 43.35 KB → 43.4 KB (measured 43.35 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: filter-menu 37.6 KB → 37.7 KB (measured 37.62 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: console-layout 85.95 KB → 86.45 KB (measured 86.38 KB): Avatar presence (SUP-AV-1, about 0.5 KB wherever an avatar renders) and the shared minute-clock pause (SUP-CD-2), re-measured after merging #1203's newer budgets.
Budget-raise: llms-full.txt 2,415,000 → 2,600,000 bytes (measured 2,526,886): seven new components and five new blocks, all preview (SUP-01).
Budget-raise: package tarball packed 8,640,000 → 9,100,000 bytes (measured 8,907,697), unpacked 34,650,000 → 36,000,000 (measured 35,330,850): the same components, blocks, four editor icons and their generated docs (SUP-01).
Budget-raise: css-icons 15.25 KB → 15.35 KB (measured 15.28 KB): the four MarkdownEditor toolbar glyphs (az-bold, az-italic, az-list-ordered, az-quote) in the icon font CSS (SUP-ME-5).
Budget-raise: date-picker-root 14.9 KB → 14.95 KB (measured 14.93 KB): the merge of the quality-baselines stack into the 6.0 branch adds the branch's DatePicker `focus()` (exposed for a field that reports an error) to the stack's lazy panel split.
Budget-raise: date-range-picker 56.75 KB → 58 KB (measured 57.98 KB): the merge into the 6.0 branch puts the branch's NumberInput for the relative duration (the text-only Input change) into the stack's relative part, so the picker now carries NumberInput.
Budget-raise: filter-menu-root 33.7 KB → 33.75 KB (measured 33.73 KB): the merge into the 6.0 branch combines the branch's control changes with the stack's Avatar `presence`, both carried by the filter menu.
Budget-raise: console-layout-root 84.8 KB → 84.85 KB (measured 84.84 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: doc-markdown 41.55 KB → 41.6 KB (measured 41.58 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: quote-tabs 25.1 KB → 25.35 KB (measured 25.31 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: console-application-scene 126.85 KB → 127 KB (measured 126.95 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: console-trace-scene 86 KB → 86.15 KB (measured 86.10 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: article-body-section 48 KB → 48.4 KB (measured 48.36 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: feature-widgets-section 20.5 KB → 20.55 KB (measured 20.53 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: client-quotes-section 28.35 KB → 28.55 KB (measured 28.53 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: logo-wall-section 25.4 KB → 25.45 KB (measured 25.43 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: cli-terminal-section 47.75 KB → 47.8 KB (measured 47.76 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: timestamp 20.5 KB → 20.55 KB (measured 20.51 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: locales-pt-BR 12.65 KB → 12.7 KB (measured 12.66 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: streaming-response 43.55 KB → 43.6 KB (measured 43.57 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: filter-menu 37.7 KB → 37.75 KB (measured 37.71 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: filter-menu-root 33.7 KB → 33.8 KB (measured 33.76 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: filter-menu-chip-group 22.5 KB → 22.55 KB (measured 22.52 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: markdown-editor 31.9 KB → 31.95 KB (measured 31.91 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: console-layout 86.45 KB → 86.5 KB (measured 86.49 KB): the audit-5 P3 fixes and PR #1203's in-product help and support work both grew parts it imports; each side fit its own budget, the merge adds the two.
Budget-raise: console-layout-root 84.8 KB → 85.3 KB (measured 85.27 KB): the single 6.0 branch merge of 2026-11-24, where the AI Copilot panel and its chat rows (proposal/copilot-nav, rounds 1–6) land in the console layout.
Budget-raise: date-picker-root 14.95 KB → 15.3 KB (measured 15.27 KB): the single 6.0 branch merge of 2026-11-24, where #1201 shows and picks the value in its time zone (toWallClock / fromWallClock), on top of the lazy panel split.
Budget-raise: date-range-picker 58 KB → 58.2 KB (measured 58.15 KB): the single 6.0 branch merge of 2026-11-24, where #1201 time-zone picking in the DatePicker parts the range picker reuses.
Budget-raise: article-body-section 48 KB → 48.35 KB (measured 48.32 KB): the single 6.0 branch merge of 2026-11-24, where the chat prose size (CHAT-2, text-body-prose-md) and the in-product help leftovers land together in the merged 6.0 branch.
Budget-raise: feature-tabs-section 59.9 KB → 59.95 KB (measured 59.91 KB): the single 6.0 branch merge of 2026-11-24, where the chat prose size (CHAT-2) and the in-product help leftovers land together in the merged 6.0 branch.
Budget-raise: config-provider 14.25 KB → 14.45 KB (measured 14.43 KB): the single 6.0 branch merge of 2026-11-24, where carries the en catalog, which gains the ST-BAND Not enough data string, the #1201 strings and the AI Copilot strings.
Budget-raise: locales-pt-BR 12.65 KB → 12.9 KB (measured 12.86 KB): the single 6.0 branch merge of 2026-11-24, where the same new strings translated (ST-BAND, #1201, AI Copilot).
Budget-raise: locales-es 12.8 KB → 13.05 KB (measured 12.99 KB): the single 6.0 branch merge of 2026-11-24, where the same new strings translated (ST-BAND, #1201, AI Copilot).
Budget-raise: multi-select 31.35 KB → 31.4 KB (measured 31.36 KB): the single 6.0 branch merge of 2026-11-24, where #1201 keeps the trigger name and id off the field wrapper.
Budget-raise: date-picker 15.1 KB → 15.45 KB (measured 15.43 KB): the single 6.0 branch merge of 2026-11-24, where #1201 shows and picks the value in its time zone (toWallClock / fromWallClock), on top of the lazy panel split.
Budget-raise: number-input 3.75 KB → 3.95 KB (measured 3.89 KB): the single 6.0 branch merge of 2026-11-24, where #1201 reads a typed or pasted decimal comma instead of dropping it.
Budget-raise: multi-select-trigger 10.3 KB → 10.35 KB (measured 10.32 KB): the single 6.0 branch merge of 2026-11-24, where #1201 keeps the trigger name and id off the field wrapper.
Budget-raise: console-layout 86.45 KB → 86.95 KB (measured 86.91 KB): the single 6.0 branch merge of 2026-11-24, where the AI Copilot panel and its chat rows (proposal/copilot-nav, rounds 1–6) land in the console layout.
Budget-raise: css-console 24.6 KB → 24.7 KB (measured 24.64 KB): the single 6.0 branch merge of 2026-11-24 adds the classes of the AI Copilot panel, the #1201 controls and the ST-BAND placeholder band to the console fixture app.
Budget-raise: console-layout-root 85.3 KB → 85.4 KB (measured 85.37 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: doc-page-header 33.3 KB → 33.4 KB (measured 33.38 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: article-body-section 48.4 KB → 48.8 KB (measured 48.75 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: feature-tabs-section 60.45 KB → 60.5 KB (measured 60.46 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: subheader 10.9 KB → 10.95 KB (measured 10.93 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: settings-group 12.15 KB → 12.2 KB (measured 12.16 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: config-provider 14.45 KB → 14.5 KB (measured 14.48 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: locales-pt-BR 12.9 KB → 12.95 KB (measured 12.93 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: locales-es 13.05 KB → 13.1 KB (measured 13.06 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: chat-message 20.45 KB → 20.5 KB (measured 20.48 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: chat-message-actions 14.35 KB → 14.4 KB (measured 14.35 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: chat-message-feedback 9.55 KB → 16.7 KB (measured 16.69 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: prompt-input-tools 18.2 KB → 18.25 KB (measured 18.22 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: streaming-response 43.6 KB → 43.75 KB (measured 43.70 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: conversation-history 17.4 KB → 41.95 KB (measured 41.90 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: button-group 17.3 KB → 17.35 KB (measured 17.34 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: split-button 17.6 KB → 17.65 KB (measured 17.62 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: date-picker 15.45 KB → 15.5 KB (measured 15.46 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: console-layout 86.95 KB → 87.05 KB (measured 87.02 KB): merging the audit-5 P3 fixes with the single 6.0 branch (AI Copilot, #1201, #1202, #1205, ST-BAND) adds both sides' growth in parts it imports; each fit its own budget.
Budget-raise: conversation-history 41.95 KB → 42.1 KB (measured 42.06 KB): Today and Yesterday are found in the configured time zone, in UTC until the list mounts, so a server-rendered page hydrates without mismatches.
Budget-raise: feature-widgets-section 20.55 KB → 20.6 KB (measured 20.55 KB locally, a few bytes over in CI): the merged section sits on its limit, and the CI build rounds it over.

Budget-raise: console-layout-root 85.4 KB → 85.6 KB (measured 85.49 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-layout 75.65 KB → 75.8 KB (measured 75.73 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-markdown 41.6 KB → 41.9 KB (measured 41.83 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: browser-frame 15 KB → 15.1 KB (measured 15.05 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: search-trigger 9.9 KB → 10 KB (measured 9.93 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: copy-prompt-button 9.4 KB → 9.5 KB (measured 9.43 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-agent-card 15.35 KB → 15.5 KB (measured 15.42 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: date-picker-root 15.3 KB → 15.5 KB (measured 15.4 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: date-range-picker 58.2 KB → 58.4 KB (measured 58.29 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: property-filter 36.85 KB → 37 KB (measured 36.92 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: chip 8 KB → 8.1 KB (measured 8.03 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-prose 4.6 KB → 4.7 KB (measured 4.64 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-callout 9.4 KB → 9.5 KB (measured 9.44 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-frame 9.95 KB → 10 KB (measured 9.98 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-code-group 34.7 KB → 34.8 KB (measured 34.74 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-prompt 13.4 KB → 13.5 KB (measured 13.46 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: doc-page-header 33.4 KB → 33.5 KB (measured 33.46 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: console-application-scene 127 KB → 127.1 KB (measured 127.06 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: console-trace-scene 86.15 KB → 86.3 KB (measured 86.23 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: article-body-section 48.8 KB → 48.9 KB (measured 48.87 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: article-index-section 38.45 KB → 38.6 KB (measured 38.53 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: story-index-section 36.6 KB → 36.7 KB (measured 36.68 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: copy-command-section 12.45 KB → 12.6 KB (measured 12.52 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: hero-form-section 57.55 KB → 57.7 KB (measured 57.6 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: site-header-section 60.05 KB → 60.2 KB (measured 60.1 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: plan-comparison-section 40.15 KB → 40.3 KB (measured 40.22 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: job-posting-section 63.55 KB → 63.7 KB (measured 63.59 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: listing-index-section 43.5 KB → 43.6 KB (measured 43.57 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: cli-terminal-section 47.8 KB → 48 KB (measured 47.88 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: feature-tabs-section 60.5 KB → 60.6 KB (measured 60.58 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: timeline 22.5 KB → 22.6 KB (measured 22.56 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: timeline-item 21.5 KB → 21.6 KB (measured 21.52 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: timestamp 20.55 KB → 20.7 KB (measured 20.62 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: tutorial-panel-hotspot 14.15 KB → 14.3 KB (measured 14.19 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: message-thread 38 KB → 38.1 KB (measured 38.04 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: message-thread-item 35.5 KB → 35.6 KB (measured 35.58 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: field 12.8 KB → 12.9 KB (measured 12.86 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: field-label 11.2 KB → 11.3 KB (measured 11.24 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: subheader 10.95 KB → 11.1 KB (measured 11.02 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: settings-group 12.2 KB → 12.3 KB (measured 12.22 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: settings-row 22.4 KB → 22.5 KB (measured 22.43 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: phone-input 35.3 KB → 35.5 KB (measured 35.38 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: language-select 29.1 KB → 29.2 KB (measured 29.14 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: select 23.4 KB → 23.5 KB (measured 23.44 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: multi-select 31.4 KB → 31.5 KB (measured 31.45 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: code-block 34.25 KB → 34.4 KB (measured 34.3 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: log-viewer-content 29.65 KB → 29.8 KB (measured 29.71 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: trace 39.3 KB → 39.5 KB (measured 39.4 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: artifact-canvas 12.2 KB → 12.3 KB (measured 12.28 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: artifact-preview 12.2 KB → 12.3 KB (measured 12.26 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: chat-message 20.5 KB → 20.6 KB (measured 20.57 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: chat-message-actions 14.4 KB → 14.5 KB (measured 14.44 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: chat-message-feedback 16.7 KB → 16.8 KB (measured 16.78 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: prompt-input-model-picker 15.85 KB → 16 KB (measured 15.91 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: prompt-input-context-picker 15.75 KB → 15.9 KB (measured 15.79 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: prompt-input-tools 18.25 KB → 18.4 KB (measured 18.32 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: sources 14.45 KB → 14.6 KB (measured 14.54 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: streaming-response 43.75 KB → 43.9 KB (measured 43.79 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: conversation-history 42.1 KB → 42.3 KB (measured 42.22 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: feedback-reason-dialog 37.85 KB → 38 KB (measured 37.88 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: attribute-editor 25.25 KB → 25.4 KB (measured 25.35 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: button-group 17.35 KB → 17.5 KB (measured 17.42 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: combobox 14 KB → 14.1 KB (measured 14.05 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: tag-editor 27.2 KB → 27.3 KB (measured 27.28 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: schema-form 69.05 KB → 69.2 KB (measured 69.17 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: overflow-count 15.75 KB → 15.9 KB (measured 15.81 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-cell-link 20.7 KB → 20.8 KB (measured 20.75 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-cell-id 10.5 KB → 10.6 KB (measured 10.58 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-cell-time 19.7 KB → 19.8 KB (measured 19.76 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-cell-tags 16.9 KB → 17 KB (measured 16.98 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-cell-actions 12.55 KB → 12.7 KB (measured 12.62 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: filter-menu 37.75 KB → 37.9 KB (measured 37.85 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: filter-menu-root 33.8 KB → 34 KB (measured 33.89 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: filter-menu-chip-group 22.55 KB → 22.7 KB (measured 22.61 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: copy-button 10.2 KB → 10.3 KB (measured 10.26 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: copy-text 10.65 KB → 10.8 KB (measured 10.71 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: split-button 17.65 KB → 17.8 KB (measured 17.7 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: log-viewer 43.9 KB → 44 KB (measured 43.95 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: log-viewer-steps 42.25 KB → 42.4 KB (measured 42.33 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-export-button 9.05 KB → 9.2 KB (measured 9.09 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: table-refresh-button 8.95 KB → 9.1 KB (measured 9.01 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: flow-diagram-bind 16.65 KB → 16.8 KB (measured 16.74 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: toast 11.9 KB → 12 KB (measured 11.93 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: toast-root 11.6 KB → 11.7 KB (measured 11.66 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: date-picker 15.5 KB → 15.6 KB (measured 15.56 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: hint 10.7 KB → 10.8 KB (measured 10.74 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: theme-switcher 18.35 KB → 18.5 KB (measured 18.4 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: markdown-editor 31.95 KB → 32.1 KB (measured 31.99 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: context-menu 12.9 KB → 13 KB (measured 12.97 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: context-menu-root 7.75 KB → 7.9 KB (measured 7.83 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: dropdown-menu 13.9 KB → 14 KB (measured 13.97 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: dropdown-menu-root 7.65 KB → 7.8 KB (measured 7.7 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: dropdown-menu-sub-content 5.3 KB → 5.4 KB (measured 5.35 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: multi-select-trigger 10.35 KB → 10.5 KB (measured 10.41 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: multi-select-content 21.9 KB → 22 KB (measured 21.95 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: select-content 19.75 KB → 19.9 KB (measured 19.79 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: console-layout 87.05 KB → 87.2 KB (measured 87.16 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: sidebar 25.35 KB → 25.5 KB (measured 25.4 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: sidebar-root 25.15 KB → 25.3 KB (measured 25.2 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: breadcrumb 27.45 KB → 27.6 KB (measured 27.5 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: breadcrumb-root 27.4 KB → 27.5 KB (measured 27.46 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: tooltip 5.85 KB → 5.9 KB (measured 5.88 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: hover-card 5.75 KB → 5.9 KB (measured 5.8 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: hover-card-content 1.55 KB → 1.7 KB (measured 1.59 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: popover 11.35 KB → 11.5 KB (measured 11.41 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: popover-content 1.25 KB → 1.4 KB (measured 1.34 KB): the teleport hydration fix (port of #1210): a body teleport stays inline on the server and while hydrating, then moves to the body once mounted, so a page hydrated without Vue's teleport buffer (Astro) can open a second overlay; the shared useTeleportReady composable adds one ref, a computed and an onMounted per overlay.

Budget-raise: prompt-input-model-picker 16 KB → 16.15 KB (measured 16.08 KB): the panel is built from the library's own IconButton and Input instead of raw button, input and role="menu"/role="tab" markup, so lint:quality (webkit/no-unowned-element) passes.

Budget-raise: prompt-input-tools 18.3 KB → 18.4 KB (measured 18.36 KB): the shared promptInput locale catalog gained the model picker's provider and search strings, which every prompt-input part that reads the catalog bundles.

Budget-raise: conversation-history 42.3 KB → 42.35 KB (measured 42.31 KB): the new item-actions slot, so an app can put its own row actions (Snooze, Settle) beside the row button instead of nesting buttons inside it.

Budget-raise: doc-layout 75.8 KB → 75.9 KB (measured 75.83 KB): Brand gained the treatment prop (color, monochrome, knockout) and draws the extended tagline in the text colour so the logo reads on white (decision BRAND-2); every entry that renders Brand carries the few extra bytes.

Budget-raise: doc-call-to-action 12.55 KB → 12.65 KB (measured 12.62 KB): Brand gained the treatment prop (color, monochrome, knockout) and draws the extended tagline in the text colour so the logo reads on white (decision BRAND-2); every entry that renders Brand carries the few extra bytes.

Budget-raise: brand-globe-scene 14.85 KB → 14.9 KB (measured 14.86 KB): Brand gained the treatment prop (color, monochrome, knockout) and draws the extended tagline in the text colour so the logo reads on white (decision BRAND-2); every entry that renders Brand carries the few extra bytes.

Budget-raise: console-application-scene 127.1 KB → 127.2 KB (measured 127.13 KB): Brand gained the treatment prop (color, monochrome, knockout) and draws the extended tagline in the text colour so the logo reads on white (decision BRAND-2); every entry that renders Brand carries the few extra bytes.

Budget-raise: console-trace-scene 86.3 KB → 86.4 KB (measured 86.31 KB): Brand gained the treatment prop (color, monochrome, knockout) and draws the extended tagline in the text colour so the logo reads on white (decision BRAND-2); every entry that renders Brand carries the few extra bytes.

Budget-raise: console-layout 87.2 KB → 87.3 KB (measured 87.22 KB): Brand gained the treatment prop (color, monochrome, knockout) and draws the extended tagline in the text colour so the logo reads on white (decision BRAND-2); every entry that renders Brand carries the few extra bytes.

## Raises after audit 6

From here on a raise names what grew. The size ratchet fails a line below this heading (or in the PR body) whose only reason is a merge, such as "each side fit its own budget" (`MERGE_ONLY_FROM` in `scripts/check-size-ratchet.mjs`, audit-6 A6-288).

Budget-raise: conversation-history 42.35 KB → 17.9 KB entryOnly (measured 17.74 KB): restores entryOnly, which the 17.25 KB raise intended: the row, project, sort and toolbar menus load as lazy chunks (52.9 KB together, listed by `check-size --lazy`), so the budget again measures the entry and its static imports. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: app-layout 24.55 KB → 24.6 KB (measured 24.56 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: collection-preferences 32.95 KB → 33 KB (measured 32.95 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: site-header-section 60.2 KB → 60.25 KB (measured 60.22 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: chart 27.55 KB → 27.6 KB (measured 27.55 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: error-boundary 7.3 KB → 7.35 KB (measured 7.32 KB): ErrorBoundary moves focus to a custom fallback when the failure leaves focus on the body or a disabled control (A6-006).

Budget-raise: confirm-dialog 28.25 KB → 28.5 KB (measured 28.44 KB): ConfirmDialog explains a typed phrase that does not match on Enter (A6-157) and IconButton keeps a transparent disabled ghost fill (A6-232).

Budget-raise: locales-es 13.1 KB → 13.15 KB (measured 13.10 KB): The es catalog gained confirmDialog.phraseMismatch (A6-157).

Budget-raise: table-head-cell 5.45 KB → 5.5 KB (measured 5.45 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: transfer-list 8.05 KB → 8.1 KB (measured 8.05 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: toast-root 11.7 KB → 11.75 KB (measured 11.72 KB): Toast regions keep clear of the phone safe areas with env(safe-area-inset-*) (A6-008).

Budget-raise: sidebar-menu-sub-trigger 15.95 KB → 16 KB (measured 15.95 KB): IconButton keeps a transparent fill while a ghost button is disabled (A6-232); every entry that renders IconButton carries the few extra bytes.

Budget-raise: command 29.4 KB → 29.45 KB (measured 29.41 KB): Command shows its title in the phone sheet header (A6-003) and its dialog carries the useModalRoot and IconButton changes (A6-290, A6-232).

Budget-raise: drawer 23.45 KB → 23.5 KB (measured 23.45 KB): Drawer shares its root state through useModalRoot (A6-290) and IconButton keeps a transparent disabled ghost fill (A6-232).

Budget-raise: shortcuts-dialog 27.3 KB → 27.35 KB (measured 27.32 KB): ShortcutsDialog renders Dialog and IconButton, which carry the useModalRoot and disabled ghost changes (A6-290, A6-232).

Budget-raise: console-application-scene 127.2 KB → 127.25 KB (measured 127.21 KB): the scene renders Avatar and Eyebrow: the small Avatar presence dot now clears the second initial (A6-193) and the Eyebrow prefix stays beside the first word of a wrapped label (A6-095).

Budget-raise: logo-wall-section 25.45 KB → 25.5 KB (measured 25.46 KB): the band renders an Eyebrow, whose prefix now stays beside the first word of a wrapped label (A6-095).

Budget-raise: pricing-plans-section 22.25 KB → 22.3 KB (measured 22.27 KB): PricingCard hides its plan label when the price already names the plan (A6-210, owner call).

Budget-raise: pricing-card 5.4 KB → 5.5 KB (measured 5.45 KB): PricingCard hides its plan label when the price already names the plan (A6-210, owner call).

Budget-raise: timeline 22.6 KB → 22.7 KB (measured 22.69 KB): Timestamp gained the time format and a Timeline.Item inside a Timeline.Group renders it through TimelineGroupInjectionKey (A6-042, owner call).

Budget-raise: timeline-item 21.6 KB → 21.65 KB (measured 21.62 KB): Timestamp gained the time format and the item reads TimelineGroupInjectionKey to use it inside a group (A6-042, owner call).

Budget-raise: timeline-group 0.75 KB → 0.8 KB (measured 0.77 KB): the group provides TimelineGroupInjectionKey so its items show only the time (A6-042, owner call).

Budget-raise: message-thread 38.1 KB → 38.2 KB (measured 38.15 KB): Timestamp gained the time format (A6-042, owner call), the message body stops at the reading measure, and the Avatar presence dot clears the second initial (A6-193).

Budget-raise: message-thread-item 35.6 KB → 35.75 KB (measured 35.71 KB): Timestamp gained the time format (A6-042, owner call), the message body stops at the reading measure, and the Avatar presence dot clears the second initial (A6-193).

Budget-raise: locales-es 13.1 KB → 13.15 KB (measured 13.11 KB): three retry strings for ImageGallery, AudioPlayer and VideoPlayer (A6-039, owner call).

Budget-raise: audio-player 10.5 KB → 10.6 KB (measured 10.56 KB): a retry event and a Try again button in the error state that also reloads a failed file (A6-039, owner call).

Budget-raise: video-player 12.65 KB → 12.7 KB (measured 12.69 KB): a retry event and a Try again button in the error state that also reloads a failed file (A6-039, owner call).

Budget-raise: image-gallery 27.6 KB → 27.75 KB (measured 27.72 KB): a retry event and a Try again button in the error state (A6-039, owner call).

Budget-raise: doc-prompt 13.5 KB → 13.7 KB (measured 13.66 KB): audit-6 lane L07 (A6-086, A6-087, A6-088) isolates the prompt direction with dir=auto and draws the line fades from the prompt's resolved direction, lets the line shape wrap below the sm container width, and moves Show more after the copy control; about 0.2 KB of logic and classes, nothing left to cut without dropping one of the fixes.

Budget-raise: media-scroll 5.75 KB → 5.85 KB (measured 5.84 KB): MediaScroll renders each claim title as a plain heading below lg and the button only from lg, through useMediaQuery, so phones get no dead tab stops (A6-096).

Budget-raise: console-showcase-section 22.3 KB → 22.35 KB (measured 22.31 KB): the view switcher lays out as an even grid on a phone instead of wrapping one view onto its own row (A6-098, A6-110).

Budget-raise: feature-scroll-section 21 KB → 21.1 KB (measured 21.07 KB): an odd last tile spans both tablet columns and a phone code sample drops its side inset (A6-115, A6-117).

Budget-raise: client-mosaic-section 8.3 KB → 8.8 KB (measured 8.79 KB): the band works out the tablet grid placement (lib/trailing-spans.ts) so a short last row of marks ends flush instead of leaving empty framed slots (A6-105).

Budget-raise: client-story-columns-section 9.25 KB → 9.5 KB (measured 9.49 KB): a face without an explicit ink takes dark ink when white falls under 4.5:1 (lib/face-ink.ts), and the default layout draws a link cue under each story (A6-107, A6-108).

Budget-raise: feature-tabs-section 60.6 KB → 60.65 KB (measured 60.62 KB): the band scene sits inside the pane's spacing-xl inset in its own wrapper (A6-119).

Budget-raise: closing-call-to-action-section 9.85 KB → 9.9 KB (measured 9.86 KB): CallToAction's panel copy takes a fixed measure so stacked bands start their actions at one place (A6-109).

## Audit-6 fixes, lane L04 (2026-11-25)

Budget-raise: data-table 58.45 KB → 58.6 KB (measured 58.54 KB): table rows repaint their bottom rule above the sideways-scroll fade so a frozen column leaves no notch, and plain cell text is dir=auto (A6-059, A6-061).

Budget-raise: console-application-scene 127.2 KB → 127.3 KB (measured 127.23 KB): the scene renders Table rows, which now repaint their bottom rule above the sideways-scroll fade (A6-059).

Budget-raise: console-trace-scene 86.4 KB → 87.05 KB (measured 87.01 KB): the scene renders LogViewer, whose header now hosts the copy control and a loading Skeleton, and Table rows that repaint their rule above the scroll fade (A6-049, A6-065, A6-059).

Budget-raise: listing-index-section 43.6 KB → 43.7 KB (measured 43.63 KB): the section renders Table rows, which now repaint their bottom rule above the sideways-scroll fade (A6-059).

Budget-raise: listing-table-section 26.7 KB → 26.75 KB (measured 26.71 KB): the section renders Table rows, which now repaint their bottom rule above the sideways-scroll fade (A6-059).

Budget-raise: chart 27.55 KB → 27.8 KB (measured 27.76 KB): ChartReference moves a band label off the band when a series crosses it, and legend buttons grow to 44 px on a coarse pointer (A6-056, A6-170).

Budget-raise: chart-legend 1.5 KB → 1.55 KB (measured 1.51 KB): legend buttons grow to 44 px on a coarse pointer (A6-170).

Budget-raise: chart-reference 2 KB → 2.15 KB (measured 2.11 KB): a band label checks the shown series at the last category and moves above or below the band when the line would cross it (A6-056); a tighter rewrite measured larger.

Budget-raise: tracker 6.4 KB → 6.6 KB (measured 6.54 KB): a touch tap opens the day readout and a capture listener closes it on a tap outside, and the error banner is a slot (A6-064, A6-060); onClickOutside measured 0.7 KB more.

Budget-raise: tree 11 KB → 11.1 KB (measured 11.03 KB): labels and sizes are dir=auto so they keep their order in right-to-left (A6-061).

Budget-raise: locales-es 13.1 KB → 13.15 KB (measured 13.10 KB): new flowDiagram.route string for the stacked FlowDiagram routes (A6-052).

Budget-raise: code-editor 11.6 KB → 11.65 KB (measured 11.60 KB): problem messages wrap instead of truncating (A6-058).

Budget-raise: log-viewer 44 KB → 44.45 KB (measured 44.41 KB): LogViewerHeader hosts the copy control and a loading Skeleton (A6-049, A6-065).

Budget-raise: log-viewer-header 5.15 KB → 18.1 KB (measured 18.06 KB): the header now renders the copy control (CopyButton, moved from LogViewerContent so the log body keeps its full width on a phone) and a loading Skeleton (A6-049, A6-057, A6-065); loading CopyButton as an async chunk added chunk overhead to every entry that renders LogViewer, so it stays static.

Budget-raise: table 9 KB → 9.05 KB (measured 9.01 KB): rows repaint their bottom rule above the sideways-scroll fade (A6-059).

Budget-raise: table-head-cell 5.45 KB → 5.5 KB (measured 5.46 KB): the sort button drops its generic aria-label when the header names it (A6-062).

Budget-raise: flow-diagram 22.1 KB → 22.25 KB (measured 22.20 KB): a stacked diagram lists the edges that skip a step as routes under their source card (A6-052).

Budget-raise: flow-diagram-root 19.85 KB → 20 KB (measured 19.95 KB): a stacked diagram lists the edges that skip a step as routes under their source card (A6-052).

Budget-raise: locales-es 13.1 KB → 13.15 KB (measured 13.13 KB): the FileTokenGroup catalog gained Cancel upload and the upload progress strings, so an uploading file names its cancel action and states its amount (audit-6 A6-037).

Budget-raise: multi-select 31.5 KB → 31.55 KB (measured 31.50 KB): MultiSelect renders Chip and Checkbox; a clickable Chip gained its 44px coarse-pointer hit area and a disabled checked Checkbox draws a readable mark (audit-6 A6-015, A6-033).

Budget-raise: prompt-input-root 12.05 KB → 12.1 KB (measured 12.09 KB): PromptInput renders Chip and Checkbox; a clickable Chip gained its 44px coarse-pointer hit area and a disabled checked Checkbox draws a readable mark (audit-6 A6-015, A6-033).

Budget-raise: tag-editor 27.3 KB → 27.35 KB (measured 27.31 KB): AttributeEditor names Remove (and TagEditor its Undo) by the row key instead of its position, and sets the limit text in the hint style (audit-6 A6-022, A6-030).

Budget-raise: schema-form 69.2 KB → 69.3 KB (measured 69.27 KB): SchemaForm renders AttributeEditor, Field, Switch, Checkbox and Combobox, which gained the key-named Remove, the RadioGroup choice-card fill, the readable disabled on looks and the label-step option description (audit-6 A6-022, A6-029, A6-033, A6-034).

Budget-raise: console-layout-root 85.6 KB → 86.4 KB (measured 86.36 KB): the trail folds on measured overflow, one step at a time, and unfolds when its box grows, so the Console header shows the whole trail (A6-066, A6-067, A6-101, A6-235); menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073).

Budget-raise: doc-page-header 33.5 KB → 34.2 KB (measured 34.11 KB): the trail folds on measured overflow, one step at a time, and unfolds when its box grows, so the Console header shows the whole trail (A6-066, A6-067, A6-101, A6-235); menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073).

Budget-raise: console-application-scene 127.2 KB → 127.3 KB (measured 127.21 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: article-body-section 48.9 KB → 49.5 KB (measured 49.49 KB): the trail folds on measured overflow, one step at a time, and unfolds when its box grows, so the Console header shows the whole trail (A6-066, A6-067, A6-101, A6-235); menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073).

Budget-raise: message-thread-item 35.6 KB → 35.7 KB (measured 35.63 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: field 12.9 KB → 13 KB (measured 12.91 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: chat-message-feedback 16.8 KB → 17.3 KB (measured 17.21 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: prompt-input-context-picker 15.9 KB → 16.3 KB (measured 16.27 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: prompt-input-tools 18.4 KB → 18.8 KB (measured 18.74 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: sources 14.6 KB → 15 KB (measured 14.91 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: conversation-history 42.35 KB → 42.8 KB (measured 42.74 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: button-group 17.5 KB → 17.8 KB (measured 17.78 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: tag-editor 27.3 KB → 27.4 KB (measured 27.30 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: table-cell-actions 12.7 KB → 12.9 KB (measured 12.86 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: filter-menu 37.9 KB → 38 KB (measured 37.92 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: split-button 17.8 KB → 18.1 KB (measured 18.05 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: flow-diagram-bind 16.8 KB → 17.2 KB (measured 17.13 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: context-menu 13 KB → 13.3 KB (measured 13.29 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: context-menu-root 7.9 KB → 8.1 KB (measured 8.03 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: dropdown-menu 14 KB → 14.5 KB (measured 14.41 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: dropdown-menu-root 7.8 KB → 8 KB (measured 7.90 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: dropdown-menu-trigger 2.55 KB → 2.7 KB (measured 2.65 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: dropdown-menu-item 3.4 KB → 3.9 KB (measured 3.85 KB): menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073); an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: console-layout 87.3 KB → 88.1 KB (measured 88.00 KB): the trail folds on measured overflow, one step at a time, and unfolds when its box grows, so the Console header shows the whole trail (A6-066, A6-067, A6-101, A6-235); menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073).

Budget-raise: breadcrumb 27.6 KB → 28.2 KB (measured 28.14 KB): the trail folds on measured overflow, one step at a time, and unfolds when its box grows, so the Console header shows the whole trail (A6-066, A6-067, A6-101, A6-235); menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073).

Budget-raise: breadcrumb-root 27.5 KB → 28.2 KB (measured 28.11 KB): the trail folds on measured overflow, one step at a time, and unfolds when its box grows, so the Console header shows the whole trail (A6-066, A6-067, A6-101, A6-235); menu shortcuts take the platform primary modifier (mod: Meta on macOS, Ctrl elsewhere) and print their hint per platform, hidden on touch, so Ctrl+P works on Windows and Linux (A6-073).

Budget-raise: dialog-trigger 2.15 KB → 2.3 KB (measured 2.23 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: drawer 23.45 KB → 23.5 KB (measured 23.46 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: drawer-trigger 2.15 KB → 2.3 KB (measured 2.23 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: popover-trigger 2.55 KB → 2.7 KB (measured 2.61 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: shortcuts-dialog 27.3 KB → 27.4 KB (measured 27.32 KB): an overlay trigger whose content is not a control (an avatar) gets the 44px pointer-coarse touch target (A6-069).

Budget-raise: doc-markdown 41.9 KB → 41.95 KB (measured 41.90 KB): DocCallout draws every variant on the calm reading surface (A6-085), and the en catalog it bundles through ConfigProvider gained the Try again, cancel-upload, upload-progress, phrase-mismatch and route messages (A6-039, A6-037, A6-157, A6-052).

Budget-raise: call-to-action 3.7 KB → 3.75 KB (measured 3.70 KB): CallToAction starts its actions at one place (A6-109), and the Eyebrow prefix stays beside the first word when the label wraps (A6-095).

Budget-raise: console-application-scene 127.3 KB → 127.45 KB (measured 127.44 KB): The console scenes fade at the crop on a phone (A6-100), and the switches, checkboxes, settings rows, item descriptions and table rows the scene draws carry their own fixes (A6-033, A6-138, A6-145, A6-059).

Budget-raise: console-trace-scene 87.05 KB → 87.15 KB (measured 87.11 KB): The console scenes fade at the crop on a phone (A6-100), a stacked FlowDiagram keeps every edge and its severity (A6-052), the Trace minimap handles take a 44 px tap (A6-063) and the LogViewer copy moves into its header toolbar (A6-049).

Budget-raise: article-body-section 49.5 KB → 49.55 KB (measured 49.53 KB): The breadcrumb folds only when its segments do not fit (A6-066), a menu shortcut reads with the platform modifier (A6-073), DocProse keeps inline code in a table cell on one line (A6-258), and the Eyebrow prefix stays beside the first word when the label wraps (A6-095).

Budget-raise: network-section 28.15 KB → 28.2 KB (measured 28.16 KB): NetworkSection wraps its claims eyebrow before the map (A6-128), and the Eyebrow prefix stays beside the first word when the label wraps (A6-095).

Budget-raise: client-quotes-section 28.55 KB → 28.6 KB (measured 28.56 KB): The Eyebrow prefix stays beside the first word when the label wraps (A6-095), and the Avatar presence dot clears the second initial (A6-193).

Budget-raise: job-posting-section 63.7 KB → 63.8 KB (measured 63.79 KB): PhoneInput lists countries A to Z with no national mask as placeholder (A6-016, A6-017), an uploading file token offers Cancel upload and states its progress (A6-037), controls inside an InputGroup match its height (A6-018), and the Eyebrow prefix stays beside the first word when the label wraps (A6-095).

Budget-raise: donut-chart 13.9 KB → 13.95 KB (measured 13.90 KB): Chart legend items are 44 px tall on a touch screen (A6-070), and IconButton keeps a transparent disabled ghost fill (A6-232).

Budget-raise: timeline 22.7 KB → 22.75 KB (measured 22.73 KB): Timestamp gains the time format that Timeline items inside a dated group print (A6-042).

Budget-raise: timeline-item 21.65 KB → 21.7 KB (measured 21.65 KB): Timestamp gains the time format that Timeline items inside a dated group print (A6-042).

Budget-raise: timestamp 20.7 KB → 20.75 KB (measured 20.72 KB): Timestamp gains the time format that Timeline items inside a dated group print (A6-042).

Budget-raise: message-thread-item 35.75 KB → 35.8 KB (measured 35.79 KB): Timestamp gains the time format that Timeline items inside a dated group print (A6-042), and the Avatar presence dot clears the second initial (A6-193).

Budget-raise: config-provider 14.55 KB → 14.6 KB (measured 14.55 KB): The en catalog it bundles gained the Try again, cancel-upload, upload-progress, phrase-mismatch and route messages (A6-039, A6-037, A6-157, A6-052).

Budget-raise: locales-pt-BR 13 KB → 13.05 KB (measured 13.02 KB): The pt-BR catalog gained the Try again, cancel-upload, upload-progress, phrase-mismatch and route messages (A6-039, A6-037, A6-157, A6-052).

Budget-raise: prompt-input 16 KB → 16.05 KB (measured 16.00 KB): The empty composer keeps a readable text field on a phone (A6-081), the model menu drops keyboard shortcuts on touch (A6-230), and a clickable chip grows to a 44 px hit area on touch (A6-015).

Budget-raise: attribute-editor 25.4 KB → 25.45 KB (measured 25.43 KB): AttributeEditor names Remove by the row key (A6-022), and a selected Field choice card takes the RadioGroup card fill in the field label it renders (A6-029).

Budget-raise: button-group 17.8 KB → 17.85 KB (measured 17.80 KB): Grouped icon buttons reach the 44 px touch width (A6-005), and a menu item prints its shortcut with the platform modifier (A6-073).

Budget-raise: image-gallery 27.75 KB → 27.8 KB (measured 27.75 KB): ImageGallery shows Try again and emits retry when an image fails (A6-039), and its Dialog shares its root state through useModalRoot (A6-290).

Budget-raise: avatar 12.8 KB → 12.85 KB (measured 12.80 KB): An avatar menu trigger is named by its aria-label and has a touch target (A6-069), and the small presence dot clears the second initial (A6-193).

Budget-raise: log-viewer-steps 42.4 KB → 42.45 KB (measured 42.40 KB): The LogViewer copy sits in the header toolbar and the header is honest while loading (A6-049, A6-057).

Budget-raise: table-sort-button 3.8 KB → 3.85 KB (measured 3.80 KB): A sort button named by its header carries no generic aria-label (A6-062), and IconButton keeps a transparent disabled ghost fill (A6-232).

Budget-raise: dialog 23.3 KB → 23.35 KB (measured 23.31 KB): Dialog shares its root state through useModalRoot (A6-290), and the en catalog it bundles through ConfigProvider gained the Try again, cancel-upload, upload-progress, phrase-mismatch and route messages (A6-039, A6-037, A6-157, A6-052).

Budget-raise: css-button 11.05 KB → 11.1 KB (measured 11.09 KB gzip): the theme stylesheet every app compiles gains the brand-tint text selection (A6-026), the open word spacing of display headings on phones (A6-122) and the 16px code step with a real line height for wrapping code (A6-180).

Budget-raise: css-icons 15.35 KB → 15.45 KB (measured 15.41 KB gzip): the same theme additions as css-button (A6-026, A6-122, A6-180).

Budget-raise: css-console 24.7 KB → 24.95 KB (measured 24.91 KB gzip): the same theme additions (A6-026, A6-122, A6-180), plus the pointer-coarse 44px touch targets of grouped icon buttons, chips and chart legend items (A6-005, A6-015, A6-070), the transparent disabled ghost and outline IconButton fill (A6-232), the whole table row rules beside a frozen column (A6-059) and the platform shortcut hint in menu items (A6-073).

## Audit-6 wave 2, lane W1 (2026-11-25)

Budget-raise: console-layout-root 86.4 KB → 86.5 KB (measured 86.47 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: doc-page-header 34.2 KB → 34.25 KB (measured 34.20 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: media-tabs 10.5 KB → 10.55 KB (measured 10.52 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: quote-tabs 25.35 KB → 25.4 KB (measured 25.38 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: console-application-scene 127.45 KB → 127.55 KB (measured 127.50 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: customer-use-cases-section 8.2 KB → 8.25 KB (measured 8.21 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: article-body-section 49.55 KB → 49.6 KB (measured 49.59 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: article-highlight-section 13.05 KB → 13.1 KB (measured 13.05 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: recognition-marquee-section 22.35 KB → 22.4 KB (measured 22.35 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: message-thread 38.2 KB → 38.25 KB (measured 38.20 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: save-bar 4.6 KB → 4.65 KB (measured 4.62 KB): the new column prop (A6-142) and its two data-[column] classes, plus IconButton; audit-6 wave 2 lane W1.

Budget-raise: artifact-canvas 12.3 KB → 12.35 KB (measured 12.30 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: chat-message-feedback 17.3 KB → 17.35 KB (measured 17.30 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: prompt-input-root 12.1 KB → 12.15 KB (measured 12.11 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: prompt-input-context-picker 16.3 KB → 16.35 KB (measured 16.33 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: prompt-input-tools 18.8 KB → 18.85 KB (measured 18.83 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: reasoning 5.2 KB → 5.25 KB (measured 5.20 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: sources 15 KB → 15.05 KB (measured 15.03 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: conversation-history 42.8 KB → 42.85 KB (measured 42.84 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: response-branches 4.5 KB → 4.55 KB (measured 4.51 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: button-group 17.85 KB → 17.9 KB (measured 17.89 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: table-cell-id 10.6 KB → 10.65 KB (measured 10.61 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: table-cell-actions 12.9 KB → 12.95 KB (measured 12.94 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: highlight-button 2.55 KB → 2.6 KB (measured 2.56 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: icon-button 2.7 KB → 2.75 KB (measured 2.72 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: split-button 18.1 KB → 18.15 KB (measured 18.14 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: flow-diagram-bind 17.2 KB → 17.25 KB (measured 17.23 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: transfer-list-controls 4.35 KB → 4.4 KB (measured 4.35 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: toast-action 3.45 KB → 3.5 KB (measured 3.46 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: password-input 5.35 KB → 5.4 KB (measured 5.36 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: console-layout 88.1 KB → 88.15 KB (measured 88.13 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: carousel 6.7 KB → 6.75 KB (measured 6.71 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: breadcrumb 28.2 KB → 28.25 KB (measured 28.22 KB): the dropdown-menu-anchor lookup in DropdownMenu (A6-011) and the IconButton focusable-disabled state (A6-294); audit-6 wave 2 lane W1.

Budget-raise: drawer-content 18.35 KB → 18.4 KB (measured 18.35 KB): useButtonRoot treats aria-disabled="true" as focusable disabled (A6-294), shared by IconButton and HighlightButton, after the redundant disabled: classes were dropped to pay for most of it; audit-6 wave 2 lane W1.

Budget-raise: stats-section 5.05 KB → 5.1 KB (measured 5.08 KB): Stats sets a suffix that holds a letter in the new text-face unit role, so `ms` and `Tbps` keep their case (A6-099, lane W3); the binding and the class add about 70 bytes after removing its test id.

Budget-raise: network-section 28.2 KB → 28.25 KB (measured 28.21 KB): renders Stats, so it carries the same unit-role binding (A6-099, lane W3).

## Audit-6 wave 2, lane W2 (2026-11-25)

Budget-raise: data-table 58.6 KB → 58.7 KB (measured 58.68 KB): DataTable takes the principal-cell cap and the narrow column option, passes principal to its cells and holds minWidth floors before measuring (A6-174, A6-208, A6-209).

Budget-raise: doc-code-group 34.8 KB → 34.9 KB (measured 34.87 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: console-application-scene 127.45 KB → 127.7 KB (measured 127.68 KB): CodeBlock tabs gain a touch-target layer, the table parts the principal-cell cap and the narrow column option, and FlowDiagram showPorts (A6-048, A6-174, A6-208, A6-149); the scene renders all three.

Budget-raise: console-trace-scene 87.15 KB → 87.2 KB (measured 87.17 KB): CodeBlock tabs gain a touch-target layer and the table parts the principal-cell cap and the narrow column option (A6-048, A6-174, A6-208); the scene renders both.

Budget-raise: job-posting-section 63.8 KB → 63.9 KB (measured 63.88 KB): Progress gains a severity fill (five data-severity classes, A6-161); the entry renders Progress through FileTokenGroup.

Budget-raise: listing-index-section 43.7 KB → 43.75 KB (measured 43.72 KB): The table parts gain the principal-cell cap (A6-174); the entry renders Table.

Budget-raise: cli-terminal-section 48 KB → 48.05 KB (measured 48.04 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: feature-tabs-section 60.65 KB → 60.8 KB (measured 60.76 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: listing-table-section 26.75 KB → 26.8 KB (measured 26.77 KB): The table parts gain the principal-cell cap (A6-174); the entry renders Table.

Budget-raise: code-block 34.4 KB → 34.45 KB (measured 34.43 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117).

Budget-raise: response-loading 2.6 KB → 2.65 KB (measured 2.61 KB): Progress gains a severity fill (five data-severity classes, A6-161); the entry renders Progress.

Budget-raise: chat-message 20.6 KB → 20.7 KB (measured 20.67 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: streaming-response 43.9 KB → 43.95 KB (measured 43.94 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: video-player 12.7 KB → 12.8 KB (measured 12.77 KB): Progress gains a severity fill (five data-severity classes, A6-161); the entry renders Progress as its seek bar.

Budget-raise: table-cell-time 19.8 KB → 19.85 KB (measured 19.83 KB): TableCellTime prints the UTC date until mount and the relative phrase after, so a server render hydrates cleanly (A6-148, A6-206).

Budget-raise: file-token-group 8.1 KB → 8.15 KB (measured 8.14 KB): Progress gains a severity fill (five data-severity classes, A6-161); the entry renders Progress for uploads.

Budget-raise: log-viewer 44.45 KB → 44.5 KB (measured 44.48 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: log-viewer-steps 42.45 KB → 42.5 KB (measured 42.50 KB): CodeBlock tabs gain a touch-target layer and lines a narrow-block inset (A6-048, A6-117); the entry renders CodeBlock.

Budget-raise: table 9.05 KB → 9.1 KB (measured 9.07 KB): The table parts gain the principal-cell cap, max(var(--size-48), 50cqi), so a long principal value no longer widens every row (A6-174).

Budget-raise: table-head-cell 5.5 KB → 5.55 KB (measured 5.51 KB): The head cell carries data-principal and the principal-cell cap (A6-174).

Budget-raise: flow-diagram 22.25 KB → 22.3 KB (measured 22.27 KB): FlowDiagram gains showPorts and centres a stacked rail (A6-149, A6-198).

Budget-raise: flow-diagram-root 20 KB → 20.05 KB (measured 20.02 KB): FlowDiagram gains showPorts and centres a stacked rail (A6-149, A6-198).

Budget-raise: toast 12 KB → 12.1 KB (measured 12.06 KB): Progress gains a severity fill (five data-severity classes, A6-161); the entry renders Progress in its timer bar.

Budget-raise: toast-root 11.75 KB → 11.8 KB (measured 11.77 KB): Progress gains a severity fill (five data-severity classes, A6-161); the entry renders Progress in its timer bar.

Budget-raise: progress 1.85 KB → 1.95 KB (measured 1.93 KB): Progress gains a severity fill: five data-severity classes and the attribute (A6-161).

Budget-raise: css-console 24.95 KB → 25.05 KB (measured 25.02 KB gzip): the console fixture's stylesheet gains the Progress severity fills (A6-161), the narrow-table column hiding and the principal-cell cap (A6-208, A6-174), the StatTile figure row container query (A6-279), the FlowDiagram centred rail and showPorts (A6-198, A6-149), and the CodeBlock tab hit area and narrow line inset (A6-048, A6-117).

## Audit-6 fixes, lane W6 (2026-11-25)

Budget-raise: doc-markdown 41.95 KB → 42 KB (measured 41.99 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: media-split-section 17.9 KB → 18 KB (measured 17.96 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: feature-scroll-section 21.1 KB → 21.15 KB (measured 21.15 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: feature-widgets-section 20.6 KB → 20.7 KB (measured 20.65 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: cli-terminal-section 48 KB → 48.05 KB (measured 48.04 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: feature-tabs-section 60.65 KB → 60.75 KB (measured 60.73 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: media-split-stack-section 18.25 KB → 18.35 KB (measured 18.31 KB): the field label, settings row and settings group now load their Hint as a lazy chunk (A6-271), so Rollup moves `use-button-root` out of the shared `directional-icons` chunk this entry loads first; the extra chunk's import and export lines are the only growth. The same split lowers field-label 11.3 → 2.4 KB, field 13 → 4.05 KB, settings-row 22.5 → 12.7 KB and settings-group 12.3 → 3.75 KB.

Budget-raise: quote 15.75 KB → 14.8 KB entryOnly (measured 14.63 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: console-application-scene 127.45 KB → 121.6 KB entryOnly (measured 120.36 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: console-trace-scene 87.15 KB → 79.95 KB entryOnly (measured 79.11 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: plan-comparison-section 40.3 KB → 37.95 KB entryOnly (measured 37.57 KB): the budget counts the entry and its static imports and leaves out the lazy Hint of its capability rows (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: logo-wall-section 25.5 KB → 24.65 KB entryOnly (measured 24.37 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: recognition-marquee-section 22.35 KB → 21.5 KB entryOnly (measured 21.24 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: timeline 22.75 KB → 19.6 KB entryOnly (measured 19.37 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: timeline-item 21.7 KB → 18.5 KB entryOnly (measured 18.29 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: timestamp 20.75 KB → 17.55 KB entryOnly (measured 17.36 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: message-thread 38.2 KB → 34.1 KB entryOnly (measured 33.74 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: message-thread-item 35.8 KB → 31.65 KB entryOnly (measured 31.32 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: field 13 KB → 4.05 KB entryOnly (measured 4.00 KB): the budget counts the entry and its static imports and leaves out the lazy Hint (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: field-label 11.3 KB → 2.4 KB entryOnly (measured 2.35 KB): the budget counts the entry and its static imports and leaves out the lazy Hint (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: settings-group 12.3 KB → 3.75 KB entryOnly (measured 3.68 KB): the budget counts the entry and its static imports and leaves out the lazy Hint (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: settings-row 22.5 KB → 12.7 KB entryOnly (measured 12.54 KB): the budget counts the entry and its static imports and leaves out the lazy Hint (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: chat-message-feedback 17.3 KB → 4.95 KB entryOnly (measured 4.90 KB): the budget counts the entry and its static imports and leaves out the Feedback menu it already loads on first open, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: feedback-reason-dialog 38 KB → 30.8 KB entryOnly (measured 30.46 KB): the budget counts the entry and its static imports and leaves out the lazy Hint of its field labels (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: attribute-editor 25.45 KB → 21.55 KB entryOnly (measured 21.31 KB): the budget counts the entry and its static imports and leaves out the lazy Hint of its field labels (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: tag-editor 27.4 KB → 23.4 KB entryOnly (measured 23.15 KB): the budget counts the entry and its static imports and leaves out the lazy Hint of its field labels (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: schema-form 69.3 KB → 66 KB entryOnly (measured 65.31 KB): the budget counts the entry and its static imports and leaves out the lazy Hint of its field labels (this change), as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: log-viewer 44.45 KB → 41.25 KB entryOnly (measured 40.80 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: log-viewer-steps 42.45 KB → 37.3 KB entryOnly (measured 36.93 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: log-viewer-header 18.1 KB → 14.6 KB entryOnly (measured 14.45 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: console-layout 88.1 KB → 87.8 KB entryOnly (measured 86.91 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: app-header-account 14.4 KB → 13.45 KB entryOnly (measured 13.27 KB): the budget counts the entry and its static imports and leaves out the chunks it already loads on demand, as the 74 entryOnly budgets already do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

### Audit-6 wave 2, lead merge

Budget-raise: stats 2.3 KB → 2.35 KB (measured 2.33 KB): the A6-099 unit role (text-big-number-unit) on top of the A6-W6 entry measure.

Budget-raise: feature-scroll-section 21.15 KB → 21.2 KB (measured 21.15 KB): CodeBlock tab hit area and narrow inset (A6-048, A6-117).

Budget-raise: cli-terminal-section 48.05 KB → 48.2 KB (measured 48.17 KB): CodeBlock tab hit area and narrow inset (A6-048, A6-117).

Budget-raise: feature-tabs-section 60.75 KB → 60.85 KB (measured 60.83 KB): CodeBlock tab hit area and narrow inset (A6-048, A6-117) and the A6-118 example labels.

Budget-raise: contact-hub-section 9.85 KB → 9.9 KB (measured 9.86 KB): the channel severity field (A6-111).

Budget-raise: code-block 34.45 KB → 34.5 KB (measured 34.45 KB): the file tab hit area and the narrow-block inset (A6-048, A6-117).

Budget-raise: streaming-response 43.95 KB → 44 KB (measured 43.96 KB): the AI chat inline code chips (A6-229) and the CodeBlock tab hit area (A6-048).

Budget-raise: copy-text 10.8 KB → 10.85 KB (measured 10.81 KB): the wrapLines prop (CopyText wrap handoff).

Budget-raise: chat-message 20.6 KB → 20.8 KB (measured 20.79 KB): inside a Conversation, ChatMessage.Actions renders its row only when it nears the log's view, through one IntersectionObserver (A6-270); on the long-thread block it cuts the mounted nodes on a phone from 895 to 541 and the blocking time by about a third. Shrunk first: a direct observer in place of VueUse's helper saved 0.2 KB.

Budget-raise: chat-message-actions 14.5 KB → 14.7 KB (measured 14.68 KB): the same lazy action row inside a Conversation (A6-270); a direct IntersectionObserver in place of VueUse's helper kept the growth to 0.2 KB.

Budget-raise: data-table 58.7 KB → 59.25 KB (measured 59.19 KB): a roving-row table takes the links and buttons of every row but the active one out of the Tab order once focus enters it, so a table is one Tab stop (audit-6 A6-253); the row sync, its focus listeners and MutationObserver are the growth.

Budget-raise: collection-preferences 33 KB → 33.15 KB (measured 33.10 KB): it renders DataTable and RadioGroup, which grew for the one-Tab-stop table (A6-253) and the new readonly state (A6-146).

Budget-raise: card-list 8.4 KB → 8.5 KB (measured 8.48 KB): it renders RadioGroup, which gained the readonly state (A6-146).

Budget-raise: radio-group-root 3.2 KB → 3.25 KB (measured 3.24 KB): RadioGroup gains readonly (focusable, keeps its selected look, cancels every change), so a saving or locked form reads instead of looking disabled (A6-146).

Budget-raise: radio-group 3.2 KB → 3.3 KB (measured 3.27 KB): the same readonly state as radio-group-root (A6-146).

Budget-raise: radio-group-item 2.35 KB → 2.4 KB (measured 2.37 KB): the item cancels a click while its group is readonly and drops the hover feedback (A6-146).

Budget-raise: doc-prose 4.7 KB → 4.8 KB (measured 4.77 KB): DocProse gives every prose table tabindex 0 after mount and when its content changes, so a wide table scrolls from the keyboard for every consumer (X1-4).

Budget-raise: article-body-section 49.6 KB → 49.7 KB (measured 49.69 KB): it renders DocProse, whose tables are now focusable (X1-4).

Budget-raise: markdown-editor 32.1 KB → 32.6 KB (measured 32.57 KB): its lazy StreamingResponse preview now loads CodeBlock as a nested lazy chunk (audit-6 X2-4), so the bundler moves the modules the editor shares with CodeBlock (Tooltip, the trigger and teleport helpers) out of the entry into their own statically imported chunks; the editor loads the same code in more files. StreamingResponse itself drops 44 KB → 26.85 KB.

Budget-raise: table 9.1 KB → 9.15 KB (measured 9.1 KB): a wide (grow 2 or 3) cell and head cell contain their inline size above a `--size-44` floor, so a long value no longer widens every row (audit-6 X3-3); the two class pairs ride in every entry that renders the table cells.

Budget-raise: table-head-cell 5.55 KB → 5.6 KB (measured 5.55 KB): a wide (grow 2 or 3) head cell contains its inline size above a `--size-44` floor, so a long value no longer widens every row (audit-6 X3-3).

Budget-raise: streaming-response 26.85 KB → 27.4 KB (measured 27.37 KB): CopyButton now loads its Tooltip lazily (the shared `LazyTooltip`), which takes about 5 KB off CopyButton, CodeBlock, CopyText and 25 other entries; StreamingResponse already loads CodeBlock lazily, so the async-component wrapper the two lazy chunks share is hoisted into its entry.

Budget-raise: chat-message 15.35 KB → 15.4 KB (measured 15.38 KB): CopyButton now loads its Tooltip lazily through the shared `LazyTooltip`, which ChatMessage imports from its new home under the tooltip folder; the re-export costs a few bytes.

Budget-raise: chat-message-actions 8.9 KB → 8.95 KB (measured 8.93 KB): CopyButton now loads its Tooltip lazily through the shared `LazyTooltip`, which the actions import from its new home under the tooltip folder; the re-export costs a few bytes.

Budget-raise: markdown-editor 32.6 KB → 32.95 KB (measured 32.91 KB): CopyButton now loads its Tooltip lazily through the shared `LazyTooltip`; MarkdownEditor's toolbar keeps its static Tooltip (a lazy one re-renders the toolbar buttons mid-selection), so it carries both the static Tooltip and the async wrapper.

Budget-raise: css-button 11.1 KB → 11.15 KB (measured 11.12 KB): the theme every app stylesheet carries grew with the audit-6 fixes: the 16px code step and the display code step (A6 lanes L01 and X1), the medium amount step that reads 20px on a phone (W3), and the brand-tinted text selection (L01).

Budget-raise: css-console 25.05 KB → 25.15 KB (measured 25.1 KB): the same audit-6 theme steps as css-button, plus the wide table cell's contained inline size and its `--size-44` floor in the DataTable cells (audit-6 X3-3).

Budget-raise: console-layout-root 86.5 KB → 86.85 KB (measured 86.84 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: doc-layout 75.9 KB → 76.05 KB (measured 76.03 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: browser-frame 10.55 KB → 11 KB (measured 10.95 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: search-trigger 10 KB → 10.3 KB (measured 10.25 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: copy-prompt-button 9.5 KB → 9.8 KB (measured 9.75 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: doc-agent-card 15.5 KB → 15.75 KB (measured 15.74 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: property-filter 37 KB → 37.3 KB (measured 37.29 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: chip 8.1 KB → 8.4 KB (measured 8.37 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: doc-code-group 30.4 KB → 30.8 KB (measured 30.78 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: doc-prompt 8.6 KB → 9.05 KB (measured 9.01 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: doc-page-header 34.25 KB → 34.55 KB (measured 34.51 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: console-application-scene 116.85 KB → 117.25 KB (measured 117.21 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: console-trace-scene 74.7 KB → 75.15 KB (measured 75.11 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: article-body-section 49.7 KB → 50.05 KB (measured 50 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: copy-command-section 5.65 KB → 6.05 KB (measured 6.04 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: site-header-section 60.25 KB → 60.55 KB (measured 60.54 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: competitor-comparison-section 21 KB → 21.2 KB (measured 21.15 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: cli-terminal-section 42 KB → 42.6 KB (measured 42.56 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: feature-tabs-section 54.65 KB → 55.25 KB (measured 55.22 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: timeline 18.4 KB → 18.8 KB (measured 18.77 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: timeline-item 17.35 KB → 17.75 KB (measured 17.72 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: timestamp 16.45 KB → 16.8 KB (measured 16.79 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: message-thread 32.9 KB → 33.3 KB (measured 33.26 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: message-thread-item 30.45 KB → 30.85 KB (measured 30.81 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: subheader 5.9 KB → 6.35 KB (measured 6.31 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: multi-select 31.55 KB → 31.85 KB (measured 31.8 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: code-block 29.95 KB → 30.35 KB (measured 30.34 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: log-viewer-content 24.95 KB → 25.35 KB (measured 25.33 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: trace 35.1 KB → 35.6 KB (measured 35.55 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: artifact-canvas 7.55 KB → 8 KB (measured 7.96 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: artifact-preview 7.15 KB → 7.6 KB (measured 7.58 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: chat-message 15.4 KB → 16.05 KB (measured 16.03 KB): ChatMessageActions loads More, CopyButton and the Tooltip part through defineClientLazy, which renders their face on the server and during hydration and swaps after mount, so the action row hydrates without a mismatch; plus the stable-trigger Tooltip split (see tooltip).

Budget-raise: chat-message-actions 8.95 KB → 9.6 KB (measured 9.57 KB): ChatMessageActions loads More, CopyButton and the Tooltip part through defineClientLazy, which renders their face on the server and during hydration and swaps after mount, so the action row hydrates without a mismatch; plus the stable-trigger Tooltip split (see tooltip).

Budget-raise: prompt-input-tools 18.85 KB → 19.15 KB (measured 19.14 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: attribute-editor 21.55 KB → 21.65 KB (measured 21.61 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: button-group 17.9 KB → 18.2 KB (measured 18.19 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: tag-editor 23.4 KB → 23.5 KB (measured 23.48 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: table-cell-link 19.9 KB → 20.25 KB (measured 20.24 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: table-cell-id 5.45 KB → 5.9 KB (measured 5.86 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: table-cell-time 19.85 KB → 20.2 KB (measured 20.16 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: filter-menu 38 KB → 38.35 KB (measured 38.3 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: filter-menu-chip-group 22.7 KB → 23 KB (measured 22.99 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: copy-button 5.15 KB → 5.55 KB (measured 5.52 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: copy-text 5.65 KB → 6.1 KB (measured 6.06 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: log-viewer 36.5 KB → 36.95 KB (measured 36.92 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: log-viewer-steps 32.55 KB → 32.95 KB (measured 32.93 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: log-viewer-header 9.55 KB → 9.95 KB (measured 9.93 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: table-export-button 9.2 KB → 9.45 KB (measured 9.41 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: table-refresh-button 9.1 KB → 9.35 KB (measured 9.33 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: flow-diagram-bind 17.25 KB → 17.55 KB (measured 17.51 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: theme-switcher 18.5 KB → 18.75 KB (measured 18.71 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: markdown-editor 32.95 KB → 33.25 KB (measured 33.24 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: multi-select-trigger 10.5 KB → 10.8 KB (measured 10.77 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: sidebar 25.5 KB → 25.8 KB (measured 25.76 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: sidebar-root 25.3 KB → 25.6 KB (measured 25.57 KB): it renders Tooltip or the lazy Tooltip (directly or through CopyButton, TableCellLink or ChatMessage): Tooltip split into its trigger and a private TooltipContent part, and the lazy Tooltip now renders the trigger span itself and loads only that part once mounted (defineClientLazy), so server, hydration and first client render produce the same nodes and the button is never remounted (CI fix after the audit-6 lanes, see tooltip).

Budget-raise: tooltip 5.9 KB → 6.25 KB (measured 6.22 KB): Tooltip keeps its trigger span and moves its behaviour and panel into a private TooltipContent part, so the lazy Tooltip can render the same span and load only that part after mount; before, the late swap remounted the slotted button (the manual-copy popover lost its focus target on Escape) and its teleports hydrated out of order (the open Drawer in two blocks claimed a tooltip's anchor). The part carries its own props and mirrors its open state and placement on the trigger.

Budget-raise: doc-markdown 42 KB → 42.25 KB (measured 42.14 KB): ContributionGraph joins the content scenes and the DocMarkdown tags (the content-channels rule), one more lazy loader entry in the shared registry.

Budget-raise: feature-widgets-section 20.7 KB → 20.9 KB (measured 20.79 KB): ContributionGraph joins the content scenes and the DocMarkdown tags (the content-channels rule), one more lazy loader entry in the shared registry.

Budget-raise: feature-tabs-section 55.25 KB → 55.45 KB (measured 55.36 KB): ContributionGraph joins the content scenes and the DocMarkdown tags (the content-channels rule), one more lazy loader entry in the shared registry.

Budget-raise: config-provider 14.6 KB → 14.75 KB (measured 14.66 KB): the ContributionGraph strings (roleDescription, noData, errorTitle, hint, less, more, the day labels) join the locale catalogs.

Budget-raise: locales-pt-BR 13.05 KB → 13.2 KB (measured 13.14 KB): the ContributionGraph strings (roleDescription, noData, errorTitle, hint, less, more, the day labels) join the locale catalogs.

Budget-raise: locales-es 13.15 KB → 13.35 KB (measured 13.26 KB): the ContributionGraph strings (roleDescription, noData, errorTitle, hint, less, more, the day labels) join the locale catalogs.

Budget-raise: contribution-graph 7.2 KB → 7.55 KB (measured 7.49 KB): the profile audit fixes and days that grow to fill the width on a fine pointer. Touch screens get 20 px cells through one size variable, the strip scrolls to the latest weeks, the weekday names stay outside the scroller, the selected day has its own outline, a hidden status text speaks while loading, and the levels scale by the shown period.

## Resizable columns by default (2026-11-25)

Budget-raise: data-table 59.25 KB → 59.4 KB (measured 59.34 KB): every column resizes unless it sets `resizable: false`, and a drag that moved ends with a `column-resize` event (the column id and its width), so an app or `useCollection` can save the width and restore it as the column `width`.

Budget-raise: console-application-scene 117.25 KB → 117.35 KB (measured 117.30 KB): it renders DataTable, which now resizes every column by default and emits `column-resize` when a drag ends (see data-table).

## Calm alerts (2026-11-25, ALERT-1)

Budget-raise: css-button 11.15 KB → 11.2 KB (measured 11.16 KB): the theme every app loads gains the three alert tints (`--success-mask`, `--warning-mask`, `--danger-mask`, light and dark) and the blue.350 step behind the dark `--info-mark`, so an info `Alert` icon reaches Lc 45 while its status dot still reads as blue next to white text.

Budget-raise: css-icons 15.45 KB → 15.5 KB (measured 15.46 KB): the same alert tints and the blue.350 step in the theme stylesheet (see css-button).

## Console type set (2026-11-25, CT-1)

Budget-raise: data-grid 13.85 KB → 13.9 KB (measured 13.86 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: card-list 8.5 KB → 8.55 KB (measured 8.51 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: article-index-section 38.6 KB → 38.65 KB (measured 38.61 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: story-index-section 36.7 KB → 36.75 KB (measured 36.71 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: listing-index-section 43.75 KB → 43.8 KB (measured 43.76 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: chart 27.8 KB → 27.85 KB (measured 27.80 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: chart-root 18.3 KB → 18.35 KB (measured 18.32 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: gauge-chart 11.35 KB → 11.4 KB (measured 11.36 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: log-viewer-content 25.35 KB → 25.4 KB (measured 25.36 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: file-preview 8.3 KB → 8.35 KB (measured 8.31 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: log-viewer-steps 32.95 KB → 33 KB (measured 32.96 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: command-root 22.25 KB → 22.3 KB (measured 22.27 KB): renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: drawer 23.5 KB → 23.55 KB (measured 23.52 KB): its Drawer.Title now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: shortcuts-dialog 27.4 KB → 27.45 KB (measured 27.42 KB): its Dialog.Title now switches to the console type set (CT-1): inside `data-type-set="console"` the title takes its console size (`in-data-[type-set=console]:` utilities), so a console screen never titles above 16px while the docs and the site keep their sizes.

Budget-raise: css-button 11.15 KB → 11.2 KB (measured 11.15 KB over the limit): the theme stylesheet every app imports gains the `text-title-nested` text style (14px semibold), the page title of a deeper console page in the console type set (CT-1).

Budget-raise: css-icons 15.45 KB → 15.5 KB (measured 15.46 KB): the same theme text style `text-title-nested` for the console type set (CT-1).

Budget-raise: css-console 25.15 KB → 25.25 KB (measured 25.17 KB): the console type set (CT-1) adds `text-title-nested` to the theme and the `in-data-[type-set=console]:` title utilities of EmptyState, Dialog.Title and Drawer.Title, so a console screen never titles above 16px.

Budget-raise: bar-list 5.85 KB → 5.9 KB (measured 5.86 KB): it renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` its title takes the console size, so a console screen never titles above 16px.

Budget-raise: video-player 12.8 KB → 12.85 KB (measured 12.80 KB): it renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` its title takes the console size, so a console screen never titles above 16px.

Budget-raise: image-gallery 27.8 KB → 27.85 KB (measured 27.81 KB): it renders EmptyState, which now switches to the console type set (CT-1): inside `data-type-set="console"` its title takes the console size, so a console screen never titles above 16px.

Budget-raise: css-console 25.25 KB → 25.35 KB (measured 25.26 KB after rebasing on the alert tints): the console type set (CT-1) adds `text-title-nested` and the `in-data-[type-set=console]:` title utilities of EmptyState, Dialog.Title and Drawer.Title.

## Model picker favorites and footer (2026-11-25)

Budget-raise: prompt-input-model-picker 16.15 KB → 17.75 KB (measured 17.70 KB): each model row has a star that adds it to the favorites (`v-model:favoriteKeys`), with a lazy Tooltip naming the action, the star at the top of the provider rail filters to the favorites, and the panel takes a `footer` slot for a bar under its columns.

Budget-raise: prompt-input 16.05 KB → 16.25 KB (measured 16.20 KB): the compound attaches the new `PromptInput.AccessPicker` part (the agent's access mode, such as Supervised or Full access) as an async component.

Budget-raise: date-range-picker 58.4 KB → 58.45 KB (measured 58.42 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: property-filter 37.3 KB → 37.4 KB (measured 37.39 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: collection-preferences 33.15 KB → 33.25 KB (measured 33.21 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: console-trace-scene 75.15 KB → 75.2 KB (measured 75.15 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: article-index-section 38.6 KB → 38.75 KB (measured 38.72 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: console-showcase-section 22.35 KB → 22.45 KB (measured 22.42 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: pricing-plans-section 22.3 KB → 22.35 KB (measured 22.31 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: locales-pt-BR 13.05 KB → 13.1 KB (measured 13.06 KB): the pt-BR catalog gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: locales-es 13.15 KB → 13.2 KB (measured 13.18 KB): the es catalog gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: prompt-input-root 12.15 KB → 12.2 KB (measured 12.18 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: prompt-input-attach-button 6.9 KB → 6.95 KB (measured 6.93 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: prompt-input-dictate-button 5.7 KB → 5.8 KB (measured 5.75 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: prompt-input-context-picker 16.35 KB → 16.4 KB (measured 16.38 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: prompt-input-tools 19.15 KB → 19.2 KB (measured 19.19 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: log-viewer 36.95 KB → 37.05 KB (measured 37.01 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

Budget-raise: log-viewer-steps 32.95 KB → 33.1 KB (measured 33.06 KB): the English catalog it bundles gained the model picker favorites strings (Favorites, Add to favorites, Remove from favorites, No favorites yet, Providers) and the access picker's Permissions heading.

## Model picker on phones (2026-11-25)

Budget-raise: prompt-input-model-picker 17.75 KB → 20 KB (measured 19.96 KB): below `md` the picker shows an icon-only trigger that opens a bottom-sheet `Dialog` with provider sections (owner request with phone screenshots). The `Dialog` part loads on first open, but splitting it out moves the modules it shares with the popover into a chunk the entry loads up front (18.04 KB with the dialog stubbed, 19.96 KB with it), and the phone trigger adds 0.3 KB.

## Console type set in the map chart (2026-11-26)

Budget-raise: map-chart 18.7 KB → 18.75 KB (measured 18.70 KB, a few bytes over in CI): it renders EmptyState, which switches to the console type set (CT-1): inside `data-type-set="console"` its title takes the console size (18.66 KB before CT-1).

## Patterns and the AI page in the llms bundle (2026-11-26)

Budget-raise: llms-full.txt 2,600,000 → 2,650,000 bytes (measured 2,600,963): the docs Patterns section (PAT-1) sends agents to the pattern for each job, and the new `/ai` page (HOME-AI-1, `docs/AI.md`) is in the bundle.

## The package rename to Azion UI (2026-11-26)

Budget-raise: @aziontech/ui packed tarball 9,100,000 → 9,150,000 bytes (measured 9,100,127): `migrate v6` gains the package step that moves a 5.x app to the new name (`src/cli/migrate-package.js`, `src/cli/migrations/v6-package.json`, NAME-1). No component entry grows.

## Keyboard-shortcuts switch (2026-11-27, run R1 lane L6, ROADMAP 1.18)

Every shortcut and key hint obeys `ConfigProvider`'s `keyboardShortcuts` (decision KB-2). The switch is a Vue-only module (`use-shortcuts-enabled.ts`, no key parsing), so each entry grows by the few bytes of reading it.

Budget-raise: console-layout-root 86.85 KB → 87.05 KB (measured 87.01 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: doc-layout 76.05 KB → 76.2 KB (measured 76.16 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: search-trigger 10.3 KB → 10.4 KB (measured 10.36 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: property-filter 37.4 KB → 37.55 KB (measured 37.48 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: doc-page-header 34.55 KB → 34.65 KB (measured 34.62 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: console-application-scene 117.35 KB → 117.45 KB (measured 117.39 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: console-trace-scene 75.2 KB → 75.35 KB (measured 75.30 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: article-body-section 50.05 KB → 50.2 KB (measured 50.15 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: site-header-section 60.55 KB → 60.7 KB (measured 60.64 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: save-bar 4.65 KB → 4.75 KB (measured 4.71 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: config-provider 14.75 KB → 14.9 KB (measured 14.87 KB): `ConfigProvider` provides the keyboard-shortcuts switch (`keyboardShortcuts`, `provideShortcutsEnabled`).

Budget-raise: chat-message 16.05 KB → 16.35 KB (measured 16.30 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: chat-message-root 9.05 KB → 9.2 KB (measured 9.15 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: prompt-input-model-picker 20 KB → 20.15 KB (measured 20.08 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: prompt-input-context-picker 16.4 KB → 16.55 KB (measured 16.48 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: prompt-input-tools 19.2 KB → 19.35 KB (measured 19.30 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: button-group 18.2 KB → 18.35 KB (measured 18.30 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: table-cell-actions 12.95 KB → 13.1 KB (measured 13.03 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: split-button 18.15 KB → 18.3 KB (measured 18.24 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: kbd 2.35 KB → 2.5 KB (measured 2.44 KB): `Kbd` reads the keyboard-shortcuts switch (`useShortcutsEnabled`) and renders nothing while it is off.

Budget-raise: table-search 5.2 KB → 5.3 KB (measured 5.26 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: flow-diagram-bind 17.55 KB → 17.7 KB (measured 17.63 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: toast 12.1 KB → 12.25 KB (measured 12.20 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: toast-root 11.8 KB → 11.95 KB (measured 11.92 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: markdown-editor 33.25 KB → 33.45 KB (measured 33.39 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: context-menu 13.3 KB → 13.45 KB (measured 13.41 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: context-menu-root 8.1 KB → 8.15 KB (measured 8.12 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: dropdown-menu 14.5 KB → 14.65 KB (measured 14.59 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: dropdown-menu-root 8 KB → 8.1 KB (measured 8.06 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: dropdown-menu-item 3.9 KB → 4.05 KB (measured 3.98 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: sidebar 25.8 KB → 25.9 KB (measured 25.86 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: sidebar-root 25.6 KB → 25.7 KB (measured 25.67 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: breadcrumb 28.25 KB → 28.35 KB (measured 28.32 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: breadcrumb-root 28.2 KB → 28.35 KB (measured 28.29 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: command 29.45 KB → 29.6 KB (measured 29.57 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: command-root 22.3 KB → 22.45 KB (measured 22.38 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: command-input 7.65 KB → 7.75 KB (measured 7.72 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: command-item 4.95 KB → 5.1 KB (measured 5.03 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

Budget-raise: use-shortcuts 2.5 KB → 2.6 KB (measured 2.57 KB): `useShortcuts` wraps every registration with the keyboard-shortcuts switch and re-exports `useShortcutsEnabled`.

Budget-raise: shortcuts-dialog 27.45 KB → 27.6 KB (measured 27.54 KB): its key hints (`Kbd`) or its shortcut listener now read the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2).

## AI chat against ChatGPT (2026-11-27, run R1 lane L8)

Budget-raise: streaming-response 27.4 KB → 27.65 KB (measured 27.54 KB): each new word of the block that is streaming fades in (R1-L8-3), so the inline renderer splits its text into word spans while it streams.
Budget-raise: agent-question 12.35 KB → 12.45 KB (measured 12.37 KB): its heading uses the same inline renderer, which gained the word-reveal path (R1-L8-3).
Budget-raise: conversation 7.5 KB → 7.65 KB (measured 7.54 KB): the scroll-to-latest button fades in and out through a Vue `Transition` (R1-L8-2), which pulls Vue's transition runtime into the entry.

## ScrollArea leaves a field's keys alone (2026-11-27, run R1 lane L4, roadmap 1.13)

Budget-raise: panel-body 13.9 KB → 13.95 KB (measured 13.90 KB, a few bytes over): `ScrollArea`, which the panel body scrolls in, now scrolls on the arrow, `Home`, `End` and page keys only when the viewport itself has focus, so a field inside a dialog or drawer body keeps its own keys (UI SDK comparison, `docs/reviews/ui-sdk-behavior.md`).

Budget-raise: drawer-body 13.9 KB → 13.95 KB (measured 13.90 KB): the same `panel-body.vue` file and the same `ScrollArea` change as `panel-body`.

## Keyboard and focus fixes from the UI SDK comparison (2026-11-27, run R1 lane L4, roadmap 1.13)

Each entry below grew by the behaviour fixes of `docs/reviews/ui-sdk-behavior.md` that it imports; every limit is the measured size plus about 0.05 KB.

Budget-raise: accordion 3.4 KB → 3.5 KB (measured 3.44 KB, 3.35 KB before): a closing accordion panel returns focus to its trigger (UI SDK comparison, roadmap 1.13).

Budget-raise: accordion-content 1.4 KB → 1.6 KB (measured 1.51 KB, 1.40 KB before): a closing accordion panel returns focus to its trigger (UI SDK comparison, roadmap 1.13).

Budget-raise: article-body-section 50.05 KB → 50.25 KB (measured 50.16 KB, 50.02 KB before): submenus get typeahead and move on with `Tab`; `Tooltip` closes when its trigger is pressed; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: article-index-section 38.75 KB → 38.85 KB (measured 38.78 KB, 38.72 KB before): `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; list typeahead cycles on a repeated letter (UI SDK comparison, roadmap 1.13).

Budget-raise: audio-player 10.6 KB → 10.75 KB (measured 10.69 KB, 10.57 KB before): `PageUp`/`PageDown` and `Shift`+arrow move ten steps (UI SDK comparison, roadmap 1.13).

Budget-raise: breadcrumb 28.25 KB → 28.35 KB (measured 28.28 KB, 28.22 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: breadcrumb-root 28.2 KB → 28.3 KB (measured 28.24 KB, 28.19 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: button-group 18.2 KB → 18.35 KB (measured 18.26 KB, 18.19 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: card-carousel-section 9.4 KB → 9.5 KB (measured 9.45 KB, 9.36 KB before): slides out of view become `inert` (UI SDK comparison, roadmap 1.13).

Budget-raise: carousel 6.75 KB → 6.85 KB (measured 6.80 KB, 6.71 KB before): slides out of view become `inert` (UI SDK comparison, roadmap 1.13).

Budget-raise: carousel-root 4 KB → 4.1 KB (measured 4.04 KB, 3.95 KB before): slides out of view become `inert` (UI SDK comparison, roadmap 1.13).

Budget-raise: chip 8.4 KB → 8.5 KB (measured 8.41 KB, 8.37 KB before): `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: citation 9.85 KB → 10.15 KB (measured 10.10 KB, 9.73 KB before): `HoverCard` joins the overlay layer stack, so `Escape` inside a dialog closes only the card (UI SDK comparison, roadmap 1.13).

Budget-raise: command 29.45 KB → 29.6 KB (measured 29.51 KB, 29.44 KB before): an alert dialog ignores backdrop presses; `Dialog` and `Drawer` ignore `Escape` while an input method composes; `Command` clears typed text on the first `Escape` (UI SDK comparison, roadmap 1.13).

Budget-raise: command-root 22.3 KB → 22.4 KB (measured 22.33 KB, 22.27 KB before): an alert dialog ignores backdrop presses; `Dialog` and `Drawer` ignore `Escape` while an input method composes; `Command` clears typed text on the first `Escape` (UI SDK comparison, roadmap 1.13).

Budget-raise: console-layout-root 86.85 KB → 87 KB (measured 86.94 KB, 86.82 KB before): submenus get typeahead and move on with `Tab`; an alert dialog ignores backdrop presses; `Dialog` and `Drawer` ignore `Escape` while an input method composes; `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; menus scroll the item they move to into view; `Command` clears typed text on the first `Escape` (UI SDK comparison, roadmap 1.13).

Budget-raise: console-trace-scene 75.2 KB → 75.3 KB (measured 75.24 KB, 75.18 KB before): `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: context-menu 13.3 KB → 13.4 KB (measured 13.35 KB, 13.29 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: data-table-pagination 5.6 KB → 5.85 KB (measured 5.76 KB, 5.59 KB before): arrow paging keeps focus on the current page; Previous and Next stay focusable at the ends (UI SDK comparison, roadmap 1.13).

Budget-raise: date-range-picker 58.45 KB → 58.75 KB (measured 58.70 KB, 58.37 KB before): `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; the calendar keeps the day on `PageUp`/`PageDown` and stops at `min`/`max`; `Home`/`End` and the ten-step large step; list typeahead cycles on a repeated letter (UI SDK comparison, roadmap 1.13).

Budget-raise: dialog 23.35 KB → 23.45 KB (measured 23.36 KB, 23.33 KB before): an alert dialog ignores backdrop presses; `ScrollArea` leaves the keys of a field inside it to the field; `Dialog` and `Drawer` ignore `Escape` while an input method composes (UI SDK comparison, roadmap 1.13).

Budget-raise: doc-accordion-group 4.05 KB → 4.2 KB (measured 4.12 KB, 4.04 KB before): a closing accordion panel returns focus to its trigger (UI SDK comparison, roadmap 1.13).

Budget-raise: doc-agent-card 15.75 KB → 15.85 KB (measured 15.79 KB, 15.74 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: doc-layout 76.05 KB → 76.25 KB (measured 76.17 KB, 75.99 KB before): an alert dialog ignores backdrop presses; `Dialog` and `Drawer` ignore `Escape` while an input method composes; `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; the panel closes when focus leaves the menu; `Command` clears typed text on the first `Escape` (UI SDK comparison, roadmap 1.13).

Budget-raise: doc-markdown 42.25 KB → 42.6 KB (measured 42.52 KB, 42.06 KB before): `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; submenus get typeahead and move on with `Tab`; a closing accordion panel returns focus to its trigger; `Home`/`End` and the ten-step large step; `HoverCard` joins the overlay layer stack, so `Escape` inside a dialog closes only the card; list typeahead cycles on a repeated letter; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed; the calendar keeps the day on `PageUp`/`PageDown` and stops at `min`/`max`; slides out of view become `inert`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: doc-page-header 34.55 KB → 34.65 KB (measured 34.60 KB, 34.51 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: dropdown-menu 14.5 KB → 14.6 KB (measured 14.54 KB, 14.48 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: dropdown-menu-sub-content 5.4 KB → 5.95 KB (measured 5.90 KB, 5.35 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: faq 4.8 KB → 4.95 KB (measured 4.88 KB, 4.79 KB before): a closing accordion panel returns focus to its trigger (UI SDK comparison, roadmap 1.13).

Budget-raise: faq-section 8.5 KB → 8.65 KB (measured 8.55 KB, 8.47 KB before): a closing accordion panel returns focus to its trigger (UI SDK comparison, roadmap 1.13).

Budget-raise: filter-menu 38.35 KB → 38.55 KB (measured 38.46 KB, 38.29 KB before): `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; the calendar keeps the day on `PageUp`/`PageDown` and stops at `min`/`max`; `Home`/`End` and the ten-step large step; list typeahead cycles on a repeated letter; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: filter-menu-chip-group 23 KB → 23.1 KB (measured 23.03 KB, 22.99 KB before): `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: filter-menu-root 34 KB → 34.2 KB (measured 34.11 KB, 33.98 KB before): `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; the calendar keeps the day on `PageUp`/`PageDown` and stops at `min`/`max`; `Home`/`End` and the ten-step large step; list typeahead cycles on a repeated letter; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: flow-diagram-bind 17.55 KB → 17.65 KB (measured 17.57 KB, 17.51 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: hint 10.8 KB → 10.95 KB (measured 10.88 KB, 10.77 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: hover-card 5.9 KB → 6.25 KB (measured 6.20 KB, 5.81 KB before): `HoverCard` joins the overlay layer stack, so `Escape` inside a dialog closes only the card (UI SDK comparison, roadmap 1.13).

Budget-raise: hover-card-root 4.4 KB → 4.9 KB (measured 4.83 KB, 4.39 KB before): `HoverCard` joins the overlay layer stack, so `Escape` inside a dialog closes only the card (UI SDK comparison, roadmap 1.13).

Budget-raise: log-viewer 37.05 KB → 37.25 KB (measured 37.17 KB, 37.05 KB before): `Tooltip` closes when its trigger is pressed; a closing accordion panel returns focus to its trigger; `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: log-viewer-steps 33.1 KB → 33.25 KB (measured 33.17 KB, 33.07 KB before): `Tooltip` closes when its trigger is pressed; a closing accordion panel returns focus to its trigger; `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: message-thread 33.3 KB → 33.45 KB (measured 33.39 KB, 33.26 KB before): `Tooltip` closes when its trigger is pressed; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: message-thread-item 30.85 KB → 31 KB (measured 30.94 KB, 30.81 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: multi-select 31.85 KB → 31.95 KB (measured 31.88 KB, 31.80 KB before): `ScrollArea` leaves the keys of a field inside it to the field; `Tooltip` closes when its trigger is pressed; list typeahead cycles on a repeated letter (UI SDK comparison, roadmap 1.13).

Budget-raise: navigation-menu 26.95 KB → 27.05 KB (measured 26.99 KB, 26.90 KB before): the panel closes when focus leaves the menu (UI SDK comparison, roadmap 1.13).

Budget-raise: navigation-menu-root 16.05 KB → 16.25 KB (measured 16.17 KB, 16.00 KB before): the panel closes when focus leaves the menu (UI SDK comparison, roadmap 1.13).

Budget-raise: number-input 3.95 KB → 4.15 KB (measured 4.10 KB, 3.92 KB before): `Home`/`End` and the ten-step large step (UI SDK comparison, roadmap 1.13).

Budget-raise: pagination-root 4.8 KB → 4.95 KB (measured 4.90 KB, 4.73 KB before): Previous and Next stay focusable at the ends; arrow paging keeps focus on the current page (UI SDK comparison, roadmap 1.13).

Budget-raise: popover 11.5 KB → 11.65 KB (measured 11.58 KB, 11.46 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: popover-root 5.25 KB → 5.4 KB (measured 5.35 KB, 5.23 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: prompt-input-model-picker 20 KB → 20.2 KB (measured 20.12 KB, 19.96 KB before): an alert dialog ignores backdrop presses; `Dialog` and `Drawer` ignore `Escape` while an input method composes; `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; modified arrows are left to the browser; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: prompt-input-tools 19.2 KB → 19.35 KB (measured 19.26 KB, 19.19 KB before): `Tooltip` closes when its trigger is pressed; menus scroll the item they move to into view; submenus get typeahead and move on with `Tab` (UI SDK comparison, roadmap 1.13).

Budget-raise: property-filter 37.4 KB → 37.5 KB (measured 37.42 KB, 37.37 KB before): modified arrows are left to the browser; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: resizable 4.2 KB → 4.3 KB (measured 4.21 KB, 4.17 KB before): a disabled handle leaves the tab order and `Shift`+arrow takes ten steps (UI SDK comparison, roadmap 1.13).

Budget-raise: resizable-handle 3.2 KB → 3.3 KB (measured 3.21 KB, 3.18 KB before): a disabled handle leaves the tab order and `Shift`+arrow takes ten steps (UI SDK comparison, roadmap 1.13).

Budget-raise: site-header-section 60.55 KB → 60.7 KB (measured 60.65 KB, 60.48 KB before): `Dialog` and `Drawer` ignore `Escape` while an input method composes; `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; the panel closes when focus leaves the menu (UI SDK comparison, roadmap 1.13).

Budget-raise: slider 3.05 KB → 3.2 KB (measured 3.14 KB, 3.01 KB before): `PageUp`/`PageDown` and `Shift`+arrow move ten steps (UI SDK comparison, roadmap 1.13).

Budget-raise: split-button 18.15 KB → 18.25 KB (measured 18.19 KB, 18.14 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: streaming-response 27.4 KB → 27.9 KB (measured 27.84 KB, 27.39 KB before): `Tooltip` closes when its trigger is pressed; `ScrollArea` leaves the keys of a field inside it to the field; `HoverCard` joins the overlay layer stack, so `Escape` inside a dialog closes only the card; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: table-cell-actions 12.95 KB → 13.05 KB (measured 12.97 KB, 12.94 KB before): submenus get typeahead and move on with `Tab`; menus scroll the item they move to into view (UI SDK comparison, roadmap 1.13).

Budget-raise: table-cell-link 20.25 KB → 20.35 KB (measured 20.28 KB, 20.15 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: table-refresh-button 9.35 KB → 9.45 KB (measured 9.36 KB, 9.33 KB before): `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: timeline 18.8 KB → 18.95 KB (measured 18.90 KB, 18.77 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: timeline-item 17.75 KB → 17.95 KB (measured 17.85 KB, 17.72 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: timestamp 16.8 KB → 17 KB (measured 16.93 KB, 16.79 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: toast 12.1 KB → 12.25 KB (measured 12.18 KB, 12.06 KB before): toast focus moves to the next toast and `Alt+T` toggles back (UI SDK comparison, roadmap 1.13).

Budget-raise: toast-root 11.8 KB → 11.95 KB (measured 11.89 KB, 11.78 KB before): toast focus moves to the next toast and `Alt+T` toggles back (UI SDK comparison, roadmap 1.13).

Budget-raise: toggle-group 14.5 KB → 14.6 KB (measured 14.51 KB, 14.48 KB before): modified arrows are left to the browser (UI SDK comparison, roadmap 1.13).

Budget-raise: tooltip 6.25 KB → 6.35 KB (measured 6.26 KB, 6.22 KB before): `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: trace 35.6 KB → 35.7 KB (measured 35.61 KB, 35.60 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; modified arrows are left to the browser; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: tutorial-panel-hotspot 14.3 KB → 14.4 KB (measured 14.34 KB, 14.23 KB before): `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn` (UI SDK comparison, roadmap 1.13).

Budget-raise: video-player 12.85 KB → 13 KB (measured 12.94 KB, 12.81 KB before): `PageUp`/`PageDown` and `Shift`+arrow move ten steps (UI SDK comparison, roadmap 1.13).

Budget-raise: app-layout 24.6 KB → 24.7 KB (measured 24.60 KB, 24.59 KB before): `Dialog` and `Drawer` ignore `Escape` while an input method composes (UI SDK comparison, roadmap 1.13).

Budget-raise: code-block 30.35 KB → 30.4 KB (measured 30.35 KB, 30.34 KB before): `ScrollArea` leaves the keys of a field inside it to the field; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: dialog-body 13.9 KB → 13.95 KB (measured 13.90 KB, 13.89 KB before): `ScrollArea` leaves the keys of a field inside it to the field (UI SDK comparison, roadmap 1.13).

Budget-raise: dialog-content 18.2 KB → 18.25 KB (measured 18.20 KB, 18.19 KB before): `Dialog` and `Drawer` ignore `Escape` while an input method composes; an alert dialog ignores backdrop presses (UI SDK comparison, roadmap 1.13).

Budget-raise: multi-select-trigger 10.8 KB → 10.9 KB (measured 10.80 KB, 10.77 KB before): list typeahead cycles on a repeated letter; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: prompt-input-access-picker 26 KB → 26.05 KB (measured 26.00 KB, 25.88 KB before): modified arrows are left to the browser; `Popover` ignores `Escape` while an input method composes and finds its controls with the shared `tabbableIn`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

Budget-raise: prompt-input-context-picker 16.4 KB → 16.45 KB (measured 16.40 KB, 16.38 KB before): menus scroll the item they move to into view; submenus get typeahead and move on with `Tab`; `Tooltip` closes when its trigger is pressed (UI SDK comparison, roadmap 1.13).

## Shortcuts switch and keyboard fixes together (2026-11-27, run R1 lanes L4 and L6)

Budget-raise: console-layout-root 87.05 KB → 87.15 KB (measured 87.12 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: doc-layout 76.25 KB → 76.4 KB (measured 76.36 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: search-trigger 10.4 KB → 10.45 KB (measured 10.40 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: doc-page-header 34.65 KB → 34.75 KB (measured 34.70 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: console-trace-scene 75.35 KB → 75.4 KB (measured 75.36 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: article-body-section 50.25 KB → 50.3 KB (measured 50.28 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: site-header-section 60.7 KB → 60.85 KB (measured 60.83 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: prompt-input-model-picker 20.2 KB → 20.3 KB (measured 20.27 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: prompt-input-tools 19.35 KB → 19.4 KB (measured 19.38 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: streaming-response 27.9 KB → 28 KB (measured 27.97 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: button-group 18.35 KB → 18.4 KB (measured 18.35 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: toast 12.25 KB → 12.35 KB (measured 12.33 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: toast-root 11.95 KB → 12.1 KB (measured 12.07 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: context-menu 13.45 KB → 13.5 KB (measured 13.49 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: breadcrumb 28.35 KB → 28.4 KB (measured 28.37 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

Budget-raise: command 29.6 KB → 29.65 KB (measured 29.64 KB): both the keyboard-shortcuts switch (`useShortcutsEnabled`, KB-2, lane L6) and the UI SDK keyboard fixes (focus return, typeahead, Escape and modifier-key handling, lane L4) land in this entry; each lane budgeted only its own part.

## Missing or failed data, run R1 lane L7 (2026-11-27)

Budget-raise: article-index-section 38.75 KB → 38.85 KB (measured 38.80 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: bar-list 5.9 KB → 9.35 KB (measured 9.27 KB): the failed load draws the gray list placeholder with a danger label and a Try again `Button` (R1-L7-1, roadmap 1.11); the Button is the new weight.

Budget-raise: card-list 8.55 KB → 11.3 KB (measured 11.26 KB): the new failed state: `EmptyState` with `severity="danger"` and a Try again `Button` (R1-L7-3, roadmap 1.11).

Budget-raise: chart-tooltip 3.1 KB → 3.2 KB (measured 3.12 KB): the chart family's shared parts gain the failed-state strings (`chart.loadError`, `chart.retry`) in the locale catalog (R1-L7-1).

Budget-raise: cli-terminal-section 42.6 KB → 43.45 KB (measured 43.37 KB): it renders a `FlowDiagram`, which gained the failed state switch and the stable state height (R1-L7-3).

Budget-raise: config-provider 14.75 KB → 14.9 KB (measured 14.84 KB): the locale catalog gained the 1.11 failed, retry and no-match strings of the chart family, DataTable, CardList, Tree, Trace, LogViewer, Timeline, FlowDiagram and ConversationHistory (R1-L7-1, R1-L7-3).

Budget-raise: console-application-scene 117.35 KB → 117.8 KB (measured 117.72 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: console-layout-root 86.85 KB → 86.9 KB (measured 86.86 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: console-trace-scene 75.2 KB → 76.6 KB (measured 76.53 KB): it renders `Trace`, which gained the `error` prop and its failed state (R1-L7-3).

Budget-raise: contribution-graph 7.55 KB → 11.15 KB (measured 11.07 KB): the empty and failed states draw the gray grid placeholder with a danger label and a Try again `Button` instead of `EmptyState` (R1-L7-1, roadmap 1.11).

Budget-raise: conversation-history 17.9 KB → 19.8 KB (measured 19.74 KB): the new failed state (a danger line with a Try again `Button`) and the no-match status line (R1-L7-3, roadmap 1.11).

Budget-raise: data-grid 13.9 KB → 14 KB (measured 13.96 KB): it shares DataTable's table parts and the `table` locale group, which gained the failed and no-match strings (R1-L7-3).

Budget-raise: data-table 59.4 KB → 61.55 KB (measured 61.51 KB): the default failed state is a danger `EmptyState` with a Try again `Button` on `refresh`, and a new No matching rows state with Clear filters (R1-L7-3, roadmap 1.11).

Budget-raise: file-preview 8.35 KB → 8.5 KB (measured 8.43 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: flow-diagram 22.25 KB → 23.1 KB (measured 23.03 KB): the new `error` prop and its failed state, loaded as one lazy part (`parts/flow-diagram-error.vue`), plus the stable state height (R1-L7-3, roadmap 1.11).

Budget-raise: flow-diagram-root 19.95 KB → 20.45 KB (measured 20.40 KB): the new `error` prop and its failed state, loaded as one lazy part, plus the stable state height (R1-L7-3, roadmap 1.11).

Budget-raise: hero-section 13.8 KB → 14.5 KB (measured 14.46 KB): its topology is a `FlowDiagram`, which gained the failed state switch and the stable state height (R1-L7-3); the failed state itself loads lazily.

Budget-raise: image-gallery 27.85 KB → 27.95 KB (measured 27.91 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: listing-index-section 43.8 KB → 43.9 KB (measured 43.82 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: locales-es 13.35 KB → 13.5 KB (measured 13.42 KB): the locale catalog gained the 1.11 failed, retry and no-match strings of the chart family, DataTable, CardList, Tree, Trace, LogViewer, Timeline, FlowDiagram and ConversationHistory (R1-L7-1, R1-L7-3).

Budget-raise: locales-pt-BR 13.2 KB → 13.35 KB (measured 13.31 KB): the locale catalog gained the 1.11 failed, retry and no-match strings of the chart family, DataTable, CardList, Tree, Trace, LogViewer, Timeline, FlowDiagram and ConversationHistory (R1-L7-1, R1-L7-3).

Budget-raise: log-viewer-header 9.95 KB → 10.05 KB (measured 9.97 KB): `LogViewer` gained `retry` in its context and the failed-state strings (R1-L7-3, roadmap 1.11).

Budget-raise: shortcuts-dialog 27.45 KB → 27.55 KB (measured 27.51 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: story-index-section 36.75 KB → 36.85 KB (measured 36.80 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: timeline 18.8 KB → 19.8 KB (measured 19.72 KB): the new empty and failed states (`EmptyState` and a Try again `Button`, loaded lazily) (R1-L7-3, roadmap 1.11).

Budget-raise: timeline-root 2.25 KB → 2.8 KB (measured 2.74 KB): now `entryOnly` (it loads the empty and failed states as lazy chunks); the entry grows by the state switch and the new strings (R1-L7-3).

Budget-raise: trace 35.6 KB → 36 KB (measured 35.96 KB): the new `error` prop: a danger `EmptyState` with a Try again `Button` in place of the spans (R1-L7-3, roadmap 1.11).

Budget-raise: tracker 6.6 KB → 9.65 KB (measured 9.61 KB): the error banner gains a Try again `Button` (link variant) and the empty strip a gray ghost (R1-L7-1, roadmap 1.11).

Budget-raise: transfer-list 8.1 KB → 8.25 KB (measured 8.19 KB): it renders `EmptyState`, which gained `severity` for failed loads (R1-L7-3).

Budget-raise: tree 11.1 KB → 13.95 KB (measured 13.90 KB): the new failed state: `EmptyState` with `severity="danger"` and a Try again `Button` (R1-L7-3, roadmap 1.11).

Budget-raise: tutorial-panel 10.4 KB → 10.5 KB (measured 10.42 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: tutorial-panel-root 9.6 KB → 9.7 KB (measured 9.64 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: video-player 12.85 KB → 12.95 KB (measured 12.89 KB): the shared `en` catalog and `EmptyState` grew by the 1.11 load-state strings and `EmptyState` `severity` (R1-L7-3); this entry renders one of them.

Budget-raise: package unpacked 36,400,000 → 36,550,000 bytes (measured 36,404,350 before the last fixes): the 1.11 load states — the shared chart placeholder, the failed and no-match states with their examples, the new block variants and their catalog and llms pages (R1-L7-1, R1-L7-3).

Budget-raise: trace 36 KB → 36.25 KB (measured 36.20 KB): its failed state is the shared `EmptyStateError` part (EmptyState with the Try again `Button`, R1-L7-3); importing it statically costs less than the async wrapper (36.47 KB).

## Load states with the keyboard work (2026-11-27, run R1 lane L7 with L4 and L6)

Budget-raise: console-layout-root 87.15 KB → 87.2 KB (measured 87.16 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: console-application-scene 117.8 KB → 117.9 KB (measured 117.89 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: article-index-section 38.85 KB → 38.9 KB (measured 38.85 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: timeline 19.8 KB → 19.9 KB (measured 19.88 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: config-provider 14.9 KB → 15.05 KB (measured 15.00 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: video-player 13 KB → 13.05 KB (measured 13.03 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: flow-diagram-bind 17.7 KB → 17.75 KB (measured 17.72 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

Budget-raise: shortcuts-dialog 27.6 KB → 27.65 KB (measured 27.63 KB): the load states of lane L7 (a failed-load placeholder and its "Try again" action, `EmptyState` `severity="danger"`) land together with the keyboard-shortcuts switch (lane L6) or the UI SDK keyboard fixes (lane L4) in this entry; each lane budgeted only its own part.

## Code quality 3.5, 3.6 and 3.10 in the marketing sections (2026-11-27, run R1 lane W2-site)

Shrinking was tried first (sharing the window guard in MediaScroll made it larger under gzip); each entry below grows by the extension point CODE_QUALITY.md 3.5 adds to every exported component, a `data-slot="<own name>"` attribute on its root and on the marketing parts it renders.

Budget-raise: media-scroll 5.85 KB → 5.95 KB (measured 5.89 KB): its root carries `data-slot="media-scroll"` (3.5), and its actions slot check moved to the shared `hasRenderedContent` (3.6), which handles text and array children its private copy skipped.
Budget-raise: faq 4.8 KB → 4.85 KB (measured 4.80 KB, a few bytes over): `data-slot="faq"` on its root (3.5).
Budget-raise: hero-section 13.8 KB → 13.85 KB (measured 13.81 KB): `data-slot` on its root and on the `HeroTitle` it renders (3.5).
Budget-raise: client-mosaic-section 8.8 KB → 8.85 KB (measured 8.80 KB, a few bytes over): `data-slot="client-mosaic-section"` on its root (3.5).
Budget-raise: client-story-columns-section 9.5 KB → 9.55 KB (measured 9.51 KB): `data-slot` on its root and its `LogoWall` (3.5), and its default layout renders `ul` and `li` in place of `role="list"` and `role="listitem"` (3.10).
Budget-raise: platform-directory-section 5 KB → 5.05 KB (measured 5.01 KB): `data-slot` on its root and on the `LinkDirectory` column and item parts it renders (3.5).
Budget-raise: subject-grid-section 8.95 KB → 9 KB (measured 8.97 KB): `data-slot` on its root and on the `CallToAction` it renders (3.5).

## Package-wide budgets after run R1 (2026-11-27)

`llms-full.txt` 2,650,000 → 2,700,000 bytes (measured 2,659,368) and the packed tarball 9,200,000 → 9,300,000 bytes (measured 9,225,303): run R1 documents five new features in every component page they touch (the keyboard-shortcuts switch, the load states with "Try again", the WAI-ARIA pattern line in each spec, the UI SDK keyboard maps, and the page check for agents), and ships the `page-check` module and the new examples.

## Content and docs code quality, run R1 lane W2 (2026-11-27)

Budget-raise: accordion-root 1.25 KB → 1.45 KB (measured 1.44 KB): the same registry and `openByDefault` in the root (R1-W2CD-6).

Budget-raise: doc-prose 4.8 KB → 5 KB (measured 4.95 KB): the copy result speaks through the shared `useAnnouncer` instead of a teleported live region (CODE_QUALITY 3.8, R1-W2CD-8).

Budget-raise: doc-card 2.5 KB → 2.55 KB (measured 2.50 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: doc-accordion 0.5 KB → 3 KB (measured 2.95 KB): inside a `DocAccordionGroup` it now renders its own Accordion entry (AccordionItem, AccordionTrigger, AccordionContent) instead of the group reading its slot vnodes (CODE_QUALITY 3.6, R1-W2CD-5); `doc-accordion-group` falls from 4.05 KB to 1.7 KB in the same change, so a docs page that uses both loads less.

Budget-raise: doc-heading 1.2 KB → 1.25 KB (measured 1.20 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: faq 4.8 KB → 5.05 KB (measured 5.04 KB): it renders Accordion, which now registers items through `useItemRegistry` and seeds default-open entries (R1-W2CD-6).

Budget-raise: network-map 7.1 KB → 7.15 KB (measured 7.10 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: console-trace-scene 75.2 KB → 75.25 KB (measured 75.21 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: hero-section 13.8 KB → 13.85 KB (measured 13.82 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: media-split-section 18 KB → 18.05 KB (measured 18.01 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: client-mosaic-section 8.8 KB → 8.85 KB (measured 8.81 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: client-story-columns-section 9.5 KB → 9.55 KB (measured 9.50 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: platform-directory-section 5 KB → 5.05 KB (measured 5.00 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: subject-grid-section 8.95 KB → 9 KB (measured 8.96 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: media-split-stack-section 18.35 KB → 18.4 KB (measured 18.35 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: faq-section 8.5 KB → 8.75 KB (measured 8.71 KB): it renders Faq over Accordion, which now registers items through `useItemRegistry` (R1-W2CD-6).

Budget-raise: listing-table-section 26.8 KB → 26.85 KB (measured 26.82 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: timestamp 16.8 KB → 16.85 KB (measured 16.80 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: trace 35.6 KB → 35.65 KB (measured 35.60 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: filter-menu-chip-group 23 KB → 23.05 KB (measured 23.00 KB): the content components it renders carry `data-slot` on their roots (CODE_QUALITY 3.5, R1-W2CD-3).

Budget-raise: accordion 3.4 KB → 3.6 KB (measured 3.58 KB): items register through the shared `useItemRegistry` and the context gains `openByDefault`, which seeds the default-open entries of `DocAccordion` (R1-W2CD-5, R1-W2CD-6).

Budget-raise: accordion-content 1.4 KB → 1.45 KB (measured 1.41 KB): `data-slot="accordion-content"` on its root (CODE_QUALITY 3.5).

Budget-raise: log-viewer 37.05 KB → 37.3 KB (measured 37.27 KB): its steps view renders Accordion, which now registers items through `useItemRegistry` and seeds default-open entries (R1-W2CD-6).

Budget-raise: log-viewer-steps 33.1 KB → 33.35 KB (measured 33.31 KB): its steps view renders Accordion, which now registers items through `useItemRegistry` and seeds default-open entries (R1-W2CD-6).

Budget-lower: doc-accordion-group 4.05 KB → 1.7 KB (measured 1.66 KB): its entries render themselves (R1-W2CD-5).

## Content data-slot with the keyboard and load work (2026-11-27, run R1 wave 2 content-docs)

Budget-raise: doc-accordion 3 KB → 3.1 KB (measured 3.06 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: media-split 5.65 KB → 5.7 KB (measured 5.65 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: faq 5.05 KB → 5.15 KB (measured 5.13 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-application-scene 117.9 KB → 117.95 KB (measured 117.91 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: story-index-section 36.85 KB → 36.9 KB (measured 36.85 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-showcase-section 22.45 KB → 22.5 KB (measured 22.46 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: site-header-section 60.85 KB → 60.9 KB (measured 60.86 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: competitor-comparison-section 21.2 KB → 21.25 KB (measured 21.22 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: pricing-plans-section 22.35 KB → 22.4 KB (measured 22.36 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: feature-tiles-section 6.55 KB → 6.6 KB (measured 6.56 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: network-section 28.25 KB → 28.3 KB (measured 28.26 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: stats-section 5.1 KB → 5.15 KB (measured 5.10 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: investor-marks-section 5.1 KB → 5.15 KB (measured 5.10 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: feature-tabs-section 55.45 KB → 55.5 KB (measured 55.46 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: faq-section 8.75 KB → 8.85 KB (measured 8.80 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: closing-call-to-action-section 9.9 KB → 9.95 KB (measured 9.90 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: table-cell-time 20.2 KB → 20.25 KB (measured 20.20 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: table-cell-tags 17 KB → 17.05 KB (measured 17.00 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

Budget-raise: accordion 3.6 KB → 3.7 KB (measured 3.68 KB): the content-docs lane's `data-slot` root marker, announcer and registry changes (R1-W2CD) land together with the lane L4, L6 or L7 changes this entry imports; each lane budgeted only its own part.

## DataTable column floors and the lazy range calendar (2026-11-27, run R1)

Budget-raise: data-table 59.4 KB → 59.9 KB (measured 59.83 KB): a flexible column is never narrower than its header label, and the table keeps each column's loaded width while it reloads, errors or empties (A5P3-043, -139, -143), so a header label no longer truncates at 390px with no rows and a refresh no longer reflows the columns.

date-range-picker drops from 58.45 KB to 56.4 KB (measured 56.29 KB, now `entryOnly`): the calendar grid and the date fields load the first time the panel opens, as DatePicker's do (A5-FU-B2-3). Counted with its lazy chunks the entry was 64.12 KB, over its budget.

## Lane L9 finish pass (2026-11-27, run R1)

SitePage shrank back under its 10.6 KB budget (the development colour-logo check loads on mount and no longer pulls in VueUse). The other entries grew with these features:

Budget-raise: accordion-root 1.25 KB → 1.35 KB (measured 1.31 KB): Accordion forwards its items through a slot part (`parts/accordion-items.vue`) so opening one of 200 items re-renders 10 components instead of 802 (ROADMAP 2.1, `perf-budgets.json` accordion-200-open).

Budget-raise: property-filter 37.4 KB → 37.45 KB (measured 37.42 KB): `useShortcuts` gained the `element` and `priority` options the menu commands need (modal-layer ownership and tie-break, `e38fa102c`).

Budget-raise: doc-frame 10 KB → 10.05 KB (measured 10.04 KB): DocFrame takes `width` and `height` to reserve its media box before the media loads (A5P3-030, `164bc2e6b`).

Budget-raise: doc-accordion-group 4.05 KB → 4.1 KB (measured 4.09 KB): Accordion forwards its items through a slot part (`parts/accordion-items.vue`) so opening one of 200 items re-renders 10 components instead of 802 (ROADMAP 2.1, `perf-budgets.json` accordion-200-open).

Budget-raise: doc-page-header 34.55 KB → 35.75 KB (measured 35.71 KB): it renders Breadcrumb, whose DropdownMenu overflow now uses the shared shortcut registry (+1.09 KB), and it takes a `description` slot with code styling for a deck with an inline command (`8fb668a77`, +0.07 KB).

Budget-raise: faq 4.8 KB → 4.9 KB (measured 4.85 KB): Accordion forwards its items through a slot part (`parts/accordion-items.vue`) so opening one of 200 items re-renders 10 components instead of 802 (ROADMAP 2.1, `perf-budgets.json` accordion-200-open).

Budget-raise: console-application-scene 117.35 KB → 117.85 KB (measured 117.81 KB): the scene renders DataTable, which keeps each column at least as wide as its header label and keeps loaded widths across loading, empty and error (A5P3-043, -139, -143, `85f5054b8`).

Budget-raise: article-body-section 50.05 KB → 51.2 KB (measured 51.17 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: faq-section 8.5 KB → 8.55 KB (measured 8.52 KB): Accordion forwards its items through a slot part (`parts/accordion-items.vue`) so opening one of 200 items re-renders 10 components instead of 802 (ROADMAP 2.1, `perf-budgets.json` accordion-200-open).

Budget-raise: wizard 8.3 KB → 8.4 KB (measured 8.39 KB): the footer sticks to the bottom of the scroll box on a long step, on `--wizard-footer-background` (A5P3-202, `3d466a987`).

Budget-raise: wizard-root 7.7 KB → 7.8 KB (measured 7.78 KB): the footer sticks to the bottom of the scroll box on a long step, on `--wizard-footer-background` (A5P3-202, `3d466a987`).

Budget-raise: save-bar 4.65 KB → 4.7 KB (measured 4.66 KB): `useShortcuts` gained the `element` and `priority` options the menu commands need (modal-layer ownership and tie-break, `e38fa102c`).

Budget-raise: prompt-input-context-picker 16.4 KB → 17.6 KB (measured 17.56 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: prompt-input-tools 19.2 KB → 20.4 KB (measured 20.36 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: button-group 18.2 KB → 19.3 KB (measured 19.29 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: table-cell-actions 12.95 KB → 14.05 KB (measured 14.02 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: filter-menu 38.35 KB → 40.6 KB (measured 40.57 KB): DateRangePicker now loads its calendar grid and date fields on first open (A5-FU-B2-3, `f361d4b13`; DateRangePicker itself dropped 2 KB); the split moves the date modules FilterMenu shares with the picker into a chunk FilterMenu loads up front. Opening a date filter loads the same code as before.

Budget-raise: filter-menu-root 34 KB → 36.3 KB (measured 36.27 KB): DateRangePicker now loads its calendar grid and date fields on first open (A5-FU-B2-3, `f361d4b13`; DateRangePicker itself dropped 2 KB); the split moves the date modules FilterMenu shares with the picker into a chunk FilterMenu loads up front. Opening a date filter loads the same code as before.

Budget-raise: split-button 18.15 KB → 19.25 KB (measured 19.20 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: accordion 3.4 KB → 3.45 KB (measured 3.41 KB): Accordion forwards its items through a slot part (`parts/accordion-items.vue`) so opening one of 200 items re-renders 10 components instead of 802 (ROADMAP 2.1, `perf-budgets.json` accordion-200-open).

Budget-raise: log-viewer 37.05 KB → 37.1 KB (measured 37.09 KB): LogViewer steps pass their slots always instead of behind a slots check, so a step row no longer re-renders on every parent update (`require-stable-slot-forwarding`, `d2ae1f261`).

Budget-raise: log-viewer-steps 33.1 KB → 33.15 KB (measured 33.13 KB): LogViewer steps pass their slots always instead of behind a slots check, so a step row no longer re-renders on every parent update (`require-stable-slot-forwarding`, `d2ae1f261`).

Budget-raise: table-search 5.2 KB → 5.25 KB (measured 5.20 KB): `useShortcuts` gained the `element` and `priority` options the menu commands need (modal-layer ownership and tie-break, `e38fa102c`).

Budget-raise: flow-diagram-bind 17.55 KB → 18.75 KB (measured 18.70 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: context-menu 13.3 KB → 14.5 KB (measured 14.46 KB): Menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: context-menu-root 8.1 KB → 9.15 KB (measured 9.10 KB): Menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: dropdown-menu 14.5 KB → 15.6 KB (measured 15.58 KB): Menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: dropdown-menu-root 8 KB → 9.05 KB (measured 9.03 KB): Menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: breadcrumb 28.25 KB → 29.3 KB (measured 29.29 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: breadcrumb-root 28.2 KB → 29.25 KB (measured 29.24 KB): it renders DropdownMenu or ContextMenu, whose menus register their command shortcuts in the shared `useShortcuts` registry instead of a private one (A6, R1-L9 `e38fa102c`), so a menu shortcut is listed by the shortcuts dialog and obeys the same modal-layer and priority rules; the registry module is about 1 KB more than the private one it replaces.

Budget-raise: command 29.45 KB → 29.5 KB (measured 29.48 KB): Command highlights matches only on the visible rows from a memoized range (`325b0bef8`, ROADMAP 2.3), and `useShortcuts` gained the `element` and `priority` options.

Budget-raise: command-item 4.95 KB → 5 KB (measured 4.96 KB): the item reads its highlight from the memoized visible range (`325b0bef8`, ROADMAP 2.3).

Budget-raise: shortcuts-dialog 27.45 KB → 27.5 KB (measured 27.48 KB): `useShortcuts` gained the `element` and `priority` options the menu commands need (modal-layer ownership and tie-break, `e38fa102c`); the dialog also lists the menu commands.

Budget-raise: llms-full-site.txt 760,000 → 765,000 bytes (measured 760,174): the site pages document DocFrame `width` and `height` (A5P3-030), the DocPageHeader `description` slot, the StoryIndexSection `defaultQuery` seed and the SitePage colour-logo warning.

## Step 2 leftovers with the keyboard and load work (2026-11-27, run R1 lane L9)

Budget-raise: doc-layout 76.4 KB → 76.5 KB (measured 76.46 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: accordion-root 1.45 KB → 1.55 KB (measured 1.52 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: data-table 61.55 KB → 62 KB (measured 61.98 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: property-filter 37.55 KB → 37.6 KB (measured 37.55 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: doc-page-header 35.75 KB → 35.9 KB (measured 35.87 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: site-page 10.6 KB → 10.65 KB (measured 10.60 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: faq 5.15 KB → 5.2 KB (measured 5.18 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-application-scene 117.95 KB → 118.5 KB (measured 118.45 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-body-section 51.2 KB → 51.4 KB (measured 51.37 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input-context-picker 17.6 KB → 17.7 KB (measured 17.69 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input-tools 20.4 KB → 20.55 KB (measured 20.50 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: button-group 19.3 KB → 19.45 KB (measured 19.42 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: table-cell-actions 14.05 KB → 14.15 KB (measured 14.12 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: filter-menu 40.6 KB → 40.85 KB (measured 40.81 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: filter-menu-root 36.3 KB → 36.5 KB (measured 36.47 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: split-button 19.25 KB → 19.35 KB (measured 19.34 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: accordion 3.7 KB → 3.75 KB (measured 3.74 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: table-search 5.3 KB → 5.35 KB (measured 5.30 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: flow-diagram-bind 18.75 KB → 18.9 KB (measured 18.87 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: context-menu 14.5 KB → 14.65 KB (measured 14.60 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: context-menu-root 9.15 KB → 9.25 KB (measured 9.20 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: dropdown-menu 15.6 KB → 15.75 KB (measured 15.71 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: dropdown-menu-root 9.05 KB → 9.15 KB (measured 9.14 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: breadcrumb 29.3 KB → 29.45 KB (measured 29.41 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: breadcrumb-root 29.25 KB → 29.4 KB (measured 29.37 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: command 29.65 KB → 29.75 KB (measured 29.70 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: use-shortcuts 2.6 KB → 2.65 KB (measured 2.61 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: shortcuts-dialog 27.65 KB → 27.7 KB (measured 27.68 KB): lane L9's changes (menus on the shared shortcut registry, the lazy DateRangePicker calendar, DocFrame width and height, DataTable column widths across states) land together with the lane L4, L6, L7 or wave 2 changes this entry imports; each lane budgeted only its own part.

## DateRangePicker with the keyboard fixes (2026-11-27, run R1 lane L9)

Budget-raise: date-range-picker 56.4 KB → 56.65 KB (measured 56.60 KB): lane L9 loads the calendar on open (A5-FU-B2-3) and lane L4 adds the calendar keyboard fixes (PageUp/PageDown keep the day, arrows stop at min/max, focus returns to the trigger); each lane budgeted only its own part.

## Data-slot, context exports and disabled reasons on the controls (2026-11-27, run R1 lane w2-controls, ROADMAP 1.7)

Every exported part of `action/`, `input/` (not the pickers), `overlay/` (not Command) and `feedback/` now carries `data-slot` with its own name (`CODE_QUALITY.md` 3.5, R1-L1-2), and IconButton, HighlightButton and SplitButton take `disabledReason` (3.9, handled once in `useButtonRoot`, R1-W2C-1). Each static `data-slot` costs a few bytes per part an entry renders, so an entry grows with the number of these parts it holds: Dialog and Drawer, with their eight parts, grew the most (0.15 KB).

Budget-raise: console-layout-root 87.15 KB → 87.25 KB (measured 87.23 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: doc-layout 76.4 KB → 76.5 KB (measured 76.46 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: data-table 59.4 KB → 59.5 KB (measured 59.46 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: collection-preferences 33.25 KB → 33.35 KB (measured 33.30 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: doc-code-group 30.8 KB → 30.9 KB (measured 30.86 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: media-tabs 10.55 KB → 10.6 KB (measured 10.56 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: quote-tabs 25.4 KB → 25.45 KB (measured 25.42 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: console-application-scene 117.45 KB → 117.55 KB (measured 117.51 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: console-trace-scene 75.4 KB → 75.45 KB (measured 75.41 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: article-body-section 50.3 KB → 50.35 KB (measured 50.34 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: copy-command-section 6.05 KB → 6.15 KB (measured 6.11 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: site-header-section 60.85 KB → 60.9 KB (measured 60.85 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: competitor-comparison-section 21.2 KB → 21.25 KB (measured 21.20 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: photo-marquee-section 7.8 KB → 7.85 KB (measured 7.82 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: listing-table-section 26.8 KB → 26.85 KB (measured 26.80 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: timeline 18.95 KB → 19.05 KB (measured 19.01 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: timestamp 17 KB → 17.05 KB (measured 17.00 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: message-thread-item 31 KB → 31.05 KB (measured 31.02 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: field 4.05 KB → 4.1 KB (measured 4.07 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: subheader 6.35 KB → 6.4 KB (measured 6.35 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: confirm-dialog 28.5 KB → 28.55 KB (measured 28.54 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: code-block 30.4 KB → 30.45 KB (measured 30.41 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: log-viewer-content 25.4 KB → 25.45 KB (measured 25.40 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: artifact-canvas 8 KB → 8.05 KB (measured 8.01 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: chat-message-actions 9.6 KB → 9.65 KB (measured 9.62 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: chat-message-feedback 4.95 KB → 5 KB (measured 4.96 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: prompt-input 16.25 KB → 16.3 KB (measured 16.27 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: prompt-input-root 12.2 KB → 12.25 KB (measured 12.24 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: prompt-input-attach-button 6.95 KB → 7 KB (measured 6.97 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: response-branches 4.55 KB → 4.6 KB (measured 4.55 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: prompt-queue 5.4 KB → 5.45 KB (measured 5.43 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: button-group 18.4 KB → 18.45 KB (measured 18.41 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: combobox 14.1 KB → 14.15 KB (measured 14.11 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: image-gallery 27.85 KB → 27.9 KB (measured 27.85 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: table-cell-id 5.9 KB → 5.95 KB (measured 5.91 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: table-cell-actions 13.1 KB → 13.15 KB (measured 13.12 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: highlight-button 2.6 KB → 2.65 KB (measured 2.61 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: copy-button 5.55 KB → 5.6 KB (measured 5.57 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: copy-text 6.1 KB → 6.15 KB (measured 6.11 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: icon-button 2.75 KB → 2.8 KB (measured 2.77 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: split-button 18.3 KB → 18.35 KB (measured 18.33 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: log-viewer-header 9.95 KB → 10 KB (measured 9.97 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: table-sort-button 3.85 KB → 3.9 KB (measured 3.86 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: table-export-button 9.45 KB → 9.5 KB (measured 9.49 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: flow-diagram-header 2.5 KB → 2.55 KB (measured 2.51 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: flow-diagram-bind 17.7 KB → 17.8 KB (measured 17.76 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: transfer-list 8.1 KB → 8.2 KB (measured 8.16 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: alert 6.6 KB → 6.65 KB (measured 6.60 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: toast 12.35 KB → 12.45 KB (measured 12.41 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: date-picker 15.6 KB → 15.65 KB (measured 15.63 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: password-input 5.4 KB → 5.45 KB (measured 5.41 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: radio-group 3.3 KB → 3.35 KB (measured 3.32 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: console-layout 87.8 KB → 87.85 KB (measured 87.81 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: sidebar 25.9 KB → 25.95 KB (measured 25.93 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: sidebar-root 25.7 KB → 25.75 KB (measured 25.74 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: carousel-previous 3.8 KB → 3.85 KB (measured 3.83 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: carousel-next 3.8 KB → 3.85 KB (measured 3.83 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: sidebar-menu-sub-trigger 16 KB → 16.05 KB (measured 16.02 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: command 29.65 KB → 29.7 KB (measured 29.66 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: command-root 22.45 KB → 22.55 KB (measured 22.52 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: dialog 23.45 KB → 23.55 KB (measured 23.51 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: dialog-content 18.25 KB → 18.3 KB (measured 18.26 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: drawer 23.55 KB → 23.75 KB (measured 23.70 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: drawer-content 18.4 KB → 18.45 KB (measured 18.42 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: panel 14.65 KB → 14.75 KB (measured 14.73 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: popover 11.65 KB → 11.7 KB (measured 11.67 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: shortcuts-dialog 27.6 KB → 27.7 KB (measured 27.66 KB): the `data-slot` attribute on the control, overlay and feedback parts it renders (R1-L1-2) and, where it holds an IconButton or HighlightButton, their `disabledReason` handling (R1-W2C-1).

Budget-raise: browser-frame 11 KB → 11.05 KB (measured 11.01 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: hero-section 13.8 KB → 13.85 KB (measured 13.80 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: card-carousel-section 9.5 KB → 9.55 KB (measured 9.51 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: donut-chart 13.95 KB → 14 KB (measured 13.96 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: error-boundary 7.35 KB → 7.4 KB (measured 7.35 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: prompt-input-dictate-button 5.8 KB → 5.85 KB (measured 5.81 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: prompt-input-model-picker 20.3 KB → 20.35 KB (measured 20.30 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: table-cell-tags 17 KB → 17.05 KB (measured 17.00 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: file-token-group 8.15 KB → 8.2 KB (measured 8.16 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: table 9.15 KB → 9.2 KB (measured 9.17 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: table-head-cell 5.6 KB → 5.65 KB (measured 5.61 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: transfer-list-controls 4.4 KB → 4.45 KB (measured 4.41 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

Budget-raise: carousel 6.85 KB → 6.9 KB (measured 6.87 KB): the `disabledReason` override `useButtonRoot` now applies for every button root it holds (R1-W2C-1), and the `data-slot` attribute on the control parts it renders (R1-L1-2).

## Controls data-slot and disabledReason with the other lanes (2026-11-27, run R1 wave 2 controls)

Budget-raise: site-layout 85.15 KB → 85.2 KB (measured 85.19 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: doc-layout 76.5 KB → 76.6 KB (measured 76.55 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: data-table 62 KB → 62.05 KB (measured 62.02 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: quote-tabs 25.45 KB → 25.5 KB (measured 25.46 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-application-scene 118.5 KB → 118.55 KB (measured 118.53 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-body-section 51.4 KB → 51.45 KB (measured 51.42 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: client-quotes-section 28.6 KB → 28.65 KB (measured 28.60 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: listing-index-section 43.9 KB → 43.95 KB (measured 43.90 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: template-gallery-section 30.55 KB → 30.6 KB (measured 30.56 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: timeline 19.9 KB → 20.05 KB (measured 20.00 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: message-thread 33.45 KB → 33.5 KB (measured 33.46 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: trace 36.25 KB → 36.3 KB (measured 36.27 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: button-group 19.45 KB → 19.55 KB (measured 19.50 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: image-gallery 27.95 KB → 28 KB (measured 27.96 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: table-cell-actions 14.15 KB → 14.2 KB (measured 14.17 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: split-button 19.35 KB → 19.4 KB (measured 19.38 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: flow-diagram-bind 18.9 KB → 18.95 KB (measured 18.94 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: transfer-list 8.25 KB → 8.3 KB (measured 8.26 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: shortcuts-dialog 27.7 KB → 27.8 KB (measured 27.79 KB): the controls lane's `data-slot` markers, shared `useButtonRoot` disabled reason and context exports (R1-W2C) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

## Code quality 3.5, 3.8 and 3.9 in ai, chart and code (2026-11-27, run R1 lane W2-AI)

Thirteen components moved from their own `aria-live` node to the page's one `useAnnouncer` region, and every part carries its `data-slot`. The announcer module is the growth where a component did not load it before (Button already did); nothing else could be cut without dropping the behaviour.

Budget-raise: media-split-section 18 KB → 18.05 KB (measured 18.00 KB): the `data-slot` of the `CodeBlock` it renders (3.5).
Budget-raise: feature-tabs-section 55.45 KB → 55.5 KB (measured 55.46 KB): the `data-slot` of the `CodeBlock` and code parts it renders (3.5).
Budget-raise: chart-card 5.85 KB → 5.9 KB (measured 5.87 KB): `data-slot` on each of its eight parts (3.5).
Budget-raise: artifact-canvas 8 KB → 8.3 KB (measured 8.29 KB): it announces its streaming state through `useAnnouncer` instead of its own `aria-live` node (3.8), which brings the shared announcer into its bundle, and `data-slot` on its root (3.5).
Budget-raise: prompt-input 16.25 KB → 16.65 KB (measured 16.61 KB): its rejection line, over-limit count and shortcut-menu status, its access picker and its dictate status are announced through `useAnnouncer` (3.8); the dictate control takes `disabledReason` (3.9); `data-slot` on its parts (3.5).
Budget-raise: prompt-input-root 12.2 KB → 12.5 KB (measured 12.45 KB): its rejection line, over-limit count and shortcut-menu status are announced through `useAnnouncer` instead of three `aria-live` nodes (3.8).
Budget-raise: prompt-input-dictate-button 5.8 KB → 6 KB (measured 5.98 KB): its listening status goes through `useAnnouncer` (3.8) and it takes `disabledReason`, handed to `IconButton` (3.9).
Budget-raise: prompt-input-access-picker 26.05 KB → 26.1 KB (measured 26.07 KB): the chosen mode is announced through `useAnnouncer` (3.8), and `data-slot` on its trigger (3.5).
Budget-raise: agent-activity 3.55 KB → 3.75 KB (measured 3.71 KB): its step and outcome announcements go through `useAnnouncer` instead of its own `aria-live` node (3.8), which brings the shared announcer into its bundle.
Budget-raise: response-branches 4.55 KB → 4.85 KB (measured 4.82 KB): a change of version is announced through `useAnnouncer` (3.8), which brings the shared announcer into its bundle.

## AI, chart and code announcer and data-slot with the other lanes (2026-11-27, run R1 wave 2 ai-chart-code)

Budget-raise: artifact-canvas 8.3 KB → 8.4 KB (measured 8.36 KB): the ai-chart-code lane's shared announcer and `data-slot` markers (R1-W2-AI) land together with the lane L4, L6, L7, L8, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: chat-message 16.35 KB → 16.4 KB (measured 16.35 KB): the ai-chart-code lane's shared announcer and `data-slot` markers (R1-W2-AI) land together with the lane L4, L6, L7, L8, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input 16.65 KB → 16.7 KB (measured 16.69 KB): the ai-chart-code lane's shared announcer and `data-slot` markers (R1-W2-AI) land together with the lane L4, L6, L7, L8, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input-root 12.5 KB → 12.55 KB (measured 12.52 KB): the ai-chart-code lane's shared announcer and `data-slot` markers (R1-W2-AI) land together with the lane L4, L6, L7, L8, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input-dictate-button 6 KB → 6.05 KB (measured 6.03 KB): the ai-chart-code lane's shared announcer and `data-slot` markers (R1-W2-AI) land together with the lane L4, L6, L7, L8, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: response-branches 4.85 KB → 4.9 KB (measured 4.88 KB): the ai-chart-code lane's shared announcer and `data-slot` markers (R1-W2-AI) land together with the lane L4, L6, L7, L8, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

## Menu command keys skip type-to-find (2026-11-27, run R1 integration)

Budget-raise: console-layout-root 87.25 KB → 87.3 KB (measured 87.28 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: doc-page-header 35.9 KB → 35.95 KB (measured 35.94 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: article-body-section 51.45 KB → 51.5 KB (measured 51.48 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: prompt-input-context-picker 17.7 KB → 17.75 KB (measured 17.74 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: table-cell-actions 14.2 KB → 14.25 KB (measured 14.22 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: split-button 19.4 KB → 19.45 KB (measured 19.44 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: flow-diagram-bind 18.95 KB → 19.05 KB (measured 19.00 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: context-menu 14.65 KB → 14.7 KB (measured 14.67 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: context-menu-root 9.25 KB → 9.3 KB (measured 9.26 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: dropdown-menu 15.75 KB → 15.8 KB (measured 15.77 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: dropdown-menu-root 9.15 KB → 9.2 KB (measured 9.19 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: console-layout 87.85 KB → 87.9 KB (measured 87.87 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: breadcrumb 29.45 KB → 29.5 KB (measured 29.46 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

Budget-raise: breadcrumb-root 29.4 KB → 29.45 KB (measured 29.42 KB): a menu's own single-key commands (`p` to pin) now win over its type-to-find, so the lane L9 shared shortcut registry and the lane L4 menu typeahead work together (`useMenuRoot` keeps the command keys of the open menu).

## Navigation and layout code quality (2026-11-27, run R1 wave 2, lane navigation-layout)

Shrunk first: the item registry takes any key and replaces a re-registered one, so Tabs, Accordion and NavigationMenu dropped their key-to-symbol maps. What is left is the shared registry, the announcer and the `data-slot` attribute CODE_QUALITY.md 3.5 asks of every part.

Budget-raise: console-layout-root 87.15 KB → 87.35 KB (measured 87.32 KB): the compound exports its context composable and type (CODE_QUALITY.md 3.5), and its parts carry their `data-slot` (3.5).

Budget-raise: site-layout 85.15 KB → 85.3 KB (measured 85.29 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: doc-layout 76.4 KB → 76.6 KB (measured 76.59 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: doc-markdown 42.6 KB → 42.75 KB (measured 42.71 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: accordion-root 1.25 KB → 1.4 KB (measured 1.39 KB): the shared item registry (`useItemRegistry`) now orders the Accordion items instead of a local Map and sort (R1-W2NL-1); in an app it is shared with every other registry user.

Budget-raise: doc-accordion-group 4.2 KB → 4.3 KB (measured 4.29 KB): the shared item registry (`useItemRegistry`) now orders the Accordion items instead of a local Map and sort (R1-W2NL-1); in an app it is shared with every other registry user.

Budget-raise: site-page 10.6 KB → 10.65 KB (measured 10.60 KB): the shared item registry (`useItemRegistry`) now orders the Accordion items instead of a local Map and sort (R1-W2NL-1); in an app it is shared with every other registry user.

Budget-raise: faq 4.95 KB → 5.1 KB (measured 5.07 KB): the shared item registry (`useItemRegistry`) now orders the Accordion items instead of a local Map and sort (R1-W2NL-1); in an app it is shared with every other registry user.

Budget-raise: stats 2.35 KB → 2.4 KB (measured 2.35 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: quote-tabs 25.4 KB → 25.45 KB (measured 25.41 KB): the shared item registry (`useItemRegistry`) now orders the triggers (R1-W2NL-1), the compound exports `useTabsContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: console-application-scene 117.45 KB → 117.65 KB (measured 117.61 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: console-trace-scene 75.4 KB → 75.55 KB (measured 75.51 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: customer-use-cases-section 8.25 KB → 8.3 KB (measured 8.25 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: article-body-section 50.3 KB → 50.35 KB (measured 50.31 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: article-cards-section 6.5 KB → 6.55 KB (measured 6.51 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: story-index-section 36.75 KB → 36.8 KB (measured 36.77 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: console-showcase-section 22.45 KB → 22.5 KB (measured 22.45 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: media-split-section 18 KB → 18.05 KB (measured 18.01 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: site-header-section 60.85 KB → 61.05 KB (measured 61.04 KB): the shared item registry (`useItemRegistry`) now orders the bar (R1-W2NL-1), the compound exports `useNavigationMenuContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: competitor-comparison-section 21.2 KB → 21.25 KB (measured 21.21 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: pricing-plans-section 22.35 KB → 22.4 KB (measured 22.37 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: feature-scroll-section 21.2 KB → 21.25 KB (measured 21.22 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: feature-tiles-section 6.55 KB → 6.6 KB (measured 6.55 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: network-section 28.25 KB → 28.3 KB (measured 28.25 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: stats-section 5.1 KB → 5.15 KB (measured 5.12 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: client-mosaic-section 8.8 KB → 8.85 KB (measured 8.83 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: client-story-columns-section 9.5 KB → 9.55 KB (measured 9.53 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: client-quotes-section 28.6 KB → 28.65 KB (measured 28.61 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: investor-marks-section 5.1 KB → 5.15 KB (measured 5.11 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: listing-index-section 43.8 KB → 43.85 KB (measured 43.80 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: platform-directory-section 5 KB → 5.05 KB (measured 5.01 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: subject-grid-section 8.95 KB → 9 KB (measured 8.98 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: media-split-stack-section 18.35 KB → 18.6 KB (measured 18.58 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: faq-section 8.65 KB → 8.75 KB (measured 8.72 KB): the shared item registry (`useItemRegistry`) now orders the Accordion items instead of a local Map and sort (R1-W2NL-1); in an app it is shared with every other registry user.

Budget-raise: listing-table-section 26.8 KB → 26.85 KB (measured 26.81 KB): the layout parts it renders (Container, Module, ModuleHeader, Spacer, RegistrationFrame, SplitStack, PageHeader, SiteLayout, ScrollArea, Separator) carry their `data-slot` (CODE_QUALITY.md 3.5, R1-W2NL-5).

Budget-raise: dashboard-grid 3.85 KB → 4.1 KB (measured 4.05 KB): moves and resizes are announced through the shared `useAnnouncer` instead of a hand-made live region (CODE_QUALITY.md 3.8), and `DashboardGrid.Item` carries its `data-slot` (3.5).

Budget-raise: tutorial-panel-root 9.6 KB → 9.65 KB (measured 9.61 KB): the shared item registry (`useItemRegistry`) now orders the tasks instead of a local copy (R1-W2NL-1).

Budget-raise: tag-editor 23.5 KB → 23.55 KB (measured 23.50 KB): ScrollArea and Separator carry their `data-slot` (CODE_QUALITY.md 3.5).

Budget-raise: accordion 3.5 KB → 3.65 KB (measured 3.61 KB): the shared item registry (`useItemRegistry`) now orders the Accordion items instead of a local Map and sort (R1-W2NL-1); in an app it is shared with every other registry user.

Budget-raise: log-viewer 37.25 KB → 37.35 KB (measured 37.33 KB): ScrollArea and Separator carry their `data-slot` (CODE_QUALITY.md 3.5).

Budget-raise: log-viewer-steps 33.25 KB → 33.35 KB (measured 33.33 KB): ScrollArea and Separator carry their `data-slot` (CODE_QUALITY.md 3.5).

Budget-raise: footer 3.9 KB → 4 KB (measured 3.96 KB): the compound exports its context composable and type (CODE_QUALITY.md 3.5), and its parts carry their `data-slot` (3.5).

Budget-raise: console-layout 87.8 KB → 87.95 KB (measured 87.94 KB): the compound exports its context composable and type (CODE_QUALITY.md 3.5), and its parts carry their `data-slot` (3.5).

Budget-raise: dashboard-grid-root 2.65 KB → 2.85 KB (measured 2.80 KB): moves and resizes are announced through the shared `useAnnouncer` instead of a hand-made live region (CODE_QUALITY.md 3.8), and `DashboardGrid.Item` carries its `data-slot` (3.5).

Budget-raise: app-header 2.6 KB → 2.65 KB (measured 2.62 KB): the compound exports its context composable and type (CODE_QUALITY.md 3.5), and its parts carry their `data-slot` (3.5).

Budget-raise: sidebar 25.9 KB → 26 KB (measured 25.97 KB): the compound exports its context composable and type (CODE_QUALITY.md 3.5), and its parts carry their `data-slot` (3.5).

Budget-raise: tabs 16.55 KB → 16.65 KB (measured 16.60 KB): the shared item registry (`useItemRegistry`) now orders the triggers (R1-W2NL-1), the compound exports `useTabsContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: tabs-root 12.3 KB → 12.35 KB (measured 12.34 KB): the shared item registry (`useItemRegistry`) now orders the triggers (R1-W2NL-1), the compound exports `useTabsContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: navigation-menu 27.05 KB → 27.25 KB (measured 27.22 KB): the shared item registry (`useItemRegistry`) now orders the bar (R1-W2NL-1), the compound exports `useNavigationMenuContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: navigation-menu-root 16.25 KB → 16.3 KB (measured 16.29 KB): the shared item registry (`useItemRegistry`) now orders the bar (R1-W2NL-1), the compound exports `useNavigationMenuContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: navigation-menu-viewport 18.45 KB → 18.5 KB (measured 18.46 KB): the shared item registry (`useItemRegistry`) now orders the bar (R1-W2NL-1), the compound exports `useNavigationMenuContext` (3.5), and every part carries its `data-slot` (3.5).

Budget-raise: panel 14.65 KB → 14.7 KB (measured 14.65 KB): ScrollArea and Separator carry their `data-slot` (CODE_QUALITY.md 3.5).

## Navigation and layout data-slot with the other lanes (2026-11-27, run R1 wave 2 navigation-layout)

Budget-raise: console-layout-root 87.35 KB → 87.55 KB (measured 87.50 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: site-layout 85.3 KB → 85.45 KB (measured 85.44 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: doc-layout 76.6 KB → 76.8 KB (measured 76.75 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-application-scene 118.55 KB → 118.75 KB (measured 118.72 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-body-section 51.5 KB → 51.55 KB (measured 51.50 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-highlight-section 13.1 KB → 13.15 KB (measured 13.10 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-index-section 38.9 KB → 38.95 KB (measured 38.90 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: site-header-section 61.05 KB → 61.15 KB (measured 61.10 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: pricing-plans-section 22.4 KB → 22.45 KB (measured 22.40 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: feature-widgets-section 20.9 KB → 20.95 KB (measured 20.94 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: card-carousel-section 9.55 KB → 9.6 KB (measured 9.55 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: client-mosaic-section 8.85 KB → 8.9 KB (measured 8.85 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: client-story-columns-section 9.55 KB → 9.6 KB (measured 9.55 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: compliance-logos-section 8.75 KB → 8.8 KB (measured 8.75 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: photo-marquee-section 7.85 KB → 7.9 KB (measured 7.86 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: feature-tabs-section 55.5 KB → 55.55 KB (measured 55.52 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: faq-section 8.85 KB → 8.9 KB (measured 8.87 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: listing-table-section 26.85 KB → 26.9 KB (measured 26.86 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: save-bar 4.75 KB → 4.8 KB (measured 4.76 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: confirm-dialog 28.55 KB → 28.6 KB (measured 28.55 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: streaming-response 28 KB → 28.05 KB (measured 28.00 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: markdown-editor 33.45 KB → 33.5 KB (measured 33.45 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-layout 87.95 KB → 88.15 KB (measured 88.10 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: sidebar 26 KB → 26.05 KB (measured 26.02 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: sidebar-menu 22.05 KB → 22.1 KB (measured 22.08 KB): the navigation-layout lane's `data-slot` markers, item-registry ordering, announcer and SaveBar `shortcut` prop (R1-W2NL) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

## The list state contract on the pickers (2026-11-27, run R1 wave 2, lane w2-pickers)

Budget-raise: console-layout-root 87.15 KB → 90.85 KB (measured 90.77 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: site-layout 85.15 KB → 90.1 KB (measured 90.06 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: doc-layout 76.4 KB → 79.85 KB (measured 79.79 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: doc-markdown 42.6 KB → 42.8 KB (measured 42.75 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: date-picker-root 15.5 KB → 16 KB (measured 15.92 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: date-range-picker 58.75 KB → 62.65 KB (measured 62.61 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: doc-page-header 34.75 KB → 38.25 KB (measured 38.21 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: console-application-scene 117.45 KB → 117.8 KB (measured 117.74 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: article-body-section 50.3 KB → 54.35 KB (measured 54.31 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: article-index-section 38.85 KB → 41.6 KB (measured 41.53 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: story-index-section 36.75 KB → 39.5 KB (measured 39.46 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: hero-form-section 53.65 KB → 56.2 KB (measured 56.12 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: plan-comparison-section 37.95 KB → 41.35 KB (measured 41.29 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: job-posting-section 60.05 KB → 63.15 KB (measured 63.07 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: listing-index-section 43.8 KB → 46.75 KB (measured 46.67 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: cli-terminal-section 42.6 KB → 42.7 KB (measured 42.63 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: site-footer-section 43.6 KB → 48.25 KB (measured 48.20 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: tree 11.1 KB → 15.2 KB (measured 15.16 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: locales-pt-BR 13.2 KB → 13.25 KB (measured 13.20 KB): the `listState` catalog (eight keys: loading, failed, retry, load more, empty, no match, result count) of the shared list state part `ListState` (R1-PICKERS-1).

Budget-raise: phone-input 35.5 KB → 41.35 KB (measured 41.29 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: language-select 29.2 KB → 35.3 KB (measured 35.24 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: select 23.5 KB → 30.35 KB (measured 30.30 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: multi-select 31.95 KB → 37.3 KB (measured 37.24 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: chat-message 16.35 KB → 17.15 KB (measured 17.10 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: chat-message-actions 9.6 KB → 9.75 KB (measured 9.67 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: chat-message-feedback 4.95 KB → 5.05 KB (measured 5.01 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: prompt-input 16.25 KB → 16.35 KB (measured 16.28 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: prompt-input-attach-button 6.95 KB → 7.1 KB (measured 7.03 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: prompt-input-context-picker 16.55 KB → 19.9 KB (measured 19.85 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: prompt-input-tools 19.4 KB → 23.05 KB (measured 22.97 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: button-group 18.4 KB → 23.4 KB (measured 23.34 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: combobox 14.1 KB → 17.8 KB (measured 17.75 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: schema-form 66 KB → 69.7 KB (measured 69.64 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: table-cell-actions 13.1 KB → 19.7 KB (measured 19.62 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: split-button 18.3 KB → 22.4 KB (measured 22.36 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: table-filter 6.75 KB → 6.85 KB (measured 6.80 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: flow-diagram-bind 17.7 KB → 22.25 KB (measured 22.19 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: transfer-list 8.1 KB → 11.25 KB (measured 11.21 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: transfer-list-root 1.65 KB → 2.1 KB (measured 2.02 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: transfer-list-source 4.75 KB → 8.45 KB (measured 8.40 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: transfer-list-target 4.75 KB → 8.45 KB (measured 8.40 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: date-picker 15.6 KB → 16.15 KB (measured 16.09 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: context-menu 13.5 KB → 13.8 KB (measured 13.76 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: context-menu-root 8.15 KB → 8.25 KB (measured 8.19 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: dropdown-menu 14.65 KB → 20.6 KB (measured 20.52 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: dropdown-menu-root 8.1 KB → 16.9 KB (measured 16.85 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: dropdown-menu-item 4.05 KB → 4.25 KB (measured 4.18 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: multi-select-root 3.55 KB → 3.75 KB (measured 3.71 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: multi-select-content 22 KB → 30.2 KB (measured 30.13 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: multi-select-item 3.55 KB → 3.7 KB (measured 3.62 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: select-root 2.3 KB → 2.5 KB (measured 2.45 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: select-content 19.9 KB → 27.45 KB (measured 27.40 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: select-item 1.5 KB → 1.65 KB (measured 1.61 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: console-layout 87.8 KB → 91.4 KB (measured 91.36 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: breadcrumb 28.4 KB → 34.1 KB (measured 34.06 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: breadcrumb-root 28.35 KB → 34.1 KB (measured 34.03 KB): it contains a picker (Select, MultiSelect, Combobox, Command, DropdownMenu, Tree or TransferList) that now renders the list state contract through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog) and takes its list as data (R1-PICKERS-1, -9).

Budget-raise: command 29.65 KB → 33.75 KB (measured 33.70 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: command-root 22.45 KB → 27.2 KB (measured 27.16 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

Budget-raise: command-list 1.5 KB → 6.05 KB (measured 6.01 KB): the list state contract (CODE_QUALITY 3.7): loading, failed with Try again, empty, no match and Load more now render through the shared `ListState` part (Button, Spinner, EmptyState, `useAnnouncer`, the `listState` catalog), plus the `options` / `items` data prop and item registration that replace the slot walk (R1-PICKERS-1, -3, -4, -9).

## Pickers list states with the other lanes (2026-11-27, run R1 wave 2 pickers)

Budget-raise: console-layout-root 90.85 KB → 91.15 KB (measured 91.12 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: site-layout 90.1 KB → 90.35 KB (measured 90.31 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: doc-layout 79.85 KB → 80 KB (measured 79.98 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: doc-page-header 38.25 KB → 39.6 KB (measured 39.56 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-application-scene 118.75 KB → 118.85 KB (measured 118.80 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-body-section 54.35 KB → 55.65 KB (measured 55.60 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: article-index-section 41.6 KB → 41.7 KB (measured 41.67 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: story-index-section 39.5 KB → 39.65 KB (measured 39.60 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: hero-form-section 56.2 KB → 56.25 KB (measured 56.23 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: plan-comparison-section 41.35 KB → 41.45 KB (measured 41.42 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: feature-widgets-section 20.95 KB → 21 KB (measured 20.99 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: job-posting-section 63.15 KB → 63.3 KB (measured 63.26 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: listing-index-section 46.75 KB → 46.85 KB (measured 46.84 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: cli-terminal-section 43.45 KB → 43.55 KB (measured 43.50 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: feature-tabs-section 55.55 KB → 55.6 KB (measured 55.57 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: site-footer-section 48.25 KB → 48.35 KB (measured 48.32 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: phone-input 41.35 KB → 41.45 KB (measured 41.41 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: language-select 35.3 KB → 35.4 KB (measured 35.36 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: select 30.35 KB → 30.45 KB (measured 30.42 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: multi-select 37.3 KB → 37.4 KB (measured 37.35 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: chat-message-feedback 5.05 KB → 5.1 KB (measured 5.08 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input-context-picker 19.9 KB → 21.15 KB (measured 21.12 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: prompt-input-tools 23.05 KB → 24.2 KB (measured 24.16 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: conversation-history 19.8 KB → 20.75 KB (measured 20.74 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: button-group 23.4 KB → 24.6 KB (measured 24.55 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: combobox 17.8 KB → 17.9 KB (measured 17.86 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: schema-form 69.7 KB → 69.75 KB (measured 69.73 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: table-cell-actions 19.7 KB → 20.85 KB (measured 20.82 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: split-button 22.4 KB → 23.6 KB (measured 23.58 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: flow-diagram-bind 22.25 KB → 23.45 KB (measured 23.42 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: transfer-list 11.25 KB → 11.35 KB (measured 11.31 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: transfer-list-source 8.45 KB → 8.5 KB (measured 8.49 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: transfer-list-target 8.45 KB → 8.5 KB (measured 8.49 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: date-picker 16.15 KB → 16.2 KB (measured 16.16 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: context-menu 14.7 KB → 15.15 KB (measured 15.12 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: context-menu-root 9.3 KB → 9.35 KB (measured 9.31 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: dropdown-menu 20.6 KB → 21.7 KB (measured 21.68 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: dropdown-menu-root 16.9 KB → 18 KB (measured 17.99 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: multi-select-content 30.2 KB → 30.25 KB (measured 30.24 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: select-content 27.45 KB → 27.5 KB (measured 27.49 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: console-layout 91.4 KB → 91.8 KB (measured 91.75 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: breadcrumb 34.1 KB → 35.3 KB (measured 35.26 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: breadcrumb-root 34.1 KB → 35.25 KB (measured 35.22 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: command 33.75 KB → 33.9 KB (measured 33.86 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: command-root 27.2 KB → 27.3 KB (measured 27.29 KB): the pickers lane's shared `ListState` part and `options`/`items` contract (R1-PICKERS) land together with the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

## DateRangePicker presets list with the pickers contract (2026-11-27, run R1 wave 2 pickers)

Budget-raise: date-range-picker 56.65 KB → 60.55 KB (measured 60.50 KB): the pickers lane's shared `ListState` and `options` contract reach the presets list and the calendar of this entry, together with lane L9's lazy calendar and lane L4's calendar keyboard fixes; each lane budgeted only its own part.

## Table, DataTable and data/ code quality (2026-11-28, run R1 wave 2, lane w2-table)

`table-body`, `table`, `table-root` and `listing-table-section` measure the entry and its static imports (`entryOnly`): the composed Table loads `ListState` on demand, only when the app sets a list state. `data-table-empty` is new (5.6 KB).

Budget-raise: site-layout 85.45 KB → 85.5 KB (measured 85.46 KB): `LazyNodes` takes a `tag` prop so a table can use rows for its placeholders (R1-TABLE-2).

Budget-raise: date-range-picker 56.65 KB → 56.7 KB (measured 56.66 KB): `LazyNodes` takes a `tag` prop so a table can use rows for its placeholders (R1-TABLE-2).

Budget-raise: table-root 3.2 KB → 3.5 KB (measured 3.46 KB): the composed Table's list-state props and events and the lazy `ListState` loader (R1-TABLE-3).

Budget-raise: data-table 62.05 KB → 63.55 KB (measured 63.52 KB): DataTable's `retry` event, `useListState` announcements with the `listState` strings, the `DataTableEmpty` part as the `empty` slot default, the virtual spacer rows and the `data-slot` markers (R1-TABLE-1, 2, 4, 6).

Budget-raise: data-table-load-more 5.2 KB → 5.25 KB (measured 5.21 KB): `data-slot` marker and the `loadingMore` prop name (R1-TABLE-5).

Budget-raise: data-grid 14 KB → 14.15 KB (measured 14.12 KB): `data-slot` marker and paste results spoken through the shared `useAnnouncer` (CODE_QUALITY 3.8).

Budget-raise: console-application-scene 118.75 KB → 120.25 KB (measured 120.22 KB): its fragments compose Table, which now carries the list-state props, the state row in `Table.Body` and `data-slot` markers, and the rule-phases fragment renders its rows in their own `table` element (R1-TABLE-1, 3).

Budget-raise: plan-comparison-section 37.95 KB → 38 KB (measured 37.96 KB): the console mock-up fragments it lazy-loads compose Table, whose parts now carry `data-slot` markers and native table elements (R1-TABLE-1).

Budget-raise: feature-widgets-section 20.95 KB → 21 KB (measured 20.99 KB): the console mock-up fragments it lazy-loads compose Table, whose parts now carry `data-slot` markers and native table elements (R1-TABLE-1).

Budget-raise: listing-index-section 43.95 KB → 45.7 KB (measured 45.68 KB): the Table it composes now carries the list-state props, the state row in `Table.Body` and `data-slot` markers (R1-TABLE-3).

Budget-raise: cli-terminal-section 43.45 KB → 43.5 KB (measured 43.50 KB): the console mock-up fragments it lazy-loads compose Table, whose parts now carry `data-slot` markers and native table elements (R1-TABLE-1).

Budget-raise: feature-tabs-section 55.55 KB → 55.6 KB (measured 55.58 KB): the console mock-up fragments it lazy-loads compose Table, whose parts now carry `data-slot` markers and native table elements (R1-TABLE-1).

Budget-raise: listing-table-section 26.9 KB → 28.35 KB (measured 28.34 KB): the Table it composes now carries the list-state props, the state row in `Table.Body` and `data-slot` markers, and `LazyNodes` takes `tag` for its placeholder rows (R1-TABLE-1, 3).

Budget-raise: table 9.2 KB → 10.7 KB (measured 10.70 KB): the composed Table's list states (the root's props, events and lazy `ListState` loader, `Table.Body`'s state row) and a `data-slot` on every part (R1-TABLE-3).

Budget-raise: table-body 0.55 KB → 1.15 KB (measured 1.15 KB): the list-state row that renders the root's `ListState` and counts the body's rows with `countRenderedNodes` (R1-TABLE-3).

Budget-raise: table-export-button 9.5 KB → 9.55 KB (measured 9.53 KB): the `disabled` and `disabledReason` props and the `data-slot` marker (CODE_QUALITY 3.9, 3.5).

Budget-raise: pagination 5 KB → 5.05 KB (measured 5.01 KB): `data-slot` markers on its parts and the exported `usePaginationContext` (CODE_QUALITY 3.5).

Budget-raise: multi-select-content 22 KB → 22.05 KB (measured 22.01 KB): `LazyNodes` takes a `tag` prop so a table can use rows for its placeholders (R1-TABLE-2).
Budget-raise: flow-diagram 23.1 KB → 23.15 KB (measured 23.10 KB): the steps render native `ul` / `li` and the context composable is exported (R1-TABLE-1, CODE_QUALITY 3.5).

Package unpacked size 36,550,000 → 36,650,000 bytes (measured 36,604,906): the table lane's specs, catalog and AI bundle pages for the list states, `DataTableEmpty` and the native table markup.

## Tables with the pickers contract and the other lanes (2026-11-28, run R1 wave 2 table)

Budget-raise: console-application-scene 120.25 KB → 120.35 KB (measured 120.33 KB): the table lane's native table markup, `data-slot` markers, `disabledReason` and `ListState` states (R1-TABLE) land together with the pickers lane's `ListState` and the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: listing-index-section 46.85 KB → 47.8 KB (measured 47.79 KB): the table lane's native table markup, `data-slot` markers, `disabledReason` and `ListState` states (R1-TABLE) land together with the pickers lane's `ListState` and the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: multi-select-content 30.25 KB → 30.3 KB (measured 30.25 KB): the table lane's native table markup, `data-slot` markers, `disabledReason` and `ListState` states (R1-TABLE) land together with the pickers lane's `ListState` and the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

Budget-raise: select-content 27.5 KB → 27.55 KB (measured 27.51 KB): the table lane's native table markup, `data-slot` markers, `disabledReason` and `ListState` states (R1-TABLE) land together with the pickers lane's `ListState` and the lane L4, L6, L7, L9 or wave 2 changes this entry imports; each lane budgeted only its own part.

`llms-full.txt` 2,700,000 → 2,750,000 bytes (measured 2,704,412, 2026-11-28): the table lane documents the composed Table's list states, the new `DataTableEmpty` companion part and the native table markup, on top of the pickers lane's `ListState` pages.

## Blocks split into parts (2026-11-28, run R1 wave 2 blocks)

Budget-raise: package unpacked 36,750,000 → 36,775,000 bytes (measured 36,752,094): the blocks lane splits twelve block pages into `parts/` and `use-<block>.ts` modules and four copying variants into parts (CODE_QUALITY 3.12, R1-W2B-1). Each new part carries its own typed props interface, JSDoc and imports, so the block folders grow by about 25 KB; moving 95 hand-mapped option lists to `options` takes back about 14 KB.

## Audit 7 fixes, lane F2 (2026-11-28, run R1 wave 4)

Budget-raise: data-table 63.55 KB → 64.5 KB (measured 63.85 KB): the cut column header fade (A7-046) and the stacked principal class (A7-245).

Budget-raise: console-application-scene 120.35 KB → 121.9 KB (measured 120.65 KB): it imports DataTable and charts: the cut-header fade (A7-046), the stacked principal (A7-245) and the reference band label check (A7-095).

Budget-raise: feature-widgets-section 21 KB → 21.25 KB (measured 21.00 KB): it imports CodeBlock, whose label-bar icon gets a sized wrapper (A7-017).

Budget-raise: listing-index-section 47.8 KB → 48.35 KB (measured 47.84 KB): it imports TableBody, whose state row moved into its own tbody (A7-032).

Budget-raise: feature-tabs-section 55.6 KB → 56.2 KB (measured 55.60 KB): it imports CodeBlock, whose label-bar icon gets a sized wrapper (A7-017).

Budget-raise: listing-table-section 28.35 KB → 28.7 KB (measured 28.38 KB): it imports TableBody, whose state row moved into its own tbody (A7-032).

Budget-raise: chart-reference 2.15 KB → 2.3 KB (measured 2.24 KB): the band label now checks every reading under its width, not only the last (A7-095).

Budget-raise: bar-list 9.35 KB → 9.5 KB (measured 9.40 KB): the bars grow with scale instead of width (A7-038 layout-property key).

Budget-raise: code-block 30.45 KB → 30.8 KB (measured 30.45 KB): the label-bar icon gets its own sized wrapper so the icon font applies (A7-017).

Budget-raise: artifact-canvas 8.4 KB → 8.75 KB (measured 8.63 KB): a new private part puts the actions in the header when there is one version (A7-100).

Budget-raise: table 10.7 KB → 10.9 KB (measured 10.75 KB): the state row moved into its own tbody (A7-032).

Budget-raise: table-body 1.15 KB → 1.25 KB (measured 1.21 KB): the state row moved into its own tbody (A7-032).

Budget-raise: contribution-graph 11.15 KB → 11.55 KB (measured 11.42 KB): a scroll composable fades the start edge while earlier weeks are hidden (A7-226).

Budget-raise: package unpacked 36,775,000 → 36,800,000 bytes (measured 36,781,158): lane F2 adds the ContributionGraph scroll composable, the TableCellTags shared observer module, the ArtifactCanvas actions part and the regenerated llms and catalog pages of the specs it changed.

## DropdownMenu loads ListState only for a list state (2026-11-28, run R1 wave 4 F1, A7-034)

The DropdownMenu root loads `ListState` with `defineAsyncComponent` and mounts it only while the menu is loading, failed, has more rows, is filtered or is empty, so a composed menu no longer carries it: `dropdown-menu-root` 18 KB → 14.1 KB, `dropdown-menu` 21.7 KB → 17.75 KB, and the entries that import the menu statically drop 1 to 4 KB. A component that already loads its menu lazily now splits the shared catalog and `useTranslate` into a chunk of their own, which costs a few hundred bytes of chunk overhead there.

Budget-raise: chat-message 17.15 KB → 17.6 KB (measured 17.55 KB): its lazy menu now loads `ListState` lazily too, so the shared `useTranslate` and locale catalog move into their own chunk beside the entry (A7-034).
Budget-raise: chat-message-actions 9.75 KB → 10.1 KB (measured 10.06 KB): its lazy menu now loads `ListState` lazily too, so the shared `useTranslate` and locale catalog move into their own chunk beside the entry (A7-034).
Budget-raise: chat-message-feedback 5.1 KB → 5.45 KB (measured 5.41 KB): its lazy menu now loads `ListState` lazily too, so the shared `useTranslate` and locale catalog move into their own chunk beside the entry (A7-034).
Budget-raise: prompt-input 16.7 KB → 16.8 KB (measured 16.76 KB): its lazy menus now load `ListState` lazily too, so shared modules move into their own chunk beside the entry (A7-034).
Budget-raise: prompt-input-attach-button 7.1 KB → 7.45 KB (measured 7.42 KB): its lazy menu now loads `ListState` lazily too, so the shared `useTranslate` and locale catalog move into their own chunk beside the entry (A7-034).
Budget-raise: sources 4.65 KB → 4.85 KB (measured 4.84 KB): its lazy menu now loads `ListState` lazily too, so the shared `useTranslate`, locale catalog and `safeHref` move into their own chunk beside the entry (A7-034).
Budget-raise: conversation-history 20.75 KB → 21.1 KB (measured 21.08 KB): its lazy menus now load `ListState` lazily too, so shared modules move into their own chunk beside the entry (A7-034).
Budget-raise: context-menu 15.15 KB → 15.2 KB (measured 15.19 KB): closing a pointer-opened menu walks up to the nearest focusable element of the area, or its first control, to return focus there (A7-010).
Budget-raise: context-menu-root 9.35 KB → 9.4 KB (measured 9.38 KB): closing a pointer-opened menu walks up to the nearest focusable element of the area, or its first control, to return focus there (A7-010).

## Audit 7 fixes in the shared controls (2026-11-28, run R1 wave 4 F1)

The lane F1 fixes add a little code to parts many entries import. Each line names the changed parts in the entry's static imports; the sidebar shortcut registry is the one large step (about 1.5 KB on every entry that renders a Sidebar).

Budget-raise: app-layout 24.7 KB → 24.75 KB (measured 24.71 KB, 24.70 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: console-layout-root 91.05 KB → 91.25 KB (measured 91.24 KB, 91.12 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), Sidebar (toggle through the shortcut registry, A7-191), the locale catalog (uploadProgress.processing).
Budget-raise: site-layout 90.35 KB → 90.55 KB (measured 90.51 KB, 90.32 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), NavigationMenu (no layout transition), ScrollArea (tab stop only while overflowing, A7-067), NavigationMenu (part test ids, A7-195), the locale catalog (uploadProgress.processing).
Budget-raise: doc-layout 80 KB → 81.55 KB (measured 81.51 KB, 79.98 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), NavigationMenu (part test ids, A7-195), ScrollArea (tab stop only while overflowing, A7-067), Sidebar (toggle through the shortcut registry, A7-191), the locale catalog (uploadProgress.processing).
Budget-raise: button 3.35 KB → 3.4 KB (measured 3.37 KB, 3.34 KB before the lane): Button (one disabled look, R1-F1-1).
Budget-raise: date-range-picker 60.55 KB → 60.7 KB (measured 60.70 KB, 60.52 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: data-table 63.55 KB → 63.7 KB (measured 63.67 KB, 63.52 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: property-filter 37.6 KB → 37.65 KB (measured 37.61 KB, 37.59 KB before the lane): Button (one disabled look, R1-F1-1), FieldError (A7-163), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: collection-preferences 33.35 KB → 33.5 KB (measured 33.48 KB, 33.28 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), Switch (TT01 touch-target span, A7-060), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: card-list 11.3 KB → 11.35 KB (measured 11.31 KB, 11.28 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: doc-callout 9.5 KB → 9.75 KB (measured 9.71 KB, 9.42 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: doc-code-group 30.9 KB → 31.05 KB (measured 31.03 KB, 30.88 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: quote-tabs 25.5 KB → 25.55 KB (measured 25.51 KB, 25.49 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: console-application-scene 120.35 KB → 120.6 KB (measured 120.56 KB, 120.33 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ScrollArea (tab stop only while overflowing, A7-067), SettingsRow (A7-229), Switch (TT01 touch-target span, A7-060), Tabs (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: article-index-section 41.7 KB → 41.85 KB (measured 41.83 KB, 41.69 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: story-index-section 39.65 KB → 39.8 KB (measured 39.77 KB, 39.61 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: capability-grid-section 8.4 KB → 8.45 KB (measured 8.41 KB, 8.39 KB before the lane): Button (one disabled look, R1-F1-1).
Budget-raise: hero-form-section 56.25 KB → 56.85 KB (measured 56.85 KB, 56.24 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), PhoneInput (centred selected country, A7-084), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: site-header-section 61.15 KB → 61.3 KB (measured 61.26 KB, 61.10 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), NavigationMenu (no layout transition), ScrollArea (tab stop only while overflowing, A7-067), NavigationMenu (part test ids, A7-195), the locale catalog (uploadProgress.processing).
Budget-raise: plan-comparison-section 41.45 KB → 41.7 KB (measured 41.69 KB, 41.44 KB before the lane): Button (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: feature-widgets-section 21 KB → 21.05 KB (measured 21.02 KB, 20.99 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), Progress (translate fill, A7-190), ScrollArea (tab stop only while overflowing, A7-067), SettingsRow (A7-229), Switch (TT01 touch-target span, A7-060), Tabs (no layout transition), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: client-mosaic-section 8.9 KB → 8.95 KB (measured 8.93 KB, 8.85 KB before the lane): Link (touch target and nowrap glyph, A7-164/A7-223), the locale catalog (uploadProgress.processing).
Budget-raise: client-quotes-section 28.65 KB → 28.7 KB (measured 28.67 KB, 28.64 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: job-posting-section 63.3 KB → 63.95 KB (measured 63.92 KB, 63.28 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), PhoneInput (centred selected country, A7-084), Progress (translate fill, A7-190), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: listing-index-section 47.8 KB → 48 KB (measured 47.98 KB, 47.79 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: subject-grid-section 9 KB → 9.05 KB (measured 9.02 KB, 9.00 KB before the lane): Button (one disabled look, R1-F1-1).
Budget-raise: template-gallery-section 30.6 KB → 30.75 KB (measured 30.73 KB, 30.58 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: cli-terminal-section 43.55 KB → 43.65 KB (measured 43.64 KB, 43.50 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), Progress (translate fill, A7-190), ScrollArea (tab stop only while overflowing, A7-067), Switch (TT01 touch-target span, A7-060), Tabs (no layout transition), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: feature-tabs-section 55.6 KB → 55.85 KB (measured 55.83 KB, 55.57 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), Progress (translate fill, A7-190), ScrollArea (tab stop only while overflowing, A7-067), SettingsRow (A7-229), Switch (TT01 touch-target span, A7-060), Tabs (no layout transition), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: media-split-stack-section 18.6 KB → 18.65 KB (measured 18.62 KB, 18.59 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), Progress (translate fill, A7-190), ScrollArea (tab stop only while overflowing, A7-067), SettingsRow (A7-229), Switch (TT01 touch-target span, A7-060), Tabs (no layout transition), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: contact-hub-section 9.9 KB → 9.95 KB (measured 9.94 KB, 9.90 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: listing-table-section 28.35 KB → 28.4 KB (measured 28.38 KB, 28.33 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: site-footer-section 48.35 KB → 48.55 KB (measured 48.53 KB, 48.33 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: newsletter-section 14.3 KB → 14.6 KB (measured 14.57 KB, 14.30 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: timeline-item 17.95 KB → 18 KB (measured 17.96 KB, 17.95 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: error-boundary 7.4 KB → 7.65 KB (measured 7.63 KB, 7.35 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), ErrorBoundary (title through Alert, A7-076), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: tutorial-panel-hotspot 14.4 KB → 14.45 KB (measured 14.42 KB, 14.39 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: message-thread-item 31.05 KB → 31.1 KB (measured 31.07 KB, 31.05 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: tree 15.2 KB → 15.25 KB (measured 15.24 KB, 15.20 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: confirm-dialog 28.6 KB → 28.7 KB (measured 28.70 KB, 28.55 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: phone-input 41.45 KB → 41.8 KB (measured 41.79 KB, 41.42 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), PhoneInput (centred selected country, A7-084), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: language-select 35.4 KB → 35.55 KB (measured 35.54 KB, 35.38 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: select 30.45 KB → 30.6 KB (measured 30.59 KB, 30.44 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: multi-select 37.4 KB → 37.55 KB (measured 37.55 KB, 37.37 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: code-block 30.45 KB → 30.6 KB (measured 30.58 KB, 30.44 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: trace 36.3 KB → 36.35 KB (measured 36.31 KB, 36.27 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: response-loading 2.65 KB → 2.7 KB (measured 2.66 KB, 2.62 KB before the lane): Progress (translate fill, A7-190), the locale catalog (uploadProgress.processing).
Budget-raise: artifact-preview 7.6 KB → 7.65 KB (measured 7.62 KB, 7.60 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: mcp-app-frame 10.25 KB → 10.55 KB (measured 10.52 KB, 10.22 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: chat-message 17.6 KB → 17.65 KB (measured 17.63 KB, 17.14 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), Progress (translate fill, A7-190), the locale catalog (uploadProgress.processing).
Budget-raise: chat-message-root 9.2 KB → 9.25 KB (measured 9.22 KB, 9.17 KB before the lane): Button (one disabled look, R1-F1-1), Progress (translate fill, A7-190), the locale catalog (uploadProgress.processing).
Budget-raise: prompt-input-access-picker 26.1 KB → 26.15 KB (measured 26.11 KB, 26.09 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Progress (translate fill, A7-190), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: conversation-history 21.1 KB → 21.15 KB (measured 21.12 KB, 20.74 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: feedback-reason-dialog 30.8 KB → 30.9 KB (measured 30.88 KB, 30.73 KB before the lane): Button (one disabled look, R1-F1-1), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: prompt-queue 5.45 KB → 5.5 KB (measured 5.47 KB, 5.45 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: subagent-card 6.85 KB → 6.9 KB (measured 6.88 KB, 6.85 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: combobox 17.9 KB → 17.95 KB (measured 17.93 KB, 17.88 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: schema-form 69.75 KB → 70 KB (measured 69.96 KB, 69.74 KB before the lane): Button (one disabled look, R1-F1-1), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), Link (touch target and nowrap glyph, A7-164/A7-223), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), Switch (TT01 touch-target span, A7-060), the locale catalog (uploadProgress.processing).
Budget-raise: video-player 13.05 KB → 13.1 KB (measured 13.10 KB, 13.05 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Progress (translate fill, A7-190), the locale catalog (uploadProgress.processing).
Budget-raise: image-gallery 28 KB → 28.1 KB (measured 28.08 KB, 27.96 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: table-cell-link 20.35 KB → 20.4 KB (measured 20.36 KB, 20.34 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: table-cell-id 5.95 KB → 6 KB (measured 5.96 KB, 5.94 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: table-cell-tags 17.05 KB → 17.1 KB (measured 17.06 KB, 17.03 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: file-token-group 8.2 KB → 8.25 KB (measured 8.21 KB, 8.16 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Progress (translate fill, A7-190), the locale catalog (uploadProgress.processing).
Budget-raise: upload-progress 10.25 KB → 10.3 KB (measured 10.27 KB, 10.19 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Progress (translate fill, A7-190), UploadProgress (Processing status, A7-077), the locale catalog (uploadProgress.processing).
Budget-raise: copy-button 5.6 KB → 5.65 KB (measured 5.61 KB, 5.59 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: log-viewer-header 10.05 KB → 10.1 KB (measured 10.06 KB, 10.05 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: table 10.7 KB → 10.75 KB (measured 10.71 KB, 10.70 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), FieldError (A7-163), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), ToggleGroup (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: table-refresh-button 9.45 KB → 9.5 KB (measured 9.46 KB, 9.45 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: transfer-list 11.35 KB → 11.4 KB (measured 11.36 KB, 11.31 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: transfer-list-source 8.5 KB → 8.55 KB (measured 8.54 KB, 8.49 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: transfer-list-target 8.5 KB → 8.55 KB (measured 8.54 KB, 8.49 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: alert 6.65 KB → 6.95 KB (measured 6.91 KB, 6.61 KB before the lane): Alert (focus handoff on dismiss, A7-006), Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: toast-root 12.1 KB → 12.15 KB (measured 12.12 KB, 12.08 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Progress (translate fill, A7-190), Toast (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: toast-close 3.75 KB → 3.8 KB (measured 3.76 KB, 3.74 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: progress 1.95 KB → 2 KB (measured 1.98 KB, 1.94 KB before the lane): Progress (translate fill, A7-190), the locale catalog (uploadProgress.processing).
Budget-raise: date-picker-clear 3.55 KB → 3.6 KB (measured 3.56 KB, 3.53 KB before the lane): Button (one disabled look, R1-F1-1).
Budget-raise: hint 10.95 KB → 11 KB (measured 10.97 KB, 10.91 KB before the lane): Link (touch target and nowrap glyph, A7-164/A7-223), the locale catalog (uploadProgress.processing).
Budget-raise: switch 2.45 KB → 2.5 KB (measured 2.46 KB, 2.43 KB before the lane): Switch (TT01 touch-target span, A7-060).
Budget-raise: markdown-editor 33.5 KB → 33.55 KB (measured 33.51 KB, 33.45 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), MarkdownEditor (wrapped toolbar, A7-225), Progress (translate fill, A7-190), ScrollArea (tab stop only while overflowing, A7-067), Tabs (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: context-menu 15.2 KB → 15.25 KB (measured 15.21 KB, 15.12 KB before the lane): ContextMenu (focus return after a pointer open, A7-010), the locale catalog (uploadProgress.processing).
Budget-raise: multi-select-content 30.3 KB → 30.45 KB (measured 30.43 KB, 30.25 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: select-content 27.55 KB → 27.7 KB (measured 27.67 KB, 27.51 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: console-layout 91.65 KB → 91.8 KB (measured 91.80 KB, 91.75 KB before the lane): Button (one disabled look, R1-F1-1), DropdownMenu (lazy ListState chunk, A7-034), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), Sidebar (toggle through the shortcut registry, A7-191), the locale catalog (uploadProgress.processing).
Budget-raise: scroll-area 12.35 KB → 12.45 KB (measured 12.44 KB, 12.33 KB before the lane): ScrollArea (tab stop only while overflowing, A7-067).
Budget-raise: sidebar 26.05 KB → 27.55 KB (measured 27.52 KB, 26.02 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), Sidebar (toggle through the shortcut registry, A7-191), the locale catalog (uploadProgress.processing).
Budget-raise: sidebar-root 25.75 KB → 27.25 KB (measured 27.25 KB, 25.74 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), Sidebar (toggle through the shortcut registry, A7-191), the locale catalog (uploadProgress.processing).
Budget-raise: carousel 6.9 KB → 6.95 KB (measured 6.91 KB, 6.89 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: carousel-previous 3.85 KB → 3.9 KB (measured 3.86 KB, 3.84 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: carousel-next 3.85 KB → 3.9 KB (measured 3.86 KB, 3.84 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: link 2.7 KB → 2.8 KB (measured 2.78 KB, 2.68 KB before the lane): Link (touch target and nowrap glyph, A7-164/A7-223), the locale catalog (uploadProgress.processing).
Budget-raise: command 33.9 KB → 33.95 KB (measured 33.92 KB, 33.86 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: command-root 27.3 KB → 27.35 KB (measured 27.35 KB, 27.29 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), the locale catalog (uploadProgress.processing).
Budget-raise: dialog 23.55 KB → 23.7 KB (measured 23.67 KB, 23.52 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: dialog-body 13.95 KB → 14.05 KB (measured 14.03 KB, 13.92 KB before the lane): ScrollArea (tab stop only while overflowing, A7-067).
Budget-raise: drawer 23.75 KB → 23.9 KB (measured 23.87 KB, 23.71 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: drawer-body 13.95 KB → 14.05 KB (measured 14.03 KB, 13.92 KB before the lane): ScrollArea (tab stop only while overflowing, A7-067).
Budget-raise: panel 14.75 KB → 14.85 KB (measured 14.84 KB, 14.73 KB before the lane): ScrollArea (tab stop only while overflowing, A7-067).
Budget-raise: panel-body 13.95 KB → 14.05 KB (measured 14.03 KB, 13.92 KB before the lane): ScrollArea (tab stop only while overflowing, A7-067).
Budget-raise: shortcuts-dialog 27.8 KB → 27.95 KB (measured 27.92 KB, 27.79 KB before the lane): IconButton (one disabled look, R1-F1-1), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: media-tabs 10.6 KB → 10.65 KB (measured 10.60 KB, 10.58 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: tracker 9.65 KB → 9.7 KB (measured 9.65 KB, 9.63 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: multi-select 37.55 KB → 37.6 KB (measured 37.55 KB, 37.37 KB before the lane): Button (one disabled look, R1-F1-1), ListState (DataTable failed-load anatomy, A7-018), ScrollArea (tab stop only while overflowing, A7-067), the locale catalog (uploadProgress.processing).
Budget-raise: response-branches 4.9 KB → 4.95 KB (measured 4.90 KB, 4.88 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: table-live-button 4.6 KB → 4.65 KB (measured 4.60 KB, 4.58 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: toast 12.45 KB → 12.5 KB (measured 12.45 KB, 12.42 KB before the lane): Button (one disabled look, R1-F1-1), IconButton (one disabled look, R1-F1-1), Progress (translate fill, A7-190), Toast (no layout transition), the locale catalog (uploadProgress.processing).
Budget-raise: sidebar-menu-root 21.65 KB → 21.7 KB (measured 21.65 KB, 21.64 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: sidebar-menu-sub-trigger 16.05 KB → 16.1 KB (measured 16.05 KB, 16.04 KB before the lane): IconButton (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: command-input 7.75 KB → 7.8 KB (measured 7.75 KB, 7.73 KB before the lane): Button (one disabled look, R1-F1-1), the locale catalog (uploadProgress.processing).
Budget-raise: css-button 11.2 KB → 11.3 KB (measured 11.25 KB, 11.19 KB before the lane): Button's one disabled look adds the outline and ghost inert classes (R1-F1-1).
Budget-raise: css-icons 15.5 KB → 15.6 KB (measured 15.55 KB, 15.50 KB before the lane): the same Button inert classes (R1-F1-1).

## Audit 7 fixes in content, marketing, sections and docs (2026-11-28, run R1 wave 4, lane F3)

Budget-raise: doc-layout 80 KB → 80.05 KB (measured 80.02 KB): the drawer footer keeps the theme switch at its own width on phones (A7-101), and the page header and outline it imports mark new-tab links with the diagonal arrow (A7-171) (lane F3, audit 7).

Budget-raise: doc-item 13.8 KB → 13.85 KB (measured 13.80 KB): below sm an internal link drops its chevron column (A7-230) (lane F3, audit 7).

Budget-raise: doc-page-header 39.6 KB → 39.7 KB (measured 39.67 KB): a meta action that opens a new tab ends with the diagonal arrow, and on phones the actions wrap under the date on its start edge (A7-171, A7-232) (lane F3, audit 7).

Budget-raise: doc-table-of-contents 4.25 KB → 4.3 KB (measured 4.28 KB): an external group link ends with the diagonal arrow (A7-171) (lane F3, audit 7).

Budget-raise: media-tabs 10.6 KB → 10.65 KB (measured 10.60 KB): in the vertical layout the media slot fills its cell (A7-209) (lane F3, audit 7).

Budget-raise: console-showcase-section 22.5 KB → 22.55 KB (measured 22.50 KB): the phone view switcher sizes its columns to the labels and never breaks a word, and a diagram scene takes its own height below md (A7-050, A7-111) (lane F3, audit 7).

Budget-raise: process-scroll-section 6.2 KB → 6.4 KB (measured 6.39 KB): the step row measures its overflow to be a tab stop only while it scrolls, and draws its focus ring on a layer above the cards (A7-002) (lane F3, audit 7).

Budget-raise: photo-marquee-section 7.9 KB → 7.95 KB (measured 7.90 KB): the marquee loop draws its focus ring on a layer above the faded strip (A7-002) (lane F3, audit 7).

Budget-raise: subject-grid-section 9 KB → 9.05 KB (measured 9.01 KB): article links grow to a 44 px row on a coarse pointer (A7-051) (lane F3, audit 7).

Budget-raise: template-gallery-section 30.6 KB → 30.65 KB (measured 30.62 KB): the integration card draws its focus ring 2px outside the tile, like Button (A7-072) (lane F3, audit 7).

Budget-raise: contact-hub-section 9.9 KB → 9.95 KB (measured 9.92 KB): a rule between the lanes and the channel row (A7-108) (lane F3, audit 7).

Budget-raise: audio-player 10.75 KB → 10.85 KB (measured 10.80 KB): the transcript toggle hides the browser marker and draws a chevron that turns (A7-086) (lane F3, audit 7).

Budget-raise: file-preview 8.5 KB → 8.7 KB (measured 8.65 KB): a blob or data PDF is read and drawn only when its bytes are typed application/pdf, through its own PDF-typed object URL (A7-205) (lane F3, audit 7).

Budget-raise: video-player 13.05 KB → 13.1 KB (measured 13.07 KB): on phones the seek bar takes its own row so the buttons never wrap (A7-044) (lane F3, audit 7).

Budget-raise: package unpacked 36,775,000 → 36,800,000 bytes (measured 36,791,476): the lane F3 audit 7 fixes add about 19 KB of shipped source: the PDF type check in FilePreview, the overflow measure and focus layer of the scroll rows, the spec, catalog and llms text for every changed component, and the examples that name their links and logos (twelve distinct marks in the logo wall).

## Raises after run R1 wave 4

Budget-raise: doc-layout 81.55 KB → 81.6 KB (measured 81.55 KB): the Sidebar shortcut now registers through the shared shortcut registry (F1, A7-191) and the docs chrome phone fixes (F3)

Budget-raise: hero-section 14.5 KB → 14.55 KB (measured 14.51 KB): a center HeroSection with a bottom slot sizes to its content (F3)

Budget-raise: template-gallery-section 30.75 KB → 30.8 KB (measured 30.77 KB): ScrollArea is a tab stop only while it overflows and Button shares one disabled look (F1)

Budget-raise: cli-terminal-section 43.65 KB → 43.7 KB (measured 43.65 KB): the CodeBlock label icon moved into its own sized span (F2, A7-017) and Button shares one disabled look (F1)

Budget-raise: contact-hub-section 9.95 KB → 10 KB (measured 9.96 KB): the Scale Up form shows a visible Phone label (F3)

Budget-raise: video-player 13.1 KB → 13.15 KB (measured 13.12 KB): the video controls fit on phones (F3)

Budget-raise: package unpacked 36,850,000 → 36,925,000 bytes (measured 36,899,297): the audit-7 fixes of lanes F1 and F4 to F7 add block and component source (the profile leave guard, the refused-release and used-by props of the edit blocks, the phone summaries of the account tables, the server-rendered chat history), their guidelines and specs, and the catalog and llms pages rebuilt from them.

## Layout properties stop transitioning (2026-11-28, run R1 lane F9)

The off-canvas Sidebar no longer animates `width` and `min-width`: it holds its width while the
panel slides out and then drops it once (`useSidebarLeave`, decision R1-F9-1). The hold is new
code in the Sidebar and in every layout that renders it. CodeBlock and FilterMenu shrank (their
height tweens are gone).

Budget-raise: sidebar 27.55 KB → 27.75 KB (measured 27.72 KB): the off-canvas collapse holds the rail width while the panel slides out, then drops it once (useSidebarLeave, R1-F9-1)

Budget-raise: sidebar-root 27.25 KB → 27.5 KB (measured 27.45 KB): the off-canvas collapse holds the rail width while the panel slides out, then drops it once (useSidebarLeave, R1-F9-1)

Budget-raise: console-layout 91.8 KB → 92.05 KB (measured 92.00 KB): its Sidebar holds the rail width while the panel slides out, then drops it once (useSidebarLeave, R1-F9-1)

Budget-raise: console-layout-root 91.25 KB → 91.5 KB (measured 91.44 KB): its Sidebar holds the rail width while the panel slides out, then drops it once (useSidebarLeave, R1-F9-1)

Budget-raise: doc-layout 81.6 KB → 81.75 KB (measured 81.72 KB): its Sidebar holds the rail width while the panel slides out, then drops it once (useSidebarLeave, R1-F9-1)

## Raises after run R1 N2 (2026-11-29)

Budget-raise: data-table 64.5 KB → 64.75 KB (measured 64.72 KB): the DataTable WAI-ARIA grid keyboard model and narrow loading summary (A7-074, A7-181), TableCellLink wrapLines and description (A7-265, A7-056), and the shared linked-cell fill and focus ring in the index sections (roadmap 2.13)

Budget-raise: article-index-section 41.85 KB → 41.9 KB (measured 41.87 KB): the DataTable WAI-ARIA grid keyboard model and narrow loading summary (A7-074, A7-181), TableCellLink wrapLines and description (A7-265, A7-056), and the shared linked-cell fill and focus ring in the index sections (roadmap 2.13)

Budget-raise: story-index-section 39.8 KB → 39.85 KB (measured 39.82 KB): the DataTable WAI-ARIA grid keyboard model and narrow loading summary (A7-074, A7-181), TableCellLink wrapLines and description (A7-265, A7-056), and the shared linked-cell fill and focus ring in the index sections (roadmap 2.13)

Budget-raise: template-gallery-section 30.8 KB → 30.85 KB (measured 30.81 KB): the DataTable WAI-ARIA grid keyboard model and narrow loading summary (A7-074, A7-181), TableCellLink wrapLines and description (A7-265, A7-056), and the shared linked-cell fill and focus ring in the index sections (roadmap 2.13)

Budget-raise: table-cell-link 20.4 KB → 20.55 KB (measured 20.50 KB): the DataTable WAI-ARIA grid keyboard model and narrow loading summary (A7-074, A7-181), TableCellLink wrapLines and description (A7-265, A7-056), and the shared linked-cell fill and focus ring in the index sections (roadmap 2.13)

## Component leftovers of audit 7 (2026-11-29, run R1 lane N3)

Budget-raise: doc-prose 5 KB → 5.05 KB (measured 5.01 KB): the small size for prose inside a drawer or card (size prop, data-size, A7-149, R1-N3)

Budget-raise: console-trace-scene 76.6 KB → 77.45 KB (measured 77.44 KB): the scene clips its page at the top of the first row its frame would cut (useSceneRowClip with its resize, mutation and animation listeners, A7-235, R1-N3-7), and FlowDiagram inside it draws branch connectors (A7-218)

Budget-raise: timeline 20.05 KB → 20.1 KB (measured 20.06 KB): the configurable placeholder count (loadingCount, A7-182)

Budget-raise: timeline-root 2.8 KB → 2.85 KB (measured 2.82 KB): the configurable placeholder count (loadingCount, A7-182)

Budget-raise: save-bar 4.8 KB → 4.85 KB (measured 4.82 KB): the centered bar docks full width below @md of the bar (A7-263, R1-N3-3)

Budget-raise: config-provider 15.05 KB → 15.15 KB (measured 15.11 KB): the en catalog gains contributionGraph.hintTouch and the FilePreview remote, remoteDetail and load strings (A7-257, A7-204)

Budget-raise: locales-pt-BR 13.35 KB → 13.45 KB (measured 13.42 KB): the catalog gains contributionGraph.hintTouch and the FilePreview remote, remoteDetail and load strings (A7-257, A7-204)

Budget-raise: locales-es 13.5 KB → 13.55 KB (measured 13.52 KB): the catalog gains contributionGraph.hintTouch and the FilePreview remote, remoteDetail and load strings (A7-257, A7-204)

Budget-raise: tag-editor 23.55 KB → 23.6 KB (measured 23.56 KB): the en catalog it embeds gains contributionGraph.hintTouch and the FilePreview remote strings (A7-257, A7-204)

Budget-raise: file-preview 8.7 KB → 9.1 KB (measured 9.05 KB): deferRemote holds a remote src behind Load preview (useFilePreviewRemote and its empty state with a Button, A7-204, R1-N3-5)

Budget-raise: flow-diagram 23.15 KB → 23.45 KB (measured 23.42 KB): a stacked diagram draws the edges that skip the next step as connectors in an end gutter (branchLinks, data-routed, A7-218, R1-N3-6)

Budget-raise: flow-diagram-root 20.45 KB → 20.7 KB (measured 20.68 KB): a stacked diagram draws the edges that skip the next step as connectors in an end gutter (branchLinks, data-routed, A7-218, R1-N3-6)

## Raises after run R1 N3 and N4 (2026-11-29)

Budget-raise: console-application-scene 121.9 KB → 122.25 KB (measured 122.20 KB): the console scene cuts its page at the first row its frame would slice (A7-235, R1-N3), on top of the sentence-case labels in the console widgets it imports (A7-115, R1-N4-1)

## TagEditor suggestions in a Combobox (2026-11-29, run R1 lane N1)

Budget-raise: tag-editor 23.55 KB → 25.1 KB (measured 25.06 KB): the key and value suggestions open in a Combobox instead of a native datalist (A7-082); the Combobox itself loads as a lazy chunk only when a field has suggestions

## One tooltip at a time (2026-11-29, run R1 lane N1)

Budget-raise: search-trigger 10.45 KB → 10.5 KB (measured 10.47 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: copy-prompt-button 9.8 KB → 9.9 KB (measured 9.84 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: doc-agent-card 15.85 KB → 15.95 KB (measured 15.89 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: button-group 21.75 KB → 21.85 KB (measured 21.81 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: table-cell-time 20.25 KB → 20.3 KB (measured 20.26 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: table-export-button 9.55 KB → 9.65 KB (measured 9.60 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: table-refresh-button 9.5 KB → 9.55 KB (measured 9.51 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: flow-diagram-bind 21.15 KB → 21.2 KB (measured 21.16 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: theme-switcher 18.75 KB → 18.85 KB (measured 18.80 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: markdown-editor 33.55 KB → 33.6 KB (measured 33.55 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: console-layout 92.05 KB → 92.1 KB (measured 92.08 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: sidebar 27.75 KB → 27.8 KB (measured 27.77 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

## Select first screen, list render updates, Command highlight (2026-11-29, run R1 lane N1)

Budget-raise: console-layout-root 91.5 KB → 91.8 KB (measured 91.76 KB): a Command item highlights from the ranges of its own match, and only near the screen (roadmap 2.3); Command tracks which rows are near the screen with one IntersectionObserver so off-screen rows skip the match highlight (roadmap 2.3); its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: site-layout 90.55 KB → 91.25 KB (measured 91.23 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); useSelectSearch opens on the selected row in the middle of the list; a Command item highlights from the ranges of its own match, and only near the screen (roadmap 2.3); Command tracks which rows are near the screen with one IntersectionObserver so off-screen rows skip the match highlight (roadmap 2.3)

Budget-raise: doc-layout 81.75 KB → 82.05 KB (measured 82.01 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; a Command item highlights from the ranges of its own match, and only near the screen (roadmap 2.3); Command tracks which rows are near the screen with one IntersectionObserver so off-screen rows skip the match highlight (roadmap 2.3)

Budget-raise: date-range-picker 60.7 KB → 61.15 KB (measured 61.10 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: property-filter 37.65 KB → 37.7 KB (measured 37.66 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: article-index-section 41.85 KB → 42.25 KB (measured 42.24 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: story-index-section 39.8 KB → 40.2 KB (measured 40.15 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: hero-form-section 56.85 KB → 57.25 KB (measured 57.22 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); useSelectSearch opens on the selected row in the middle of the list; InputGroup passes the Field label id on to its control; Field.Label carries an id the Field records, so a Select list is named by its label

Budget-raise: competitor-comparison-section 21.25 KB → 21.3 KB (measured 21.29 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: plan-comparison-section 41.7 KB → 42.15 KB (measured 42.11 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: job-posting-section 63.95 KB → 64.35 KB (measured 64.31 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); InputGroup passes the Field label id on to its control; useSelectSearch opens on the selected row in the middle of the list; Field.Label carries an id the Field records, so a Select list is named by its label

Budget-raise: listing-index-section 48.35 KB → 48.4 KB (measured 48.38 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: site-footer-section 48.55 KB → 49.05 KB (measured 49.04 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); useSelectSearch opens on the selected row in the middle of the list

Budget-raise: field 4.1 KB → 4.15 KB (measured 4.14 KB): Field.Label carries an id the Field records, so a Select list is named by its label

Budget-raise: field-label 2.4 KB → 2.45 KB (measured 2.42 KB): Field.Label carries an id the Field records, so a Select list is named by its label

Budget-raise: phone-input 41.8 KB → 42.15 KB (measured 42.12 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); InputGroup passes the Field label id on to its control; useSelectSearch opens on the selected row in the middle of the list

Budget-raise: language-select 35.55 KB → 36.05 KB (measured 36.03 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); useSelectSearch opens on the selected row in the middle of the list

Budget-raise: select 30.6 KB → 31 KB (measured 30.96 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: multi-select 37.6 KB → 38.05 KB (measured 38.01 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: feedback-reason-dialog 30.9 KB → 30.95 KB (measured 30.94 KB): Field.Label carries an id the Field records, so a Select list is named by its label

Budget-raise: attribute-editor 21.65 KB → 21.75 KB (measured 21.74 KB): Field.Label carries an id the Field records, so a Select list is named by its label; its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: combobox 17.95 KB → 18.1 KB (measured 18.09 KB): LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: schema-form 70 KB → 70.45 KB (measured 70.43 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1); its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; Field.Label carries an id the Field records, so a Select list is named by its label

Budget-raise: flow-diagram 23.15 KB → 23.2 KB (measured 23.19 KB): its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state; FlowDiagram memoizes the routes per node and hands its cards one stable actions renderer and toggle handler (roadmap 2.1)

Budget-raise: flow-diagram-root 20.45 KB → 20.5 KB (measured 20.45 KB): FlowDiagram memoizes the routes per node and hands its cards one stable actions renderer and toggle handler (roadmap 2.1); its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: input-group-root 1.4 KB → 1.45 KB (measured 1.40 KB): InputGroup passes the Field label id on to its control

Budget-raise: multi-select-content 30.45 KB → 30.8 KB (measured 30.78 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: select-content 27.7 KB → 28.05 KB (measured 28.04 KB): arrow keys mount every option only when they would wrap, and opening on an unmounted selected option mounts them (A7-189); the Select list mounts its first 16 options on open and renders its list state in its own outlet (A7-189); LazyNodes renders each mounted chunk as its own component and keeps its nodes while the slot is unchanged, so revealing a chunk no longer re-renders the shown options (roadmap 2.1)

Budget-raise: console-layout 92.1 KB → 92.4 KB (measured 92.36 KB): a Command item highlights from the ranges of its own match, and only near the screen (roadmap 2.3); Command tracks which rows are near the screen with one IntersectionObserver so off-screen rows skip the match highlight (roadmap 2.3); its Tooltip closes the tooltip that was open when another opens (A7-071), about 0.05 KB of shared open-tooltip state

Budget-raise: command 33.95 KB → 34.2 KB (measured 34.17 KB): a Command item highlights from the ranges of its own match, and only near the screen (roadmap 2.3); Command tracks which rows are near the screen with one IntersectionObserver so off-screen rows skip the match highlight (roadmap 2.3)

Budget-raise: command-root 27.35 KB → 27.6 KB (measured 27.55 KB): Command tracks which rows are near the screen with one IntersectionObserver so off-screen rows skip the match highlight (roadmap 2.3)

Budget-raise: command-item 5.1 KB → 5.15 KB (measured 5.10 KB): a Command item highlights from the ranges of its own match, and only near the screen (roadmap 2.3)

## Raises after run R1 N1 (2026-11-29)

Budget-raise: data-table 64.75 KB → 64.9 KB (measured 64.88 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

Budget-raise: console-application-scene 122.25 KB → 122.45 KB (measured 122.43 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

Budget-raise: console-trace-scene 77.45 KB → 77.55 KB (measured 77.51 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

Budget-raise: story-index-section 40.2 KB → 40.25 KB (measured 40.23 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

Budget-raise: listing-index-section 48.4 KB → 48.45 KB (measured 48.43 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

Budget-raise: flow-diagram 23.45 KB → 23.55 KB (measured 23.51 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

Budget-raise: flow-diagram-root 20.7 KB → 20.8 KB (measured 20.77 KB): N1's stable slot forwarding and per-row active state (roadmap 2.1) and the named chevron transitions, in parts that also carry the DataTable grid keyboard model (A7-074), the FlowDiagram skip connectors (A7-218) and the console scene row clipping (A7-235) or the shared linked-cell fill (roadmap 2.13)

## Raises after run R1 F11 (2026-11-29)

Budget-raise: site-layout 91.25 KB → 91.55 KB (measured 91.53 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: date-range-picker 61.15 KB → 61.4 KB (measured 61.38 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: article-index-section 42.25 KB → 42.55 KB (measured 42.51 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: story-index-section 40.25 KB → 40.5 KB (measured 40.48 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: hero-form-section 57.25 KB → 57.55 KB (measured 57.54 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: plan-comparison-section 42.15 KB → 42.4 KB (measured 42.39 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: job-posting-section 64.35 KB → 64.6 KB (measured 64.60 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: listing-index-section 48.45 KB → 48.75 KB (measured 48.73 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: listing-table-section 28.7 KB → 28.8 KB (measured 28.78 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: site-footer-section 49.05 KB → 49.35 KB (measured 49.31 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: phone-input 42.15 KB → 42.4 KB (measured 42.38 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: language-select 36.05 KB → 36.35 KB (measured 36.32 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: select 31 KB → 31.25 KB (measured 31.24 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: multi-select 38.05 KB → 38.3 KB (measured 38.26 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: combobox 18.1 KB → 18.2 KB (measured 18.19 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: schema-form 70.45 KB → 70.75 KB (measured 70.71 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: multi-select-content 30.8 KB → 31.05 KB (measured 31.03 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

Budget-raise: select-content 28.05 KB → 28.35 KB (measured 28.32 KB): a long Select, MultiSelect or Combobox list opened on a selected option far down mounts only that option's chunk and its neighbours instead of every option, and an arrow key that would step over an unmounted chunk mounts the rest first (R1-F11-1)

## Raises after run R1 N6 (2026-11-29)

Budget-raise: date-range-picker 61.4 KB → 61.45 KB (measured 61.43 KB): a Combobox option row is its own component that reads the highlighted row itself, so an arrow key re-renders the two rows whose highlight changes instead of every row of every lazy chunk (combobox-1k-move 15 → 4 component updates, R1-N6-3)

Budget-raise: combobox 18.2 KB → 18.4 KB (measured 18.36 KB): a Combobox option row is its own component that reads the highlighted row itself, so an arrow key re-renders the two rows whose highlight changes instead of every row of every lazy chunk (combobox-1k-move 15 → 4 component updates, R1-N6-3)

Budget-raise: schema-form 70.75 KB → 70.8 KB (measured 70.76 KB): a Combobox option row is its own component that reads the highlighted row itself, so an arrow key re-renders the two rows whose highlight changes instead of every row of every lazy chunk (combobox-1k-move 15 → 4 component updates, R1-N6-3)

Budget-raise: media-split-section 18.05 KB → 18.1 KB (measured 18.05 KB): LazyNodes now reports when a mounted chunk follows an unmounted one and can reveal the chunk of the first selected option, which replaces the Select's scan for a placeholder between two options (R1-N6-4)

## Run R1, lane D1 (owner decisions of 2026-11-29)

Budget-raise: console-layout-root 91.8 KB → 92.8 KB (measured 92.79 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: site-layout 91.4 KB → 91.45 KB (measured 91.42 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: doc-markdown 42.8 KB → 42.85 KB (measured 42.80 KB): DocCallout is a static note that reads its type word from the docCallout catalog (OD-1129-2); DocMarkdown also renders DocSteps, whose titles are headings (OD-1129-4).

Budget-raise: date-range-picker 61.45 KB → 61.5 KB (measured 61.49 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: data-table 64.9 KB → 64.95 KB (measured 64.92 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: data-table-empty 5.6 KB → 5.65 KB (measured 5.64 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: data-grid 14.15 KB → 14.25 KB (measured 14.20 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: card-list 11.35 KB → 11.4 KB (measured 11.37 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: doc-callout 9.75 KB → 9.9 KB (measured 9.87 KB): DocCallout is a static note that reads its type word from the docCallout catalog (OD-1129-2).

Budget-raise: doc-steps 1.44 KB → 1.55 KB (measured 1.51 KB): DocSteps step titles are headings at the root headingLevel (OD-1129-4).

Budget-raise: doc-steps-root 0.72 KB → 0.75 KB (measured 0.73 KB): DocSteps step titles are headings at the root headingLevel (OD-1129-4).

Budget-raise: console-application-scene 122.45 KB → 122.5 KB (measured 122.48 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: console-trace-scene 77.55 KB → 77.6 KB (measured 77.59 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: article-body-section 55.65 KB → 55.8 KB (measured 55.79 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: hero-form-section 57.4 KB → 57.5 KB (measured 57.48 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: plan-comparison-section 42.3 KB → 42.35 KB (measured 42.31 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: job-posting-section 64.45 KB → 64.6 KB (measured 64.55 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: site-footer-section 49.2 KB → 49.25 KB (measured 49.23 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: newsletter-section 14.6 KB → 14.7 KB (measured 14.65 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: tutorial-panel 10.5 KB → 10.55 KB (measured 10.54 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: tutorial-panel-root 9.7 KB → 9.8 KB (measured 9.77 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: tree 15.25 KB → 15.35 KB (measured 15.30 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: field 4.15 KB → 4.2 KB (measured 4.19 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: field-root 0.93 KB → 1 KB (measured 0.95 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: config-provider 15.15 KB → 15.2 KB (measured 15.15 KB): the six docCallout type words of OD-1129-2 in the catalog.

Budget-raise: locales-pt-BR 13.45 KB → 13.5 KB (measured 13.45 KB): the six docCallout type words of OD-1129-2 in the catalog.

Budget-raise: locales-es 13.55 KB → 13.65 KB (measured 13.61 KB): the six docCallout type words of OD-1129-2 in the catalog.

Budget-raise: multi-select 38.15 KB → 38.2 KB (measured 38.19 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: trace 36.35 KB → 36.4 KB (measured 36.37 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: conversation-history 21.15 KB → 21.3 KB (measured 21.25 KB): ConversationHistory hides Pin on a coarse pointer and moves the row end to the description line of a rich row (OD-1129-5).

Budget-raise: feedback-reason-dialog 30.95 KB → 31 KB (measured 30.96 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: attribute-editor 21.75 KB → 21.8 KB (measured 21.77 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: button-group 21.85 KB → 22.75 KB (measured 22.70 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: combobox 18.4 KB → 18.45 KB (measured 18.43 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: schema-form 70.8 KB → 70.9 KB (measured 70.88 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: file-preview 9.1 KB → 9.15 KB (measured 9.13 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: video-player 13.15 KB → 13.2 KB (measured 13.19 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: image-gallery 28.1 KB → 28.15 KB (measured 28.13 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: table-cell-actions 18.6 KB → 19.5 KB (measured 19.48 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: split-button 22.7 KB → 23.6 KB (measured 23.57 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: flow-diagram-bind 21.2 KB → 22.15 KB (measured 22.10 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: transfer-list 11.4 KB → 11.45 KB (measured 11.41 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: transfer-list-source 8.55 KB → 8.65 KB (measured 8.60 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: transfer-list-target 8.55 KB → 8.6 KB (measured 8.59 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: empty-state 1.35 KB → 1.45 KB (measured 1.41 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: input-group 2.3 KB → 2.35 KB (measured 2.30 KB): Field takes readonly and FieldDescription keys its lock on it (OD-1129-6), which this entry bundles (and, where it draws an empty state, the EmptyState heading of OD-1129-3).

Budget-raise: context-menu 15.25 KB → 16.25 KB (measured 16.20 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: context-menu-root 9.4 KB → 10.3 KB (measured 10.25 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: dropdown-menu 17.75 KB → 18.6 KB (measured 18.57 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: dropdown-menu-root 14.1 KB → 14.95 KB (measured 14.94 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: multi-select-content 30.95 KB → 31 KB (measured 30.95 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: select-content 28.2 KB → 28.25 KB (measured 28.22 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: console-layout 92.4 KB → 93.4 KB (measured 93.35 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: breadcrumb 31.45 KB → 32.35 KB (measured 32.31 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: breadcrumb-root 31.4 KB → 32.3 KB (measured 32.27 KB): the DropdownMenu header and footer regions (OD-1129-1): Tab moves between header, list and footer and a header search moves the active option through aria-activedescendant, in the shared menu root this entry bundles.

Budget-raise: command 34.2 KB → 34.25 KB (measured 34.22 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: command-root 27.6 KB → 27.65 KB (measured 27.61 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

Budget-raise: shortcuts-dialog 27.95 KB → 28 KB (measured 27.98 KB): the EmptyState title is a heading at headingLevel (OD-1129-3), drawn by the list or empty state this entry bundles.

## Raises after run R1 D3 (2026-11-29)

Budget-raise: doc-markdown 42.8 KB → 43.5 KB (measured 43.43 KB): renders maths: `$…$` and `$$` blocks parse into formula nodes drawn by the new MathFormula part, whose KaTeX chunk is lazy (OD-1129-16)

Budget-raise: article-body-section 55.65 KB → 55.75 KB (measured 55.71 KB): renders maths in the page JSON body through the MathFormula part, whose KaTeX chunk is lazy (OD-1129-16)

Budget-raise: tool-approval 11.95 KB → 12.5 KB (measured 12.48 KB): its Markdown text renders inline maths through the MathFormula part (KaTeX stays a lazy chunk, now excluded with entryOnly) (OD-1129-16)

Budget-raise: agent-question 12.45 KB → 13.05 KB (measured 13.00 KB): its Markdown heading renders inline maths through the MathFormula part (KaTeX stays a lazy chunk, now excluded with entryOnly) (OD-1129-16)

Budget-raise: conversation 7.65 KB → 8.5 KB (measured 8.47 KB): scrolling after a send follows ChatGPT: the sent prompt glides to the top over a measured runway and the log stops following the stream until the reader goes to the end (OD-1129-15)

Budget-raise: streaming-response 28.05 KB → 28.95 KB (measured 28.90 KB): renders maths (`$…$`, `\(…\)`, `$$`, `\[`) through the MathFormula part, whose KaTeX chunk is lazy, and its fences at CodeBlock size medium (OD-1129-14, OD-1129-16)

Budget-raise: console-application-scene 122.45 KB → 122.5 KB (measured 122.47 KB): its chat answer renders maths through the MathFormula part, whose KaTeX chunk is lazy (OD-1129-16)

New budget: katex-renderer 89.5 KB (measured 85.19 KB): KaTeX and its stylesheet, the lazy chunk MathFormula loads the first time a formula mounts (OD-1129-16); it is in no other bundle.

## Raises after the owner-decision lanes D1 and D3 (2026-11-29)

Budget-raise: doc-markdown 43.5 KB → 43.7 KB (measured 43.65 KB): the lazy KaTeX maths loader (OD-1129-16) in parts that also carry D1's static DocCallout with its hidden type word (OD-1129-2), the EmptyState heading level (OD-1129-3) or the DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: console-application-scene 122.5 KB → 122.55 KB (measured 122.51 KB): the lazy KaTeX maths loader (OD-1129-16) in parts that also carry D1's static DocCallout with its hidden type word (OD-1129-2), the EmptyState heading level (OD-1129-3) or the DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: article-body-section 55.8 KB → 56.7 KB (measured 56.68 KB): the lazy KaTeX maths loader (OD-1129-16) in parts that also carry D1's static DocCallout with its hidden type word (OD-1129-2), the EmptyState heading level (OD-1129-3) or the DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: tool-approval 12.5 KB → 12.55 KB (measured 12.51 KB): the lazy KaTeX maths loader (OD-1129-16) in parts that also carry D1's static DocCallout with its hidden type word (OD-1129-2), the EmptyState heading level (OD-1129-3) or the DropdownMenu header and footer focus model (OD-1129-1)

## Raises after run R1 E1 (2026-11-29)

Budget-raise: console-layout-root 91.8 KB → 93.0 KB (measured 92.97 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

Budget-raise: site-layout 91.4 KB → 92.6 KB (measured 92.56 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

Budget-raise: doc-layout 82.05 KB → 83.2 KB (measured 83.18 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

Budget-raise: console-layout 92.4 KB → 93.6 KB (measured 93.56 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

Budget-raise: command 34.2 KB → 35.4 KB (measured 35.38 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

Budget-raise: command-root 27.6 KB → 27.8 KB (measured 27.75 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

Budget-raise: command-list 6.05 KB → 7.15 KB (measured 7.11 KB): Command's items fallback ranks every entry itself and mounts its rows lazily, 40 at a time in ranked order, with the keyboard reveal and the sentinel (command-1k 750 → 120 ms, R1-E1-1..3)

## Raises after lane E1 joined the owner-decision lanes (2026-11-30)

Budget-raise: console-layout-root 93.0 KB → 94 KB (measured 93.98 KB): E1's lazy Command rows from the items prop (roadmap 2.3), in layouts that also carry D1's DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: site-layout 92.6 KB → 92.65 KB (measured 92.63 KB): E1's lazy Command rows from the items prop (roadmap 2.3), in layouts that also carry D1's DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: doc-layout 83.2 KB → 83.25 KB (measured 83.22 KB): E1's lazy Command rows from the items prop (roadmap 2.3), in layouts that also carry D1's DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: console-layout 93.6 KB → 94.6 KB (measured 94.56 KB): E1's lazy Command rows from the items prop (roadmap 2.3), in layouts that also carry D1's DropdownMenu header and footer focus model (OD-1129-1)

Budget-raise: command 35.4 KB → 35.45 KB (measured 35.42 KB): E1's lazy Command rows from the items prop (roadmap 2.3), in layouts that also carry D1's DropdownMenu header and footer focus model (OD-1129-1)

## Raises after the CI build of f27a01237 (2026-11-30)

Budget-raise: phone-input 42.3 KB → 42.35 KB (measured 42.30 KB, over by rounding in CI): the country Select carries the lazy option chunks and their reveal for long lists (R1-N1, R1-F11-1, R1-N6).

## Run R1, lane G1 (2026-11-30)

Budget-raise: timeline-root 2.85 KB → 2.9 KB (measured 2.86 KB): the headingLevel prop that sets the heading level of the empty and failed state titles (OD-1129-3, R1-G1-1)

## Run R1, lane B1 (2026-11-30)

Budget-raise: brand 8.1 KB → 8.15 KB (measured 8.12 KB): the tagline lockup of the Brand Book (`Brand variant="tagline"`, R1-B1-1), whose drawing loads lazily so only a page that shows it pays for it; the entry carries the loader and the fourth variant.

Budget-raise: doc-call-to-action 12.65 KB → 12.75 KB (measured 12.70 KB): the tagline lockup of the Brand Book (`Brand variant="tagline"`, R1-B1-1), whose drawing loads lazily so only a page that shows it pays for it; the entry carries the loader and the fourth variant.

Budget-raise: site-header-section 61.3 KB → 61.35 KB (measured 61.32 KB): the tagline lockup of the Brand Book (`Brand variant="tagline"`, R1-B1-1), whose drawing loads lazily so only a page that shows it pays for it; the entry carries the loader and the fourth variant.

Budget-raise: competitor-comparison-section 21.3 KB → 21.35 KB (measured 21.32 KB): the tagline lockup of the Brand Book (`Brand variant="tagline"`, R1-B1-1), whose drawing loads lazily so only a page that shows it pays for it; the entry carries the loader and the fourth variant.

Budget-raise: site-footer-section 49.25 KB → 49.3 KB (measured 49.24 KB): the tagline lockup of the Brand Book (`Brand variant="tagline"`, R1-B1-1), whose drawing loads lazily so only a page that shows it pays for it; the entry carries the loader and the fourth variant.

Budget-raise: brand-globe-scene 14.9 KB → 14.95 KB (measured 14.90 KB): the tagline lockup of the Brand Book (`Brand variant="tagline"`, R1-B1-1), whose drawing loads lazily so only a page that shows it pays for it; the entry carries the loader and the fourth variant.

## Owner review of the chat and sign-in screens (2026-12-01)

Budget-raise: suggestion-group 2.05 KB → 2.15 KB (measured 2.10 KB): the `ghost` variant, a light list of icon and muted text for the chat drawer and the full chat on phones, asked for by the owner on 2026-12-01 (R1-OWN-1).

## Form dialogs submit on ⌘ Enter (2026-12-01)

Budget-raise: feedback-reason-dialog 31 KB → 33.95 KB (measured 33.86 KB): Send feedback now submits on ⌘ Enter (`Ctrl Enter` off Apple) and shows the key, so the entry carries the shared shortcut registry (`useShortcuts`, `useShortcutsEnabled`) and `Kbd`; every form dialog and drawer binds ⌘ Enter to its submit (R1-GKBD-1).

## Run R1, lane GXB (2026-12-01)

The cross-engine fixes of roadmap 1.8 phase A (decisions R1-GXB-5, R1-GXB-6 and R1-GXB-8).

Budget-raise: collection-preferences 33.5 KB → 33.8 KB (measured 33.74 KB): its RadioGroup carries the arrow keys of R1-GXB-8, and its DataTable applies the stacked layout in the next frame (R1-GXB-5).

Budget-raise: card-list 11.4 KB → 11.7 KB (measured 11.68 KB): its RadioGroup carries the arrow keys of R1-GXB-8 (WebKit radios neither wrap nor mirror in right to left).

Budget-raise: embed 1.15 KB → 1.25 KB (measured 1.22 KB): Embed keeps only the sandbox flags the engine supports (R1-GXB-6), so WebKit logs no invalid allow-presentation flag on every embed.

Budget-raise: console-application-scene 122.55 KB → 122.65 KB (measured 122.60 KB): its DataTable applies the stacked layout in the next frame (R1-GXB-5), so WebKit reports no ResizeObserver loop.

Budget-raise: agent-question 13.05 KB → 13.35 KB (measured 13.33 KB): its RadioGroup carries the arrow keys of R1-GXB-8 (WebKit radios neither wrap nor mirror in right to left).

Budget-raise: prompt-input-root 12.55 KB → 12.6 KB (measured 12.56 KB): PromptInput autosize runs in the next frame after a width change (R1-GXB-5), so WebKit reports no ResizeObserver loop.

Budget-raise: feedback-reason-dialog 31 KB → 31.3 KB (measured 31.26 KB): its RadioGroup carries the arrow keys of R1-GXB-8 (WebKit radios neither wrap nor mirror in right to left).

Budget-raise: transfer-list-controls 4.45 KB → 4.5 KB (measured 4.45 KB): TransferList moves focus off a control the move disabled even when Firefox leaves focus on it (lane GXB).

Budget-raise: radio-group-root 3.25 KB → 3.6 KB (measured 3.58 KB): the RadioGroupItem arrow keys of R1-GXB-8 (WebKit radios neither wrap nor mirror in right to left).

Budget-raise: radio-group 3.35 KB → 3.7 KB (measured 3.66 KB): the RadioGroupItem arrow keys of R1-GXB-8 (WebKit radios neither wrap nor mirror in right to left).

Budget-raise: rating 5.8 KB → 6.15 KB (measured 6.11 KB): Rating stars move with their own arrow keys (R1-GXB-8): WebKit's native radios neither wrap nor mirror in right to left.

Budget-raise: radio-group-item 2.4 KB → 2.8 KB (measured 2.75 KB): RadioGroup radios move with their own arrow keys (`onNativeRadioKeydown`, R1-GXB-8), because WebKit's native radios neither wrap nor mirror in right to left.

Budget-raise: feedback-reason-dialog 33.95 KB → 34.2 KB (measured 34.13 KB): the entry now carries both the ⌘ Enter submit with its `Kbd` keycap and shared shortcut registry (R1-GKBD-1) and the RadioGroup arrow keys that wrap and mirror in right to left (R1-GXB-8); each was measured alone, and together they add 0.18 KB more.

## Run R1, lane H-font (2026-12-02)

Budget-raise: css-button 11.3 KB → 11.45 KB (measured 11.38 KB): `Rubik Fallback` is four faces, one per weight in use, each with its own size-adjust and bold local source (R1-HFONT-1), so the swap to Rubik shifts no text in Chromium, Firefox or WebKit; `fonts.css` grew 0.11 KB gzip.

Budget-raise: css-icons 15.6 KB → 15.75 KB (measured 15.69 KB): the same four `Rubik Fallback` faces of R1-HFONT-1 in `fonts.css`, which this fixture loads with the button.

## Run R1, lane I-lang (2026-12-02)

Budget-raise: sidebar-menu 22.1 KB → 22.2 KB (measured 22.13 KB): `SidebarMenu.Item` and `SidebarMenu.SubTrigger` take a `lang` prop, and data-driven rows pass `SidebarMenuNode.lang` to it, so an English-only label on a translated page carries `lang="en"` on its label element (R1-ILANG-1).

Budget-raise: doc-layout 83.25 KB → 83.35 KB (measured 83.29 KB): the same `lang` on SidebarMenu rows (R1-ILANG-1), which this layout bundles for its rail.

Budget-raise: site-layout 92.65 KB → 92.75 KB (measured 92.65 KB, over by rounding): the same `lang` on SidebarMenu rows (R1-ILANG-1), which this layout bundles.

Budget-raise: site-header-section 61.35 KB → 61.45 KB (measured 61.36 KB): the same `lang` on SidebarMenu rows (R1-ILANG-1), which the section bundles for its phone menu.

## Generative UI run, lane fix (2026-12-03)

Budget-raise: llms-full.txt 2,750,000 → 2,765,000 bytes (measured 2,760,302): the `GenerativeView` component page (preview, GU-9; about 13 KB after its spec's Purpose and States were cut to the contract), the Generative UI and Ways to use foundation entries, and the AI chat blocks' `tool` and `structured` slots (GU-6).

Budget-raise: package unpacked 36,975,000 → 37,140,000 bytes (measured 37,102,827): the generative UI run: `catalog/generative.json` (36 KB), `GenerativeView` and its catalog and llms pages, `utils/generative` and `utils/a2ui`, the Generative UI guide, the `azion-ui-generative-ready` rule and the `azion-ui-generative-ui` skill.

Budget-raise: package packed 9,360,000 → 9,395,000 bytes (measured 9,385,383): the same generative UI files, packed.

The `generative-view` entry is new at 15.6 KB (measured 15.59 KB), not a raise: about 9.5 KB is the view's own code, and 6 KB are the locale strings and the bundler runtime it shares with the lazy catalog components; `.specs/generative-view.md` records it.

Budget-raise: config-provider 15.2 KB → 15.35 KB (measured 15.31 KB): the 11 `generativeView` strings (GU-10) the provider ships in its English catalog, the notices and placeholders of the generated view.

Budget-raise: locales-pt-BR 13.5 KB → 13.65 KB (measured 13.62 KB): the same 11 `generativeView` strings in Portuguese.

Budget-raise: locales-es 13.65 KB → 13.8 KB (measured 13.77 KB): the same 11 `generativeView` strings in Spanish.

## Motion review (2026-12-02)

Budget-raise: app-layout 24.75 KB → 24.8 KB (measured 24.77 KB): useAppNavigation returns `currentPage`, the page key the shells use (MO-4).

Budget-raise: console-layout-root 94 KB → 94.1 KB (measured 94.08 KB): the same `currentPage` page key as console-layout (MO-4).

Budget-raise: site-layout 92.65 KB → 93.05 KB (measured 92.99 KB): SiteLayout now plays page-enter on its content zone, keyed on `currentPage` (MO-4).

Budget-raise: doc-layout 83.25 KB → 83.55 KB (measured 83.51 KB): DocLayout now plays page-enter on its content zone, keyed on `currentPage` (MO-4).

Budget-raise: doc-markdown 43.7 KB → 43.85 KB (measured 43.81 KB): its Tabs and Accordion now swap content through catalog Transitions (content-enter on a tab switch, fade-in/fade-out on a disclosure) instead of a hand-made slide and a JS fade (MO-3, MO-4).

Budget-raise: date-range-picker 61.5 KB → 61.6 KB (measured 61.56 KB): the phone backdrop of its shared popover fades in and out (MO-3).

Budget-raise: property-filter 37.7 KB → 37.75 KB (measured 37.71 KB): its suggestion rows take the duration and curve tokens (`duration-moderate-01 ease-productive-entrance`) in place of `duration-150 ease-out` (MO-6).

Budget-raise: brand-globe-scene 14.95 KB → 15 KB (measured 14.96 KB): the spinning globe now makes one eased turn and stops within 5 seconds (WCAG 2.2.2, MO-5).

Budget-raise: runtime-api-cloud 3.5 KB → 3.55 KB (measured 3.53 KB): the pill relight timer now stops after four ticks (WCAG 2.2.2, MO-5).

Budget-raise: site-header-section 61.35 KB → 61.45 KB (measured 61.40 KB): its navigation menu backdrop leaves on the exit curve and its rows take the duration tokens (MO-3, MO-6).

Budget-raise: feature-scroll-section 21.25 KB → 21.3 KB (measured 21.26 KB): MediaScroll staggers its text with the duration tokens in place of `delay-100` / `delay-200` (MO-6).

Budget-raise: network-section 28.3 KB → 28.35 KB (measured 28.31 KB): NetworkMap staggers its pulses with the duration tokens in place of literal delays (MO-6).

Budget-raise: prompt-input 16.8 KB → 16.95 KB (measured 16.90 KB): the slash and mention menu opens and closes with popup-scale-in/out from the side it opens on (MO-3).

Budget-raise: prompt-input-root 12.6 KB → 12.7 KB (measured 12.66 KB): the same popup-scale menu motion as prompt-input (MO-3).

Budget-raise: reasoning 5.25 KB → 5.3 KB (measured 5.26 KB): its body fades in and out when it opens and closes (MO-3).

Budget-raise: subagent-card 6.9 KB → 7 KB (measured 6.97 KB): its body fades in and out when it opens and closes (MO-3).

Budget-raise: tool-call 3.55 KB → 3.7 KB (measured 3.64 KB): its body fades in and out when it opens and closes (MO-3).

Budget-raise: date-picker 16.2 KB → 16.25 KB (measured 16.22 KB): the phone backdrop of its popover fades in and out (MO-3).

Budget-raise: dropdown-menu-root 14.95 KB → 15 KB (measured 14.95 KB): its rows take the duration tokens in place of `duration-150 ease-out` (MO-6).

Budget-raise: console-layout 94.6 KB → 94.7 KB (measured 94.67 KB): ConsoleLayout keys its page on `currentPage`, so a route that only adds an overlay view (a delete dialog) keeps the page behind it still instead of replaying page-enter and remounting it (MO-4).

Budget-raise: command-root 27.8 KB → 27.85 KB (measured 27.82 KB): Command reuses Dialog, whose panel now scales in and out with the catalog popup pair and whose backdrop fades (MO-3).

Budget-raise: dialog-content 18.3 KB → 18.35 KB (measured 18.30 KB): the panel scales in and out with the catalog popup pair and the backdrop fades in and out (MO-3).

Budget-raise: drawer 23.9 KB → 23.95 KB (measured 23.91 KB): the side panel slides with the catalog slide pair for its side and the backdrop fades (MO-3).

Budget-raise: drawer-content 18.45 KB → 18.55 KB (measured 18.52 KB): the side panel slides with the catalog slide pair for its side and the backdrop fades (MO-3).

Budget-raise: console-layout-root 94.1 KB → 94.15 KB (measured 94.11 KB): the shell renders SidebarMenu, whose rows now carry `lang` for a label in another language (R1-ILANG-1), on top of the `currentPage` page key of MO-4.

Budget-raise: console-layout 94.7 KB → 94.75 KB (measured 94.71 KB): the shell renders SidebarMenu, whose rows now carry `lang` for a label in another language (R1-ILANG-1), on top of the `currentPage` page key of MO-4.

Budget-raise: doc-layout 83.55 KB → 83.6 KB (measured 83.55 KB): the shell renders SidebarMenu, whose rows now carry `lang` for a label in another language (R1-ILANG-1), on top of the `currentPage` page key of MO-4.

Budget-raise: footer 4 KB → 4.1 KB (measured 4.00 KB): FooterLink's hidden 24 px hit area (WCAG 2.5.8, R1-ILANG-4), which the compound bundles.

Budget-raise: footer-link 0.77 KB → 0.9 KB (measured 0.85 KB): the hidden `data-slot="touch-target"` span that makes each footer link at least 24 px tall to a mouse (WCAG 2.5.8, R1-ILANG-4).

Budget-raise: message-thread 33.5 KB → 33.6 KB (measured 33.50 KB, over by rounding on CI): its turns now enter with the motion catalog's utilities (MO-3, MO-6) and the log keeps its pin after scroll to latest (1a992e473).

Budget-raise: site-layout 93.05 KB → 93.15 KB (measured 93.07 KB): the layout bundles SidebarMenu rows with `lang` (R1-ILANG-1) and FooterLink's 24 px hit area (R1-ILANG-4), on top of the page-enter of MO-4.

## ArchitectureMap (2026-12-02)

Budget-raise: doc-markdown 43.7 KB → 43.95 KB (measured 43.83 KB): DocMarkdown registers the `<ArchitectureMap>` tag (an async import and its name in the tag list), so a docs page can draw the architecture map (AM-1).

Budget-raise: site-page 10.65 KB → 10.75 KB (measured 10.66 KB): the page-JSON scene registry names the `ArchitectureMap` scene, so a site band can draw the architecture map (AM-1).

Budget-raise: config-provider 15.2 KB → 15.4 KB (measured 15.30 KB): the English catalog it bundles gains the 17 `architectureMap` strings of the new ArchitectureMap (AM-1).

Budget-raise: locales-pt-BR 13.5 KB → 13.75 KB (measured 13.63 KB): the Portuguese `architectureMap` strings of the new ArchitectureMap (AM-1).

Budget-raise: locales-es 13.65 KB → 13.9 KB (measured 13.77 KB): the Spanish `architectureMap` strings of the new ArchitectureMap (AM-1).

Budget-raise: feature-scroll-section 21.25 KB → 21.3 KB (measured 21.25 KB, over by rounding): the English catalog it bundles gains the ArchitectureMap layout switch strings (`architectureMap.layout`, `graph`, `list`, AM-4).

Budget-raise: feature-widgets-section 21.25 KB → 21.3 KB (measured 21.26 KB): the English catalog it bundles gains the ArchitectureMap step string (`architectureMap.stepLink`, AM-6).

Budget-raise: css-icons 15.75 KB → 15.95 KB (measured 15.9 KB): the icon font gains the 26 architecture glyphs ArchitectureMap types draw (API gateway, router, container, microservices, cache, stream, logs, pipeline and the others of AM-5 and AM-6), 0.15 KB gzip.

## One diagram: ArchitectureMap merged into FlowDiagram (2026-12-03)

Budget-raise: hero-section 14.55 KB → 14.8 KB (measured 14.72 KB): the hero topology statically imports the FlowDiagram root, which gains the map props and models (`groups`, `highlightedKeys`, `showControls`, `v-model:selectedKey`, `v-model:orientation`) and the slot that hands the data mode its node and group actions (AM-8); the map layout itself stays a lazy chunk.

Budget-raise: cli-terminal-section 43.7 KB → 44.3 KB (measured 44.21 KB): it bundles the FlowDiagram root and the English catalog, which gain the map props and models and the map strings moved from `architectureMap` into `flowDiagram` (AM-8).

Budget-raise: flow-diagram-bind 22.15 KB → 22.35 KB (measured 22.27 KB): the bind companion bundles the `flowDiagram` English strings, which gain the map strings (connections, steps, Graph and List, zoom) of the merged diagram (AM-8).

Budget-raise: doc-markdown 43.95 KB → 44.05 KB (measured 43.99 KB): DocMarkdown carries both the `<FlowDiagram>` map tag of AM-8 and the catalog Transitions of its Tabs and Accordion (MO-3), each of which grew the entry on its own.

Budget-raise: doc-layout 83.6 KB → 83.7 KB (measured 83.60 KB): the page entrance plays only after a route change (`data-navigated`), so a page's first paint is not transparent (LCP back to 1.7 s on the docs home).

Budget-raise: command 35.45 KB → 35.55 KB (measured 35.47 KB): the highlight moves to the first visible row when the filter hides the highlighted one, so Enter after fast typing opens the top result.

Budget-raise: command-root 27.85 KB → 27.95 KB (measured 27.86 KB): the same first-visible-row highlight as command.

## Generative UI media and the 6.0 branch (2026-12-03)

Budget-raise: generative-view 15.6 KB → 17.4 KB (measured 17.35 KB): GenerativeView carries the shared English catalog and the scene registry, which gained the FlowDiagram layout, zoom and move strings and the architecture scenes (AM-8, AM-9: +1.53 KB), and FilePreview's Download now saves the file inside a generated view (GU-17: +0.23 KB).

Budget-raise: config-provider 15.4 KB → 15.5 KB (measured 15.46 KB): the provider's English catalog holds both the 11 `generativeView` strings (GU-10) and the FlowDiagram layout, zoom and move strings (AM-8, AM-9).

Budget-raise: locales-pt-BR 13.75 KB → 13.8 KB (measured 13.78 KB): the same `generativeView` and FlowDiagram strings in Portuguese.

Budget-raise: locales-es 13.9 KB → 13.95 KB (measured 13.93 KB): the same `generativeView` and FlowDiagram strings in Spanish.

Budget-raise: llms-full.txt 2,765,000 → 2,780,000 bytes (measured 2,776,347): the FlowDiagram architecture pages (AM-1 to AM-10) and the media components' chat channel and URL rule (GU-17) in the full text.

Budget-raise: package unpacked 37,140,000 → 37,385,000 bytes (measured 37,344,296): the FlowDiagram architecture shapes, icons and pages, the motion review, and the media components in `catalog/generative.json` (GU-17).

Budget-raise: package packed 9,395,000 → 9,450,000 bytes (measured 9,440,545): the same files, packed.

## Run R2 focus, inert and naming fixes (2026-12-04)

Run R2 lands the a11y decisions R2-A-1 to R2-A-10, the audit round 7 fixes (A7-R1 to A7-R7) and the lane leftovers (R2-D, R2-E groups). Before raising, the accidental part was removed: `useWindowInactive`, `useHoldsTabbable`, `useModalReturnFocus` and the SaveBar announcement brought `@vueuse/core` (with `@vueuse/shared`, `vue-demi` and the bundler runtime, about 1 KB gzip) into every overlay, layout, tabs, toast and alert entry, and now use the native listener and observers. What is left is the code of those features; each entry below names what grew in it, measured with `check-size`, the limit rounded up to the next 0.05 KB. Seven entries that now load a lazy Tooltip panel or Hint become `entryOnly`, as `check-size` asks (audit-6 A6-271).

Budget-raise: app-layout 24.8 KB → 26.7 KB (measured 26.65 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: console-layout-root 94.15 KB → 97.05 KB (measured 97.00 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the Tooltip panel loads lazily (R2-D-2, R2-D-3); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1).

Budget-raise: console-layout-tools-trigger 4.7 KB → 4.8 KB (measured 4.76 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: site-layout 93.15 KB → 95.25 KB (measured 95.18 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: doc-layout 83.7 KB → 85.5 KB (measured 85.44 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: doc-markdown 44.05 KB → 45 KB (measured 44.95 KB): A Tooltip opens from keyboard focus only (R2-A-3); timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: browser-frame 11.05 KB → 11.25 KB (measured 11.18 KB): The BrowserFrame viewport takes the surrounding dir and lang (A7-R7-3); an inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: search-trigger 10.5 KB → 10.8 KB (measured 10.75 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: copy-prompt-button 9.9 KB → 10.7 KB (measured 10.64 KB): A Tooltip opens from keyboard focus only (R2-A-3); a closed modal returns focus to the trigger or the nearest live element (`utils/tabbable`, R2-A-4); focus stays in the page when CopyPromptButton is dismissed (A7-R1-32).

Budget-raise: doc-agent-card 15.95 KB → 16.8 KB (measured 16.75 KB): A Tooltip opens from keyboard focus only (R2-A-3); a closed modal returns focus to the trigger or the nearest live element (`utils/tabbable`, R2-A-4); focus stays in the page when CopyPromptButton is dismissed (A7-R1-32).

Budget-raise: button 3.4 KB → 3.5 KB (measured 3.43 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: date-picker-root 16 KB → 16.15 KB (measured 16.10 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); locale-ordered same-month ranges and cached zone labels (A7-R1-8, A7-R1-9).

Budget-raise: date-range-picker 61.6 KB → 62.85 KB (measured 62.82 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); NumberInput and Slider round steps through `step-math` (R2-A7-R1-2); calendar days outside min/max are aria-disabled, not disabled (R2-A-6).

Budget-raise: data-table 64.95 KB → 66.7 KB (measured 66.63 KB): ListState renders the no-match description and actions (R2-E4-1); a Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); DataTable keeps a roving tab stop when its focused row is removed.

Budget-raise: data-table-load-more 5.25 KB → 5.75 KB (measured 5.70 KB): DataTable keeps a roving tab stop when its focused row is removed; a closed modal returns focus to the trigger or the nearest live element (`utils/tabbable`, R2-A-4); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: data-table-empty 5.65 KB → 7.3 KB (measured 7.25 KB): ListState renders the no-match description and actions (R2-E4-1); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: data-grid 14.25 KB → 14.45 KB (measured 14.38 KB): DataGrid keeps one tab stop when rows are removed or arrive late (A7-R2-3); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: property-filter 37.75 KB → 36.65 KB entryOnly (measured 36.60 KB): the budget counts the entry and its static imports and leaves out its lazy Tooltip panel chunk (R2-D-3), as the other entryOnly budgets do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: collection-preferences 33.8 KB → 35.25 KB (measured 35.18 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: card-list 11.7 KB → 11.9 KB (measured 11.85 KB): An inert link Button drops its href and keeps role link (A7-R1-33); CardList keeps one box across loading, empty and failed (R2-E3-1); a RadioGroup in a Field.Set is named by its legend (A7-R1-29).

Budget-raise: chip 8.5 KB → 3.95 KB entryOnly (measured 3.88 KB): the budget counts the entry and its static imports and leaves out its lazy Tooltip panel chunk (R2-D-3), as the other entryOnly budgets do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: doc-call-to-action 12.75 KB → 12.8 KB (measured 12.77 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: doc-callout 9.9 KB → 10.15 KB (measured 10.08 KB): Timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: doc-code-group 31.05 KB → 31.65 KB (measured 31.59 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the CodeBlock gutter fits its numbers and plain text is the default (A7-R2-31..33); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: marquee 8.75 KB → 8.9 KB (measured 8.84 KB): Marquee marks get a text name and the row is named from its eyebrow (A7-R5-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: carousel-root 4.1 KB → 4.4 KB (measured 4.33 KB): Each Carousel.Item counts its place through the shared item registry to say "N of M" (R2-A-8); each Carousel.Item names its place, "slide" and "N of M" (R2-A-8); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: media-scroll 5.95 KB → 6.05 KB (measured 5.99 KB): MediaScroll drops in-row media from lg and probes its actions once per render (A7-R5-18).

Budget-raise: feature-item 1.47 KB → 2.45 KB (measured 2.42 KB): Reading the shared catalog through `useTranslate` for the new localized names; FeatureItem announces `target="_blank"` itself (R2-A7-R5-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: media-tabs 10.65 KB → 10.75 KB (measured 10.71 KB): MediaTabs reads its wide query after mount, so hydrated rows become tabs (A7-R5-1); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: console-application-scene 122.65 KB → 125.3 KB (measured 125.23 KB): ListState renders the no-match description and actions (R2-E4-1); a Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); DataTable keeps a roving tab stop when its focused row is removed.

Budget-raise: console-trace-scene 77.6 KB → 78.2 KB (measured 78.17 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ToggleGroup names its locked options (A7-R1-38, A7-R1-39); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: customer-use-cases-section 8.3 KB → 9.4 KB (measured 9.37 KB): Reading the shared catalog through `useTranslate` for the new localized names; FeatureItem announces `target="_blank"` itself (R2-A7-R5-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: article-highlight-section 13.15 KB → 13.25 KB (measured 13.18 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: article-index-section 42.4 KB → 43.3 KB (measured 43.24 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); ToggleGroup names its locked options (A7-R1-38, A7-R1-39).

Budget-raise: story-index-section 40.4 KB → 41.6 KB (measured 41.57 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); a Select footer option is an action, not a row (R2-E4-2).

Budget-raise: hero-section 14.8 KB → 15 KB (measured 14.96 KB): Sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: capability-grid-section 8.45 KB → 9.6 KB (measured 9.56 KB): Reading the shared catalog through `useTranslate` for the new localized names; FeatureItem announces `target="_blank"` itself (R2-A7-R5-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: console-showcase-section 22.55 KB → 22.9 KB (measured 22.83 KB): ToggleGroup names its locked options (A7-R1-38, A7-R1-39); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4).

Budget-raise: copy-command-section 6.15 KB → 6.25 KB (measured 6.21 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: hero-form-section 57.5 KB → 59.35 KB (measured 59.29 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); PhoneInput keeps the caret inside the digits.

Budget-raise: media-split-section 18.1 KB → 22.3 KB (measured 22.24 KB): The new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); reading the shared catalog through `useTranslate` for the new localized names; sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4).

Budget-raise: site-header-section 61.45 KB → 63.7 KB (measured 63.63 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: competitor-comparison-section 21.35 KB → 21.7 KB (measured 21.66 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: plan-comparison-section 42.35 KB → 43.45 KB (measured 43.39 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); a Tooltip opens from keyboard focus only (R2-A-3); ListState renders the no-match description and actions (R2-E4-1).

Budget-raise: pricing-plans-section 22.45 KB → 22.65 KB (measured 22.62 KB): ToggleGroup names its locked options (A7-R1-38, A7-R1-39); an inert link Button drops its href and keeps role link (A7-R1-33); PricingCard reads its default tag, period and action from the locale catalog (A7-R7-10).

Budget-raise: feature-scroll-section 21.3 KB → 25.65 KB (measured 25.61 KB): The new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); reading the shared catalog through `useTranslate` for the new localized names; MediaScroll drops in-row media from lg and probes its actions once per render (A7-R5-18).

Budget-raise: feature-widgets-section 21.3 KB → 21.5 KB (measured 21.47 KB): Sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: network-section 28.35 KB → 28.6 KB (measured 28.53 KB): FeatureItem announces `target="_blank"` itself (R2-A7-R5-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: card-carousel-section 9.6 KB → 10.05 KB (measured 10.00 KB): Each Carousel.Item counts its place through the shared item registry to say "N of M" (R2-A-8); each Carousel.Item names its place, "slide" and "N of M" (R2-A-8); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: client-mosaic-section 8.95 KB → 9 KB (measured 8.96 KB): ClientMosaicSection names its story links by client (A7-R5-15), 27 B gzip over by rounding.

Budget-raise: client-quotes-section 28.7 KB → 28.75 KB (measured 28.72 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: investor-marks-section 5.15 KB → 6.1 KB (measured 6.05 KB): Reading the shared catalog through `useTranslate` for the new localized names; the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: job-posting-section 64.6 KB → 67.25 KB (measured 67.19 KB): JobPostingSection description part with its heading and new-tab names (R2-A7-R5-4); a Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1).

Budget-raise: logo-wall-section 24.65 KB → 24.8 KB (measured 24.77 KB): LogoWallSection names its buttons that open a new tab (A7-R5-4); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4).

Budget-raise: photo-marquee-section 7.95 KB → 8 KB (measured 7.96 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: listing-index-section 48.6 KB → 49.95 KB (measured 49.88 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListingIndexSection filters split into a composable with the no-match state (R2-E4-1); ListState renders the no-match description and actions (R2-E4-1).

Budget-raise: subject-grid-section 9.05 KB → 10.2 KB (measured 10.15 KB): Reading the shared catalog through `useTranslate` for the new localized names; the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts); sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4).

Budget-raise: template-gallery-section 30.85 KB → 31.7 KB (measured 31.64 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); Marquee marks get a text name and the row is named from its eyebrow (A7-R5-2); sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4).

Budget-raise: cli-terminal-section 44.3 KB → 45.6 KB (measured 45.55 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the CodeBlock gutter fits its numbers and plain text is the default (A7-R2-31..33); sections name their `_blank` buttons "(opens in a new tab)" through `useNewTabName`, which brings the English catalog into the entry (R2-A7-R5-4).

Budget-raise: feature-tabs-section 56.2 KB → 57.65 KB (measured 57.58 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); MediaTabs reads its wide query after mount, so hydrated rows become tabs (A7-R5-1); the CodeBlock gutter fits its numbers and plain text is the default (A7-R2-31..33).

Budget-raise: media-split-stack-section 18.65 KB → 18.75 KB (measured 18.68 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: contact-hub-section 10 KB → 10.15 KB (measured 10.09 KB): FeatureItem announces `target="_blank"` itself (R2-A7-R5-7); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: listing-table-section 28.8 KB → 28.85 KB (measured 28.82 KB): An inert link Button drops its href and keeps role link (A7-R1-33); a table sort cycles ascending, descending, none (A7-R2-5); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: site-footer-section 49.3 KB → 50.05 KB (measured 50.01 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); a Select footer option is an action, not a row (R2-E4-2).

Budget-raise: closing-call-to-action-section 9.95 KB → 10.05 KB (measured 10.01 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: newsletter-section 14.7 KB → 14.95 KB (measured 14.92 KB): Timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); an inert link Button drops its href and keeps role link (A7-R1-33); Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4).

Budget-raise: stat-tile 9.4 KB → 9.8 KB (measured 9.76 KB): SparkChart mirrors its series under rtl (A7-R2-18).

Budget-raise: chart-card-resize-handle 2.85 KB → 2.9 KB (measured 2.86 KB): The ChartCard resize handle shows the nesw cursor under rtl (A7-R2-23), 7 B gzip over by rounding.

Budget-raise: spark-chart 4.65 KB → 5.15 KB (measured 5.08 KB): SparkChart mirrors its series under rtl (A7-R2-18).

Budget-raise: tracker 9.7 KB → 9.8 KB (measured 9.77 KB): An inert link Button drops its href and keeps role link (A7-R1-33); Tracker keeps the active block across new items (A7-R2-26); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: timeline 20.1 KB → 20.3 KB (measured 20.24 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); Timeline keeps one box across loading, empty and failed (R2-E3-1).

Budget-raise: timeline-item 18 KB → 18.15 KB (measured 18.08 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: timestamp 17.05 KB → 17.2 KB (measured 17.15 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: error-boundary 7.65 KB → 7.9 KB (measured 7.87 KB): Timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: tutorial-panel 10.55 KB → 10.65 KB (measured 10.60 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: tutorial-panel-root 9.8 KB → 9.85 KB (measured 9.82 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: tutorial-panel-hotspot 14.45 KB → 14.55 KB (measured 14.52 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: message-thread 33.6 KB → 33.7 KB (measured 33.65 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: message-thread-item 31.1 KB → 31.25 KB (measured 31.20 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: message-thread-group 5.6 KB → 5.7 KB (measured 5.63 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: tree 15.35 KB → 15.55 KB (measured 15.52 KB): ListState renders the no-match description and actions (R2-E4-1); an inert link Button drops its href and keeps role link (A7-R1-33); Tree keeps one box across loading, empty and failed (R2-E3-1).

Budget-raise: file-dropzone 5 KB → 5.05 KB (measured 5.02 KB): A FileDropzone folder drop survives one failed entry (A7-R1-10).

Budget-raise: slider 3.2 KB → 3.35 KB (measured 3.30 KB): NumberInput and Slider round steps through `step-math` (R2-A7-R1-2).

Budget-raise: field 4.2 KB → 4.7 KB (measured 4.67 KB): Field.Legend takes a `hint` and registers its id with Field.Set (R2-LEAD-3); Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4); a Field label hint sits outside `<label>` (R2-A7-R1-3).

Budget-raise: field-label 2.45 KB → 2.6 KB (measured 2.55 KB): A Field label hint sits outside `<label>` (R2-A7-R1-3).

Budget-raise: field-description 0.76 KB → 0.8 KB (measured 0.77 KB): Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4).

Budget-raise: field-error 0.64 KB → 0.7 KB (measured 0.65 KB): Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4).

Budget-raise: field-set 0.43 KB → 0.7 KB (measured 0.64 KB): Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4).

Budget-raise: field-legend 0.45 KB → 0.9 KB entryOnly (measured 0.83 KB): now `entryOnly`, since its Tooltip panel or Hint is a lazy chunk (R2-D-3, R2-LEAD-3); the entry grows by Field.Legend takes a `hint` and registers its id with Field.Set (R2-LEAD-3); Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4).

Budget-raise: subheader 6.4 KB → 6.5 KB (measured 6.45 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: save-bar 4.85 KB → 5.45 KB (measured 5.38 KB): SaveBar speaks its status through the shared announcer (R2-A7-R3-7); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: confirm-dialog 28.7 KB → 30.1 KB (measured 30.04 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: config-provider 15.5 KB → 15.7 KB (measured 15.64 KB): The new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: locales-pt-BR 13.8 KB → 14.05 KB (measured 14.01 KB): The run R2 strings in Portuguese (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: locales-es 13.95 KB → 14.2 KB (measured 14.14 KB): The run R2 strings in Spanish (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: phone-input 42.35 KB → 43.55 KB (measured 43.49 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); PhoneInput keeps the caret inside the digits; ListState renders the no-match description and actions (R2-E4-1).

Budget-raise: language-select 36.2 KB → 37 KB (measured 36.96 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); a Select footer option is an action, not a row (R2-E4-2).

Budget-raise: select 31.15 KB → 31.95 KB (measured 31.90 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); a Select footer option is an action, not a row (R2-E4-2).

Budget-raise: multi-select 38.2 KB → 38.4 KB entryOnly (measured 38.36 KB): now `entryOnly`, since its Tooltip panel or Hint is a lazy chunk (R2-D-3, R2-LEAD-3); the entry grows by a Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the Tooltip panel loads lazily (R2-D-2, R2-D-3); ListState renders the no-match description and actions (R2-E4-1).

Budget-raise: code-block 30.8 KB → 31.2 KB (measured 31.17 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the CodeBlock gutter fits its numbers and plain text is the default (A7-R2-31..33); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: log-viewer-content 24.86 KB → 25.05 KB (measured 25.00 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); an inert link Button drops its href and keeps role link (A7-R1-33); the ScrollArea focus ring and keyboard map (A7-R3-15, R2-A-9).

Budget-raise: trace 36.4 KB → 36.6 KB (measured 36.56 KB): ToggleGroup names its locked options (A7-R1-38, A7-R1-39); an inert link Button drops its href and keeps role link (A7-R1-33); Trace keeps one box across loading, empty and failed (R2-E3-1).

Budget-raise: tool-approval 12.55 KB → 12.7 KB (measured 12.64 KB): An inert link Button drops its href and keeps role link (A7-R1-33); Field.Set provides its own context for legend, description and error ids (R2-A7-R1-4); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: agent-question 13.35 KB → 13.5 KB (measured 13.47 KB): An inert link Button drops its href and keeps role link (A7-R1-33); a RadioGroup in a Field.Set is named by its legend (A7-R1-29); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: artifact-canvas 8.75 KB → 8.85 KB (measured 8.78 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: artifact-preview 7.65 KB → 7.75 KB (measured 7.72 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: mcp-app-frame 10.55 KB → 10.8 KB (measured 10.75 KB): Timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: generative-view 17.4 KB → 18.3 KB (measured 18.24 KB): GenerativeView holds model-chosen media until the reader loads it (A7-R4-1, A7-R4-6); GenerativeView accepts an empty src; the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: chat-message 17.65 KB → 17.8 KB (measured 17.73 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: chat-message-root 9.25 KB → 9.35 KB (measured 9.29 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: chat-message-actions 10.1 KB → 10.2 KB (measured 10.15 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: chat-message-feedback 5.45 KB → 5.5 KB (measured 5.47 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: citation 10.15 KB → 10.45 KB (measured 10.42 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: conversation 8.5 KB → 8.6 KB (measured 8.54 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: prompt-input 16.95 KB → 17 KB (measured 16.97 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: prompt-input-root 12.7 KB → 12.85 KB (measured 12.78 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: prompt-input-attach-button 7.45 KB → 7.7 KB (measured 7.64 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: prompt-input-dictate-button 6.05 KB → 6.15 KB (measured 6.10 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: prompt-input-model-picker 20.35 KB → 20.7 KB (measured 20.64 KB): A closed modal returns focus to the trigger or the nearest live element (`utils/tabbable`, R2-A-4); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: prompt-input-access-picker 26.15 KB → 26.3 KB (measured 26.27 KB): ToggleGroup names its locked options (A7-R1-38, A7-R1-39); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: reasoning 5.3 KB → 5.4 KB (measured 5.33 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: streaming-response 28.95 KB → 29.5 KB (measured 29.43 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: conversation-history 21.3 KB → 21.45 KB (measured 21.40 KB): ConversationHistory moves focus after a removal; an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: feedback-reason-dialog 34.2 KB → 36.1 KB (measured 36.06 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: response-branches 4.95 KB → 5 KB (measured 4.96 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: prompt-queue 5.5 KB → 5.55 KB (measured 5.51 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: subagent-card 7 KB → 7.05 KB (measured 7.02 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: attribute-editor 21.8 KB → 22.4 KB (measured 22.34 KB): A Tooltip opens from keyboard focus only (R2-A-3); AttributeEditor announces rows left and errors after Save (A7-R1-14, A7-R1-15); a Field label hint sits outside `<label>` (R2-A7-R1-3).

Budget-raise: code-editor 11.65 KB → 12.25 KB (measured 12.22 KB): CodeEditor keeps focus and its Monaco accessibility settings (A7-R2-28..30).

Budget-raise: button-group 22.75 KB → 23.1 KB (measured 23.03 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: combobox 18.45 KB → 18.65 KB (measured 18.59 KB): ListState renders the no-match description and actions (R2-E4-1); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: tag-editor 25.1 KB → 26.55 KB (measured 26.49 KB): The Tooltip panel loads lazily (R2-D-2, R2-D-3); a Tooltip opens from keyboard focus only (R2-A-3); AttributeEditor announces rows left and errors after Save (A7-R1-14, A7-R1-15).

Budget-raise: schema-form 70.9 KB → 73.45 KB (measured 73.39 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the Tooltip panel loads lazily (R2-D-2, R2-D-3); a Tooltip opens from keyboard focus only (R2-A-3).

Budget-raise: audio-player 10.85 KB → 11.05 KB (measured 11.01 KB): NumberInput and Slider round steps through `step-math` (R2-A7-R1-2); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: file-preview 9.15 KB → 9.25 KB (measured 9.18 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: video-player 13.2 KB → 13.4 KB (measured 13.36 KB): NumberInput and Slider round steps through `step-math` (R2-A7-R1-2); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: image-gallery 28.15 KB → 29.55 KB (measured 29.50 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: overflow-count 15.9 KB → 16.05 KB (measured 16.00 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: table-cell-link 20.55 KB → 20.75 KB (measured 20.70 KB): TableCellLink announces its new-tab target (A5P3-L11-1); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: table-cell-id 6 KB → 6.1 KB (measured 6.03 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: table-cell-time 20.3 KB → 20.6 KB (measured 20.55 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: table-cell-tags 17.1 KB → 17.2 KB (measured 17.14 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: table-cell-actions 19.5 KB → 19.7 KB (measured 19.64 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); a closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: file-token-group 8.25 KB → 8.3 KB (measured 8.26 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: upload-progress 10.3 KB → 10.4 KB (measured 10.34 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: highlight-button 2.65 KB → 2.75 KB (measured 2.68 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: copy-button 5.65 KB → 5.75 KB (measured 5.68 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: copy-text 6.15 KB → 6.25 KB (measured 6.22 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: icon-button 2.8 KB → 2.9 KB (measured 2.84 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: split-button 23.6 KB → 23.8 KB (measured 23.76 KB): SplitButton forwards `aria-describedby` to both segments (A7-R1-40); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: pricing-card 5.5 KB → 6.4 KB (measured 6.35 KB): Reading the shared catalog through `useTranslate` for the new localized names; an inert link Button drops its href and keeps role link (A7-R1-33); PricingCard reads its default tag, period and action from the locale catalog (A7-R7-10).

Budget-raise: log-viewer-header 10.1 KB → 10.2 KB (measured 10.14 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: table-head-cell 5.65 KB → 5.75 KB (measured 5.68 KB): An inert link Button drops its href and keeps role link (A7-R1-33); a table sort cycles ascending, descending, none (A7-R2-5).

Budget-raise: table-sort-button 3.9 KB → 4 KB (measured 3.95 KB): An inert link Button drops its href and keeps role link (A7-R1-33); a table sort cycles ascending, descending, none (A7-R2-5).

Budget-raise: table-export-button 9.65 KB → 4.85 KB entryOnly (measured 4.82 KB): the budget counts the entry and its static imports and leaves out its lazy Tooltip panel chunk (R2-D-3), as the other entryOnly budgets do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: table-refresh-button 9.55 KB → 4.75 KB entryOnly (measured 4.70 KB): the budget counts the entry and its static imports and leaves out its lazy Tooltip panel chunk (R2-D-3), as the other entryOnly budgets do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: table-live-button 4.65 KB → 4.7 KB (measured 4.67 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: pagination 5.05 KB → 5.1 KB (measured 5.07 KB): A data-driven Pagination emits the page it clamps to (A7-R2-8).

Budget-raise: pagination-root 4.95 KB → 5 KB (measured 4.97 KB): A data-driven Pagination emits the page it clamps to (A7-R2-8).

Budget-raise: flow-diagram-bind 22.35 KB → 22.8 KB (measured 22.75 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: transfer-list 11.45 KB → 12.1 KB (measured 12.07 KB): TransferList options take the shared listbox typeahead (R2-A-10); ListState renders the no-match description and actions (R2-E4-1); TransferList typeahead and index-mapped rows (R2-A-10, A7-R2-15).

Budget-raise: transfer-list-source 8.65 KB → 9.3 KB (measured 9.24 KB): TransferList options take the shared listbox typeahead (R2-A-10); ListState renders the no-match description and actions (R2-E4-1); TransferList typeahead and index-mapped rows (R2-A-10, A7-R2-15).

Budget-raise: transfer-list-target 8.6 KB → 9.3 KB (measured 9.24 KB): TransferList options take the shared listbox typeahead (R2-A-10); ListState renders the no-match description and actions (R2-E4-1); TransferList typeahead and index-mapped rows (R2-A-10, A7-R2-15).

Budget-raise: alert 6.95 KB → 7.2 KB (measured 7.15 KB): Timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: list-state 6.66 KB → 6.75 KB (measured 6.72 KB): ListState renders the no-match description and actions (R2-E4-1); an inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: toast 12.5 KB → 13.25 KB (measured 13.22 KB): Toast timers also pause while the window is hidden or blurred (R2-A-7); timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); a closed modal returns focus to the trigger or the nearest live element (`utils/tabbable`, R2-A-4).

Budget-raise: toast-root 12.15 KB → 13 KB (measured 12.93 KB): Toast timers also pause while the window is hidden or blurred (R2-A-7); timers pause while the window is hidden or blurred (`use-window-inactive`, R2-A-7); a closed modal returns focus to the trigger or the nearest live element (`utils/tabbable`, R2-A-4).

Budget-raise: toast-action 3.5 KB → 3.6 KB (measured 3.55 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: date-picker 16.25 KB → 16.4 KB (measured 16.35 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33); locale-ordered same-month ranges and cached zone labels (A7-R1-8, A7-R1-9).

Budget-raise: date-picker-clear 3.6 KB → 3.65 KB (measured 3.62 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: number-input 4.15 KB → 4.4 KB (measured 4.35 KB): NumberInput and Slider round steps through `step-math` (R2-A7-R1-2).

Budget-raise: hint 11 KB → 11.05 KB (measured 11.02 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: password-input 5.45 KB → 5.5 KB (measured 5.46 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: radio-group-root 3.6 KB → 3.7 KB (measured 3.63 KB): A RadioGroup in a Field.Set is named by its legend (A7-R1-29).

Budget-raise: radio-group 3.7 KB → 3.75 KB (measured 3.71 KB): A RadioGroup in a Field.Set is named by its legend (A7-R1-29).

Budget-raise: theme-switcher 18.85 KB → 19.15 KB (measured 19.11 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: context-menu 16.25 KB → 16.45 KB (measured 16.39 KB): A pointer-opened ContextMenu returns focus to the element that held it (R2-A-4); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); a closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: context-menu-root 10.3 KB → 10.4 KB (measured 10.34 KB): A pointer-opened ContextMenu returns focus to the element that held it (R2-A-4); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: dropdown-menu 18.6 KB → 18.75 KB (measured 18.68 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); a closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: dropdown-menu-root 15 KB → 15.1 KB (measured 15.04 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); a closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: dropdown-menu-group 0.96 KB → 1.05 KB (measured 0.98 KB): A closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: multi-select-trigger 10.9 KB → 6.55 KB entryOnly (measured 6.50 KB): the budget counts the entry and its static imports and leaves out its lazy Tooltip panel chunk (R2-D-3), as the other entryOnly budgets do; the lazy chunks are listed by `check-size --lazy`. A lower limit, not a raise (audit-6 A6-271).

Budget-raise: multi-select-content 31 KB → 31.85 KB (measured 31.82 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); MultiSelect matches object values by key.

Budget-raise: select-content 28.25 KB → 29.1 KB (measured 29.03 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); ListState renders the no-match description and actions (R2-E4-1); a Select footer option is an action, not a row (R2-E4-2).

Budget-raise: console-layout 94.75 KB → 97.65 KB (measured 97.60 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the Tooltip panel loads lazily (R2-D-2, R2-D-3); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1).

Budget-raise: resizable 4.3 KB → 4.45 KB (measured 4.42 KB): A Resizable handle points `aria-controls` at its pane and says its value with the unit (R2-A-9, A7-R3-10); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: resizable-handle 3.3 KB → 3.4 KB (measured 3.35 KB): A Resizable handle points `aria-controls` at its pane and says its value with the unit (R2-A-9, A7-R3-10); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: resizable-pane 1.21 KB → 1.3 KB (measured 1.24 KB): A Resizable handle points `aria-controls` at its pane and says its value with the unit (R2-A-9, A7-R3-10).

Budget-raise: scroll-area 12.45 KB → 13.15 KB (measured 13.08 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the ScrollArea focus ring and keyboard map (A7-R3-15, R2-A-9).

Budget-raise: sidebar 27.8 KB → 28.6 KB (measured 28.55 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); a Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: sidebar-root 27.5 KB → 28.35 KB (measured 28.28 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); a Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: carousel 6.95 KB → 7.4 KB (measured 7.35 KB): Each Carousel.Item counts its place through the shared item registry to say "N of M" (R2-A-8); each Carousel.Item names its place, "slide" and "N of M" (R2-A-8); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: carousel-item 0.7 KB → 1.75 KB (measured 1.72 KB): Reading the shared catalog through `useTranslate` for the new localized names; each Carousel.Item names its place, "slide" and "N of M" (R2-A-8); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: carousel-previous 3.9 KB → 3.95 KB (measured 3.92 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: carousel-next 3.9 KB → 3.95 KB (measured 3.92 KB): An inert link Button drops its href and keeps role link (A7-R1-33); the new English strings of run R2 (new-tab names, carousel slide labels, no-match and announcer texts).

Budget-raise: breadcrumb 32.35 KB → 32.45 KB (measured 32.40 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); a closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: breadcrumb-root 32.3 KB → 32.4 KB (measured 32.36 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); a closed DropdownMenu.Group keeps its options mounted so their commands work (R2-E2-1).

Budget-raise: sidebar-menu-root 21.7 KB → 21.8 KB (measured 21.74 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: tabs 16.65 KB → 17 KB (measured 16.95 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); Tabs keeps one tab stop when the selected tab is disabled (R2-A-5); a Tabs panel is a tab stop only while it holds nothing focusable (R2-A-5).

Budget-raise: tabs-content 11.2 KB → 11.65 KB (measured 11.59 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); a Tabs panel is a tab stop only while it holds nothing focusable (R2-A-5).

Budget-raise: navigation-menu 27.25 KB → 27.6 KB (measured 27.57 KB): A closed NavigationMenu bar stays closed while arrows rove it (A7-R3-5).

Budget-raise: navigation-menu-root 16.3 KB → 16.7 KB (measured 16.63 KB): A closed NavigationMenu bar stays closed while arrows rove it (A7-R3-5).

Budget-raise: tooltip 6.35 KB → 6.65 KB (measured 6.60 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: command 35.55 KB → 36.45 KB (measured 36.42 KB): The page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4); the shared modal content shell `useModalContent` and backdrop (R2-D-6).

Budget-raise: command-root 27.95 KB → 28.85 KB (measured 28.82 KB): The page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4); the shared modal content shell `useModalContent` and backdrop (R2-D-6).

Budget-raise: command-input 7.8 KB → 7.85 KB (measured 7.81 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: dialog 23.7 KB → 25 KB (measured 24.96 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: dialog-close 3.8 KB → 3.9 KB (measured 3.83 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: dialog-content 18.35 KB → 19.25 KB (measured 19.19 KB): The page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4); the shared modal content shell `useModalContent` and backdrop (R2-D-6).

Budget-raise: dialog-body 14.05 KB → 14.6 KB (measured 14.55 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the ScrollArea focus ring and keyboard map (A7-R3-15, R2-A-9).

Budget-raise: drawer 23.95 KB → 25.25 KB (measured 25.19 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: drawer-close 3.8 KB → 3.9 KB (measured 3.83 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: drawer-content 18.55 KB → 19.45 KB (measured 19.41 KB): The page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4); the shared modal content shell `useModalContent` and backdrop (R2-D-6).

Budget-raise: drawer-body 14.05 KB → 14.6 KB (measured 14.55 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the ScrollArea focus ring and keyboard map (A7-R3-15, R2-A-9).

Budget-raise: panel 14.85 KB → 15.4 KB (measured 15.36 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the ScrollArea focus ring and keyboard map (A7-R3-15, R2-A-9).

Budget-raise: panel-body 14.05 KB → 14.6 KB (measured 14.55 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the ScrollArea focus ring and keyboard map (A7-R3-15, R2-A-9).

Budget-raise: hover-card 6.25 KB → 6.6 KB (measured 6.54 KB): A Tooltip opens from keyboard focus only (R2-A-3); one outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2).

Budget-raise: hover-card-trigger 1.2 KB → 1.55 KB (measured 1.51 KB): A Tooltip opens from keyboard focus only (R2-A-3).

Budget-raise: popover 11.7 KB → 11.85 KB (measured 11.78 KB): One outside press closes the whole chain of nested popovers (`useOverlayLayer` `chain`, R2-A-2); an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: popover-close 3.85 KB → 3.9 KB (measured 3.87 KB): An inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: shortcuts-dialog 28 KB → 29.4 KB (measured 29.34 KB): A Tabs panel or ScrollArea viewport is a tab stop only while it holds nothing focusable (`use-holds-tabbable`, R2-A-5, R2-A-9); the page behind a modal Dialog or Drawer is inert (`use-inert-outside`, R2-A-1); a closed modal returns focus to the trigger or the nearest live element (R2-A-4).

Budget-raise: contribution-graph 11.55 KB → 11.65 KB (measured 11.59 KB): An inert link Button drops its href and keeps role link (A7-R1-33); `useAnnouncer().prepare()` puts the live region in the page before the first message (R2-A7-R3-7).

Budget-raise: select-item 1.65 KB → 1.7 KB (measured 1.65 KB, 1,694 B): a Select footer option is an action, not a row (`footer-scope`, R2-E4-2).

Budget-raise: sidebar-menu-sub-trigger 16.1 KB → 16.15 KB (measured 16.10 KB, 16,490 B): an inert link Button drops its href and keeps role link (A7-R1-33).

Budget-raise: call-to-action 3.75 KB → 3.8 KB (measured 3.75 KB, 3,845 B): CallToAction draws `titleMuted` only in split and lead (A7-R5-13).

## Package size after run R2 (2026-12-04)

Nothing stray ships (no test, fixture, map or scratch file; the 32 new files are R2 source, block parts and `src/cli/page.d.ts`). The growth over the base is the run R2 content: the block pages in `llms/blocks` now carry every part file a block lists (+119 KB, R2-E4-4), the component pages and `llms-full.txt` carry the R2 spec changes (+49 KB and +29 KB, R2-LEAD-1), the R2 source and composables (+83 KB), the split block parts (+29 KB, R2-E4-5) and the rebuilt catalog and examples (+20 KB).

Budget-raise: package unpacked 37,385,000 → 37,765,000 bytes (measured 37,720,903): the run R2 block parts in `llms/blocks` (R2-E4-4), the R2 spec changes in the component pages and `llms-full.txt` (R2-LEAD-1), and the R2 focus, inert and naming source (R2-A-1 to R2-A-10).

Budget-raise: package packed 9,450,000 → 9,520,000 bytes (measured 9,506,787): the same files, packed.

## Run R3, lane PAG (2026-12-04)

`DataTablePagination` moves to its own `pagination` slot and hands its bar to the table as a render function (R3-PAG-1). The root no longer reads the slot's vnodes (`slot-part-props.ts` removed), so `data-table` falls from 66.63 KB to 66.38 KB and its budget is lowered to 66.45 KB; the part gains the registration of its bar.

Budget-raise: data-table-pagination 5.85 KB → 5.95 KB (measured 5.94 KB): the part registers a render function for its bar, which the table draws under the viewport (R3-PAG-1); the `data-table` budget falls by 0.25 KB.

## Run R4, lane theme (2026-12-05)

The focus ring and popup motion class lists become theme utilities (`focus-ring`, `focus-ring-offset`, `focus-ring-inset`, `popup-enter`, `popup-leave`, R4-TH-2). Each compiles to the same declarations as the list it replaces, so component JS strings get shorter and every JS budget holds. An app stylesheet carries the utility rule next to the single-class rules the files still on the long form keep (the rings without `focus-visible:outline-none`, R4-TH-3), so the console fixture grows until those move too.

Budget-raise: css-console 25.35 KB → 25.45 KB (measured 25.35 KB, over by rounding): the `focus-ring*` and `popup-*` utility rules sit beside the `focus-visible:ring-*` rules the long-form rings still emit (R4-TH-2, R4-TH-3).

## Run R4, lane bugs-a (2026-12-05)

A `stackable` DataTable now draws its stacked layout with a container query instead of a measured switch, so its server markup is already the right layout at any width (R4-BA-1, A6-279). The stacked classes carry the `@max-lg/table:` prefix, the field labels and the select-all bar are always in a stackable table's markup, and a fixed column width moves to a CSS variable applied from `@lg/table` up. That adds about 0.29 KB to `data-table` and to the scene that renders one.

Budget-raise: data-table 66.45 KB → 66.75 KB (measured 66.67 KB): the stacked layout is container-query classes rather than measured ones (R4-BA-1).

Budget-raise: console-application-scene 125.3 KB → 125.4 KB (measured 125.31 KB): it renders a DataTable, which grew by the same container-query classes (R4-BA-1).

`Field.Label` registers its hidden "Required" text with the Field, and the Field exposes `requiredTextId`, so the four controls that describe themselves with it never point at a missing id (R4-BA-2). Three entries that carry `Field` pass their budget by a few bytes.

Budget-raise: field 4.7 KB → 4.75 KB (measured 4.72 KB): the `required` registration list and `requiredTextId` (R4-BA-2).

Budget-raise: newsletter-section 14.95 KB → 15 KB (measured 14.95 KB, at its limit): it renders a `Field` (R4-BA-2).

Budget-raise: feedback-reason-dialog 36.1 KB → 36.15 KB (measured 36.11 KB): it renders a `Field` (R4-BA-2).

Budget-raise: css-console 25.35 KB → 25.45 KB (measured 25.36 KB gzip): the `@max-lg/table:` and `@lg/table:` container-query classes of the stacked DataTable layout (R4-BA-1).

`Rubik Fallback` gains tuned faces for 300, 800 and 900 (seven faces, one per weight Rubik ships), and the Rubik faces claim only the characters their files draw (R4-BA-5). Every fixture that loads `fonts.css` grows by about 0.13 KB gzip.

Budget-raise: css-button 11.45 KB → 11.6 KB (measured 11.54 KB gzip): the three new `Rubik Fallback` faces (R4-BA-5).

Budget-raise: css-console 25.45 KB → 25.6 KB (measured 25.57 KB gzip): the same three faces (R4-BA-5).

Budget-raise: css-icons 15.95 KB → 16.1 KB (measured 16.07 KB gzip): the same three faces (R4-BA-5).

`Tooltip` takes `lang` for its panel, the sidebar rail passes a row's `lang` to it, and `SiteHeaderSection` and `useAppNavigation` carry `lang` on their rows (R4-BA-4). Four entries pass their budget by a few bytes.

Budget-raise: site-layout 95.25 KB → 95.35 KB (measured 95.30 KB): `SiteHeaderSection` passes `lang` in the bar and the sheet (R4-BA-4).

Budget-raise: site-header-section 63.7 KB → 63.8 KB (measured 63.74 KB): the same `lang` bindings (R4-BA-4).

Budget-raise: attribute-editor 22.4 KB → 22.45 KB (measured 22.41 KB): it renders a `Tooltip`, which gains `lang` (R4-BA-4).

Budget-raise: schema-form 73.45 KB → 73.5 KB (measured 73.47 KB): it renders a `Tooltip`, which gains `lang` (R4-BA-4).

## Run R4, lane ART (2026-12-05)

The missing product and solution art of ROADMAP M2.10 row 57 lands in the asset library (R4-ART-1 to R4-ART-4): ten illustrations drawn in code (about 45 KB of SVG, the illustration folder stays under its own 4.49 MB budget), the `workloads-saas-users-to-database` diagram, the `labels.ts` descriptions and the catalog and llms rows that list them. Nothing in a component bundle grows: the drawings load on demand by name.

Budget-raise: package unpacked 37,830,000 → 37,860,000 bytes (measured 37,842,220): ten new illustrations, one new diagram and their catalog, llms and spec rows (R4-ART-1 to R4-ART-4).
