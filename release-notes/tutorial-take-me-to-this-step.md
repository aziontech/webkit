---
type: new
package: ui
names: TutorialPanel
for: Apps with a tutorial that crosses pages.
do: Listen for `open-step` on `TutorialPanel.Provider` and open the page that holds the step it carries.
---

A reader who opened another page in the middle of a tutorial gets a **Take me to this step** button in the panel. The button shows only when the app listens for `open-step`.
