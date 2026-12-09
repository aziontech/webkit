# Agent Setup Card

> The console card that connects the coding agent a person already uses (Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Windsurf, OpenCode) to their Azion account, in three short steps on one card: pick the agent, run the command or add the config that registers the Azion remote MCP server, and copy a first-task prompt. Nothing on the card is a credential: the MCP server and the CLI both sign the person in through the browser (OAuth, `azion login`), so no token is created or shown. The prompt makes the agent install the Azion CLI, run `azion login`, check the MCP connection, load `llms.txt`, read the repository, propose the resources, wait for a go, deploy and record what it did in `AGENTS.md`. A Dismiss button hides the card for good through `v-model:open`, which the app persists as the `ui.onboarding` preference. An optional status row waits for the agent's first call and turns into Connected. It replaces the agent onboarding block of 2026-12 (decision AOB-1).

- Import: `import AgentSetupCard from '@aziontech/ui/agent-setup-card'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [agent-setup-card.json](agent-setup-card.json)

## When to use

- The first-access Home of a new account (`dashboard/dashboard-home` Empty) and the populated Home until the person dismisses it.
- Any console screen whose fastest path is "connect your agent", with the same agents and commands.

## Do

- Persist `open` as the `ui.onboarding` preference so Dismiss holds on every device.
- Pass `connection` only when the app watches for the agent's first call; leave it unset otherwise.
- Keep the default prompt unless the product differs; it never asks the person for a token.
- Show it once per screen.

## Don’t

- A documentation home that hands the agent the docs → use `DocAgentCard`.
- Only a prompt to copy, with no setup → use `CopyPromptButton`.
- Every flag and troubleshooting step for each agent → link the Agent setup article of the docs.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `CopyPromptButton` — the Copy first prompt action.
- `CodeBlock` — the setup command or config file for the picked agent.
- `RadioGroup` — the agent picker (`variant="card"`).
- `DocAgentCard` — the docs counterpart, a prompt with no setup steps.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | false | Card heading (an `h2`); empty uses the catalog's `Set up your coding agent`. |
| `description` | `string` | `''` | false | One sentence under the heading; empty uses the catalog's. |
| `mcpUrl` | `string` | `'https://mcp.azion.com'` | false | The remote MCP server the setup snippets point at. |
| `prompt` | `string` | `''` | false | The first-task prompt; empty builds the default for the picked agent: install the CLI, `azion login` in the browser, check MCP, then build and deploy. |
| `connection` | `AgentSetupCardConnection` | `undefined` | false | The connection row under the prompt; unset hides it. |
| `closable` | `boolean` | `true` | false | Shows the Dismiss button in the top corner. |
| `open` | `boolean` | `true` | false | Two-way value (`v-model:open`). |
| `agent` | `AgentSetupCardAgentId` | `'claude-code'` | false | Two-way value (`v-model:agent`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy-command` | `(event: MouseEvent, agent: AgentSetupCardAgentId)` | The setup command or config was copied. |
| `copy-prompt` | `(event: MouseEvent, agent: AgentSetupCardAgentId)` | The first prompt was copied. |
| `close` | `MouseEvent` | Dismiss was activated; `open` is now false. |

## v-model

| Model           | Type                    | Default         | Emits          | Notes                                                                                                    |
| --------------- | ----------------------- | --------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `v-model:open`  | `boolean`               | `true`          | `update:open`  | Whether the card is shown; Dismiss sets it to `false`. Persist it as the `ui.onboarding` preference.     |
| `v-model:agent` | `AgentSetupCardAgentId` | `'claude-code'` | `update:agent` | The picked agent; changing it rewrites the snippet and the prompt. Unbound, the card keeps its own pick. |

## States

- Open (default) and closed: closed renders nothing.
- Connection: none (no row), `pending` (an info `StatusIndicator` with a live pulse, Waiting for the agent), `success` (Connected).
- The copy actions carry their own `idle` / `copied` states.
- Not applicable: `loading`, `empty`, `error`, `disabled`.

## Accessibility

- A `<section>` named by its `h2` title (`aria-labelledby`); each step is an `h3`.
- The agent picker is a `radiogroup` named by its step heading; arrow keys move the pick.
- Dismiss is an icon-only button named `Dismiss agent setup`, with a tooltip.
- The connection row is a `status` region, so the change to Connected is announced.
- The setup snippet's copy button is named for the agent (`Copy the Cursor setup`).

## Right-to-left

- Logical utilities only (`end-*`, `pe-*`); Dismiss moves to the top-left corner. Code stays left-to-right inside `CodeBlock`.

## Internationalization

| Key                                                                                                | English source                         | Override prop |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------- |
| `agentSetupCard.title`                                                                             | `Set up your coding agent`             | `title`       |
| `agentSetupCard.description`                                                                       | `Connect the agent you already use. …` | `description` |
| `agentSetupCard.pickAgent`, `connect`, `firstTask`, `firstTaskHint`, `copyPrompt`, `copyCommand`   | the step headings and actions          | —             |
| `agentSetupCard.howClaudeCode` … `howOpencode`                                                     | where each agent's snippet goes        | —             |
| `agentSetupCard.waiting`, `waitingHint`, `connected`, `connectedHint`, `dismiss`, `dismissTooltip` | the status row and Dismiss             | —             |

Agent names, commands, file paths and the first-task prompt are not translated: the prompt is written for the agent.

## Responsive

- One column at every width; the agent cards wrap. No horizontal scroll at 320 px: the code block scrolls inside itself.

## Examples

### Default

```vue
<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import { ref } from 'vue'

  const open = ref(true)
</script>

<template>
  <AgentSetupCard
    v-model:open="open"
    class="max-w-3xl"
  />
</template>
```

### Dismissible

```vue
<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import Button from '@aziontech/ui/button'
  import { ref } from 'vue'

  const open = ref(true)
</script>

<template>
  <div class="flex max-w-3xl flex-col items-start gap-(--spacing-md)">
    <AgentSetupCard
      v-model:open="open"
      :connection="{ status: 'pending' }"
    />
    <Button
      v-if="!open"
      label="Show agent setup again"
      variant="outline"
      size="medium"
      @click="open = true"
    />
  </div>
</template>
```

### Connected

```vue
<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import { ref } from 'vue'

  const agent = ref('cursor')
  const connection = { status: 'success', agent: 'cursor' }
</script>

<template>
  <AgentSetupCard
    v-model:agent="agent"
    :connection="connection"
    :closable="false"
    class="max-w-3xl"
  />
</template>
```
