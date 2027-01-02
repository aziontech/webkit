---
flow: sign-in
---

Every page an account needs before the console: sign in, reset the password, sign up, check the inbox, verify a code and accept an invitation. The pages share one card and lead into each other.

## When to use

- Your app has its own sign-in with an email and password, Google or GitHub.
- Accounts use a second step with an authenticator app or a recovery code.
- People join an account through an invitation link.

## When not to use

- The person is signed in and changes a password or a profile: start from `flow/profile`.
- The account exists and still needs an organization and a plan: start from `flow/onboarding`.

## Steps

### /console/auth/sign-in

Type any email, press Continue with email, then type any password and press Sign in. The password `wrong-password` is refused, and `locked@example.com` shows a locked account.

### /console/auth/forgot-password

Type your email and press Send reset link. No email is sent, so press Set a new password to go on.

### /console/auth/reset-password

Type a new password twice and press Reset password. The card returns to sign in and asks for the new password.

### /console/auth/sign-up

Type a work email and a password that meets the rules, or continue with Google or GitHub.

### /console/auth/verify

Read where the verification link went, and press Resend email for another one. Without `?email=` in the address, it shows the demo account.

### /console/auth/two-step

Enter any 6 digits to open the console, or switch to a recovery code. All zeros is refused, and all nines shows that the code could not be checked.

### /console/auth/invite/:token

Read who sent the invitation, type your name and a password, and press Accept invitation to open the console.

## States

- `/console/auth/reset-password?token=expired`: Expired reset link. A warning says why, and the card asks for the email again.
- `/console/auth/invite/expired`: Expired invitation. It says who to ask for a new one, and offers only the way back to sign in.

## Adapt it

- Replace `answerSignIn`, `answerLater` and `findInvitation` in `src/lib/auth.ts` with calls to your API. The file also lists the emails that fail on purpose.
- Pass each answer to the `loading`, `error` and `notice` props in `src/pages/auth/sign-in-page.vue`. An `error` can be one of the known failures or your own message.
- `failureOf` in `src/pages/auth/two-step-page.vue` decides which codes fail. Verify the code on your server instead.
- The demo keeps no session, so `/console` opens without signing in. Add your own route guard.
