---
name: agent-setup-card
category: ai
structure: monolithic
status: implemented
checksum: 0ba8f5dee0edd249b75cda7fb3d7089485062756bbf532f868569c717b11f767
stability: preview
spec_version: 6
template: 2
created: 2026-12-09
last_updated: 2026-12-19
---

# AgentSetupCard — Component Spec

## Purpose

The console card that connects the coding agent a person already uses (Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Devin Desktop, OpenCode) to their Azion account, in four short steps on one card: select the agent, create a personal token, run the command or add the config that registers the `azion-docs` MCP server, and copy a first-task prompt. Every command and file is the one the Azion Agent Setup guides give (https://www.azion.com/en/documentation/agent-setup/): the server is `https://docs-mcp.azion.com/mcp`, it authenticates with the header `Authorization: Token <personal token>` (the `Bearer` scheme fails), and it goes in the agent's user configuration, never a committed file. The snippet writes `token` when the app passes one and `[TOKEN VALUE]` otherwise, as the docs do; the token step links Azion Console › Personal Tokens. The prompt never carries the token: it makes the agent load `docs-llms.txt` and the MCP docs, check the connection (and add the build, secure, observe or storage servers through the docs' `prompt.md` if asked), install the Azion CLI with the curl script, run `azion login` (browser login), read the repository, propose the resources, wait for a go before anything that bills, run `azion link`, `azion deploy --dry-run` and `azion deploy`, and write an `# Azion` section into the agent's context file (`AGENTS.md`, `CLAUDE.md` or `GEMINI.md`). A Dismiss button hides the card for good through `v-model:open`, which the app persists as the `ui.onboarding` preference. An optional status row waits for the agent's first call and turns into Connected. It replaces the agent onboarding block of 2026-12 (decision AOB-1).

## When to use

- The foot of the console sidebar (`shell/shell-console`), on every console page until the person dismisses it. Home (`dashboard/dashboard-home`) does not render it (decision F13-RF-L3-6).
- Any console screen whose fastest path is "connect your agent", with the same agents and commands.

## When NOT to use

- A documentation home that hands the agent the docs: use `DocAgentCard`.
- Only a prompt to copy, with no setup: use `CopyPromptButton`.
- Every flag and troubleshooting step for each agent: link the Agent setup article of the docs.

## Related

- `CopyPromptButton`: the Copy first prompt action.
- `CodeBlock`: the setup command or config file for the picked agent.
- `RadioGroup`: the agent picker (`variant="card"`).
- `DocAgentCard`: the docs counterpart, a prompt with no setup steps.

## Best practices

- Persist `open` as the `ui.onboarding` preference so Dismiss holds on every device.
- Pass `connection` only when the app watches for the agent's first call; leave it unset otherwise.
- Keep the default prompt and snippets: they follow the Azion Agent Setup guides word for word; when the docs change, change `lib/agents.ts` with them.
- Pass `token` only when the app has just created one for the person; never store it in the page.
- Show it once per screen.

## Usage

```vue
<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import { ref } from 'vue'

  const open = ref(true) // persist as the ui.onboarding preference
</script>

<template>
  <AgentSetupCard v-model:open="open" />
</template>
```

## Props

| Prop          | Type                       | Default                                       | Required | JSDoc                                                                                                                               |
| ------------- | -------------------------- | --------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`                   | `''`                                          | false    | Card heading (an `h2`); empty uses the catalog's `Set up your coding agent`.                                                        |
| `description` | `string`                   | `''`                                          | false    | One sentence under the heading; empty uses the catalog's.                                                                           |
| `mcpUrl`      | `string`                   | `'https://docs-mcp.azion.com/mcp'`            | false    | The Azion MCP server the setup snippets point at; the read-only docs server by default.                                             |
| `token`       | `string`                   | `''`                                          | false    | The personal token written into the snippet; empty shows `[TOKEN VALUE]`, as the Azion docs do.                                     |
| `tokenHref`   | `string`                   | `'https://console.azion.com/personal-tokens'` | false    | Where the person creates a personal token (Azion Console › Personal Tokens).                                                        |
| `prompt`      | `string`                   | `''`                                          | false    | The first-task prompt; empty builds the default for the picked agent from the Azion Agent Setup guides. It never carries the token. |
| `connection`  | `AgentSetupCardConnection` | `undefined`                                   | false    | The connection row under the prompt; unset hides it.                                                                                |
| `closable`    | `boolean`                  | `true`                                        | false    | Shows the Dismiss button in the top corner.                                                                                         |

`AgentSetupCardAgentId` is `'claude-code' | 'cursor' | 'codex' | 'github-copilot' | 'gemini-cli' | 'devin-desktop' | 'opencode'`. `AgentSetupCardConnection` is `{ status: 'pending' | 'success', agent?: AgentSetupCardAgentId }`.

## v-model

| Model           | Type                    | Default         | Emits          | Notes                                                                                                    |
| --------------- | ----------------------- | --------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `v-model:open`  | `boolean`               | `true`          | `update:open`  | Whether the card is shown; Dismiss sets it to `false`. Persist it as the `ui.onboarding` preference.     |
| `v-model:agent` | `AgentSetupCardAgentId` | `'claude-code'` | `update:agent` | The picked agent; changing it rewrites the snippet and the prompt. Unbound, the card keeps its own pick. |

## Events

| Event          | Payload                                             | Notes                                       |
| -------------- | --------------------------------------------------- | ------------------------------------------- |
| `copy-command` | `(event: MouseEvent, agent: AgentSetupCardAgentId)` | The setup command or config was copied.     |
| `copy-prompt`  | `(event: MouseEvent, agent: AgentSetupCardAgentId)` | The first prompt was copied.                |
| `close`        | `(event: MouseEvent)`                               | Dismiss was activated; `open` is now false. |

## Slots

_No slots._ A closed card; the strings come from the catalog.

## States

- Open (default) and closed: closed renders nothing.
- Connection: none (no row), `pending` (an info `StatusIndicator` with a live pulse, Waiting for the agent), `success` (Connected).
- The copy actions carry their own `idle` / `copied` states.
- Content swap: selecting another agent (or the status row appearing) changes the body's height; the body eases between the two heights and ends at `auto`, so later reflow is never held by a stale pixel height.
- Token: with `token` set, the create-token `Link` is removed and the step's hint reads `tokenReady` (the token is already in the snippet) instead of `tokenHint`; without it the hint and the link show and the snippet writes `[TOKEN VALUE]`.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly` (the card holds no editable field: the picker is a choice, the snippet is read-only display) and `invalid` (nothing is validated).

## Motion & Animations

| Trigger                                              | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                                                      |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| another agent is selected, or the status row appears | the card's body eases its height from the old content to the new: the body is a one-track `grid` whose `grid-template-rows` moves between two pixel heights (`transition-[grid-template-rows] duration-moderate-02 ease-productive-entrance`), measured by a `ResizeObserver` on the inner content before the frame paints, pinned only while it moves (`data-resizing`, which also clips the overflow) and released to `auto` on `transitionend` or after a 300 ms fallback; a change of width (the card reflowing) snaps | `moderate-02` · `productive-entrance`                  | `motion-reduce:transition-none`; under reduced motion the height snaps and nothing is pinned |
| status indicator, copy actions                       | their own                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | —                                                      | theirs                                                                                       |

## Tokens

| Region  | Token (TOKENS.md)                                                         |
| ------- | ------------------------------------------------------------------------- |
| card    | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)`         |
| title   | `.text-heading-xs`, `.text-heading-sm` from `md`, `var(--text-default)`   |
| text    | `.text-body-sm`, `.text-body-md` from `md`, `var(--text-muted)`           |
| steps   | `.text-title-sm`, `var(--text-default)`                                   |
| status  | `var(--bg-surface-raised)`, `var(--border-muted)`, `var(--shape-control)` |
| spacing | `var(--spacing-lg)` padding and gap, `var(--spacing-sm)` inside a step    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- A `<section>` named by its `h2` title (`aria-labelledby`); each step is an `h3`.
- The agent picker is a `radiogroup` named by its step heading; arrow keys move the pick.
- Dismiss is an icon-only button named `Dismiss agent setup`, with a tooltip.
- The connection row is a `status` region, so the change to Connected is announced.
- The setup snippet's copy button is named for the agent (`Copy the Cursor setup`).
- Visible focus: the agent cards, the token link, the copy buttons and Dismiss show the focus ring of their own components (the theme `focus-ring` utilities); nothing on the card hides it.
- Keyboard map: `Tab` order follows the DOM: Dismiss (when `closable`), the agent picker (one stop), the create-token link (without `token`), the snippet's tabs and its copy button, Copy first prompt. In the picker, arrow keys move the pick and `Space` selects; `Enter` or `Space` activates the link and the buttons; `Enter` or `Space` on Dismiss closes the card, and focus is not moved (the card is removed). No focus trap, no initial focus.
- Contrast from the theme's documented pairs only: `var(--text-default)` and `var(--text-muted)` on `var(--bg-surface)`, `var(--text-muted)` on `var(--bg-surface-raised)` in the status row (the dark-theme pair is the owner-accepted exception listed in `rules/azion-ui-tokens.md`), `var(--border-default)` and `var(--border-muted)` as frames; the connection state is text, never color alone.
- Reduced motion: the body's height transition carries `motion-reduce:transition-none`; the height snaps.
- Extension points: `data-slot="agent-setup-card"` on the root; a consumer `class` and attributes land on the root, and `data-testid` overrides the fallback `agent-setup-card` (inner parts follow it as `__body`, `__agents`, `__token`, `__command`, `__prompt`, `__status`, `__dismiss`); `AgentSetupCardProps`, `AgentSetupCardConnection`, `AgentSetupCardStatus` and `AgentSetupCardAgentId` are exported from the `.vue`.

## Internationalization

| Key                                                                                                | English source                         | Override prop |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------- |
| `agentSetupCard.title`                                                                             | `Set up your coding agent`             | `title`       |
| `agentSetupCard.description`                                                                       | `Connect the agent you already use. …` | `description` |
| `agentSetupCard.pickAgent`, `connect`, `firstTask`, `firstTaskHint`, `copyPrompt`, `copyCommand`   | the step headings and actions          | —             |
| `agentSetupCard.createToken`                                                                       | `Create a personal token` (the link)   | `tokenHref` (its target) |
| `agentSetupCard.token`                                                                             | `Create a personal token` (the step heading) | —       |
| `agentSetupCard.tokenHint`                                                                         | `The Azion MCP servers sign every call with your personal token. The console shows it only once: put it in your user configuration, never in a file you commit.` | — |
| `agentSetupCard.tokenReady`                                                                        | `Your personal token is already in the setup below. Keep it out of any file you commit.` | — |
| `agentSetupCard.howClaudeCode` … `howOpencode`                                                     | where each agent's snippet goes        | —             |
| `agentSetupCard.waiting`, `waitingHint`, `connected`, `connectedHint`, `dismiss`, `dismissTooltip` | the status row and Dismiss             | —             |

Agent names, commands, file paths and the first-task prompt are not translated: the prompt is written for the agent.

## Right-to-left

- Layout: logical utilities only (`end-*`, `pe-*`); Dismiss moves to the top-left corner and the heading keeps its inline-end padding clear of it.
- Icons: the Dismiss `az az-x` is symmetric and is not mirrored; the link's new-tab glyph and the copy glyphs come from `Link` and the copy buttons, which mirror only directional glyphs.
- Keyboard: the agent picker is a native radio group in a horizontal row; under `dir="rtl"` ArrowLeft and ArrowRight follow the text direction (ArrowLeft moves to the next agent), as native radios provide.
- User data: agent names, file paths, commands and the MCP URL are kept left-to-right (`CodeBlock` is `dir="ltr"`; the agent names and the URL are Latin identifiers and are never reordered); the first-task prompt and the token are not translated or mirrored.

## Responsive

- Container queries: none. The heading and body text step up at the viewport `md:` breakpoint (`text-heading-sm`, `text-body-md`) because the card fills the console's page column, whose width follows the viewport; no part changes its layout by the card's own width.
- Narrow: one column at every width; the agent cards wrap onto new rows (`RadioGroup` horizontal), the description wraps (`text-pretty`) and the code block scrolls inside itself.
- Touch: Dismiss (`IconButton`), the agent cards (`RadioGroup` card items), the token link and the copy buttons take their 44 px targets on `pointer: coarse` from their own components; no hover-only affordance (the Dismiss tooltip repeats its accessible name).
- Reflow: no horizontal scroll at 320 px and at 200 % zoom.

## Performance

- Bundle budget: 50.4 KB gzip, the `agent-setup-card` entry in `.size-limit.json`, initial chunk only (`entryOnly`) (includes `CodeBlock`, `RadioGroup`, `CopyPromptButton`, `StatusIndicator`, `IconButton` and `Tooltip`).
- Runtime budget: one `ResizeObserver` on the card's content, and one height transition of 240 ms when the content changes size.

## Examples

- Default: the catalog card on Claude Code with Dismiss; selecting another agent eases the card to its new height.
- WithToken: Codex selected, the app's MCP URL and the reader's token already in the snippet, a custom title, description and first-task prompt, not closable, and the `copy-command` / `copy-prompt` events reported on the page. Justified: shows the props an app fills in and the copy events.
- Dismissible: waiting for the first call, with a way back after Dismiss. Justified: shows the `v-model:open` persistence contract.
- Connected: Cursor picked and connected, not closable. Justified: the `connection` state.

## Decisions and open questions

- **`closable` defaults to `true`** (owner, 2026-12-19, F15-SP-8 item 11): a setup card is a one-time prompt a reader can put away, so it shows Dismiss unless the page passes `:closable="false"` (a card that must stay, such as the Connected state). `agent-setup-card` is listed with `dialog` and `drawer` in the `closable` house default (`CLOSABLE` in `contributing/hooks/lib/prop-vocabulary.mjs`, `contributing/rules/prop-vocabulary.md`).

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
