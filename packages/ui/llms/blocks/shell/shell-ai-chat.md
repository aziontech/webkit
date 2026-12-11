# ShellAiChat (`shell/shell-ai-chat`)

> The app shell of a standalone AI chat product, as the Claude and ChatGPT apps draw it: `AppLayout` with no header bar, a resizable and collapsible `Sidebar` at the inline start (the Azion AI mark and a New chat icon button in its header, `ConversationHistory` with Search, New chat, Projects and the chats grouped by date as its body, and the account at its foot as a `DropdownMenu` with Settings, Get help and Log out), and the chat as the single `main`, filling the screen. When the rail is collapsed, and below 768 px of its own width where the rail becomes a drawer, a quiet row at the top holds Open chats and New chat. The open chat is `v-model:activeKey`; New chat clears it and emits `new-chat`. Composed once around the chat page (`ai/ai-chat` in the default slot); the primary state shows a stand-in welcome with the full `PromptInput` (attach, dictate, the model picker with favorites, the Effort sub-menu and the Ultracode switch).

- Surface: app
- Source: `blocks/shell/shell-ai-chat/shell-ai-chat.vue` in `@aziontech/ui`
- MCP: `get_block("shell/shell-ai-chat")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [AppLayout](../../components/app-layout.md), `janeDoeAvatar`, [Avatar](../../components/avatar.md), [ConversationHistory](../../components/conversation-history.md), [DropdownMenu](../../components/dropdown-menu.md), [IconButton](../../components/icon-button.md), [PromptInput](../../components/prompt-input.md), `SidebarFooter`, `SidebarHeader`, [Sidebar](../../components/sidebar.md), [Tooltip](../../components/tooltip.md)
- Skills: `azion-ui-navigation`, `azion-ui-layout`

## Asked as

ai chat shell; chat app shell; chat app layout; assistant app layout; chatgpt layout; claude layout; chat with sidebar; chat history sidebar; layout de chat; shell do chat de IA; app de chat com menu lateral

The frame of a product whose main surface is a conversation with an assistant. The reader comes to ask, read the answer and come back to an earlier chat, so the shell gives the chat the whole screen and keeps the chats one click away. It is `AppLayout`, composed once in the app around the chat page: the layout owns the rail, the drawer on a phone and the single `main`; the chat page owns the thread and the composer.

## When to use

- A standalone assistant app, or an assistant opened full screen from another product.

## When not to use

- The assistant inside the console: `ai/ai-chat` in `shell/shell-console`. A side panel beside a console page: `ai/ai-chat-drawer`.

## Building blocks

### A. Layout — `AppLayout` (required)

No header bar: the chat starts at the top of the screen. The `header` slot draws a quiet row with Open chats and New chat only while the rail is collapsed or is a drawer (below 768 px of the layout's own width). `storage-key` keeps the rail open or collapsed across reloads.

### B. Rail — `Sidebar`, `SidebarHeader` and `SidebarFooter` (required)

Resizable and collapsible (`shortcut`: Ctrl+B or ⌘B), never inside the drawer. `SidebarHeader` holds the product mark and New chat; `SidebarFooter` holds the account.

### C. New chat — `IconButton` with a `Tooltip` (required)

A ghost `IconButton` named `New chat` (`az az-square-pen`) at the end of the rail header, with its `Tooltip`; the top row repeats it while the rail is hidden, next to Open chats (`az az-menu`).

### D. Account — `DropdownMenu` over an `Avatar` (required)

The account row at the foot of the rail: `Avatar` with the initials, the name and the plan, then a ghost `IconButton` named `Account menu` that opens it. The menu opens upward, its group labelled with the email: Settings, Get help, then Log out on its own. It emits `account-select` with the item's value for the app to route.

### E. Chats — `ConversationHistory` (required)

The rail's body: Search, New chat, Projects and the chats grouped by date with their age. The open chat is `v-model:activeKey`; choosing a chat closes the drawer on a phone. New chat clears `activeKey` and emits `new-chat`.

### F. Chat — `PromptInput` in the page body (required)

The default slot, inside the `main`: the `ai/ai-chat` page with its own history panel turned off, since the rail already lists the chats. The primary state renders a stand-in welcome, a heading that greets the reader by first name over the full `PromptInput` (attach, dictate, the model picker with favorites, the Effort sub-menu with the Ultracode switch, the disclaimer as its hint), so the shell can be tried on its own.

## Do

- Keep one list of chats: the rail. Do not show the chat page's own history panel inside this shell.
- Route New chat, a chosen chat and the account items in the app.

## Don't

- Add a header bar with a title on desktop: the chat's own floating controls carry the title.
- Put console navigation in this rail: the console uses `shell/shell-console`.

## Copy

- The rail is named after the product (`Azion AI`); the history list inside it is `Chats`.
- Actions are verbs with no article: New chat, Open chats, Get help, Log out.
- The welcome heading asks one question: `What can I help with, Jane?`.

## Accessibility

- One `main`, owned by the shell; the chat page renders none of its own.
- The rail is a `nav` named `Azion AI`; on a phone it is a dialog named `Chats` opened from Open chats, and choosing a chat or New chat closes it and returns focus.
- Every icon-only control has a name and a tooltip; the account menu button is named `Account menu`.
- Ctrl+B or ⌘B collapses and restores the rail, under the keyboard-shortcuts switch.

## States

- Welcome: the primary state, the rail with the sample chats and the stand-in welcome in the `main`.
- With a chat open: `v-model:activeKey` marks the chat in the rail; the app renders the thread in the default slot.
- Rail collapsed or phone: the top row with Open chats and New chat; the rail is out of the layout or a drawer.

## Related

- `ai/ai-chat`: the page body rendered in the slot.
- `shell/shell-console`: the console shell, where the assistant opens from Agent.
- `ai/ai-chat-drawer`: the assistant as a side panel beside a console page.

## Variants

- `Welcome` — primary (the code below)

Each variant is the same screen in another state: `get_block("shell/shell-ai-chat", { variant })`, or the file under `blocks/shell/shell-ai-chat/variants/`.

## Code (`Welcome`)

```vue
<script setup lang="ts">
  import AppLayout from '@aziontech/ui/app-layout'
  import Avatar from '@aziontech/ui/avatar'
  import type {
    ConversationHistoryItem,
    ConversationHistoryProject
  } from '@aziontech/ui/conversation-history'
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import SidebarFooter from '@aziontech/ui/sidebar-footer'
  import SidebarHeader from '@aziontech/ui/sidebar-header'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  import ShellAiChatWelcome from './parts/shell-ai-chat-welcome.vue'
  import type { ShellAiChatAccount } from './sample'
  import { sampleAccount, sampleChats, sampleNow, sampleProjects } from './sample'

  export interface ShellAiChatProps {
    /** The reader's conversations, any order. */
    chats?: ConversationHistoryItem[]
    /** Projects listed above the conversations. */
    projects?: ConversationHistoryProject[]
    /** The signed-in account shown at the foot of the rail. */
    account?: ShellAiChatAccount
    /** Reference time for the history groups and ages. */
    now?: string
  }

  withDefaults(defineProps<ShellAiChatProps>(), {
    chats: () => sampleChats,
    projects: () => sampleProjects,
    account: () => sampleAccount,
    now: sampleNow
  })

  const activeKey = defineModel<string | null>('activeKey', { default: null })

  const emit = defineEmits<{
    'new-chat': [event: MouseEvent]
    'search-open': [event: MouseEvent | KeyboardEvent]
    'account-select': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  defineSlots<{
    default(): unknown
  }>()

  const navigationOpen = ref(true)

  function onNewChat(event: MouseEvent, close: () => void) {
    activeKey.value = null
    emit('new-chat', event)
    close()
  }

  function onAccountSelect(event: MouseEvent | KeyboardEvent, value: string | number) {
    emit('account-select', event, String(value))
  }
</script>

<template>
  <div
    data-testid="shell-ai-chat"
    class="h-dvh"
  >
    <AppLayout
      v-model:navigation-open="navigationOpen"
      navigation-aria-label="Chats"
      storage-key="shell-ai-chat"
    >
      <template #navigation="{ drawer, closeNavigation }">
        <Sidebar
          v-model:open="navigationOpen"
          aria-label="Azion AI"
          :resizable="!drawer"
          :collapsible="!drawer"
          shortcut
          class="h-full"
        >
          <template #header>
            <SidebarHeader>
              <div class="flex items-center gap-(--spacing-xs)">
                <i
                  class="az az-azion text-heading-xs text-(--primary)"
                  aria-hidden="true"
                />
                <span class="min-w-0 flex-1 truncate text-label-md text-(--text-default)"
                  >Azion AI</span
                >
                <Tooltip
                  content="New chat"
                  side="bottom"
                >
                  <IconButton
                    icon="az az-square-pen"
                    aria-label="New chat"
                    variant="ghost"
                    size="medium"
                    data-testid="shell-ai-chat__new-chat"
                    @click="onNewChat($event, drawer ? closeNavigation : () => {})"
                  />
                </Tooltip>
              </div>
            </SidebarHeader>
          </template>

          <ConversationHistory
            v-model="activeKey"
            aria-label="Chats"
            :items="chats"
            :projects="projects"
            :now="now"
            creatable
            show-toolbar
            show-time
            @create="onNewChat($event, drawer ? closeNavigation : () => {})"
            @search-open="emit('search-open', $event)"
            @update:model-value="drawer && closeNavigation()"
          />

          <template #footer>
            <SidebarFooter>
              <div
                data-testid="shell-ai-chat__account"
                class="flex min-w-0 items-center gap-(--spacing-xs)"
              >
                <Avatar
                  :src="account.avatar"
                  :alt="account.name"
                  :label="account.name"
                  size="small"
                />
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate text-label-sm text-(--text-default)">{{
                    account.name
                  }}</span>
                  <span class="truncate text-body-xs text-(--text-muted)">{{ account.plan }}</span>
                </span>
                <DropdownMenu
                  side="top"
                  align="end"
                  @select="onAccountSelect"
                >
                  <DropdownMenu.Trigger>
                    <IconButton
                      icon="az az-ellipsis-vertical"
                      aria-label="Account menu"
                      variant="outline"
                      size="small"
                    />
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Group :label="account.email">
                    <DropdownMenu.Item
                      value="settings"
                      label="Settings"
                    >
                      <template #leading>
                        <i
                          class="az az-settings"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      value="help"
                      label="Get help"
                    >
                      <template #leading>
                        <i
                          class="az az-circle-help"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>
                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="logout"
                      label="Log out"
                    >
                      <template #leading>
                        <i
                          class="az az-log-out"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>
                </DropdownMenu>
              </div>
            </SidebarFooter>
          </template>
        </Sidebar>
      </template>

      <template #header="{ compact, openNavigation }">
        <div
          v-if="compact || !navigationOpen"
          data-testid="shell-ai-chat__bar"
          class="flex items-center gap-(--spacing-2xs) px-(--spacing-xs) py-(--spacing-xs)"
        >
          <IconButton
            icon="az az-menu"
            aria-label="Open chats"
            variant="ghost"
            size="medium"
            @click="compact ? openNavigation() : (navigationOpen = true)"
          />
          <IconButton
            icon="az az-square-pen"
            aria-label="New chat"
            variant="ghost"
            size="medium"
            @click="onNewChat($event, () => {})"
          />
        </div>
      </template>

      <main
        data-layout-fill
        class="flex h-full min-h-0 flex-col"
      >
        <slot>
          <ShellAiChatWelcome :name="account.name.split(' ')[0]" />
        </slot>
      </main>
    </AppLayout>
  </div>
</template>
```

## `sample.ts`

```ts
import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import type { PromptInputMenuOption } from '@aziontech/ui/prompt-input'

export interface ShellAiChatAccount {
  name: string
  email: string
  plan: string
  /** The person's photo URL; empty shows the initials. */
  avatar?: string
}

export const sampleNow = '2026-12-03T12:00:00Z'

export const sampleAccount: ShellAiChatAccount = {
  name: 'Jane Doe',
  email: 'jane.doe@example.com',
  plan: 'Pro plan',
  avatar: janeDoeAvatar
}

export const sampleProjects: ConversationHistoryProject[] = [
  { id: 'acme-store', title: 'acme-store' },
  { id: 'docs-site', title: 'docs-site' }
]

export const sampleChats: ConversationHistoryItem[] = [
  {
    id: 'c1',
    title: 'Why does acme-store return 502 errors?',
    updatedAt: '2026-12-03T11:10:00Z',
    projectId: 'acme-store'
  },
  { id: 'c2', title: 'Purge the cache after a deploy', updatedAt: '2026-12-03T09:40:00Z' },
  {
    id: 'c3',
    title: 'A Firewall rule for login attempts',
    updatedAt: '2026-12-02T17:15:00Z'
  },
  {
    id: 'c4',
    title: 'Move docs-site redirects to Functions',
    updatedAt: '2026-11-30T10:20:00Z',
    projectId: 'docs-site'
  },
  { id: 'c5', title: 'Compare Object Storage pricing', updatedAt: '2026-11-21T15:05:00Z' }
]

export const sampleProviders: PromptInputMenuOption[] = [
  { value: 'google', label: 'Google', icon: 'az-color az-gemini' },
  { value: 'anthropic', label: 'Anthropic', icon: 'az-color az-claude' },
  { value: 'openai', label: 'OpenAI', icon: 'az-color az-openai' }
]

export const sampleModels: PromptInputMenuOption[] = [
  { value: 'gemini-4', label: 'Gemini 4 Neon', provider: 'google' },
  { value: 'gemini-flash', label: 'Gemini 3.8 Flash', provider: 'google' },
  { value: 'claude-opus', label: 'Claude Opus 4.5', provider: 'anthropic' },
  { value: 'claude-sonnet', label: 'Claude Sonnet 4', provider: 'anthropic' },
  { value: 'gpt', label: 'GPT-5.2', provider: 'openai' }
]

export const sampleModes: PromptInputMenuOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium', description: 'Recommended', severity: 'success' },
  { value: 'high', label: 'High' }
]
```
