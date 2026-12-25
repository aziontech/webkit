---
title: "Sign in"
description: "Every page an account needs before the console: sign in, reset the password, sign up, check the inbox, verify a code and accept an invitation."
install: "npx @aziontech/ui add flow/sign-in"
url: "https://design.azion.run/product-ui/demos/sign-in"
md_url: "https://design.azion.run/product-ui/demos/sign-in.md"
demo_url: "https://design.azion.run/demos/console/auth/sign-in"
---

# Sign in

> Every page an account needs before the console: sign in, reset the password, sign up, check the inbox, verify a code and accept an invitation. The pages share one card and lead into each other.

- Install: `npx @aziontech/ui add flow/sign-in` (42 files)
- Open: https://design.azion.run/demos/console/auth/sign-in
- MCP: `search_demos("sign in")`

## When to use

- Your app has its own sign-in with an email and password, Google or GitHub.
- Accounts use a second step with an authenticator app or a recovery code.
- People join an account through an invitation link.

## When not to use

- The person is signed in and changes a password or a profile: start from `flow/profile`.
- The account exists and still needs an organization and a plan: start from `flow/onboarding`.

## Steps

1. **Sign in**, `/console/auth/sign-in`. Type any email, press Continue with email, then type any password and press Sign in. The password `wrong-password` is refused, and `locked@example.com` shows a locked account. Page: `src/pages/auth/sign-in-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).
2. **Reset your password**, `/console/auth/forgot-password`. Type your email and press Send reset link. No email is sent, so press Set a new password to go on. Page: `src/pages/auth/sign-in-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).
3. **Set a new password**, `/console/auth/reset-password`. Type a new password twice and press Reset password. The card returns to sign in and asks for the new password. Page: `src/pages/auth/sign-in-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).
4. **Sign up**, `/console/auth/sign-up`. Type a work email and a password that meets the rules, or continue with Google or GitHub. Page: `src/pages/auth/sign-up-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).
5. **Check your inbox**, `/console/auth/verify`. Read where the verification link went, and press Resend email for another one. Without `?email=` in the address, it shows the demo account. Page: `src/pages/auth/verify-email-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).
6. **Two-step verification**, `/console/auth/two-step`. Enter any 6 digits to open the console, or switch to a recovery code. All zeros is refused, and all nines shows that the code could not be checked. Page: `src/pages/auth/two-step-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).
7. **Accept the invitation**, `/console/auth/invite/:token`. Read who sent the invitation, type your name and a password, and press Accept invitation to open the console. Page: `src/pages/auth/invite-page.vue`. Blocks: [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md).

## States

- [Expired reset link](https://design.azion.run/demos/console/auth/reset-password?token=expired): A warning says why, and the card asks for the email again.
- [Expired invitation](https://design.azion.run/demos/console/auth/invite/expired): It says who to ask for a new one, and offers only the way back to sign in.

## Adapt it

- Replace `answerSignIn`, `answerLater` and `findInvitation` in `src/lib/auth.ts` with calls to your API. The file also lists the emails that fail on purpose.
- Pass each answer to the `loading`, `error` and `notice` props in `src/pages/auth/sign-in-page.vue`. An `error` can be one of the known failures or your own message.
- `failureOf` in `src/pages/auth/two-step-page.vue` decides which codes fail. Verify the code on your server instead.
- The demo keeps no session, so `/console` opens without signing in. Add your own route guard.

## Blocks

- [`auth/auth-sign-in`](../../blocks/auth/auth-sign-in.md): The signed-out screens of a platform app, frame included: a full-height page with the signed-out `AppHeader` (the product mark and a Documentation button) over a centred column that holds one `Card` and the prompt and terms under it.

## Files

The command writes 42 files: the pages and shared files below, the copies of 1 blocks and their parts, and one file of routes.

### Pages

- `src/pages/auth/invite-page.vue`
- `src/pages/auth/sign-in-page.vue`
- `src/pages/auth/sign-up-page.vue`
- `src/pages/auth/two-step-page.vue`
- `src/pages/auth/verify-email-page.vue`

### Shared files

- `src/lib/auth.ts`
- `src/lib/in-app-links.ts`

