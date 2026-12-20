---
title: Messages and errors
description: How to word the errors, empty states, confirmations and toasts of the product interface.
page: /foundations/messages
source: Azion UI 6.0, skills/azion-ui-errors and skills/azion-ui-microcopy
---

# Messages and errors

A message tells the reader what happened, what it means for their work, and what to do next. This page is about the words. Where each message goes (the field, an alert, a toast) is in the [Errors](/patterns/errors) pattern, and the rules for every other interface string are in [Interface text](/brand/interface-text).

## Every message

- **State the fact.** Say what happened in the reader's terms. No blame, no apology, no exclamation point.
- **Say it in full sentences.** A sentence ends with a period. A title, a label or a button does not, unless the title asks a question.
- **One word per concept.** The message uses the same verb and the same noun as the button and the page it answers.
- **Product interface rules apply.** Sentence case, no em dash, no ampersand, no bold inside a sentence.

| Leave out                               | Why                                                         |
| --------------------------------------- | ----------------------------------------------------------- |
| "please", "sorry", "oops", "whoops"     | They apologize instead of solving the problem.              |
| "simply", "just", "easy", "quick"       | They tell readers that the difficulty is their fault.       |
| "click", "below", "on the right"        | They are false on another screen size or on a touch device. |
| A raw code on its own, like "Error 500" | It says nothing the reader can act on.                      |

## Errors

An error says what happened, then what to do next, in that order.

| Moment                            | Write                                                                                             | Instead of                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------- |
| A request failed                  | "Could not create the application. Check your connection and try again."                          | "Error 500"                        |
| A value was rejected              | "Version 1.2.0 was already deployed. Select another version."                                     | "Invalid version"                  |
| Someone else deleted the resource | "This connector no longer exists. Reload the list and select another one."                        | "object_not_found"                 |
| A sign-in failed                  | "Incorrect email or password. Check both and try again."                                          | "No account with this email"       |
| No answer came back               | "The request timed out. The application may have been created. Reload the list before you retry." | "The application was not created." |

- **Say what was not lost.** When a form is rejected and its values are kept, say so: "Nothing else was lost." That sentence stops the reader from starting over.
- **Claim only what you know.** After a timeout the request may have worked. Say that the request timed out, not that the action failed.
- **Keep sign-in errors neutral.** Never say which part was wrong, or whether an email address has an account.
- **Put the code last.** An error code or a request ID helps support, so it goes at the end or in a block the reader can copy.
- **Label the button "Try again".** Never "Retry" or "Reload". Use it on the buttons you write, and offer it only when another attempt can help, not when the reader has to change a value.
- **No permission, or not found.** Say who can grant access, or give the way back to the list.

## Empty states

An empty state says what the page is for and offers one action.

| Moment                  | Write                                                                          | Action               |
| ----------------------- | ------------------------------------------------------------------------------ | -------------------- |
| First visit to a module | "No deployments yet. Create your first deployment to start receiving traffic." | "Create deployment"  |
| A tab inside a resource | "No cache settings yet. Add one to control how long responses stay in cache."  | "Add cache settings" |

- **Use the same label as the create button.** The action starts the same flow, so it has the same words: "Create" and the object for a module, "Add" and the object inside a resource.
- **Never a bare "No data".** It does not say what belongs there or how to start.

## Confirmations

The title asks, the body states the consequence in one sentence, and the button repeats the verb with the object. The reader can act on the button alone.

| Part    | Write                                                                   | Instead of                  |
| ------- | ----------------------------------------------------------------------- | --------------------------- |
| Title   | "Delete workload?"                                                      | "Are you sure?"             |
| Body    | "The workload docs-site stops receiving traffic and can't be restored." | "This action is dangerous!" |
| Confirm | "Delete workload"                                                       | "OK", "Yes", "Confirm"      |
| Leave   | "Cancel"                                                                | "Back", "Nevermind"         |

- **Delete is permanent; Remove detaches.** Write "Delete" when the object is gone, and "Remove" when only the reference goes and the object stays.
- **Keep the verb while it runs.** "Deploy" becomes "Deploying…", with the single ellipsis character, never "Please wait".

## Toasts

A success toast names the object and the outcome in one sentence, in the past tense. A failure toast follows the same rules as any error.

| Moment                | Write                                                                    | Instead of              |
| --------------------- | ------------------------------------------------------------------------ | ----------------------- |
| Something was created | "Deployment created."                                                    | "Success!"              |
| Something is running  | "Deploying…"                                                             | "Please wait..."        |
| A request failed      | "Could not create the application. Check your connection and try again." | "Something went wrong." |

- **Every action gets an answer.** Whatever the reader does ends in a visible sentence about its outcome.
- **The outcome of a deploy offers Edit and Redeploy,** on success and on failure. It never offers "View deployments".

## Built-in text

Azion UI components ship their own words, such as "Close" and "No results found.", in English, Portuguese and Spanish. Set the language once on `ConfigProvider`, with the catalog of that language from `@aziontech/ui/locales/pt-BR` or `@aziontech/ui/locales/es`, instead of writing them again. Pass a label only to say something more specific, such as "Close deployment logs".

## Do

- Say what happened first and what to do next right after it.
- Tell the reader what was kept when something is rejected.
- Name the object in every success message and every confirmation button.
- Use the words of the button that started the action.

## Don't

- Don't blame the reader, apologize or add an exclamation point.
- Don't show an error code without a sentence around it.
- Don't claim an outcome the server did not confirm.
- Don't write "OK", "Yes" or "Confirm" on a button that has a real verb.
- Don't leave an empty page with only "No data".
