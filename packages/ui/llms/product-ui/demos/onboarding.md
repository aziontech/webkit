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

- Install: `npx @aziontech/ui add flow/onboarding` (18 files)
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

1. **Welcome**, `/console/onboarding`. Type your full name and the organization name, and select the color of its mark. The preview beside the form follows what you type. Page: `src/pages/onboarding-form-page.vue`. Blocks: [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md).
2. **Choose a plan**, `/console/onboarding/plan`. Select a plan. Free goes on with Continue. Pro and Enterprise open a drawer for the billing period, payment method and address, and Upgrade moves to the last step. Page: `src/pages/onboarding-form-page.vue`. Blocks: [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md).
3. **Your profile**, `/console/onboarding/profile`. Say how you plan to use the platform and what your role is, then press Create organization. The demo waits a moment and opens the list of resources. Page: `src/pages/onboarding-form-page.vue`. Blocks: [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md).

## States

- [Creating](https://design.azion.run/demos/console/onboarding/profile?state=loading): The request is running, so the answers are locked.
- [Not created](https://design.azion.run/demos/console/onboarding/profile?state=error): The answers are kept, and Try again sends them once more.

## Adapt it

- `onSubmit` in `src/pages/onboarding-form-page.vue` waits 900 ms and keeps only the color of the mark. Send its `values` to your API there, and set `loading` and `error` from the request.
- `account` and `plans` are left out, so the block shows sample data. Pass the signed-in account and the plans you sell.
- `STEP_DRAFTS` in the same page fills the earlier answers when a later step is opened by its address. Replace it with a saved draft in `defaultValues`.
- `src/lib/demo-state.ts` only opens the states above. Delete it with its `useDemoState` lines.

## Blocks

- [`account/account-onboarding-form`](../../blocks/account/account-onboarding-form.md): The /signup/onboarding screen, frame included: the signed-out `AppHeader`, whose Cancel setup at the start clears the answers and emits `cancel`, over a two-column grid whose left column is a flush `Card` with a `Progress` bar across its top, the `Step 1 of 3` line, the step heading and description, the step's fields and the Back / Continue footer (Continue gated on the required answers), and whose right column, from `lg` up, is a wireframe of the app the new organization will open into.

## Files

The command writes 18 files: the pages and shared files below, the copies of 1 blocks and their parts, and one file of routes.

### Pages

- `src/pages/onboarding-form-page.vue`

### Shared files

- `src/lib/demo-state.ts`
- `src/lib/organization-marks.ts`

