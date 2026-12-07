# Agent onboarding

The first page a new account lands on after it signs in. The person already works with a coding agent (Claude Code, Cursor, Codex, Copilot, Gemini CLI, Windsurf, OpenCode), and the fastest way to their first deploy is to hand the platform to that agent, not to teach them the console. The page does one job in four numbered steps on one card: pick the agent, create a personal token for it, connect the Azion MCP server with a command written for that agent with the token already in it, and copy a first-task prompt. A status row under the prompt waits for the agent's first signed call and turns into Connected with Go to Home. An aside offers the ways to start without an agent (a repository, a template, the CLI), so nobody is forced through it.

It is a full page with its own focused header, like the Creation Center: the app routes it outside `ConsoleLayout`, never into the layout's default slot.

## When to use

- The landing page of a brand-new account, right after sign-up, sign-in and the onboarding form, before it owns any resource.
- A Set up your coding agent link from Home (the agent card of `dashboard/dashboard-home`) or from a list's agent promo (`state/state-first-use`).
- Any app on the platform whose first-run path is "connect your agent", with the agent list and the commands it ships.

## When not to use

- Creating the account itself: use `auth/auth-sign-in` (Sign up).
- Naming the organization and picking a plan: use `account/account-onboarding-form`; it comes before this page.
- Picking a repository or a template once the person chose to start without an agent: use `create/create-hub`.
- The commands for one resource that exists and has not deployed yet: use `detail/detail-get-started`.
- Documentation for each agent, with every flag and the troubleshooting: that is the Agent setup article of `shell/shell-docs`.

## Building blocks

### A. Header — `AppHeader`, `Brand`, `Breadcrumb` (required)

The focused bar, labelled `aria-label="Console"`: the `Brand` linked home inside `AppHeader.Brand` with `aria-label="Azion home"`, then a `Breadcrumb` with Get started as its single current crumb. No sidebar and no back control: this is where the account starts.

### B. Skip — `Button` (required)

Skip to Home at `variant="ghost"` in the bar's end slot, before the account control. The page never traps the person: Skip emits `skip`, and the app remembers it so the next sign-in opens Home.

### C. Account — `AppHeaderAccount` (required)

The account control alone after Skip, named with the account e-mail.

### D. Clock — `ConfigProvider` (required)

Holds the sample's fixed `now` so the Connected time reads the same in every preview; with real data it is unset and the real clock applies.

### E. Steps card — `Card` (required)

One flush `Card` holding an ordered list of four steps separated by dividers, each led by a round step number (visible text, hidden from assistive technology because the list already announces the order) and an `h2` title.

### F. Agent picker — `RadioGroup` (required)

Step 1, Pick your agent: a `variant="card"` group in a wrapping row, one option per agent with its glyph from the colour icon set (`az-color az-claude`, `az-color az-cursor` and so on), labelled by the step's heading. `v-model:agent` holds the pick; Claude Code is the default. Changing it rewrites steps 2, 3 and 4 for the new agent at once.

### G. Token — `Button`, `Alert` (required)

Step 2, Create a token for it: one sentence that says the agent signs every call with the token and can do what the person can, then a secondary Create token `Button` with `az-key` that emits `create-token` with the agent and spins while `creatingToken`. A failure shows a small danger `Alert` under the button, which stays for the retry. Once `token` is set the button goes away and a small success `Alert` names the token and says it is shown once.

### H. Connect — `CodeBlock` (required)

Step 3, Connect Azion: one sentence on where the snippet goes for the picked agent, then one `CodeBlock` without line numbers: a terminal command (Claude Code, Gemini CLI) or the config file with its path as `fileName` (`.cursor/mcp.json`, `~/.codex/config.toml`, `.vscode/mcp.json`, the Windsurf `mcp_config.json`, `opencode.json`). The token is written into it when it exists, `YOUR_PERSONAL_TOKEN` until then. Its copy emits `copy-command`.

### I. First task — `CopyPromptButton` (required)

Step 4, Give it a first task: one sentence, then a `CopyPromptButton` labelled Copy first prompt with no agent marks (the agent is already picked). The prompt names the agent, loads `llms.txt`, lists the MCP tools to prove the connection, reads the repository, proposes the resources, waits for a go, deploys with the CLI and records what it did in `AGENTS.md`. It emits `copy-prompt`.

### J. Status — `StatusIndicator`, `Timestamp` (required)

A bordered `role="status"` row under the prompt. Waiting: a live info `StatusIndicator`, Waiting for Claude Code, and one sentence that says it changes on the first signed call. Connected: a success `StatusIndicator`, then who called which tool and when (`Timestamp` relative), and Go to Home, the page's only primary `Button`, which emits `continue`.

### K. Other ways — `Item`, `Link` (required)

An `aside` titled Or start without an agent: a flush card with an `Item.List` of three rows (Import a repository, Start from a template, Deploy with the CLI), each with an icon, one line and an outline `Button` that emits `start` with its door (`git`, `template`, `cli`). Under it one sentence names the MCP endpoint for any other client and links the agent setup guide with an inline `Link` in a new tab.

## Data

The block fetches nothing and fakes no backend. `CreateAgentOnboardingProps`, `CreateAgentOnboardingToken`, `CreateAgentOnboardingConnection`, `CreateAgentOnboardingAgentId` and `CreateAgentOnboardingDoor` are exported from `create-agent-onboarding.vue`; the agent list, the snippets and the prompt live in `agents.ts`.

| Prop            | Type                                 | What it does                                                                                 |
| --------------- | ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `userName`      | `string`                             | First name in the welcome line. Left out, the sample renders.                                |
| `accountEmail`  | `string`                             | The name on the account control.                                                             |
| `token`         | `CreateAgentOnboardingToken \| null` | The token created on this page; its `value` goes into the snippet. Null shows Create token.  |
| `creatingToken` | `boolean`                            | Create token is in flight.                                                                   |
| `tokenError`    | `string`                             | Why the token was not created.                                                               |
| `connection`    | `CreateAgentOnboardingConnection`    | `waiting` until the first call signed with the token arrives, then `connected` with details. |
| `v-model:agent` | `CreateAgentOnboardingAgentId`       | The picked agent; `claude-code` by default.                                                  |

| Event          | Payload          | When                                                        |
| -------------- | ---------------- | ----------------------------------------------------------- |
| `create-token` | `(event, agent)` | Create token. Create a personal token named for the agent.  |
| `copy-command` | `(event, agent)` | The setup snippet was copied.                               |
| `copy-prompt`  | `(event, agent)` | The first prompt was copied.                                |
| `start`        | `(event, door)`  | One of the other ways to start: `git`, `template` or `cli`. |
| `continue`     | `(event)`        | Go to Home, once connected.                                 |
| `skip`         | `(event)`        | Skip to Home. Remember it so the page does not open again.  |

To go live, the page owns three requests: create the token, watch for the first signed call, and remember that onboarding is done:

```vue
<script setup lang="ts">
  import CreateAgentOnboarding, { type CreateAgentOnboardingToken } from './create-agent-onboarding.vue'

  const token = ref<CreateAgentOnboardingToken | null>(null)
  const creating = ref(false)
  const tokenError = ref('')
  const { data: connection } = useAgentConnection(token)

  const createToken = async (_event: MouseEvent, agent: string) => {
    creating.value = true
    tokenError.value = ''
    try {
      token.value = await api.personalTokens.create({ name: `${agent}-onboarding`, expiresInDays: 90 })
    } catch (failure) {
      tokenError.value = describe(failure)
    } finally {
      creating.value = false
    }
  }
</script>

<template>
  <CreateAgentOnboarding
    :user-name="identity.firstName"
    :account-email="identity.email"
    :token="token"
    :creating-token="creating"
    :token-error="tokenError"
    :connection="connection"
    @create-token="createToken"
    @start="(_event, door) => navigateTo(doorHref[door])"
    @continue="finish"
    @skip="finish"
  />
</template>
```

Then delete `sample.ts` and its import. When the platform has no endpoint to create a token, keep `token` null and change step 2's button into a link to the Personal tokens page; when it cannot tell that an agent connected, leave `connection` waiting and let Skip to Home carry the person on.

## Do

- Open this page once, for a new account, and let Skip end it for good.
- Keep the four steps in order and on one card; the person reads down and runs each in turn.
- Write the snippet for the picked agent exactly as it runs, with the token in it once it exists.
- Create a token scoped and named for the agent, with an expiry, so it can be revoked on its own.
- Keep Go to Home the only primary action, and only once the agent connected.

## Don't

- Don't store the token in the page, in the URL or in local storage; it lives in memory while the page is open and is shown once.
- Don't block the console behind the agent: Skip and the other ways to start are always there.
- Don't list agents the platform has no tested snippet for; an untested command is worse than none.
- Don't add a second card per step or a stepper rail; four short steps read as one list.
- Don't fake the Connected state from a copy event; only a call signed with the token proves it.

## Copy

- **Welcome:** "Welcome to Azion, Jane", with the first name only.
- **Heading:** "Onboard your agent". **Lead:** what the agent will do and how long it takes, in two sentences.
- **Step titles:** verb first, sentence case, no period: "Pick your agent", "Create a token for it", "Connect Azion", "Give it a first task".
- **Token success:** names the token and says it is shown once: "claude-code-onboarding is ready and already in the command below. Copy it now: the token is shown once."
- **Status:** "Waiting for Claude Code" with "This changes to Connected on the first call your agent signs with the token. Keep the page open.", then "Connected" with "Claude Code called search_docs 1 minute ago. Your account is ready for it."
- **Errors** say what failed and what to do: "The token wasn't created. Your session may have expired: sign in again and retry."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The page has one `h1`; each step title and the aside title are `h2`.
- The steps are an ordered list labelled Onboarding steps; the round numbers are `aria-hidden` because the list announces the position.
- The agent picker is a radio group labelled by its step heading, so arrow keys move between agents.
- The status row is `role="status"`, so Connected is announced when it arrives without moving focus.
- Each outline button in the aside carries an accessible name that includes its row (Import: Import a repository).
- The copy controls name what they copy (Copy the Claude Code setup).

## States

- Default: Claude Code picked, no token yet (the snippet carries `YOUR_PERSONAL_TOKEN`), the status row waiting.
- TokenCreated: the token exists; step 2 shows the success Alert and step 3 carries the real token.
- TokenError: Cursor picked and Create token failed; a danger Alert under the button, the Cursor config keeps the placeholder.
- Connected: the first signed call arrived; the status row reads Connected with the tool and the time, and Go to Home shows.

## Related

- `auth/auth-sign-in` — sign up and sign in, the screens before this one.
- `account/account-onboarding-form` — the organization, plan and profile steps that come right before it.
- `dashboard/dashboard-home` — where Skip and Go to Home land; its agent card links back here.
- `create/create-hub` — where Import a repository and Start from a template lead.
- `state/state-first-use` — the empty list whose agent promo links here.
- `shell/shell-docs` — the Agent setup article each agent's snippet comes from.
