# Reasoning

> Shows the model's thinking before its response (Cloudscape Thinking pattern, AI Elements Reasoning): a disclosure whose label reads `Thinking` (shimmering) while the model reasons and `Thought for 14 seconds` once it is done, with the trace inside. Collapsed by default in a chat, where the response is the main content. The duration comes from the server (`duration`) or is measured from `streaming` turning on to turning off, rounded to whole seconds. An optional `Skip thinking` lets the reader ask for the response now.

- Import: `import Reasoning from '@aziontech/ui/reasoning'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [reasoning.json](reasoning.json)

## When to use

- The model performs extended reasoning before answering, and the trace helps the reader trust or check the response.

## Do

- Keep it collapsed in chat; open it by default only where reasoning is the point (an editor, a review).
- Never show secrets, token counts or system prompts in the trace.
- Do not replace the label with trace text; the label stays `Thinking` until done.
- Offer `skippable` only when the model can answer meaningfully without finishing.

## Don’t

- Ordinary loading with no reasoning: `response-loading`.
- Agent actions with side effects (calls, commands): `tool-call` and `tool-approval`.
- Progressive steps of a long task: a `stepper` or a list of `tool-call`s.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [response-loading](response-loading.md): loading without a trace.
- [tool-call](tool-call.md): what the agent did, rather than what it thought.
- [streaming-response](streaming-response.md): renders a Markdown trace inside the slot.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `streaming` | `boolean` | `false` | false | The model is still reasoning: the label reads `Thinking` and shimmers; when it turns false the label shows how long it took. |
| `duration` | `number` | `undefined` | false | Seconds the reasoning took, when the server reports it. Without it the component measures from `streaming` turning on to turning off. |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled; collapsed is the default in a chat, where the response is the main content. |
| `skippable` | `boolean` | `false` | false | Offers `Skip thinking` while streaming, for a model that can answer before it finishes reasoning. |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `skip` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The trace: short narration, steps, inline code. Kept as it was once thinking ends. |

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                           |
| -------------- | --------- | ----------- | ------------- | ----------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | The trace was expanded or collapsed. Unbound, the state is local and starts from `defaultOpen`. |

## States

- `data-state="open|closed"` (disclosure), `data-streaming`.
- Label: `Thinking` while streaming; `Thought for {n} seconds` with a duration; `Thought for a few seconds` when neither was measured nor given.

## Accessibility

- Visible focus: the `focus-ring` utility on the trigger.
- Keyboard map: `Tab` to the trigger, `Enter` / `Space` toggles; `Tab` to Skip thinking.
- ARIA: a `button` with `aria-expanded` and `aria-controls` the trace; glyphs `aria-hidden`; the completed label (`Thought for 14 seconds`) is announced through the page's one polite live region (`useAnnouncer`) when thinking ends. The trace is not live.
- Contrast ≥4.5:1 on the muted label and trace.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: `border-s` / `ps-` put the trace rule on the inline start.
- Icons: the chevron-right turns 90° to open, and the opposite way in right-to-left (`rtl:data-[state=open]:-rotate-90`).
- Keyboard: none.
- User data: none.

## Internationalization

| Key                        | English source                           | Override prop |
| -------------------------- | ---------------------------------------- | ------------- |
| `reasoning.thinking`       | `Thinking`                               | —             |
| `reasoning.thought`        | `Thought for {count} second(s)` (plural) | —             |
| `reasoning.thoughtBriefly` | `Thought for a few seconds`              | —             |
| `reasoning.skip`           | `Skip thinking`                          | —             |

- Formatting: plural rules through `Intl.PluralRules`; the count through `Intl.NumberFormat`.

## Responsive

- Container queries: none.
- Narrow: the trigger and Skip wrap.
- Touch: the trigger is at least 32 px tall, 44 px on coarse pointers; Skip is a small `Button` (44 px on coarse pointers).
- Reflow: no horizontal scroll.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for reasoning that is done: it stays collapsed under `Thought for 14 seconds`, and expanding it shows the short trace with identifiers in code.

File: `examples/reasoning/default.vue`

### States

#### Streaming

Use `streaming` while the model is still reasoning: the label reads Thinking and pulses, the trace grows inside, and Skip thinking (`skippable`) ends it early so the label shows how long it took.

File: `examples/reasoning/streaming.vue`

### Behavior

#### Open

Use `v-model:open` when the page opens or closes the traces itself. Two traces: Expand reasoning opens both and Collapse reasoning closes them, and each trigger still toggles its own. The second has no `duration` and no measured time, so it reads `Thought for a few seconds`.

File: `examples/reasoning/open.vue`
