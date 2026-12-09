# Agent Setup Card

> The console card that connects the coding agent a person already uses (Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Devin Desktop, OpenCode) to their Azion account, in four short steps on one card: pick the agent, create a personal token, run the command or add the config that registers the `azion-docs` MCP server, and copy a first-task prompt. Every command and file is the one the Azion Agent Setup guides give (https://www.azion.com/en/documentation/agent-setup/): the server is `https://docs-mcp.azion.com/mcp`, it authenticates with the header `Authorization: Token <personal token>` (the `Bearer` scheme fails), and it goes in the agent's user configuration, never a committed file. The snippet writes `token` when the app passes one and `[TOKEN VALUE]` otherwise, as the docs do; the token step links Azion Console › Personal Tokens. The prompt never carries the token: it makes the agent load `docs-llms.txt` and the MCP docs, check the connection (and add the build, secure, observe or storage servers through the docs' `prompt.md` if asked), install the Azion CLI with the curl script, run `azion login` (browser login), read the repository, propose the resources, wait for a go before anything that bills, run `azion link`, `azion deploy --dry-run` and `azion deploy`, and write an `# Azion` section into the agent's context file (`AGENTS.md`, `CLAUDE.md` or `GEMINI.md`). A Dismiss button hides the card for good through `v-model:open`, which the app persists as the `ui.onboarding` preference. An optional status row waits for the agent's first call and turns into Connected. It replaces the agent onboarding block of 2026-12 (decision AOB-1).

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
- Keep the default prompt and snippets: they follow the Azion Agent Setup guides word for word; when the docs change, change `lib/agents.ts` with them.
- Pass `token` only when the app has just created one for the person; never store it in the page.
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
| `mcpUrl` | `string` | `'https://docs-mcp.azion.com/mcp'` | false | The Azion MCP server the setup snippets point at; the read-only docs server by default. |
| `token` | `string` | `''` | false | The personal token written into the snippet; empty shows `[TOKEN VALUE]`, as the Azion docs do. |
| `tokenHref` | `string` | `'https://console.azion.com/personal-tokens'` | false | Where the person creates a personal token (Azion Console › Personal Tokens). |
| `prompt` | `string` | `''` | false | The first-task prompt; empty builds the default for the picked agent from the Azion Agent Setup guides. It never carries the token. |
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
