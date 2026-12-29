---
type: new
package: ui
names: DockedPanel, ConsoleLayout, AppLayout
for: Apps with a companion that stays while the person changes page, such as an AI chat or live events.
do: Render a `DockedPanel` in the new `docked-panels` slot of `ConsoleLayout`, and store its models if you want the choices kept.
---

A panel at the side or at the bottom of the console that the person can pin beside the page, resize, move and take to full screen. Its content survives a page change. On a small screen it is a drawer.
