---
title: "Profile"
description: "The page of the signed-in person: what they did, who they are, how they sign in and what they hear about."
install: "npx @aziontech/ui add flow/profile"
url: "https://design.azion.run/product-ui/demos/profile"
md_url: "https://design.azion.run/product-ui/demos/profile.md"
demo_url: "https://design.azion.run/demos/console/profile"
---

# Profile

> The page of the signed-in person: what they did, who they are, how they sign in and what they hear about. One page holds five tabs, and each tab has its own address.

- Install: `npx @aziontech/ui add flow/profile` (207 files)
- Open: https://design.azion.run/demos/console/profile
- MCP: `search_demos("profile")`

## When to use

- People edit their own name, password, alerts and preferences.
- You want a record of a person's work beside their details.
- Other pages need to link straight to one tab, such as security.

## When not to use

- The settings apply to the whole account: start from `flow/settings`.
- A new person fills these details for the first time: start from `flow/onboarding`.

## Steps

1. **Profile**, `/console/profile`. See a year of contributions. Pick a day on the graph or a category to narrow the history below it. Page: `src/pages/account-user-profile-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-user-profile`](../../blocks/account/account-user-profile.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
2. **Profile and bio**, `/console/profile/profile`. Upload or remove the picture, which applies at once. Change the name, bio, time zone, language and contact details, then press Save. Page: `src/pages/account-user-profile-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-user-profile`](../../blocks/account/account-user-profile.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
3. **Profile security**, `/console/profile/security`. Change the password, or turn multi-factor authentication on or off. Turning it off asks for confirmation. Manage tokens opens Personal Tokens. Page: `src/pages/account-user-profile-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-user-profile`](../../blocks/account/account-user-profile.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
4. **Profile notifications**, `/console/profile/notifications`. Pick the email that receives notices, how often digests arrive and which alerts to get, then save. Page: `src/pages/account-user-profile-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-user-profile`](../../blocks/account/account-user-profile.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).
5. **Profile preferences**, `/console/profile/preferences`. Pick a theme, which applies at once. Reduce motion and keyboard shortcuts apply after you save. Page: `src/pages/account-user-profile-page.vue`. Blocks: [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md), [`account/account-user-profile`](../../blocks/account/account-user-profile.md), [`ai/ai-chat`](../../blocks/ai/ai-chat.md), [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md), [`shell/shell-console`](../../blocks/shell/shell-console.md), [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md).

## States

- [Loading](https://design.azion.run/demos/console/profile?state=loading): The header, figures, graph and history show placeholders.
- [No contributions yet](https://design.azion.run/demos/console/profile?state=empty): A new person: the figures read zero and the history says what will appear there.
- [Failed](https://design.azion.run/demos/console/profile?state=error): A message takes the place of the page. Try again brings it back.
- [Loading a form](https://design.azion.run/demos/console/profile/security?state=loading): The tabs stay and the fields show placeholders.

## Adapt it

- `src/lib/profile.ts` holds the profile, built from `account` in `src/lib/store.ts` and sample data. Load `profile`, `notifications`, `preferences` and `securityPolicy` from your API.
- Send the `save` payload to your API. Today it lasts until you reload, and the theme, motion and shortcuts go to `src/lib/settings.ts`.
- The contributions are sample data. Pass yours in `years`, newest year first.
- `change-password` only shows a message, and `upload-avatar` reads the picture in the browser. Call your services there, and on `mfa-change`. Set `loading` and `error` from your request, fetch again on `retry`, and remove the `useDemoState` lines.

## Blocks

- [`account/account-hierarchy`](../../blocks/account/account-hierarchy.md): Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it.
- [`account/account-user-profile`](../../blocks/account/account-user-profile.md): The signed-in person's profile and personal settings, on five tabs: overview of their activity, profile and bio, security, notifications and preferences.
- [`ai/ai-chat`](../../blocks/ai/ai-chat.md): The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer.
- [`ai/ai-chat-drawer`](../../blocks/ai/ai-chat-drawer.md): The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen.
- [`shell/shell-console`](../../blocks/shell/shell-console.md): The frame of a signed-in product: navigation, header, search palette and account menu around the page, composed once so a page is only its body.
- [`view/view-events-explorer`](../../blocks/view/view-events-explorer.md): A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full.

## Files

The command writes 207 files: the pages and shared files below, the copies of 15 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/account-user-profile-page.vue`
- `src/pages/ai-chat-name-dialog.vue`
- `src/pages/console-shell-page.vue`
- `src/pages/not-found-page.vue`

### Shared files

- `src/components/assistant-panel.vue`
- `src/components/events-panel.vue`
- `src/components/group-create-drawer.vue`
- `src/components/organization-create-drawer.vue`
- `src/components/workspace-create-drawer.vue`
- `src/components/workspace-switch-dialog.vue`
- `src/lib/assistant-actions.ts`
- `src/lib/assistant-model.ts`
- `src/lib/assistant-views.ts`
- `src/lib/assistant.ts`
- `src/lib/copilot-chats.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/fake-model.ts`
- `src/lib/in-app-links.ts`
- `src/lib/leave.ts`
- `src/lib/mock-request.ts`
- `src/lib/navigation.ts`
- `src/lib/observe.ts`
- `src/lib/organization-marks.ts`
- `src/lib/panels.ts`
- `src/lib/profile.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/tab-routes.ts`
- `src/lib/workspaces.ts`

