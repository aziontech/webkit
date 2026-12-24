# Motion: Which one to use

> Part of [Motion](../motion.md).

Pick by what is happening on screen. Where a component owns the motion, render the component, never the class.

| What is happening | Use | Owned by |
| --- | --- | --- |
| A wait of unknown length | `Spinner`, or the `loading` prop of Button, IconButton, StatusIndicator | Spinner (`animate-spin`) |
| Content still loading | `Skeleton` | Skeleton, Reasoning, ResponseLoading, AgentActivity, LogViewer (`animate-shimmer`) |
| A bar whose end is unknown | `Progress` with `indeterminate` | Progress |
| A status that lasts: live, streaming, listening, a reply on its way | `StatusIndicator` with `live`, or `animate-status-pulse` on the small mark | StatusIndicator, ResponseLoading, TableLiveButton, ArtifactCanvas |
| Text being typed or streamed | `animate-blink` on the caret | StreamingResponse |
| A route change | `animate-page-enter` on the page's `<main>` | ConsoleLayout and the docs shell already do it |
| Content settling in a page already on screen (loading done, step switch, row added) | `animate-content-enter` / `animate-content-exit`, through a Transition without `appear` | — |
| A tab switch | `animate-content-enter-from-end` / `-from-start` by the tab order (`useEnterFrom`), `animate-content-enter` when there is no order | Tabs (`Tabs.Content`) |
| A backdrop, banner, in-page Alert or disclosure body appearing in place | `animate-fade-in` / `animate-fade-out` | — |
| An anchored popup or a dialog panel | `animate-popup-scale-in` / `-out` with `--popup-origin` | Popover, Tooltip, DropdownMenu, Select, Combobox, DatePicker, Dialog |
| A side panel | `animate-slide-in-end` / `-out-end` (or `-start`) | Drawer |
| A rotating band waiting to advance | `animate-autoplay-progress` | QuoteTabs, MediaTabs, ArticleHighlightSection |
| A logo or photo strip | `Marquee` | Marquee (`animate-brand-marquee`) |
| Decoration: a glow, a caret, a pulse, attention rings, a connector | the `-settle` variant (`spin-settle`, `blink-settle`, `ping-settle`, `flow-dash-settle`) | HighlightButton, Eyebrow, TutorialPanel, FlowDiagram |
| A connector that shows a live status | `animate-flow-dash` | — |
| A texture | `Texture` | Texture (`animate-texture-wave-a/b`) |

Decoration always stops by itself within 5 seconds (WCAG 2.2.2). Only a live status, a loading mark and a strip with a pause control may loop. The one decorative glow that keeps turning is `CopyPromptButton`'s (`animate-spin-slow`); never use that utility anywhere else.
