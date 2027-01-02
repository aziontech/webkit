# Reviewing navigation

The output of `/azion-ui-navigation <file>`, with a worked entry for each common gap. It is a
reference file of [Navigation](../SKILL.md), whose hard rules are what the review checks.

## Report format

For `/azion-ui-navigation <file>`, list gaps. Each:

```
✗ AppShell.vue:1  composes Sidebar + AppHeader + Command into a shell of its own
  rule: The console shell is ConsoleLayout, composed once in App.vue or in one parent route.
  fix: delete the shell; put ConsoleLayout (navigation data, breadcrumbs, account) around RouterView.

✗ ApplicationsView.vue:3  <main class="layout-column layout-boundary …">
  rule: A browse page renders no main — ConsoleLayout owns the landmark.
  fix: make the root a div with the same classes.

✗ CreateResource.vue:12  the create flow renders inside ConsoleLayout (the rail shows)
  rule: One shell per page — a create flow is the focused shell, which has no rail.
  fix: route it outside the layout (meta.shell = 'focused') and head it with the creation bar.

✗ NewResourceForm.vue:40  AppHeader.End is empty on a focused flow
  rule: The user is always visible — a header with no identity reads as signed out.
  fix: render the account avatar at the end of the bar (your CreationShell should anchor it).

✗ ConsoleShell.vue:31  an Avatar / profile menu in the ConsoleLayout `actions` slot
  rule: One place for the account — inside the console it lives at the foot of the navigation.
  fix: pass `account` and the `account-menu` slot to ConsoleLayout and drop the header avatar.

✗ router.ts:18  meta.breadcrumbs: [{ label: 'Applications' }] on the first-level list
  rule: A first-level page passes no trail — its PageHeader names the module.
  fix: drop the crumb; the trail starts at the second level.

✗ WorkloadDetail.vue:64  create button inside the Deployments tab's own controls row
  rule: One place for the primary button — a tabbed page puts it on the tab row, not per tab.
  fix: hoist it to the tab row (size="medium"): the label and icon in the child route's meta, the behaviour in the child.

✗ ApplicationDetail.vue:15  breadcrumb includes the active tab ("… › Build")
  rule: A tab is never a crumb — it is navigation within one page and travels in its child route.
  fix: end the trail at the resource name: [{ label: 'Applications', href }, { label: app.name }].

✗ PolicyPage.vue:22  in-page SidebarMenu lists 16 pages of the policy
  rule: Nothing inside a page navigates; page navigation is the rail, and a page has only its tabs.
  fix: drop the menu; show the policy's pages as at most 7 PageTabs, related pages as sections of one tab.

✗ navigation.ts:31  rail row /policy-pages/... routes into a resource
  rule: The rail never routes into a resource — those pages are reached through the resource.
  fix: point the row at the resource list (/policies); the pages live in the policy's tabs.

✗ ProductsView.vue:48  "Configure" on a product row opens a Drawer with the product's settings
  rule: A drawer is never the way in; configuring a resource navigates to its page.
  fix: route to the product's page on its settings tab (/products/:id/settings); drawers open from its tabs.

✗ ResourceDetail.vue:12  PageHeader :title="resource.name" above PageTabs, under the trail Resources › resource-01
  rule: The name shows once; the breadcrumb already shows it.
  fix: replace the PageHeader with <h1 class="sr-only">{{ resource.name }}</h1> before PageTabs.

✗ router.ts:40  /resources/:id and /resources/:id/edit are sibling routes, each page renders PageTabs
  rule: A tab is a child route; the tabs live in the parent.
  fix: nest Overview and Settings under /resources/:id; the parent renders the trail, the h1 and PageTabs, and its RouterView swaps only the content.

✗ WorkloadCreate.vue:64  Certificate Select has no create option; the empty state says "Create a certificate first" with a link to /certificates/new
  rule: Create what is missing, where it is missing.
  fix: `action-label="Create certificate"` with `@action` on `Select.Content` opens a large Drawer with the certificate form; on save select the new certificate.

✗ RulesTab.vue:90  nested Drawer size="large" over a large Drawer
  rule: The nested drawer is one step narrower, so the parent stays visible behind it.
  fix: size="medium" on the child; the parent stays large.

✗ OriginDrawer.vue:120  a third Drawer opens from the nested one
  rule: Depth two, never three; a third layer means the flow is a page.
  fix: open the create page in a new tab, or bind the field with create/create-resource-picker.
```

End with: `navigation sound` or `N gaps — fix before polish`.
