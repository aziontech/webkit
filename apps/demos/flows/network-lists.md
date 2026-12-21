---
flow: network-lists
---

The lists of IP addresses, ASNs or countries that firewall rules allow or block. People find a list, read its entries, copy it or delete it, and walk through a wizard that creates one.

## When to use

- Your app keeps reusable lists that other rules refer to.
- Each record is small: a type, a status and a set of entries.
- Creating a record takes a few decisions, so a wizard asks for them one at a time.

## When not to use

- The work is on the firewall rules that read the lists: start from `flow/secure`.
- Each record needs tabs, settings and a deploy: start from `flow/resources`.

## Steps

### /console/network-lists

Filter the lists by type, status or last editor, then open one by its name. The row menu has View details, Clone and Delete.

### /console/network-lists/:id

Read the type, the status and every entry of the list. Delete network list asks for confirmation, then goes back to the lists.

### /console/network-lists/new

Choose the policy that reads the list, name it, pick the type, paste the entries, then review and select Create access list. Open it by its address: Create network list is turned off in the demo, and the new list is not saved.

## States

- `/console/network-lists?state=loading`: Loading. Placeholder rows, with the filter off until the data lands.
- `/console/network-lists?state=empty`: Empty. An account with no lists. Create network list is off and gives the reason.
- `/console/network-lists?state=error`: Failed. An alert takes the place of the table. Try again brings the lists back.
- `/console/network-lists/7412?state=loading`: List loading. The facts and the entries show placeholders.
- `/console/network-lists/7412?state=error`: List failed. An alert takes the place of the page body, with Try again.
- `/console/network-lists/unknown`: Not found. An id that does not exist, with a link back to the lists.

## Adapt it

- Replace `src/lib/network-lists.ts` with your API. It holds the lists and the clone and delete calls.
- Set `loading` and `error` from your request in `src/pages/network-lists-page.vue` and `src/pages/network-list-detail-page.vue`, and fetch again on `retry`.
- To turn creation on, remove `create-disabled-reason` from `src/pages/network-lists-page.vue` and open the wizard on `create`.
- `src/pages/access-list-create-page.vue` only waits and shows a toast. Send the values of `submit` to your API, and pass your own `policies`.
