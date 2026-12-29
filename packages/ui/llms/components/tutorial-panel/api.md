# Tutorial Panel API

> The sections of [Tutorial Panel](../tutorial-panel.md) this page holds in full: the API of each part.

The root ships a **compound API**: `index.ts` attaches the provider to the panel, so `<TutorialPanel.Provider>` resolves from the same import. The panel has no open state (the tools region that hosts it owns that), so there is no `Trigger` / `Content`. State flows through `provide`/`inject` (`injection-key.ts`, provided by the provider): the panel reads it through `composables/use-tutorial-panel-context.ts`, which throws outside a provider, and `TutorialPanelHotspot` reads it through the optional variant, which returns null so a hotspot outside a provider renders only its content. Which provider holds the page's one open step is a module-level owner in `lib/open-step-owner.ts`: a provider takes it when it starts or moves a tutorial (or, on mount or when `activeKey` is set from outside, only if no provider holds it), and gives it back on exit and unmount. A provider that does not hold it reports its step as dismissed, so its popover is closed and its marker stays.

- `parts/tutorial-panel-tasks.vue`: internal, not exported: a tutorial's title, description, a progress line derived from the registered tasks (`2 of 3 complete`, spoken through the page announcer `useAnnouncer` when it changes), the ordered task `<ol>` and an actions row. Provides the task registry (`TutorialPanelTasksInjectionKey`, built on the shared `useItemRegistry`, so tasks number in document order) to its tasks. `data-testid` fallback `tutorial-panel-tasks`; the panel passes `<testId>__tutorial`. `data-completed` mirrors its `completed` prop.

- `parts/tutorial-panel-step-row.vue`: internal, not exported: one step in a task. An `<li data-slot="tutorial-step">` with the title; `active` gives it `aria-current="step"` and `tabindex="-1"`; `elsewhere` (the current step's hotspot is not on the page) adds the instructions, `This step is on another page.` and Previous (not on the first step) and Next (Finish on the last), which call the provider's `previous` and `next`; `openable` (the app listens for `open-step`) adds Take me to this step above them as the primary button, and Next becomes an outline button. `data-testid` fallback `tutorial-panel-step-row`; the panel passes `<testId>__step`, with inner parts `__elsewhere`, `__open`, `__previous` and `__next`.

- `parts/tutorial-panel-task.vue`: internal, not exported: one task, a numbered marker, a title and its steps. An `<li>` that registers with the task list on mount (ordinal + `status`), `data-status` mirrors `status` (`pending` / `success`), the `active` task (boolean prop) carries `data-active` and `aria-current="step"`, and an `sr-only` status word (`Not started`, `Current task`, `Complete`). Throws outside the task list. `data-testid` fallback `tutorial-panel-task`.

Exported types: `TutorialPanelTutorial` (`id`, `title`, `description?`, `completed?`, `tasks`), `TutorialPanelTaskData` (`title`, `steps`), `TutorialPanelStep` (`title`, `content`, `hotspotId`), `TutorialPanelHotspotSide`.

The compound `./tutorial-panel` also exports `useTutorialPanelContext` and the `TutorialPanelContext` and `TutorialPanelFlatStep` types.

Composed DS components (relative imports): `help-panel` (root, `Header`), `button`, `list-state`, `tag`, `popover` (the hotspot's step).

## TutorialPanel.Provider

Import: `import TutorialPanelProvider from '@aziontech/ui/tutorial-panel-provider'`

Holds the tutorials, the running tutorial (`v-model:activeKey`), the current step (`v-model:step`, flat across tasks), whether the reader dismissed the current step, and the hotspots on the page. Renders only its slot (no element).
- Props: `tutorials?: TutorialPanelTutorial[]` (default `[]`).
- Models (`defineModel`): `v-model:activeKey` (`string \| null`, default `null`, the parent owns it when bound, the provider keeps it locally when not), `v-model:step` (`number`, default `0`, same rule; equals the step count once the tutorial is finished). Setting `activeKey` from one tutorial to another opens the new one at step 0 with its popover open, unless `step` changes with it; from `null`, `step` is kept, so a saved run resumes where it was.
- Events: `update:activeKey` (`string \| null`) and `update:step` (`number`) from the models; `start` (`(event: Event, id: string)`, the tutorial id, on Start and Restart), `exit` (`(event: Event, id: string)`, on Exit or Back to tutorials), `complete` (`(event: Event, id: string)`: on Finish of the last step), `open-step` (`(event: Event, step: TutorialPanelFlatStep)`, on Take me to this step in the panel: the app opens the page that holds the step, and the step's popover takes focus when its hotspot arrives). Each fires from a button the reader activated (in the panel or a hotspot popover, through the context), so the DOM event comes first and the tutorial id (the step, for `open-step`) second.
- Slot: `default`: the page, with the panel and every hotspot inside.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tutorials` | `TutorialPanelTutorial[]` | `[]` | The tutorials the panel lists and the hotspots on the page belong to. |
| `activeKey` | `string \| null` | `null` | Two-way value (`v-model:activeKey`). |
| `step` | `number` | `0` | Two-way value (`v-model:step`). |

## TutorialPanelHotspot

Import: `import TutorialPanelHotspot from '@aziontech/ui/tutorial-panel-hotspot'` (companion part: import it on its own, it is not attached to the compound)

**companion part** (composes `Popover` and `Button`; exported on its own, not attached): marks a real control as a step. It wraps the control and, while a tutorial that names its `hotspotId` runs, draws a small marker beside it. The current step's marker pulses and opens the step in a popover: the step's title (`Popover.Title`, `.text-title-sm`), `Step n of N` with the task's name, the instructions, and Previous / Next (Finish on the last step). Outside a running tutorial, or outside a provider, it renders only the wrapped control, so hotspots can stay on a page for good. When several steps name the same `hotspotId`, their one marker shows the current step while the tutorial is on one of them, and the first of them otherwise.
- Props: `hotspotId: string` (required): matches the `hotspotId` of a tutorial step; `side?: 'start' | 'end'` (default `'end'`, type `TutorialPanelHotspotSide`), which side of the wrapped control the marker sits on, in reading direction.
- Events: none: moves go through the provider.
- Slot: `default`: the real control the step is about.
- States: `idle` (no marker), `marked` (static marker), `active` (the current step: filled, pulsing, popover open), `dismissed` (the current step closed by the reader, or by another provider taking the open step: filled, no pulse, popover closed). `data-marker` on the root when the marker shows; `data-active` on the root and the marker for the current step; `data-side` mirrors `side`; the popover's `data-state` is owned by `Popover`.
- `data-testid` fallback `tutorial-panel-hotspot`; inner parts `__marker`, `__popover`, `__trigger`, `__step`, `__title`, `__close`, `__previous`, `__next`.
- Keyboard and ARIA: the marker is a `button` in the tab order after the wrapped control (before it with `side="start"`), named `Tutorial step: <title>`, with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` from `Popover.Trigger`; `Enter` / `Space` opens its step and makes it current. The popover is a non-modal `dialog` labelled by the step title and described by `Step n of N`; `Tab` cycles Close, Previous and Next; `Esc` closes the step and returns focus to the marker. Next, Previous and the marker move focus into the new step's popover. The pulse ring and dot are `aria-hidden`; the ring pings three times and stops (WCAG 2.2.2).
- Touch: a 24 px marker with a `before:` pseudo-element that extends the hit area to 40 px, 44 px on a coarse pointer; the root reserves `--spacing-xs` on the marker's outer side (`--spacing-sm` on a coarse pointer, and as much between the marker and its control, so the two hit areas never overlap) so a hotspot flush with a narrow row does not scroll the page sideways.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hotspotId` | `string` |  | **Required.** Matches the `hotspotId` of a tutorial step; the marker shows while that step's tutorial runs. |
| `side` | `'start' \| 'end'` | `'end'` | Which side of the wrapped control the marker sits on, in reading direction. |
