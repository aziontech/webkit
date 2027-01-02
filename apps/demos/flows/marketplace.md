---
flow: marketplace
---

A catalog of integrations and templates. People find an integration, install it on one of their applications and change its settings, or pick a template to start a project.

## When to use

- Your app offers add-ons that customers install on something they own.
- People need to read what an add-on does and what it may access before they install it.
- Templates and add-ons belong in the same place.

## When not to use

- People start a project from their own repository: start from `flow/create`.
- The page lists what the account already has: start from `flow/resources`.
- People connect the account to their own origin or storage: start from `flow/connectors`.

## Steps

### /console/marketplace

Search or filter the integrations and open one to read its permissions. Select Install and pick an application, or View details to open its page.

### /console/marketplace/:id

Read what the integration does and install it on an application. The catalog and this page share one list of installs. Waiting Room also has usage notes, a changelog and an update for applications on an older version.

### /console/marketplace/:id/configure

Change the capacity, the queue page title or the session length. A save bar appears with Discard and Save, and saved values stay for the session. Only Waiting Room has settings.

### /console/marketplace/templates

Search the templates by name, category or framework. Selecting one opens a preview, and Deploy opens its page in the Creation Center.

## States

- `/console/marketplace?state=loading`: Loading. Placeholder tiles hold the grid and the search is off.
- `/console/marketplace?state=empty`: Empty. No integration is published for the account yet.
- `/console/marketplace?state=error`: Failed. An alert replaces the catalog. Try again brings it back.
- `/console/marketplace/templates?state=loading`: Templates loading. Placeholder tiles in two sections.
- `/console/marketplace/templates?state=error`: Templates failed. Try again reloads them, and Import from Git is still there.
- `/console/marketplace/unknown`: Not found. No integration has this address.

## Adapt it

- The catalog, the applications and the installs live in `src/lib/products.ts`, shared by the catalog and the details page. Replace them there with your data.
- Replace the timer in `onInstall` with your request. Set `installing`, then `installedApplication` or `error`.
- Only Waiting Room has usage notes, a changelog and settings. Its text is sample copy in `src/blocks/view-marketplace.sample.ts` and `src/blocks/view-marketplace.marketplace-copy.ts`.
- Pass `templates` in `src/pages/create-templates-page.vue`. `src/lib/create.ts` maps each one to a deploy page.
- Set `loading`, `loadError` and `error` from your requests, then delete `src/lib/demo-state.ts` and its `useDemoState` lines.
