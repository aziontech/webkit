---
name: agent-setup-card
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 1
template: 2
checksum: 58016f14de0e24a6f6af09891cd1998a7890dfd727299fcc43c8eec7853fee10
created: 2026-12-09
last_updated: 2026-12-09
---

# AgentSetupCard — Component Spec

## Purpose

The console card that connects the coding agent a person already uses (Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Windsurf, OpenCode) to their Azion account, in three short steps on one card: pick the agent, run the command or add the config that registers the Azion remote MCP server, and copy a first-task prompt. Nothing on the card is a credential: the MCP server and the CLI both sign the person in through the browser (OAuth, `azion login`), so no token is created or shown. The prompt makes the agent install the Azion CLI, run `azion login`, check the MCP connection, load `llms.txt`, read the repository, propose the resources, wait for a go, deploy and record what it did in `AGENTS.md`. A Dismiss button hides the card for good through `v-model:open`, which the app persists as the `ui.onboarding` preference. An optional status row waits for the agent's first call and turns into Connected. It replaces the agent onboarding block of 2026-12 (decision AOB-1).

## When to use

- The first-access Home of a new account (`dashboard/dashboard-home` Empty) and the populated Home until the person dismisses it.
- Any console screen whose fastest path is "connect your agent", with the same agents and commands.

## When NOT to use

- A documentation home that hands the agent the docs → use `DocAgentCard`.
- Only a prompt to copy, with no setup → use `CopyPromptButton`.
- Every flag and troubleshooting step for each agent → link the Agent setup article of the docs.

## Related

- `CopyPromptButton` — the Copy first prompt action.
- `CodeBlock` — the setup command or config file for the picked agent.
- `RadioGroup` — the agent picker (`variant="card"`).
- `DocAgentCard` — the docs counterpart, a prompt with no setup steps.

## Best practices

- Persist `open` as the `ui.onboarding` preference so Dismiss holds on every device.
- Pass `connection` only when the app watches for the agent's first call; leave it unset otherwise.
- Keep the default prompt unless the product differs; it never asks the person for a token.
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

| Prop          | Type                       | Default                   | Required | JSDoc                                                                                                                                                  |
| ------------- | -------------------------- | ------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`       | `string`                   | `''`                      | false    | Card heading (an `h2`); empty uses the catalog's `Set up your coding agent`.                                                                           |
| `description` | `string`                   | `''`                      | false    | One sentence under the heading; empty uses the catalog's.                                                                                              |
| `mcpUrl`      | `string`                   | `'https://mcp.azion.com'` | false    | The remote MCP server the setup snippets point at.                                                                                                     |
| `prompt`      | `string`                   | `''`                      | false    | The first-task prompt; empty builds the default for the picked agent: install the CLI, `azion login` in the browser, check MCP, then build and deploy. |
| `connection`  | `AgentSetupCardConnection` | `undefined`               | false    | The connection row under the prompt; unset hides it.                                                                                                   |
| `closable`    | `boolean`                  | `true`                    | false    | Shows the Dismiss button in the top corner.                                                                                                            |

`AgentSetupCardAgentId` is `'claude-code' | 'cursor' | 'codex' | 'github-copilot' | 'gemini-cli' | 'windsurf' | 'opencode'`. `AgentSetupCardConnection` is `{ status: 'pending' | 'success', agent?: AgentSetupCardAgentId }`.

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
| `close`        | `MouseEvent`                                        | Dismiss was activated; `open` is now false. |

## Slots

_No slots._ A closed card; the strings come from the catalog.

## States

- Open (default) and closed: closed renders nothing.
- Connection: none (no row), `pending` (an info `StatusIndicator` with a live pulse, Waiting for the agent), `success` (Connected).
- The copy actions carry their own `idle` / `copied` states.
- Not applicable: `loading`, `empty`, `error`, `disabled`.

## Motion & Animations

| Trigger | Animation / Transition                                   | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
| ------- | -------------------------------------------------------- | ------------------------------------------------------ | ----------------------- |
| _none_  | — (the status indicator and the copy actions own theirs) | —                                                      | —                       |

## Tokens

| Region  | Token (TOKENS.md)                                                         |
| ------- | ------------------------------------------------------------------------- |
| card    | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)`         |
| title   | `.text-heading-sm`, `var(--text-default)`                                 |
| text    | `.text-body-md` / `.text-body-sm`, `var(--text-muted)`                    |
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

## Internationalization

| Key                                                                                                | English source                         | Override prop |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------- |
| `agentSetupCard.title`                                                                             | `Set up your coding agent`             | `title`       |
| `agentSetupCard.description`                                                                       | `Connect the agent you already use. …` | `description` |
| `agentSetupCard.pickAgent`, `connect`, `firstTask`, `firstTaskHint`, `copyPrompt`, `copyCommand`   | the step headings and actions          | —             |
| `agentSetupCard.howClaudeCode` … `howOpencode`                                                     | where each agent's snippet goes        | —             |
| `agentSetupCard.waiting`, `waitingHint`, `connected`, `connectedHint`, `dismiss`, `dismissTooltip` | the status row and Dismiss             | —             |

Agent names, commands, file paths and the first-task prompt are not translated: the prompt is written for the agent.

## Right-to-left

- Logical utilities only (`end-*`, `pe-*`); Dismiss moves to the top-left corner. Code stays left-to-right inside `CodeBlock`.

## Responsive

- One column at every width; the agent cards wrap. No horizontal scroll at 320 px: the code block scrolls inside itself.

## Performance

- Bundle budget: the `./agent-setup-card` entry in `.size-limit.json`, initial chunk only (includes `CodeBlock`, `RadioGroup`, `CopyPromptButton`, `StatusIndicator`, `IconButton` and `Tooltip`).
- Runtime budget: none; static apart from the copy timers.

## Examples

- Default — the catalog card on Claude Code with Dismiss.
- Dismissible — waiting for the first call, with a way back after Dismiss. Justified: shows the `v-model:open` persistence contract.
- Connected — Cursor picked and connected, not closable. Justified: the `connection` state.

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
