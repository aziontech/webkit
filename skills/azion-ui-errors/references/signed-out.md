# Errors on signed-out screens

Part of [Errors](../SKILL.md), which says where every error goes. This page is row 4 of its table. Start from the
block **`auth/auth-sign-in`**.

On the signed-out screens the placement question collapses to **one answer**, and it is the one most
apps get backwards:

> **Auth never toasts.** A credential the user retypes (a password, a code, a token) takes its error
> on **its own field**, exactly like row 1. Every other outcome (including success) lands in **one
> `Alert`, inside the card, in the same slot, at the same size.**

A toast is wrong here for reasons that do not apply inside the console. There is exactly **one object
on the page and the user cannot leave it**, so a notice that flies to a screen corner has travelled
away from the only thing they are looking at. It **self-dismisses**, so the reason a sign-in failed can
expire while the user is still typing. And it **stacks**: three attempts leave three corner cards
saying the same thing, none of them near the fields.

| Outcome | Status | Severity | Carries |
| --- | --- | --- | --- |
| signed in / account created | 200 | `success` | nothing |
| credentials rejected | 401 | the password field, `invalid` | nothing |
| MFA code or token rejected | 401 / 403 | its field, `invalid` | nothing |
| the service itself is down | 503 | `warning` | Try again |
| request failed, tied to no field | 500 | `danger` | Try again |
| no answer came back | (no response) | `warning` | Try again |
| the address is already registered | 409 | `success`, as a new sign-up | nothing |

## What each outcome decides

With the placement settled, three decisions are left per outcome:

1. **A 401 goes on the password field, in neutral words.** Sign-in asks for the email first and the
   password on its own step, so the password is the only field on screen when it fails, and it is
   where the user acts: the password is cleared, the field turns `invalid` with `Incorrect email or
   password. Check both and try again.` and takes focus. What keeps the form from telling anyone which
   addresses have an account is the copy, never the placement: never "wrong password", never "no
   account with this email". A rejected MFA code or personal token goes on its field the same way, the
   help text kept and the reason under it.
2. **Whether the outcome carries an action, decided by whether the user can fix it.** After a 401 the
   credentials are right there to retype, so a button would only repeat the form. A 503, a 500 and a
   timeout are fixable by nobody, so the `Alert` carries the one move left (**Try again**) and stays
   until it works. A 409 never shows as an error: the card answers with the same Check your inbox
   notice as a new sign-up, because saying "already registered" tells anyone which addresses have an
   account. The email the server sends to the owner says how to sign in or reset the password.
3. **Severity follows certainty, not severity of tone.** A 500 is a failure: `danger`. A timeout is an
   _unknown_, so `warning`: the POST may well have landed, so its copy must not claim the account was
   not created.

**Client-side validation is still row 1**, even here: an empty or malformed value is caught before any
request and belongs on the field.

## Drawing the notice

Two rendering notes worth carrying over:

- **`size="small"` on every auth `Alert`.** It sits inside a card under a heading: it is a notice on
  the form, not a second banner competing with it.
- **Put the copy in the default slot, not the `label` prop**, if any variant needs to slot links; and
  animate the notice's entrance on a **wrapper**, not on `<Alert>` itself (the component sets an
  inline `transition` on its own root, and an inline style beats a utility class).
