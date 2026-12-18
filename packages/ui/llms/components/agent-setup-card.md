# Agent Setup Card

> The console card that connects the coding agent a person already uses (Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Devin Desktop, OpenCode) to their Azion account, in four short steps on one card: select the agent, create a personal token, run the command or add the config that registers the `azion-docs` MCP server, and copy a first-task prompt. Every command and file is the one the Azion Agent Setup guides give (https://www.azion.com/en/documentation/agent-setup/): the server is `https://docs-mcp.azion.com/mcp`, it authenticates with the header `Authorization: Token <personal token>` (the `Bearer` scheme fails), and it goes in the agent's user configuration, never a committed file. The snippet writes `token` when the app passes one and `[TOKEN VALUE]` otherwise, as the docs do; the token step links Azion Console › Personal Tokens. The prompt never carries the token: it makes the agent load `docs-llms.txt` and the MCP docs, check the connection (and add the build, secure, observe or storage servers through the docs' `prompt.md` if asked), install the Azion CLI with the curl script, run `azion login` (browser login), read the repository, propose the resources, wait for a go before anything that bills, run `azion link`, `azion deploy --dry-run` and `azion deploy`, and write an `# Azion` section into the agent's context file (`AGENTS.md`, `CLAUDE.md` or `GEMINI.md`). A Dismiss button hides the card for good through `v-model:open`, which the app persists as the `ui.onboarding` preference. An optional status row waits for the agent's first call and turns into Connected. It replaces the agent onboarding block of 2026-12 (decision AOB-1).

- Import: `import AgentSetupCard from '@aziontech/ui/agent-setup-card'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [agent-setup-card.json](agent-setup-card.json)

## When to use

- The foot of the console sidebar (`shell/shell-console`), on every console page until the person dismisses it. Home (`dashboard/dashboard-home`) does not render it (decision F13-RF-L3-6).
- Any console screen whose fastest path is "connect your agent", with the same agents and commands.

## Do

- Persist `open` as the `ui.onboarding` preference so Dismiss holds on every device.
- Pass `connection` only when the app watches for the agent's first call; leave it unset otherwise.
- Keep the default prompt and snippets: they follow the Azion Agent Setup guides word for word; when the docs change, change `lib/agents.ts` with them.
- Pass `token` only when the app has just created one for the person; never store it in the page.
- Show it once per screen.

## Don’t

- A documentation home that hands the agent the docs: use `DocAgentCard`.
- Only a prompt to copy, with no setup: use `CopyPromptButton`.
- Every flag and troubleshooting step for each agent: link the Agent setup article of the docs.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `CopyPromptButton`: the Copy first prompt action.
- `CodeBlock`: the setup command or config file for the picked agent.
- `RadioGroup`: the agent picker (`variant="card"`).
- `DocAgentCard`: the docs counterpart, a prompt with no setup steps.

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
| `close` | `(event: MouseEvent)` | Dismiss was activated; `open` is now false. |

## v-model

| Model           | Type                    | Default         | Emits          | Notes                                                                                                    |
| --------------- | ----------------------- | --------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `v-model:open`  | `boolean`               | `true`          | `update:open`  | Whether the card is shown; Dismiss sets it to `false`. Persist it as the `ui.onboarding` preference.     |
| `v-model:agent` | `AgentSetupCardAgentId` | `'claude-code'` | `update:agent` | The picked agent; changing it rewrites the snippet and the prompt. Unbound, the card keeps its own pick. |

## States

- Open (default) and closed: closed renders nothing.
- Connection: none (no row), `pending` (an info `StatusIndicator` with a live pulse, Waiting for the agent), `success` (Connected).
- The copy actions carry their own `idle` / `copied` states.
- Content swap: selecting another agent (or the status row appearing) changes the body's height; the body eases between the two heights and ends at `auto`, so later reflow is never held by a stale pixel height.
- Token: with `token` set, the create-token `Link` is removed and the step's hint reads `tokenReady` (the token is already in the snippet) instead of `tokenHint`; without it the hint and the link show and the snippet writes `[TOKEN VALUE]`.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly` (the card holds no editable field: the picker is a choice, the snippet is read-only display) and `invalid` (nothing is validated).

## Accessibility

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

## Right-to-left

- Layout: logical utilities only (`end-*`, `pe-*`); Dismiss moves to the top-left corner and the heading keeps its inline-end padding clear of it.
- Icons: the Dismiss `az az-x` is symmetric and is not mirrored; the link's new-tab glyph and the copy glyphs come from `Link` and the copy buttons, which mirror only directional glyphs.
- Keyboard: the agent picker is a native radio group in a horizontal row; under `dir="rtl"` ArrowLeft and ArrowRight follow the text direction (ArrowLeft moves to the next agent), as native radios provide.
- User data: agent names, file paths, commands and the MCP URL are kept left-to-right (`CodeBlock` is `dir="ltr"`; the agent names and the URL are Latin identifiers and are never reordered); the first-task prompt and the token are not translated or mirrored.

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

## Responsive

- Container queries: none. The heading and body text step up at the viewport `md:` breakpoint (`text-heading-sm`, `text-body-md`) because the card fills the console's page column, whose width follows the viewport; no part changes its layout by the card's own width.
- Narrow: one column at every width; the agent cards wrap onto new rows (`RadioGroup` horizontal), the description wraps (`text-pretty`) and the code block scrolls inside itself.
- Touch: Dismiss (`IconButton`), the agent cards (`RadioGroup` card items), the token link and the copy buttons take their 44 px targets on `pointer: coarse` from their own components; no hover-only affordance (the Dismiss tooltip repeats its accessible name).
- Reflow: no horizontal scroll at 320 px and at 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it on a console home to help a person connect a coding agent. The catalog card on Claude Code: select an agent, a link to create the personal token, the Azion docs command that adds the `azion-docs` MCP server with `[TOKEN VALUE]` in its header, and Copy first prompt, whose prompt installs the CLI with the curl script and runs `azion login` before it builds and deploys. Dismiss hides it through `v-model:open`.

File: `examples/agent-setup-card/default.vue`

### States

#### Connected

Use it once the agent made its first call. Cursor is picked: the card shows the `~/.cursor/mcp.json` snippet and the Connected status row, without the Dismiss button (`:closable="false"`).

File: `examples/agent-setup-card/connected.vue`

### Content

#### With token

Use it in an app that already holds the person's token and runs its own MCP gateway: a custom title and description, `mcp-url` and `token` written into every snippet (the create-token link gives way to a reminder), a custom first-task `prompt`, and `copy-command` and `copy-prompt` reported under the card. Switching agents grows or shrinks the card smoothly to the new snippet.

File: `examples/agent-setup-card/with-token.vue`

### Behavior

#### Dismissible

Use it when the person may hide the card and bring it back later. The card waits for the agent's first call, and a button shows it again after Dismiss; an app persists `open` as the `ui.onboarding` preference.

File: `examples/agent-setup-card/dismissible.vue`
