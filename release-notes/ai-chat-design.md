---
type: improved
package: ui
names: PromptInput, Sources, SuggestionGroup, StreamingResponse, ChatMessage, AI chat blocks
for: Apps with an AI chat.
do: Move `PromptInput.ModelPicker` to the `end` slot. Put speed, on/off settings and `PromptInput.AccessPicker` in its `footer` slot; `modeDescription`, `toggles` and `toggleKeys` are gone.
---

The model button sits beside the microphone, and the composer stays on one line on a phone. Sources is a pill on the answer's action row that opens a panel. The reader's message is a grey bubble, bold text stands out, tables have open lines and every suggestion has an icon.
