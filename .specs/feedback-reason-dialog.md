---
name: feedback-reason-dialog
category: ai
structure: monolithic
status: implemented
checksum: dd01ac85513c092c7a96f7039c58ae4e0d34b73481158c62648938747a78caca
stability: preview
spec_version: 8
template: 2
created: 2026-11-11
last_updated: 2026-12-15
---

# FeedbackReasonDialog — Component Spec

## Purpose

Asks why an assistant response was not helpful, right after Bad response in `ChatMessage.Feedback`: a small dialog with one required reason (radio buttons) and optional details, then Send feedback. It turns a bare thumbs-down into a signal the team can act on, without a page or a form of the owner's own. The owner opens it, sends the payload it emits and closes it.

## When to use

- After a thumbs-down on an AI response, to collect the reason.
- Any rating of generated content that needs a short, categorised reason.

## When NOT to use

- General product feedback with several fields → a page or `Drawer` form.
- A confirmation with no input → `ConfirmDialog`.

## Related

- `chat-message` — `ChatMessage.Feedback` holds the Bad response choice that opens it.
- `confirm-dialog` — the same dialog anatomy for a yes/no decision.

## Best practices

- Open it only after a thumbs-down; a thumbs-up needs no reason.
- Keep the reasons short and mutually exclusive; the last is `Other`, and details stay optional.
- Close it from the `submit` handler once the request succeeds; keep it open with `loading` while it is sent.

## Usage

```vue
<script setup>
  import FeedbackReasonDialog from '@aziontech/ui/feedback-reason-dialog'
  import { ref } from 'vue'

  const open = ref(false)
  const send = (event, { reason, details }) => {
    open.value = false
  }
</script>

<template>
  <FeedbackReasonDialog
    v-model:open="open"
    @submit="send"
  />
</template>
```

## Props

| Prop          | Type                                 | Default | Required | JSDoc                                                                                                                                    |
| ------------- | ------------------------------------ | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `reasons`     | `FeedbackReasonDialogReason[]`       | `[]`    | false    | Reasons offered, in order. Empty uses the catalog's five: inaccurate, not helpful, did not follow the request, unsafe or harmful, other. |
| `loading`     | `boolean`                            | `false` | false    | The feedback is being sent: Send feedback shows a spinner and the form is locked.                                                        |
| `title`       | `string`                             | `''`    | false    | Dialog title. Empty uses the locale catalog (`What went wrong?`).                                                                        |
| `defaultOpen` | `boolean`                            | `false` | false    | Initial open state when uncontrolled (`v-model:open` unbound).                                                                           |

`FeedbackReasonDialogReason` is `{ value: string; label: string }`, exported with `FeedbackReasonDialogProps` and `FeedbackReasonDialogPayload` (`{ reason: string; details: string }`, the `submit` payload). A consumer `class` and attributes reach the `Dialog` root (`display: contents`), the root carries `data-slot="feedback-reason-dialog"`, and a consumer `data-testid` wins over the `feedback-reason-dialog` fallback.

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                                               |
| -------------- | --------- | ----------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Opens the dialog; the reason and details reset each time it opens. Unbound, the dialog keeps it itself and starts at `defaultOpen`. |

## Events

| Event    | Payload                                                              | When                                                                                                                                              |
| -------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `submit` | `(event: SubmitEvent, payload: { reason: string; details: string })` | Send feedback with a reason chosen. `details` is trimmed. Without a reason the group shows `Choose a reason.` and focus moves to the first radio. |

## Slots

_none_

## States

- Idle (open): no reason chosen, Send feedback enabled.
- Invalid: submitted without a reason; the fieldset is invalid and its error is announced.
- Loading: Send feedback spinner, radios, details and Cancel disabled.
- `data-state` on the dialog mirrors `open` / `closed` (from `Dialog`).
- A failed send belongs to the app: the dialog stays open (the app keeps `open` true and sets `loading` back to `false`) and the app shows its own message or toast; the dialog has no error state of its own.
- Not applicable: `disabled`, `readonly` and `empty` (an empty `reasons` falls back to the catalog's five, so the group is never empty; the dialog has no own `disabled` or `readonly`, and `loading` locks the form).

## Motion & Animations

| Trigger      | Animation / Transition | Token                    | Reduced-motion fallback |
| ------------ | ---------------------- | ------------------------ | ----------------------- |
| open / close | owned by `Dialog`      | `semantic/animations.js` | handled by `Dialog`     |

## Tokens

| Region      | Token                   |
| ----------- | ----------------------- |
| dialog      | from `Dialog` (`small`) |
| options gap | `var(--spacing-sm)`     |
| form gap    | `var(--spacing-lg)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- A modal `Dialog` named by its title and described by its one-line description; focus moves into it and returns to the Feedback button on close.
- The reasons are a `fieldset` with a `legend` (`Reason`), a `RadioGroup` with one `RadioGroup.Item` per reason and its label; the details `Textarea` is labelled `Details (optional)`.
- Submitting without a reason marks the fieldset invalid, shows the error text and focuses the first radio; nothing is sent.
- Visible focus: radios, details, Cancel and Send feedback show the 2 px ring in `var(--ring-color)` that `RadioGroup.Item`, `Textarea` and `Button` draw (`Button` through the theme `focus-ring-offset` utility); the dialog adds no ring of its own.
- Keyboard: `Tab` through radios (arrows within the group), details, Cancel, Send feedback; `Enter` in a radio submits; `⌘ Enter` (`Ctrl Enter` off Apple) submits from anywhere in the form, the details textarea included, and is listed in the `?` list under `chatMessage.feedback` (`Feedback`, translated); `Escape` closes. Send feedback carries `aria-keyshortcuts` and an `aria-hidden` `Kbd` keycap; both drop, and the key does nothing, while keyboard shortcuts are off (`ConfigProvider` `keyboard-shortcuts`) or the feedback is being sent.
- Touch target: radios and the Cancel and Send feedback buttons have a 44 × 44 px invisible hit area on a coarse pointer (`pointer-coarse`, decision TT01), from `RadioGroup.Item` and `Button`.
- Extension points (`contributing/docs/CODE_QUALITY.md` § 3.5): the root carries `data-slot="feedback-reason-dialog"` and the `data-testid` fallback `feedback-reason-dialog` (a consumer `data-testid` wins; the panel, title, description, form and details add `__panel`, `__title`, `__description`, `__form`, `__details`), a consumer `class` reaches the root, and `FeedbackReasonDialogProps`, `FeedbackReasonDialogReason` and `FeedbackReasonDialogPayload` are exported.

## Internationalization

| Key                                                                                  | English source                                                                                    | Override prop |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ------------- |
| `feedbackReasonDialog.title`                                                         | `What went wrong?`                                                                                | `title`       |
| `feedbackReasonDialog.description`                                                   | `Your answer helps improve future responses.`                                                     | —             |
| `feedbackReasonDialog.reason`                                                        | `Reason`                                                                                          | —             |
| `feedbackReasonDialog.details`                                                       | `Details (optional)`                                                                              | —             |
| `feedbackReasonDialog.detailsPlaceholder`                                            | `What did you expect instead?`                                                                    | —             |
| `feedbackReasonDialog.required`                                                      | `Choose a reason.`                                                                                | —             |
| `feedbackReasonDialog.cancel`                                                        | `Cancel`                                                                                          | —             |
| `feedbackReasonDialog.send`                                                          | `Send feedback`                                                                                   | —             |
| `feedbackReasonDialog.inaccurate`, `notHelpful`, `ignoredRequest`, `unsafe`, `other` | `Inaccurate or made up`, `Not helpful`, `Did not follow my request`, `Unsafe or harmful`, `Other` | `reasons`     |
| `chatMessage.feedback`                                                               | `Feedback` (the shortcuts list heading)                                                           | —             |

## Right-to-left

- Layout: logical spacing only; the footer actions sit at the inline end.
- Icons: none.
- Keyboard: radio arrows follow the page direction (native).
- User data: details render with `dir="auto"` through `Textarea`.

## Responsive

- Container queries: the dialog body is the `@container/panel` from `PanelBody`.
- Narrow: the dialog is the `small` size and becomes full width under `sm`; the footer buttons stretch (from `PanelFooter`).
- Touch: radios and buttons have a 44 × 44 px hit area on a coarse pointer (the radio's input and the `Button` `touch-target` span).
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: 36.8 KB gzip (entry only) for `./feedback-reason-dialog` in `.size-limit.json` (most of it is `Dialog`, `Field`, `RadioGroup`, `Textarea` and `Button`, shared with the page).
- Runtime budget: renders only while open (the dialog content is portalled on open).
- Heavy parts: none.

## Examples

- Default — a response with its Feedback menu; Bad response opens the dialog, Send feedback closes it and the hidden status reads `Thanks for your feedback`.
- CustomReasons — a coding agent's fix: a Report a problem with this fix button opens the dialog (it never opens on load), with custom `reasons` and `title`; `submit` returns the reason value and the optional details and closes it; justified because it is the only example of custom reasons and a custom title.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
