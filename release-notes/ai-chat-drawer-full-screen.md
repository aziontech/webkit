---
type: improved
package: ui
names: ai-chat-drawer, Drawer
for: Apps with the AI assistant in a drawer.
do: Copy the block again, render it once in the `docked-panels` slot of `ConsoleLayout`, and bind `v-model:open` to your Agent button. Remove `workload`; your own page is the page behind it. On your own Drawer, set `full-screen` where the person may enlarge it.
---

The AI assistant is now a panel the person can pin beside the page, move to the bottom, resize and take to full screen. The conversation, the text being written and a running answer stay as they were, also when the page changes. The block starts closed and no longer draws a page or an Agent button of its own.
