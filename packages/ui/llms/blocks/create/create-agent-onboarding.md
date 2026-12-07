# CreateAgentOnboarding (`create/create-agent-onboarding`)

> The first page a new account lands on after sign-in: onboard the coding agent the person already uses so it builds and deploys on the platform. A focused header (brand, a single Get started crumb, Skip to Home and the account control), a centred welcome and heading, then two columns from the large breakpoint. On the left, one flush Card holds four numbered steps: pick the agent in a card RadioGroup (Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Windsurf, OpenCode), create a personal token for it (a secondary Create token button, a danger Alert when it fails, a success Alert once it exists), connect the Azion MCP server with a CodeBlock whose command or config file is written for the picked agent with the token already in it, and copy a first-task prompt with CopyPromptButton over a live status row that waits for the agent's first signed call and turns into Connected with Go to Home. On the right, an aside offers to start without an agent: import a repository, start from a template or deploy with the CLI, each an Item with an outline button, and names the MCP endpoint for any other client. Built from AppHeader, Brand, Breadcrumb, Button, AppHeaderAccount, ConfigProvider, Card, RadioGroup, Alert, CodeBlock, CopyPromptButton, StatusIndicator, Timestamp, Item and Link.

- Surface: app
- Source: `blocks/create/create-agent-onboarding/create-agent-onboarding.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-agent-onboarding")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [ConfigProvider](../../components/config-provider.md), [CopyPromptButton](../../components/copy-prompt-button.md), [Item](../../components/item.md), [Link](../../components/link.md), [RadioGroup](../../components/radio-group.md), [StatusIndicator](../../components/status-indicator.md), [Timestamp](../../components/timestamp.md)
- Skills: `azion-ui-create-surface`, `azion-ui-ai-surfaces`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

agent onboarding; onboard your agent; first login; first page after sign up; get started; welcome page; connect coding agent; connect mcp server; set up claude code; set up cursor; new account onboarding; primeiro acesso; boas-vindas; conectar agente; configurar agente de código; onboarding do agente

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

## Variants

- `Default` — primary (the code below)
- `TokenCreated` — The token exists: step 2 shows a success Alert naming it and saying it is shown once, and the Claude Code command in step 3 carries the real token instead of the placeholder.
- `TokenError` — Cursor picked and Create token failed: a danger Alert under the button says why, the button stays for a retry, and the Cursor config file keeps the placeholder token.
- `Connected` — The agent's first signed call arrived: the status row reads Connected, names the agent, the MCP tool it called and when, and offers Go to Home as the page's one primary action.

Each variant is the same screen in another state: `get_block("create/create-agent-onboarding", { variant })`, or the file under `blocks/create/create-agent-onboarding/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { computed } from 'vue'

  import AgentSteps from './parts/agent-steps.vue'
  import OtherWays from './parts/other-ways.vue'
  import { sampleNow, sampleUserName } from './sample'
  import type {
    CreateAgentOnboardingAgentId,
    CreateAgentOnboardingConnection,
    CreateAgentOnboardingDoor,
    CreateAgentOnboardingToken
  } from './types'

  export type {
    CreateAgentOnboardingAgentId,
    CreateAgentOnboardingConnection,
    CreateAgentOnboardingDoor,
    CreateAgentOnboardingStatus,
    CreateAgentOnboardingToken
  } from './types'

  export interface CreateAgentOnboardingProps {
    /** First name in the greeting. Left out, the sample renders. */
    userName?: string
    /** The account e-mail on the account control. */
    accountEmail?: string
    /** The token created for the agent; null until Create token answers. */
    token?: CreateAgentOnboardingToken | null
    /** Create token is in flight; the button spins. */
    creatingToken?: boolean
    /** Why the token was not created, shown under Create token. */
    tokenError?: string
    /** What the console knows about the agent; left out, the page waits. */
    connection?: CreateAgentOnboardingConnection
  }

  const props = withDefaults(defineProps<CreateAgentOnboardingProps>(), {
    userName: undefined,
    accountEmail: 'name@example.com',
    token: null,
    creatingToken: false,
    tokenError: '',
    connection: () => ({ status: 'waiting' })
  })

  const emit = defineEmits<{
    'create-token': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-command': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-prompt': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    start: [event: MouseEvent, door: CreateAgentOnboardingDoor]
    continue: [event: MouseEvent]
    skip: [event: MouseEvent]
  }>()

  const agent = defineModel<CreateAgentOnboardingAgentId>('agent', { default: 'claude-code' })

  const breadcrumb = [{ label: 'Get started', active: true }]
  const name = computed(() => props.userName ?? sampleUserName)
  const clock = computed(() => (props.userName === undefined ? sampleNow : undefined))
</script>

<template>
  <ConfigProvider :now="clock">
    <div class="flex h-dvh flex-col bg-(--bg-canvas)">
      <AppHeader aria-label="Console">
        <AppHeader.Start>
          <AppHeader.Brand
            href="/"
            aria-label="Azion home"
          >
            <Brand
              variant="default"
              size="small"
            />
          </AppHeader.Brand>
          <Breadcrumb :items="breadcrumb" />
        </AppHeader.Start>
        <AppHeader.Center />
        <AppHeader.End>
          <Button
            label="Skip to Home"
            variant="ghost"
            size="small"
            @click="(event: MouseEvent) => emit('skip', event)"
          />
          <AppHeaderAccount
            :name="accountEmail"
            aria-label="Account settings"
          />
        </AppHeader.End>
      </AppHeader>

      <main
        class="animate-page-enter motion-reduce:animate-none flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto"
      >
        <div
          class="layout-column layout-boundary flex w-full flex-col gap-(--layout-section-gap) py-(--spacing-xl)"
        >
          <header class="flex flex-col items-center gap-(--spacing-xs) text-center">
            <p class="text-body-md text-(--text-muted)">Welcome to Azion, {{ name }}</p>
            <h1 class="text-balance text-heading-md text-(--text-default)">Onboard your agent</h1>
            <p class="max-w-(--container-md) text-pretty text-body-md text-(--text-muted)">
              Connect the coding agent you already use. It builds, deploys and runs your projects on
              Azion from your editor or terminal. About two minutes.
            </p>
          </header>

          <div
            class="grid min-w-0 grid-cols-1 items-start gap-(--layout-section-gap) lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
          >
            <AgentSteps
              v-model:agent="agent"
              :token="token"
              :creating-token="creatingToken"
              :token-error="tokenError"
              :connection="connection"
              @create-token="(event, picked) => emit('create-token', event, picked)"
              @copy-command="(event, picked) => emit('copy-command', event, picked)"
              @copy-prompt="(event, picked) => emit('copy-prompt', event, picked)"
              @continue="(event) => emit('continue', event)"
            />
            <OtherWays @start="(event, door) => emit('start', event, door)" />
          </div>
        </div>
      </main>
    </div>
  </ConfigProvider>
</template>
```

## `types.ts`

```ts
/** A coding agent the onboarding can connect, keyed by its slug. */
export type CreateAgentOnboardingAgentId =
  'claude-code' | 'cursor' | 'codex' | 'github-copilot' | 'gemini-cli' | 'windsurf' | 'opencode'

/** Whether the console has seen the agent yet. */
export type CreateAgentOnboardingStatus = 'waiting' | 'connected'

/** Another way to start, offered beside the agent steps. */
export type CreateAgentOnboardingDoor = 'git' | 'template' | 'cli'

/** What the console knows about the agent's connection. */
export interface CreateAgentOnboardingConnection {
  /** `waiting` until the first call signed with the token reaches the platform. */
  status: CreateAgentOnboardingStatus
  /** The agent that made the call, when the console can tell. */
  agent?: CreateAgentOnboardingAgentId
  /** The MCP tool or API operation of the first call, in the reader's words. */
  firstCall?: string
  /** When the first call arrived, as an ISO 8601 string. */
  connectedAt?: string
}

/** The personal token the agent signs its calls with, once it exists. */
export interface CreateAgentOnboardingToken {
  /** The token's name, as Personal tokens lists it. */
  name: string
  /** The secret, shown once while the page is open; filled into every command. */
  value: string
  /** When the token stops working, as an ISO 8601 string. */
  expiresAt: string
}
```

## `agents.ts`

```ts
import type { CodeBlockTab } from '@aziontech/ui/code-block'
import type { RadioGroupOption } from '@aziontech/ui/radio-group'

import type { CreateAgentOnboardingAgentId } from './types'

export const MCP_SERVER_URL = 'https://mcp.azion.com'
export const TOKEN_PLACEHOLDER = 'YOUR_PERSONAL_TOKEN'

interface AgentSetup {
  label: string
  icon: string
  how: string
  snippet: (token: string) => CodeBlockTab
}

const bearer = (token: string) => `Bearer ${token}`

const jsonFile = (fileName: string, body: object): CodeBlockTab => ({
  label: fileName,
  value: 'file',
  fileName,
  language: 'json',
  code: JSON.stringify(body, null, 2)
})

const AGENTS: Record<CreateAgentOnboardingAgentId, AgentSetup> = {
  'claude-code': {
    label: 'Claude Code',
    icon: 'az-color az-claude',
    how: 'Run it once in a terminal. Claude Code keeps the server in your user configuration.',
    snippet: (token) => ({
      label: 'Terminal',
      value: 'terminal',
      language: 'bash',
      code: `claude mcp add --transport http azion ${MCP_SERVER_URL} \\\n  --header "Authorization: ${bearer(token)}"`
    })
  },
  cursor: {
    label: 'Cursor',
    icon: 'az-color az-cursor',
    how: 'Add the server to the project file, then turn it on in Cursor Settings, MCP.',
    snippet: (token) =>
      jsonFile('.cursor/mcp.json', {
        mcpServers: { azion: { url: MCP_SERVER_URL, headers: { Authorization: bearer(token) } } }
      })
  },
  codex: {
    label: 'Codex',
    icon: 'az-color az-codex',
    how: 'Export the token, then add the server to your Codex configuration.',
    snippet: (token) => ({
      label: 'config.toml',
      value: 'file',
      fileName: '~/.codex/config.toml',
      language: 'toml',
      code: `# export AZION_TOKEN=${token}\n[mcp_servers.azion]\nurl = "${MCP_SERVER_URL}"\nbearer_token_env_var = "AZION_TOKEN"`
    })
  },
  'github-copilot': {
    label: 'GitHub Copilot',
    icon: 'az-color az-github-copilot',
    how: 'Add the server to the workspace file, then start it from the MCP view in VS Code.',
    snippet: (token) =>
      jsonFile('.vscode/mcp.json', {
        servers: {
          azion: { type: 'http', url: MCP_SERVER_URL, headers: { Authorization: bearer(token) } }
        }
      })
  },
  'gemini-cli': {
    label: 'Gemini CLI',
    icon: 'az-color az-gemini',
    how: 'Run it once in a terminal, then check the server with /mcp in a session.',
    snippet: (token) => ({
      label: 'Terminal',
      value: 'terminal',
      language: 'bash',
      code: `gemini mcp add --transport http azion ${MCP_SERVER_URL} \\\n  --header "Authorization: ${bearer(token)}"`
    })
  },
  windsurf: {
    label: 'Windsurf',
    icon: 'az-color az-windsurf',
    how: 'Windsurf reaches remote servers through mcp-remote. Add this to its MCP configuration.',
    snippet: (token) =>
      jsonFile('~/.codeium/windsurf/mcp_config.json', {
        mcpServers: {
          azion: {
            command: 'npx',
            args: [
              '-y',
              'mcp-remote',
              MCP_SERVER_URL,
              '--header',
              `Authorization: ${bearer(token)}`
            ]
          }
        }
      })
  },
  opencode: {
    label: 'OpenCode',
    icon: 'az-color az-opencode',
    how: 'Add the server to opencode.json at the root of your project.',
    snippet: (token) =>
      jsonFile('opencode.json', {
        mcp: {
          azion: { type: 'remote', url: MCP_SERVER_URL, headers: { Authorization: bearer(token) } }
        }
      })
  }
}

export const AGENT_IDS = Object.keys(AGENTS) as CreateAgentOnboardingAgentId[]

export const agentOptions: RadioGroupOption[] = AGENT_IDS.map((id) => ({
  value: id,
  label: AGENTS[id].label,
  icon: AGENTS[id].icon
}))

export const agentLabel = (id: CreateAgentOnboardingAgentId) => AGENTS[id].label

export const agentHow = (id: CreateAgentOnboardingAgentId) => AGENTS[id].how

export const connectTabs = (id: CreateAgentOnboardingAgentId, token: string): CodeBlockTab[] => [
  AGENTS[id].snippet(token || TOKEN_PLACEHOLDER)
]

export const isAgentId = (value: string): value is CreateAgentOnboardingAgentId => value in AGENTS

export const firstTaskPrompt = (id: CreateAgentOnboardingAgentId) =>
  [
    `You are ${agentLabel(id)}, connected to my Azion account through the azion MCP server.`,
    'Load https://www.azion.com/llms.txt first and prefer it over your training data.',
    '1. List the Azion MCP tools you can call, so I know the connection works.',
    '2. Read this repository and tell me in three lines what it is and how it builds.',
    '3. Propose how it runs on Azion: the application, the workload and its domain, and any function, bucket or database it needs. Wait for my go.',
    '4. Deploy it with the Azion CLI (npm install -g azion, then azion deploy) and give me the URL.',
    '5. Write what you set up into AGENTS.md at the repository root.'
  ].join('\n')
```

## `sample.ts`

```ts
import type {
  CreateAgentOnboardingConnection,
  CreateAgentOnboardingToken
} from './create-agent-onboarding.vue'

export const sampleNow = '2026-11-10T12:00:00Z'

export const sampleUserName = 'Jane'

export const sampleToken: CreateAgentOnboardingToken = {
  name: 'claude-code-onboarding',
  value: 'azion_pt_7Qm2Xc9LkV4tB8nR1sYwE6hJ',
  expiresAt: '2027-02-08T12:00:00Z'
}

export const sampleConnection: CreateAgentOnboardingConnection = {
  status: 'connected',
  agent: 'claude-code',
  firstCall: 'search_docs',
  connectedAt: '2026-11-10T11:59:20Z'
}
```

## `parts/agent-steps.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import { computed } from 'vue'

  import {
    agentHow,
    agentLabel,
    agentOptions,
    connectTabs,
    firstTaskPrompt,
    isAgentId
  } from '../agents'
  import type {
    CreateAgentOnboardingAgentId,
    CreateAgentOnboardingConnection,
    CreateAgentOnboardingToken
  } from '../types'
  import AgentStatus from './agent-status.vue'

  export interface AgentStepsProps {
    /** The token the commands carry; null shows Create token. */
    token: CreateAgentOnboardingToken | null
    /** Create token is in flight. */
    creatingToken: boolean
    /** Why the token was not created, under Create token. */
    tokenError: string
    /** What the console knows about the agent's connection. */
    connection: CreateAgentOnboardingConnection
  }

  const props = defineProps<AgentStepsProps>()

  const emit = defineEmits<{
    'create-token': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-command': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-prompt': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    continue: [event: MouseEvent]
  }>()

  const agent = defineModel<CreateAgentOnboardingAgentId>('agent', { required: true })

  const onPick = (value: string | undefined) => {
    if (value && isAgentId(value)) agent.value = value
  }

  const tabs = computed(() => connectTabs(agent.value, props.token?.value ?? ''))
  const prompt = computed(() => firstTaskPrompt(agent.value))
  const label = computed(() => agentLabel(agent.value))
</script>

<template>
  <Card :padded="false">
    <template #default>
      <ol
        class="m-0 flex list-none flex-col divide-y divide-(--border-muted) p-0"
        aria-label="Onboarding steps"
      >
        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >1</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2
              id="agent-onboarding-pick"
              class="text-title-sm text-(--text-default)"
            >
              Pick your agent
            </h2>
            <RadioGroup
              :model-value="agent"
              variant="card"
              orientation="horizontal"
              name="agent"
              aria-labelledby="agent-onboarding-pick"
              :options="agentOptions"
              @update:model-value="onPick"
            />
          </div>
        </li>

        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >2</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2 class="text-title-sm text-(--text-default)">Create a token for it</h2>
            <p class="text-pretty text-body-sm text-(--text-muted)">
              {{ label }} signs every call with a personal token and can do what you can. Revoke it
              in Personal tokens at any time.
            </p>
            <Alert
              v-if="token"
              severity="success"
              size="small"
              :label="`${token.name} is ready and already in the command below. Copy it now: the token is shown once.`"
            />
            <div
              v-else
              class="flex flex-col items-start gap-(--spacing-sm)"
            >
              <Button
                label="Create token"
                icon="az az-key"
                variant="secondary"
                size="medium"
                :loading="creatingToken"
                @click="(event: MouseEvent) => emit('create-token', event, agent)"
              />
              <Alert
                v-if="tokenError"
                severity="danger"
                size="small"
                :label="tokenError"
              />
            </div>
          </div>
        </li>

        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >3</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2 class="text-title-sm text-(--text-default)">Connect Azion</h2>
            <p class="text-pretty text-body-sm text-(--text-muted)">{{ agentHow(agent) }}</p>
            <CodeBlock
              :key="agent"
              :tabs="tabs"
              :show-line-numbers="false"
              :copy-aria-label="`Copy the ${label} setup`"
              class="w-full"
              @copy="(event: MouseEvent) => emit('copy-command', event, agent)"
            />
          </div>
        </li>

        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >4</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2 class="text-title-sm text-(--text-default)">Give it a first task</h2>
            <p class="text-pretty text-body-sm text-(--text-muted)">
              Paste the prompt in {{ label }} from your project folder. It checks the connection,
              reads the code and asks before it deploys.
            </p>
            <div class="flex">
              <CopyPromptButton
                :value="prompt"
                label="Copy first prompt"
                :agents="[]"
                @copy="(event: MouseEvent) => emit('copy-prompt', event, agent)"
              />
            </div>
            <AgentStatus
              :connection="connection"
              :agent="agent"
              @continue="(event: MouseEvent) => emit('continue', event)"
            />
          </div>
        </li>
      </ol>
    </template>
  </Card>
</template>
```

## `parts/agent-status.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import { agentLabel } from '../agents'
  import type { CreateAgentOnboardingAgentId, CreateAgentOnboardingConnection } from '../types'

  export interface AgentStatusProps {
    /** What the console knows about the agent's connection. */
    connection: CreateAgentOnboardingConnection
    /** The agent picked in step 1, named while the page waits. */
    agent: CreateAgentOnboardingAgentId
  }

  const props = defineProps<AgentStatusProps>()

  const emit = defineEmits<{
    continue: [event: MouseEvent]
  }>()

  const connected = computed(() => props.connection.status === 'connected')
  const caller = computed(() => agentLabel(props.connection.agent ?? props.agent))
  const firstCall = computed(() => props.connection.firstCall || 'the Azion MCP server')
</script>

<template>
  <div
    class="flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised) p-(--spacing-md) sm:flex-row sm:items-center sm:justify-between"
    role="status"
    data-testid="create-agent-onboarding__status"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
      <StatusIndicator
        :severity="connected ? 'success' : 'info'"
        :live="!connected"
        :label="connected ? 'Connected' : `Waiting for ${caller}`"
      />
      <p
        v-if="connected"
        class="text-pretty text-body-sm text-(--text-muted)"
      >
        {{ caller }} called
        <code class="text-body-code-sm text-(--text-default)">{{ firstCall }}</code
        >{{ ' '
        }}<Timestamp
          v-if="connection.connectedAt"
          :value="connection.connectedAt"
          format="relative"
        />. Your account is ready for it.
      </p>
      <p
        v-else
        class="text-pretty text-body-sm text-(--text-muted)"
      >
        This changes to Connected on the first call your agent signs with the token. Keep the page
        open.
      </p>
    </div>
    <Button
      v-if="connected"
      label="Go to Home"
      variant="primary"
      size="medium"
      icon-position="trailing"
      icon="az az-arrow-right"
      class="shrink-0"
      @click="(event: MouseEvent) => emit('continue', event)"
    />
  </div>
</template>
```

## `parts/other-ways.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'

  import { MCP_SERVER_URL } from '../agents'
  import type { CreateAgentOnboardingDoor } from '../types'

  const emit = defineEmits<{
    start: [event: MouseEvent, door: CreateAgentOnboardingDoor]
  }>()

  const DOORS: {
    door: CreateAgentOnboardingDoor
    icon: string
    title: string
    description: string
    action: string
  }[] = [
    {
      door: 'git',
      icon: 'az az-github',
      title: 'Import a repository',
      description: 'Deploy from GitHub and redeploy on every push.',
      action: 'Import'
    },
    {
      door: 'template',
      icon: 'az az-sparkles',
      title: 'Start from a template',
      description: 'A framework starter, deployed in about a minute.',
      action: 'Browse'
    },
    {
      door: 'cli',
      icon: 'az az-terminal',
      title: 'Deploy with the CLI',
      description: 'Run azion deploy from the folder you are in.',
      action: 'Open'
    }
  ]
</script>

<template>
  <aside
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-labelledby="agent-onboarding-other-ways"
  >
    <h2
      id="agent-onboarding-other-ways"
      class="text-title-sm text-(--text-default)"
    >
      Or start without an agent
    </h2>
    <Card :padded="false">
      <template #default>
        <Item.List>
          <Item
            v-for="entry in DOORS"
            :key="entry.door"
          >
            <Item.Media type="icon">
              <i
                :class="entry.icon"
                class="text-body-lg leading-none text-(--text-default)"
                aria-hidden="true"
              />
            </Item.Media>
            <Item.Content>
              <Item.Title>{{ entry.title }}</Item.Title>
              <Item.Description>{{ entry.description }}</Item.Description>
            </Item.Content>
            <Item.Actions>
              <Button
                :label="entry.action"
                :aria-label="`${entry.action}: ${entry.title}`"
                variant="outline"
                size="small"
                @click="(event: MouseEvent) => emit('start', event, entry.door)"
              />
            </Item.Actions>
          </Item>
        </Item.List>
      </template>
    </Card>
    <p class="text-pretty text-body-sm text-(--text-muted)">
      Any client that speaks MCP works: point it at
      <code class="text-body-code-sm text-(--text-default)">{{ MCP_SERVER_URL }}</code> with a
      personal token. Read the
      <Link
        href="https://www.azion.com/en/documentation/agent-setup/"
        target="_blank"
        inline
        >agent setup guide</Link
      >.
    </p>
  </aside>
</template>
```
