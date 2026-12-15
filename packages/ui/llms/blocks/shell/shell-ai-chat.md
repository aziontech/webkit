# ShellAiChat (`shell/shell-ai-chat`)

> The app shell of a standalone AI chat product, as the Claude and ChatGPT apps draw it: `AppLayout` with no header bar, a resizable and collapsible `Sidebar` at the inline start (the Azion AI mark and a New chat icon button in its header, `ConversationHistory` with Search, New chat, Projects and the chats grouped by date as its body, and the account at its foot as a `DropdownMenu` with Settings, Get help and Log out), and the chat as the single `main`, filling the screen. When the rail is collapsed, and below 768 px of its own width where the rail becomes a drawer, a quiet row at the top holds Open chats and New chat. The open chat is `v-model:activeKey`; New chat clears it and emits `new-chat`. The chats, projects and account come in as props (the sample when left out), `loading` and `error` reach the history list, and every visible string reads from the copy catalog that `labels` replaces key by key. Composed once around the chat page (`ai/ai-chat` in the default slot); the primary state shows a stand-in welcome with the full `PromptInput` (attach, dictate, the model picker with favorites, the Effort sub-menu and the Ultracode switch).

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

## Data

The block fetches nothing. The chats, projects and account are props; a prop left out renders `sample.ts` (the chats and projects never while `loading` or `error` is set). Every visible string reads from `shell-ai-chat-copy.ts`; `labels` (`ShellAiChatLabels`) replaces it key by key, and the welcome part takes the same `labels`.

| Prop                 | Type                           | What it does                                                         |
| -------------------- | ------------------------------ | -------------------------------------------------------------------- |
| `chats`              | `ConversationHistoryItem[]`    | The reader's conversations, any order.                               |
| `projects`           | `ConversationHistoryProject[]` | The projects listed above the conversations.                         |
| `account`            | `ShellAiChatAccount`           | The signed-in account at the foot of the rail: name, email and plan. |
| `now`                | `string`                       | The reference time for the history groups and ages.                  |
| `loading`            | `boolean`                      | The history is loading: the rail holds placeholder rows.             |
| `error`              | `string`                       | Why the history could not load, shown in place of the chats.         |
| `v-model:active-key` | `string \| null`               | The open chat; New chat clears it.                                   |
| `labels`             | `ShellAiChatLabels`            | Copy that replaces the English defaults, key by key.                 |

| Event            | Payload          | When                                                       |
| ---------------- | ---------------- | ---------------------------------------------------------- |
| `new-chat`       | `(event)`        | New chat in the rail header, the history or the top row.   |
| `search-open`    | `(event)`        | Search in the history toolbar; open the app's chat search. |
| `account-select` | `(event, value)` | An account menu item: `settings`, `help` or `logout`.      |

| Slot      | What it holds                                                              |
| --------- | -------------------------------------------------------------------------- |
| `default` | The chat page inside the `main`; left empty, the stand-in welcome renders. |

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

- `Welcome` — primary (the files below)

Each variant is the same screen in another state: `get_block("shell/shell-ai-chat", { variant })`, or the file under `blocks/shell/shell-ai-chat/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add shell/shell-ai-chat`.

- `blocks/shell/shell-ai-chat/shell-ai-chat.vue` (`Welcome`)
- `blocks/shell/shell-ai-chat/sample.ts`
- `blocks/shell/shell-ai-chat/shell-ai-chat-copy.ts`
- `blocks/shell/shell-ai-chat/parts/shell-ai-chat-welcome.vue`
