---
name: azion-ui-errors
description: Where an error goes in a @aziontech/ui app, and what it carries when it gets there. One decision table covering all five cases — client-side validation on the field, a server rejection scoped to one field as an Alert in that section (plus the field's invalid state and a scroll anchor on a long form), an unscoped request failure as a toast with Try again, the signed-out screens where auth NEVER toasts (a credential the user retypes goes on its field, everything else in one card Alert), and the async failure that outlives its screen as a permanent closable toast. Use when building or reviewing any submit, any auth screen, or any long-running action. Built on @aziontech/ui/alert, /toast, /field.
status: active
last_updated: 2026-12-27
scope: general
enforced_by: [azion-ui-component-states, azion-ui-accessibility, ui-verify]
---

# Skill: azion-ui-errors

## Purpose

Every screen that talks to a server can fail, and almost every failure gets put in the wrong place:
usually a toast, because a toast is the easiest thing to reach for and it always compiles. A toast is
wrong for a field the user must fix (it dismisses itself and points nowhere), wrong for a sign-in
(it flies away from the only object on the page and stacks one card per attempt), and _right_ for
exactly one case most apps never handle: the failure that arrives after the user has walked away.

This pattern fixes **where an error goes**, **what it carries when it gets there**, and **what it
says**. It is the error half of [Loading, empty and error states](../azion-ui-states/SKILL.md) (which owns the full loading / empty / partial
state surface) and the failure half of [Forms](../azion-ui-form/SKILL.md) (which owns the field and submit mechanics).

## How to use

- `/azion-ui-errors`
  Apply the placement table below to every failure path in this conversation.
- `/azion-ui-errors <file>`
  Review the file and output, per gap:
  - the exact line / handler (quoted),
  - which row of the table it breaks (1 short sentence),
  - the concrete fix, naming the surface and what it must carry.

## When to invoke

- Writing or reviewing any `catch` around a submit, a create, a delete, or a sign-in.
- Building a signed-out screen (sign in, sign up, reset password, MFA).
- Building a long-running action (deploy, import, provision) the user can navigate away from.
- The user asks "where does this error go", "should this be a toast", "the error disappeared before
  I read it", "the user can't find what failed", "how do I show a 500".

## How to find the components

Never guess an import path: files move. Resolve every primitive the same way:

- Ask the **Azion UI MCP**: `suggest_component` in plain words ("inline message", "toast", "password
  field").
- Or read **`node_modules/@aziontech/ui/catalog.json`**: every key under `imports` is a real
  published subpath. If a subpath is not a key there, it does not exist.

The surfaces this pattern uses, `alert`, `toast`, `field` (with its `Field.Description` / `Field.Error`), `field-error`, all resolve
this way. Use **@aziontech/theme tokens** for spacing and color, never raw px or hex.

## Read next

This page decides the surface. Read the reference of the case before you write it:

| The case | Read |
| --- | --- |
| Row 2: the server rejects a save and names one field, on a short or a long form | [A server rejection on a form](references/server-rejection.md) |
| Row 4: sign in, sign up, reset password, MFA, or any other page without a session | [Errors on signed-out screens](references/signed-out.md) |
| Row 3 and row 5: a request that failed, and a deploy, build or import that ends after the person left | [Async actions](../azion-ui-states/references/async-actions.md), of the states pattern |

## The one question

> **What can the user do about it, and will they still be there when it lands?**

Everything below follows from that. The failure's HTTP status does not decide the surface: its
_recoverability_ and the user's _presence_ do.

| The failure… | Goes to | Carries |
| --- | --- | --- |
| **1.** Empty or malformed input, caught before any request | the **field itself** — its red `invalid` state and a `FieldError` | nothing — the field is the recovery |
| **2.** Server rejection **scoped to one field** | an **`Alert`** inside **that field's own section**, + the field's `invalid` state | the fix, in words; on a long form, a scroll anchor |
| **3.** Request failed, tied to **no** field (5xx, network) | **`toast.error`** | **Try again** |
| **4.** Anything on a **signed-out** screen | the **field** the user retypes; anything else **one `Alert` in the card** — auth never toasts | Try again only if the user can't fix it |
| **5.** A failure that arrives **after the user left the screen** | a **permanent, closable toast** — the only global surface | the ways out (retry + an escape) |

**One rule under all five rows: the error goes on the thing the user has to change.** One field to
fix: that field, whether the browser or the server caught it. A section to fix: that section, plus
its field. Nothing on screen can fix it: the surface that holds the screen (a toast in the console,
the card's `Alert` on a signed-out screen).

Rows 1–3 are the create-form ladder. Row 4 is the same question asked where the answer collapses to
one surface. Row 5 is the inversion: the page that owned the error may not be mounted any more.

### A page that could not load

A failed **read** is not a submit: there is no field and nothing to retry in a toast, because the
page itself is missing. The blocks that load a page or a list (the detail, view and account blocks)
take an `error` prop that is a message or a typed error, and decide the state from its status
through `@aziontech/ui/utils/resource-error`:

| `resourceErrorKind(error)` | Status | The page shows |
| --- | --- | --- |
| `permission` | 401, 403 | a neutral state: who can grant access, no Try again |
| `not-found` | 404, 410 | a neutral state with the way back to the list, no Try again |
| `generic` | anything else | a list: a `ListState` with `error`, which draws **Try again** (`retry`); any other page: a danger `Alert` with the detail and **Try again** (`retry`) |

Pass the API error as it came (`toResourceError` reads `status` or `statusCode`, `title`, `detail` or
`message`, and `requestId` or `request_id`); `resourceErrorMessage` is the line to show.

A 401 seldom gets that far. The request layer answers it before any block does: it clears the session and
sends the person to sign-in with the reason. A block receives a 401 only on a surface that cannot open
sign-in itself, and there it reads as `permission`.

## 1. Client-side validation → the field

An empty or malformed value never reaches the server, so it never reaches an `Alert` or a toast. It
belongs on the control that holds it. Validate **on submit**, not on every keystroke:

- **`required`** is static from the first render. It shows the Required marker on the label and draws
  no colour.
- **red `invalid`**: a failed submit sets it for any blocking problem, an empty required value or a
  malformed one, with a `FieldError` that says what to enter.

Mechanics (the `Field` triad, `aria-describedby`, submit-time validation, the locked scope) live in
**[Forms](../azion-ui-form/SKILL.md)**. In a settings row (`SettingsRow`, `@aziontech/ui/settings-row`) the message is a
`FieldDescription` placed in the row's default slot right after the control, so it sits under the control
inside the row's control column. The only rule this pattern adds: **client-side validation is the one thing that does
not go in an `Alert`.** The `Alert` is for what the **server** said.

## 2. Server rejection scoped to one field → an `Alert` in that section

The field held a valid value and the server refused it: the connector someone else deleted, the name
already taken. The `Alert` inside that field's own section says what happened and what was not lost; the
field's red `invalid` state says which control to touch. It stays until the person recovers, and on a long
form the section is scrolled into view and the field takes focus, after the lock is released. The code,
the copy and the scroll anchor are in [A server rejection on a form](references/server-rejection.md); the
block is **`state/state-form-validation`**.

## 3. Unscoped request failure → `toast.error` + Try again

A 5xx or a network failure that names no field has nowhere better to go: there is no control to
attach it to, and blocking the whole form with a banner over-weights something a retry may fix.

- Use the typed shortcut (`toast.error`), not a generic notification with a severity prop.
- **Carry `Try again`**, and make sure the lock was released in `finally` so the action can actually re-run.
- Say what failed and what to do next: see the words section below.

The mechanics of the in-flight lock (one flag, trigger `:loading`, every field `:disabled`, released
in `finally`) belong to **[Loading, empty and error states](../azion-ui-states/SKILL.md)**.

## 4. Signed-out screens → auth never toasts

A credential the person retypes (a password, a code, a token) takes its error on **its own field**,
exactly like row 1. Every other outcome, success included, lands in **one `Alert` inside the card**, in
the same slot, at `size="small"`; **Try again** appears only when the person cannot fix it. The copy never
says which addresses have an account. The outcomes with their status, severity and words are in
[Errors on signed-out screens](references/signed-out.md); the block is **`auth/auth-sign-in`**.

## 5. The failure that outlives its screen → a permanent, closable toast

A deploy takes tens of seconds and the person is free to go elsewhere, so its error may have no page to
land on. While they are on the page the outcome shows there; once they left, the one global surface is a
toast that never expires on its own (`duration: 0`), can be closed (`closable: true`) and carries both
ways out, **Edit** and **Redeploy**. The run lives in the package run store, `useAsyncRun` from
`@aziontech/ui/use-async-run`, never in the component. Progress, the outcome on the page and the store are
in [Async actions](../azion-ui-states/references/async-actions.md); the block is
**`state/state-async-submit`**.

## Severity, and the words

- **`danger`** = it failed, and we know it failed. **`warning`** = we don't know (a timeout, a service
  that may recover). Never dress an unknown as a failure; the copy must not claim an outcome the
  server never confirmed.
- **Every error says what happened and what to do next**, in that order. `"Could not create the
  application. Check your connection and try again."` — not `"Error 500"`.
- **The status code goes last**, if at all. It is for the support ticket, not the lede.
- **Say what was _not_ lost.** On a rejected submit, `"Nothing else was lost"` is the sentence that
  stops a user from re-entering a six-section form.
- **`Try again`**, never "Retry" or "Reload". **`Could not <verb>`**, never the contraction, "Unable to" or "Failed to". Sentence case, no em dash. Full copy rules: **[Interface text](../azion-ui-microcopy/SKILL.md)**.

## Hard rules

- **Never a toast for a field-level error.** If the user must fix a control, the error renders on or
  beside that control.
- **Never a toast on a signed-out screen.** A credential the person retypes takes its error on its field;
  every other auth outcome is one `Alert` in the card.
- **A field-scoped server rejection takes both surfaces**: the `Alert` in its section _and_ the
  field's red `invalid` state.
- **Never auto-dismiss an error that names a required action.** `Alert`s stay until recovery;
  background-job error toasts are `duration: 0` **and** `closable`.
- **An error never carries a primary (orange) button.** The recovery action in a danger `Alert`,
  an error page, an `ErrorBoundary` fallback or a failed run is `secondary` (Try again, Redeploy, Go to
  home); the help beside it is `outline` or `ghost`. The `Alert` built-in action is already
  `secondary`.
- **Release the lock in `finally`**, on success and failure alike: otherwise Try again cannot re-run.
- **Move the user to the problem only after the lock is released**; a disabled control cannot take
  focus.
- **Never scroll or focus without honouring `prefers-reduced-motion`.**
- **An async run's state never lives in the component that started it.** If unmounting the page can
  cancel the run or lose the failure, the run is in the wrong place.
- **Never claim an outcome the server did not confirm.** A timeout is a `warning` about an unknown.
- **A deploy or build outcome toast carries Edit and Redeploy**, success and failure alike. Never
  _View deployments_.

## Review output

For `/azion-ui-errors <file>`, list gaps. Each:

```
✗ CreateApplication.vue:118  toast.error for a rejection that names `connectorId`
  rule: A field-scoped rejection goes to an Alert in that field's section, not a toast.
  fix: render Alert severity="danger" in the Origin section + set the field's invalid state.

✗ SignIn.vue:64  toast.error('Incorrect credentials')
  rule: Auth never toasts; a credential the user retypes takes its error on its field.
  fix: put the message on the password field (invalid + Field.Error); clear and refocus it.

✗ Deploy.vue:52  error toast uses the default duration
  rule: A failure the user was not present for must not expire unseen.
  fix: duration: 0 + closable: true, carrying Edit and Redeploy (never View deployments).

✗ ErrorValidation.vue:301  scrollToSection() runs before `submitting` is released
  rule: Move the user only after the lock is released — a disabled control cannot take focus.
  fix: scroll + focus after the `finally`, then re-assert once the message region has expanded.
```

End with: `errors placed correctly` or `N gaps — fix before polish`.

## References

- **Surfaces** (resolve each via the MCP / catalog: see "How to find the components"):
  `@aziontech/ui/alert` (inline notice: `severity`, `size`, `#actions` slot, default slot for
  copy with links), `@aziontech/ui/toast` (`toast.error` / `.success` / `.loading`, `duration`,
  `closable`, `action`), the `@aziontech/ui/field` compound + `/field-error` (the field's own
  invalid state and its message).
- **Blocks:** `state/state-form-validation` (rows 1 and 3 on a short form; row 2, the section `Alert` with
  its recovery action, in SectionRejected), `auth/auth-sign-in` (row 4),
  `state/state-async-submit` (row 5, Edit and Redeploy).
- **Companion skills:** [Forms](../azion-ui-form/SKILL.md) (the field triad, submit-time validation, the locked scope),
  [Loading, empty and error states](../azion-ui-states/SKILL.md) (the full loading / empty / partial / error surface and async behaviour),
  [Interface text](../azion-ui-microcopy/SKILL.md) (what the words are), [Navigation](../azion-ui-navigation/SKILL.md) (which shell the failing page sits
  in), `/azion-ui-ux-heuristics` (the right component per moment).

## How to check it works

- Every `catch` on the screen routes to a surface picked from the table, not to whichever one was
  easiest.
- Client-side validation renders on the field (red `invalid` + `FieldError`), never in a
  `Alert` or a toast.
- Field-scoped server rejections render an `Alert` in the owning section **and** set that field's
  red `invalid` state, and say what was not lost.
- On a long form, the erroring section is scroll-anchored and the field takes focus: after the
  lock is released, re-asserted after the message region expands, `prefers-reduced-motion` honoured.
- Unscoped request failures use `toast.error` and carry `Try again`, with the lock released in
  `finally`.
- No signed-out screen toasts: a rejected credential is on its field, every other auth outcome is one
  `size="small"` `Alert` in the card, and only the outcomes the user cannot fix carry an action.
- A long-running action's state lives outside the component; its progress is a non-dismissing
  `loading` toast and its failure a `duration: 0` + `closable` toast carrying both ways out.
- Severity matches certainty (`warning` for an unknown, `danger` for a confirmed failure), and every
  message says what happened then what to do next.
