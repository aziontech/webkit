---
title: "Onboarding"
description: "The setup of a new account, in three steps: name the organization, select a plan, answer two questions about your work."
install: "npx @aziontech/ui add flow/onboarding"
url: "https://design.azion.run/product-ui/demos/onboarding"
md_url: "https://design.azion.run/product-ui/demos/onboarding.md"
demo_url: "https://design.azion.run/demos/console/onboarding"
---

# Onboarding

> The setup of a new account, in three steps: name the organization, select a plan, answer two questions about your work. One form keeps the answers while the address follows the step.

- Install: `npx @aziontech/ui add flow/onboarding` (184 files)
- Open: https://design.azion.run/demos/console/onboarding
- MCP: `search_demos("onboarding")`

## When to use

- A new account needs an organization and a plan before it can create anything.
- The questions fit in a few short steps, and the back button has to work between them.
- A paid plan needs a payment card and a billing address before setup goes on.

## When not to use

- People need to sign up, verify an email or accept an invitation: start from `flow/sign-in`.
- An account that already exists changes its plan or its details: start from `flow/settings`.

## Steps

1. **Welcome**, `/console/onboarding`. Type your full name and the organization name, and select the color of its mark. The preview beside the form follows what you type. Page: `src/pages/onboarding-form-page.vue`. Blocks: [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md), [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md).
2. **Choose a plan**, `/console/onboarding/plan`. Select a plan. Free goes on with Continue. Pro and Enterprise open a drawer for the billing period, payment method and address, and Upgrade moves to the last step. Page: `src/pages/onboarding-form-page.vue`. Blocks: [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md), [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md).
3. **Your profile**, `/console/onboarding/profile`. Say how you plan to use the platform and what your role is, then press Create organization. The demo creates the organization with one workspace, switches to it and opens the list of resources. Cancel setup returns to the console. Page: `src/pages/onboarding-form-page.vue`. Blocks: [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md), [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md).

## States

- [Creating](https://design.azion.run/demos/console/onboarding/profile?state=loading): The request is running, so the answers are locked.
- [Not created](https://design.azion.run/demos/console/onboarding/profile?state=error): The answers are kept, and Try again sends them once more.

## Adapt it

- `onSubmit` in `src/pages/onboarding-form-page.vue` waits 900 ms, then saves the name, the organization, the color of its mark and the plan in the session. The two profile answers are not kept. Send its `values` to your API there, and set `loading` and `error` from the request.
- `account` and `plans` are left out, so the block shows a sample email, card and plan list. Pass the signed-in account and the plans you sell.
- `STEP_DRAFTS` in the same page fills the earlier answers when a later step is opened by its address. Replace it with a saved draft in `defaultValues`.
- `src/lib/demo-state.ts` only opens the states above. Delete it with its `useDemoState` lines.

## Blocks

- [`account/account-change-plan-drawer`](../../blocks/account/account-change-plan-drawer.md): The drawer that changes a signed-in account's plan without leaving Billing: it compares the plans, monthly or yearly, then opens the upgrade on top with the charge, the card and the billing address.
- [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md): The full-page screen where a new account creates its organization, in three steps: names and mark, plan, and how the platform will be used, beside a wireframe of the app it opens.

## Files

The command writes 184 files: the pages and shared files below, the copies of 16 blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).

### Pages

- `src/pages/onboarding-form-page.vue`

### Shared files

- `src/lib/account.ts`
- `src/lib/copy-name.ts`
- `src/lib/demo-state.ts`
- `src/lib/in-app-links.ts`
- `src/lib/organization-marks.ts`
- `src/lib/profile.ts`
- `src/lib/settings.ts`
- `src/lib/store.ts`
- `src/lib/workspaces.ts`

