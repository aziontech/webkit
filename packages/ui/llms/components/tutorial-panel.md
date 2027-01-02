---
title: "Tutorial Panel"
description: "The guide that runs tutorials beside the real product."
import: "@aziontech/ui/tutorial-panel"
structure: composition
stability: ga
url: https://design.azion.run/components/tutorial-panel
md_url: https://design.azion.run/components/tutorial-panel.md
json_url: https://design.azion.run/components/tutorial-panel.json
---

# Tutorial Panel

> The guide that runs tutorials beside the real product. It lives in the page's tools or help region, lists the tutorials a reader can take, and while one runs it shows the tutorial's tasks and the reader's place in them. The steps themselves happen on the page: each step points at a `TutorialPanelHotspot` placed beside the real control, and the current step opens there in a popover.

- Import (dot notation): `import TutorialPanel from '@aziontech/ui/tutorial-panel'`
- Root only (tree-shakeable): `import TutorialPanelRoot from '@aziontech/ui/tutorial-panel-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [tutorial-panel.json](tutorial-panel.json)

`TutorialPanel.Provider` wraps the whole page (the content and the tools region), holds the running tutorial and the current step, and is what the panel and every hotspot read. A tutorial starts on a reader's action (the panel's Start); only one step is open on a page at a time. It is the stateful layer over `help-panel`: the panel is a `HelpPanel` with its `Header`, and draws each tutorial with its own internal task list. The hotspot is a part of this component, not a component of its own: it renders nothing without the provider's running tutorial. It is a companion part (it composes `Popover`), so it is imported on its own and not attached to the compound.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Button from '@aziontech/ui/button'
  import TutorialPanel from '@aziontech/ui/tutorial-panel'
  import TutorialPanelHotspot from '@aziontech/ui/tutorial-panel-hotspot'

  const tutorials = [
    {
      id: 'first-service',
      title: 'Create your first service',
      description: 'Two tasks, about three minutes.',
      tasks: [
        {
          title: 'Create a service',
          steps: [
            {
              title: 'Start a new service',
              content: 'Select New service.',
              hotspotId: 'new-service'
            }
          ]
        },
        {
          title: 'Publish it',
          steps: [{ title: 'Deploy', content: 'Select Deploy.', hotspotId: 'deploy' }]
        }
      ]
    }
  ]
  const active = ref(null)
  const step = ref(0)
</script>

<template>
  <TutorialPanel.Provider
    v-model:active-key="active"
    v-model:step="step"
    :tutorials="tutorials"
  >
    <main>
      <TutorialPanelHotspot hotspot-id="new-service">
        <Button label="New service" />
      </TutorialPanelHotspot>
      <TutorialPanelHotspot hotspot-id="deploy">
        <Button
          label="Deploy"
          variant="primary"
        />
      </TutorialPanelHotspot>
    </main>
    <aside>
      <TutorialPanel />
    </aside>
  </TutorialPanel.Provider>
</template>
```

Tree-shaking alternative: the standalone panel and provider from their own entries:

```vue
<script setup>
  import TutorialPanel from '@aziontech/ui/tutorial-panel-root'
  import TutorialPanelProvider from '@aziontech/ui/tutorial-panel-provider'
</script>
```

## When to use

- Use TutorialPanel for guided tutorials whose steps point at real controls through TutorialPanelHotspot.
- A reader learns a product task by doing it on the real screen, step by step, with the instructions pointing at the control they need next.
- A product offers several tutorials in its help region and records which ones the reader finished.
- A first-run or onboarding flow guides the reader through a real create and deploy, not a mock.

## When not to use

- Static help beside the page, with no guided run: use `help-panel`.
- The step rail of a multi-step task in the app: use `stepper`, or `wizard` for a create flow with its footer.
- A multi-step create flow whose steps are forms in one surface: use `wizard`.
- Ordered steps the reader navigates inside a page: use `stepper`.
- A single tip pinned to one control: use `popover` or `hint`.
- An empty page that needs one call to action: use `empty-state`.

## Do

- Wrap the whole page in `TutorialPanel.Provider`, so the panel and every hotspot share one state.
- Start a tutorial on a reader's action (the panel's Start, or a call to action that sets `activeKey`), never by presetting `activeKey` on the page's first render: a step popover over the page before the reader asked for it hides what they came to read.
- One step is open on a page at a time. When a provider starts or moves a tutorial it takes the open step, and the step another provider had open closes (its marker stays and reopens it).
- Keep tutorials as data (`TutorialPanelTutorial[]`): the panel lists them and the hotspots on the page read the same steps. This is the one place a config array is right: the step content is shown away from where it is declared.
- One step, one control. Write the step title as the action (`Name the service`) and the content as one or two sentences.
- Place every `TutorialPanelHotspot` a tutorial names on the page that holds its control. While the current step's hotspot is not on the page, the panel shows the step's instructions with Previous and Next (Finish on the last step), and focus moves to the step there.
- A reader who opened another page in the middle of a tutorial comes back with Take me to this step: listen for `open-step` on the provider and open the page of the step it carries. Without a listener the panel does not show the button.
- A tutorial that crosses pages: bind `v-model:step`, watch it, and open the page that holds the new step with the app's own router. The component never navigates: `update:step` and `open-step` are the signals, and the app keeps which page holds each step. When the page arrives, the step's popover opens and takes focus from the panel.
- Set `completed` on a tutorial from what the product recorded (the `complete` event), not from a click.
- Bind `v-model:activeKey` and `v-model:step` and persist them when a tutorial must survive a navigation.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `TutorialPanel.Provider`: Event `@finish` is now `@complete`.
- On `TutorialPanel.Provider`: `active` is now `activeKey`.

## Related

- [help-panel](help-panel.md): the parts the panel draws with; use it alone for help without a guided run.
- [popover](popover.md): what a `TutorialPanelHotspot` opens; the step's title, content and Previous / Next live in it.
- [drawer](drawer.md): the host of the tools region on narrow screens; the panel goes inside it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The panel's heading. Empty uses the locale catalog (`Tutorials`). |
| `description` | `string` | `''` | One line under the heading. Empty uses the locale catalog. |
| `ariaLabel` | `string` | `''` | Accessible name for the panel's landmark. Empty uses the title. |
| `loading` | `boolean` | `false` | Renders skeleton lines in place of the content while the tutorials load. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `completion` | { tutorial: TutorialPanelTutorial } | Extra content on the completion screen, such as a feedback link. |

### Parts

Props, events and slots of each part: [tutorial-panel/api.md](tutorial-panel/api.md).

- `TutorialPanel.Provider`: `@aziontech/ui/tutorial-panel-provider`
- `TutorialPanelHotspot`: `@aziontech/ui/tutorial-panel-hotspot`

## States

- Visual states: `list`, `running`, `complete`, `empty` (no tutorials, rendered by the `ListState` empty state, test id `<testId>__state`, titled with `tutorialPanel.emptyTitle`), `loading`
- `data-view` on the root: `list` | `running` | `complete`
- `data-completed` on each list item mirrors the tutorial's `completed`
- In `running`, each task's status is derived from the current step: `success` when every step of the task is behind it, `pending` otherwise; the task that holds the current step is `active`. The current step's row carries `aria-current="step"`.
- `running`, step elsewhere: the current step's hotspot is not on the page, so its row shows the instructions, `This step is on another page.`, Take me to this step (when the app listens for `open-step`) and the moves. They leave the panel as soon as the hotspot is on the page.
- `complete` shows a completion section (check icon, `Tutorial complete`, `You finished <title>.`, the `completion` slot, Restart and Back to tutorials) above the task list, every task complete.

## Accessibility

- Keyboard map: `Tab` moves through Start / Restart, Take me to this step, Previous and Next of a step on another page, Exit, Restart and Back. Focus management: Start moves focus to the current step's popover (through its hotspot) or, when that hotspot is not on the page, to the step's row in the panel, where `Tab` reaches Take me to this step, Previous and Next; Take me to this step moves focus the same way; when the step's hotspot reaches the page and focus is still on that row, focus moves on to the step's popover. A page that loads with a saved run never moves focus. Finish moves focus to the `Tutorial complete` heading; Exit and Back move focus to the list's heading.
- ARIA: the panel is a `HelpPanel` complementary landmark named by `ariaLabel` or the title. Each list item's Start button is described by its tutorial's heading (`aria-describedby`), so repeated buttons are distinct. The task progress line is plain text; its changes are spoken through the page announcer `useAnnouncer`. The current step row carries `aria-current="step"`.

## Right-to-left

- Icons: `az az-circle-check` (not mirrored), `az az-log-out` on Exit (mirrored under `rtl` by the stylesheet, like every glyph in `DIRECTIONAL_ICONS`, so the arrow points toward the reading end).

## Responsive

- Container queries: inherits `@container/help-panel` from `HelpPanel`; no breakpoint of its own: the list and the task rows stack at every width.
- Narrow: the panel goes inside a `Drawer` (the tools region on phones); its content reflows to the drawer width.
- Touch: targets are the composed small `Button`s (≥ 24 px; the drawer host gives them room).
- Reflow: no horizontal scroll at 320 px; titles wrap.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `tutorialPanel.title` | `Tutorials` | `title` |
| `tutorialPanel.description` | `Learn the product by doing a real task, one step at a time.` | `description` |
| `tutorialPanel.listLabel` | `Available tutorials` | — |
| `tutorialPanel.emptyTitle` | `No tutorials yet` | — |
| `tutorialPanel.start` | `Start tutorial` | — |
| `tutorialPanel.restart` | `Restart tutorial` | — |
| `tutorialPanel.exit` | `Exit tutorial` | — |
| `tutorialPanel.back` | `Back to tutorials` | — |
| `tutorialPanel.completed` | `Completed` | — |
| `tutorialPanel.completedTitle` | `Tutorial complete` | — |
| `tutorialPanel.completedDescription` | `You finished {title}.` | — |
| `tutorialPanel.taskCount` | `{count} task` / `{count} tasks` | — |
| `tutorialPanel.stepCount` | `{count} step` / `{count} steps` | — |
| `tutorialPanel.taskComplete` | `Complete` | — |
| `tutorialPanel.taskCurrent` | `Current task` | — |
| `tutorialPanel.taskNotStarted` | `Not started` | — |
| `tutorialPanel.stepElsewhere` | `This step is on another page.` | — |
| `tutorialPanel.stepOpen` | `Take me to this step` | — |
| `tutorialPanel.progress` | `{complete} of {total} complete` | — |
| `tutorialPanel.hotspotLabel` | `Tutorial step: {title}` | — |
| `tutorialPanel.hotspotStepOf` | `Step {current} of {total}` | — |
| `tutorialPanel.hotspotPrevious` | `Previous` | — |
| `tutorialPanel.hotspotNext` | `Next` | — |
| `tutorialPanel.hotspotFinish` | `Finish` | — |

- Formatting: plurals through `Intl.PluralRules` (the catalog's plural messages); tutorial content is the consumer's own text.

## Examples

4 examples: Default, Loading, Step elsewhere, Completed. Each one with its summary and code: [tutorial-panel/examples.md](tutorial-panel/examples.md).
