---
flow: onboarding
---

The setup of a new account, in three steps: name the organization, select a plan, answer two questions about your work. One form keeps the answers while the address follows the step.

## When to use

- A new account needs an organization and a plan before it can create anything.
- The questions fit in a few short steps, and the back button has to work between them.
- A paid plan needs a payment card and a billing address before setup goes on.

## When not to use

- People need to sign up, verify an email or accept an invitation: start from `flow/sign-in`.
- An account that already exists changes its plan or its details: start from `flow/settings`.

## Steps

### /console/onboarding

Type your full name and the organization name, and select the color of its mark. The preview beside the form follows what you type.

### /console/onboarding/plan

Select a plan. Free goes on with Continue. Pro and Enterprise open a drawer for the billing period, payment method and address, and Upgrade moves to the last step.

### /console/onboarding/profile

Say how you plan to use the platform and what your role is, then press Create organization. The demo creates the organization with one workspace, switches to it and opens the list of resources. Cancel setup returns to the console.

## States

- `/console/onboarding/profile?state=loading`: Creating. The request is running, so the answers are locked.
- `/console/onboarding/profile?state=error`: Not created. The answers are kept, and Try again sends them once more.

## Adapt it

- `onSubmit` in `src/pages/onboarding-form-page.vue` waits 900 ms, then saves the name, the organization, the color of its mark and the plan in the session. The two profile answers are not kept. Send its `values` to your API there, and set `loading` and `error` from the request.
- `account` and `plans` are left out, so the block shows a sample email, card and plan list. Pass the signed-in account and the plans you sell.
- `STEP_DRAFTS` in the same page fills the earlier answers when a later step is opened by its address. Replace it with a saved draft in `defaultValues`.
- `src/lib/demo-state.ts` only opens the states above. Delete it with its `useDemoState` lines.
