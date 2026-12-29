---
name: azion-ui-microcopy
description: The writing rules for Azion product interfaces (Console). Use whenever you author or review any interface string, such as page and section titles, field labels, helper text, buttons, menu and nav items, table headers, tags, tooltips, empty states, toasts, dialogs, validation messages. Fixes punctuation and capitalization (no em dash, no ampersand, no parentheses in labels, no bold in running text, sentence case with Azion product names capitalized), which surface each kind of copy belongs on (label names, description constrains, Alert explains impact, Hint defines, StatusIndicator states), one word per concept (Select not Pick, Application not Edge Application, no `edge` as a prefix or a location), the label of every create, save, build and deploy button, navigation naming, and copy that survives every breakpoint.
status: active
last_updated: 2026-12-27
scope: general
enforced_by: [ui-verify, azion-ui-component-states, azion-ui-prefer-over-custom, review]
---

# Skill: azion-ui-microcopy

## Purpose

Interface copy is part of the design system, not a per screen decision. When one screen says "Pick a
workload" and the next says "Choose an application", when a label carries a warning that belongs in a
message, or when an em dash splices two sentences inside a toast, the product reads as assembled by
different people, and the reader pays for it with attention.

This pattern fixes three things, in priority order:

1. **Mechanics.** Punctuation and capitalization are settled, not stylistic. The bans below are hard.
2. **Placement.** Every kind of copy has one surface that owns it. A label names an input; it never
   explains, warns, or gives feedback. Explanation comes **before** the input that needs it.
3. **Terminology.** One word per concept, across every surface where that concept appears.

Scope: strings the user reads inside Azion products. It does not govern docs, marketing pages, code
comments, or commit messages. Copy is authored in English; translation follows the Azion brand
glossary, and every rule here survives translation because none of it depends on a specific wording.

Built-in strings (the ones Azion UI components ship) are not yours to write: mount `ConfigProvider` with the
user's locale, and pass a label only to say something more specific than the catalog
([Object names](references/object-names.md)).

## How to use

- While building: apply the rules to every string you write, and place each string on the surface that
  owns it before styling anything.
- `/azion-ui-microcopy <file|screen>` as a review: walk the eight sections in order, with the references
  they link, and report each violation as `current → corrected`, with the surface it should move to when placement is wrong.

Related: [Loading, empty and error states](../azion-ui-states/SKILL.md) owns how loading, empty, and error **render** and where request failures
go. [Forms](../azion-ui-form/SKILL.md) owns field structure and validation timing. This pattern owns the **words** on all of
them.

## Read next

| The task | Read |
| --- | --- |
| Label a create, add, save, build or deploy button, or the title of what it opens | [Action labels](references/action-labels.md) |
| Name an object, write its case from data, or meet the word `edge` | [Object names, built-in strings and the edge prefix](references/object-names.md) |
| Label a permission of a role, a team or a token | [Permission labels](references/permission-labels.md) |
| Name a page, a nav item, a tab or an accordion, or check copy at a phone width | [Navigation names and narrow copy](references/navigation-copy.md) |

## 1. Mechanics: the hard bans

| Ban | Why | Instead |
| --- | --- | --- |
| **Em dash and en dash** (`—`, `–`) | Splices two thoughts into one unreadable line, and reads as unfinished editing | A period, a comma, or a colon. Two sentences are two sentences |
| **A typed separator** (`·`, a spaced `-`) | A symbol between two facts says nothing about how they relate, and a screen reader reads it aloud | A colon for a subject and its detail (`CRM: slow DNS lookups`), a comma between separate facts (`Jane Doe, 2 hours ago`), a word (`Shared by 3 services`) |
| **Ampersand** (`&`) | Not a word; noise in a label | `and` |
| **Parentheses in labels** | Flattens hierarchy: the aside competes with the name of the field | Move the aside to the field description, or to an `Alert` above the group |
| **Bold inside running text** | Emphasis mid sentence fights the typography scale and reads as shouting | One idea per sentence. If it deserves prominence it deserves its own heading or tag |
| **Feedback or consequence in a label** | The reader has to parse a warning while looking for the field name | `Alert` before the inputs it governs |
| **Exclamation marks and decorative emoji** | Infrastructure product, technical register | State the fact |
| **`please`, `sorry`, `oops`, `whoops`** | Padding, and it apologizes instead of resolving | Say what happened and what to do next |
| **`simply`, `just`, `easy`, `quick`** | Tells the reader their difficulty is their fault | Delete the word; the sentence is already shorter |
| **ALL CAPS for emphasis** | Only the overline token and acronyms are uppercase | Sentence case |
| **A colon ending a field label** | The input already shows where the value goes | `Version`, never `Version:` |
| **`...` (three periods)** | Not an ellipsis | The single character `…`, and only for genuine in-progress state (`Deploying…`) |
| **Copy that names a layout position** | The position changes at other widths, and in a drawer or bottom sheet it is simply false | Name the thing, not where it sits (`in Deployment settings`, not `on the right`) |

Punctuation that stays: the hyphen inside compound words (`real-time`, `read-only`, `pre-selected`),
the period at the end of a full sentence, the colon that introduces a list or a value.
A row of separate elements (an error page's code and request ID, a profile's facts) may keep a middle
dot drawn between the elements, `aria-hidden`, never typed inside a string.

**Terminal punctuation.** Full sentences take a period, including toasts, descriptions, messages, and
validation text. Fragments do not: labels, buttons, headings, nav items, table headers, tags, and
single fragment tooltips. Never mix the two styles inside one list.

## 2. Capitalization

**Sentence case everywhere.** Page titles, section headings, field labels, buttons, menu items, tab
names, table headers, toasts. First word capitalized, the rest lowercase.

Four exceptions, and only four:

1. **`Azion`** is always capitalized, in every position. Never `azion`, `AZION`, or a misspelling.
2. **Azion product and entity names** keep their capitalization when they name the product or the
   Console entity: `Azion Console`, `Azion Marketplace`, `Applications`, `Workloads`, `Deployments`,
   `Firewall`, `Connectors`, `Network Lists`, `Custom Pages`, `Personal Tokens`, `Functions`,
   `Edge DNS`, `Object Storage`, `SQL Database`, `Variables`. The name is what the menu, the page title,
   the breadcrumb and the table are called, and what a sentence says to point there:
   `Create one in Account settings, Personal Tokens.` The same word lowercases where it means the things
   and not the name. One item or an action: `Select a network list`, `Create personal token`,
   `Delete workload` (section 5). Some or a count of them: `Delete 2 custom pages?`, `3 network lists`,
   `No personal tokens yet`, `Could not load the custom pages`.
   A label built from data stores each noun in every form it needs, and code never changes the case of a
   noun ([Object names](references/object-names.md)).
3. **Tags** start every word with a capital letter: `Last Used`, `Rate Limited`, `Shared by 3 Services`.
   A tag is a name for a state or a category, not a phrase. Joining words (`by`, `of`, `in`, `to`,
   `the`) stay lowercase inside it. A raw value (`app`, `read_only`) is never a tag: write its name
   (`App`, `Read-only`) or show it as code. A permission in a tag keeps the case of its label.
4. **Acronyms** are uppercase: `API`, `DNS`, `TLS`, `WAF`, `HTTP`, `URL`, `JSON`, `TTL`, `CNAME`.

A **permission label** follows the same rule: `Edit billing`, but `Edit Domains` and
`View Object Storage`, because a product and a resource are names
([Permission labels](references/permission-labels.md)).

```
❌ Review And Deploy        ❌ include Dependencies      ❌ Deploy to azion
✅ Review and deploy        ✅ Include dependencies      ✅ Deploy to Azion
```

## 3. Placement: which surface owns which copy

This is where most interface copy goes wrong, and it is not a wording problem. **Explain, then ask:**
anything the reader needs in order to answer appears before the input, never inside its label.

| The copy is… | Surface | Shape | Example |
| --- | --- | --- | --- |
| The name of an input | `Label` | 1 to 3 words, no punctuation | `Version` |
| A constraint or format the value must meet | field description / `FieldDescription` | One short sentence, with a period | `Lowercase letters, numbers, and hyphens.` |
| Why this input exists, or what it affects | `Alert` above the group | 1 to 2 sentences | `This connector is shared. Changing its version affects every deployment that references it.` |
| A definition, or how a feature works | `Hint` beside the label ([In-product help](../azion-ui-in-product-help/SKILL.md)) | 1 to 3 sentences, optionally one docs link | What a deployment topology is |
| The name of an icon-only control | `Tooltip` | A few words, no period | `Copy domain` |
| The state of a resource | `StatusIndicator` | 1 to 2 words, never a sentence | `Active`, `Deploying` |
| A category or outcome word on an item | `Tag` | 1 to 2 words, never a sentence | `Production`, `Draft` |
| A count attached to something else | `Badge` | A number only | `12`, `99+` |
| The result of something the user did | `Toast` | One sentence, past tense, with a period | `Deployment created.` |
| Why a value was rejected | field error, inline at the field | What is wrong plus what to do | `Version 1.2.0 was already deployed. Select another version.` |
| There is nothing here yet | `EmptyState` | One sentence plus one action | `No deployments yet. Create your first deployment to start receiving traffic.` |

A transitional `StatusIndicator` with `loading` takes the bare verb (`Deploying`, `Building`): the component adds the ellipsis itself and trims one already in the copy, so `Building...` still renders `Building…`.

Three consequences worth stating on their own, because each one is a real defect when skipped:

- **A repeated per row aside is a message, not a decoration.** When the same caveat would appear as a
  tag or a suffix on several rows, it belongs once, as an `Alert` above them. Repeating it per row
  is visual clutter that the reader learns to skip.
- **Never compress a long explanation into a label.** If it does not fit in three words, it is not a
  label. Give it a `Hint` beside the label ([In-product help](../azion-ui-in-product-help/SKILL.md)), or an
  `Alert` above the section.
- **Optionality is not a parenthetical.** Required fields carry the required indicator. If a field's
  optionality must be said, the description says it: `Optional.` Never `Version (optional)`.

## 4. Terminology: one word per concept

The same concept uses the same word on every surface it appears on: nav item, page title, breadcrumb,
section heading, table header, dialog title, button, toast, empty state.

**Verbs.**

| Use | Not | Note |
| --- | --- | --- |
| `Select` | `Pick`, `Choose` | For choosing among existing options |
| `Create` | `New`, `Add new`, `Set up` | The object the page lists; inside a resource it is `Add` (section 5) |
| `Include` | `Add additional`, `Attach extra` | `Include dependencies`: `Additional` reads as optional, and a referenced connector or network list is required for the deploy to work |
| `Save` | `Apply`, `Confirm`, `Submit`, `OK` | Persists edits to an existing object. On a draft version it keeps the draft |
| `Save and build` | `Deploy` | The primary of a draft version: it builds the version and does not deploy it |
| `Build and deploy` | `Save and build`, `Deploy` | Only on a resource that follows the `latest` version policy, where every build deploys |
| `Deploy` | `Publish`, `Activate`, `Ship`, `Go live` | One verb for putting a package into traffic |
| `Review and deploy` | `Build and activate` | The step or page where the reader reviews a package, then deploys it. Nothing is built there |
| `Remove` | `Delete` | Detaches a reference; the object survives |
| `Delete` | `Remove`, `Destroy`, `Erase` | Permanent. Always behind a confirmation that repeats the verb |
| `Cancel` | `Back`, `Nevermind`, `Close` | Abandons a create flow or a dialog. Always exactly `Cancel` |
| `Discard` | `Cancel`, `Reset`, `Revert`, `Undo` | Settings save bar only: restores the saved record in place |
| `Try again` | `Retry`, `Reload` | After a failed request |
| `Could not load` | its contraction, `Unable to`, `Failed to` | The title of what failed: `Could not load the domains` |

**Nouns.** `deployment`, `release`, `version`, `workload`, `application`, `firewall`, `connector`,
`network list`, `custom page`, `function`, `dependency`, `variable`. A collection is plural
(`Workloads`), a single object is singular (`Workload`), and the page, breadcrumb, and dialog for the
same object all pick the same one. Two of them have an old name to keep out:

| Use | Not | Note |
| --- | --- | --- |
| `Application` | `Edge Application` | The product dropped the prefix: `edge` named a network the reader never configures, on an object they do |
| `Deployment topology` | `Composition` | Names what the screen does: how the resources connect into the package that receives traffic |

**`edge` is not a prefix and not a location.** Never `Edge Function`, never `served at the edge`. It
stays only in a registered product name (`Edge DNS`) and where it tells two layers apart (`Edge cache`
beside `Browser cache`). The rewrites are in [Object names](references/object-names.md).

**Never invent a synonym for an existing concept.** Before naming anything, search the product for
the concept and reuse the word already in use. A second word for one concept is a bug, and it costs
every future screen.

## 5. Actions

- **A button names its action, verb first**, in the reader's terms: `Deploy`, `Create workload`,
  `Include dependencies`. Never `OK`, `Submit`, `Yes`, `Continue` when a real verb exists.
- **At most three words.** A button is never a sentence.
- **A destructive confirmation repeats the verb and names the object.** The title asks, the body
  states the consequence in one sentence, the confirm button says `Delete workload`, not `Confirm`.
  The reader must be able to act on the button alone.
- **Two different actions never share a label on one screen.** A confirmation dialog repeats the label of
  the action that opened it.
- **An in-progress action switches to the progressive form** and keeps the same verb: `Deploy` becomes
  `Deploying…`, never `Please wait` or a bare spinner with no words.
- **A list's create button is `Create <object>` on a page the sidebar routes to, and `Add <object>` inside
  a resource**, in sentence case, never `New` and never a bare noun. The title of the page or drawer it
  opens repeats it; the submit inside is `Save`, `Add` or the action's own verb. The cases and examples are
  in [Action labels](references/action-labels.md).

## 6. Feedback

- **An error states what happened and what to do next**, in that order, in the reader's terms. No
  blame, no apology, no raw error code without a sentence around it. A code the reader may need for
  support goes at the end, or in a copyable block.
- **Where it goes follows [Loading, empty and error states](../azion-ui-states/SKILL.md):** a rejected value is inline at its field, a failed
  request is a toast. The words here, the routing there.
- **A success toast names the object and the outcome in the past tense.** `Deployment created.`, not
  `Success!`.
- **An empty state says what the surface is for and offers one action.** Never a bare `No data`.
- **Nothing silent.** Every action the reader takes produces a visible sentence about its outcome.

## 7. Navigation

One name per destination, the same in the nav item, page title, breadcrumb and document title. Nav items
and tabs are nouns, never verbs, and a closed accordion says which choice is in effect. The rules are in
[Navigation names and narrow copy](references/navigation-copy.md).

## 8. Copy that survives every width

Write for the narrowest width the surface supports: labels at three words, table headers at one or two, no
copy that names a position, an order or an input device, and no interface copy cut by truncation. The rules
are in the same reference.

## Words to check

- No em dash, en dash, or ampersand anywhere in the interface strings.
- No parentheses, colon, or feedback text in any label; asides moved to description, `Alert`, or
  `Hint`.
- No bold inside running text.
- Sentence case throughout, with `Azion`, product and entity names, and acronyms correct.
- Every explanation appears before the input it governs, not inside it.
- A repeated per row caveat was consolidated into one `Alert`.
- One word per concept, checked against the verb and noun tables.
- Every button names a real action, verb first, three words or fewer; `Cancel` is `Cancel`.
- The create button is `Create <object>` (sentence case) at module level, `Add <object>` inside a
  resource, and the title of the page or drawer it opens repeats it.
- Every error says what happened and what to do next; every success names the object.
- Nav item, page title, breadcrumb, and document title use one identical name.
- Every collapsed section's closed title states the choice in effect.
- Labels and headers survive the narrowest supported width without wrapping or truncating.
- No copy naming a position, an order, or a pointer device.

## How to check it works

- Every string on the screen was read against sections 1 to 4, not skimmed.
- Nothing that explains, warns, or reports sits inside a label.
- No concept on the screen has two names anywhere in the product.
- The screen was read at the narrowest and widest supported width, in both themes, with real
  content and with empty content (`/azion-ui-verify`).
