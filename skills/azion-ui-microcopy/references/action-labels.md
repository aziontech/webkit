# Action labels

Part of [Interface text](../SKILL.md), which holds the rules every string follows.

## The create button

Every list has one create action, and its label is decided by **where the list sits**, not by
whoever built the page. Three shapes were in use across the Console for the same act: `New Workload`,
`Create bucket`, and a bare `Connector` with a plus icon. Only one is correct.

| The list is… | Label | Examples |
| --- | --- | --- |
| A **module the sidebar routes to** (Applications, Workloads, Functions, …) | `Create <object>` | `Create application`, `Create function`, `Create network list`, `Create bucket` |
| A **tab or section inside a resource** (an application's Cache Settings, …) | `Add <object>` | `Add cache settings`, `Add device group`, `Add function instance`, `Add rule` |

- **`Create` at module level, `Add` inside a resource.** At module level the reader brings an object
  into existence in the collection they navigated to. Inside a resource they attach a configuration
  to the resource already open, and `Add` is what the Console says for that. This is the one place
  `Add` covers something that is created rather than attached. The verb is the only thing the two
  rows disagree about.
- **Never a bare noun.** `Connector` under a plus icon is not a label. The icon is not the verb.
- **Never `New`.** `New Workload` and `New release` use the verb the terminology table bans.
- **The label is sentence case, in both rows.** The verb takes one item of the module, not the
  module's name, so the object lowercases like any common noun: `Create workload`,
  `Create network list`, `Add cache settings`, `Add function instance`, the way Cloudscape, Material,
  Atlassian and GOV.UK write actions. Only what is always capitalized stays so: `Azion`, an Azion
  product named as the product (`Configure Object Storage`), and acronyms (`Create WAF rule set`).
  The module keeps its own name where it names the module (the rail row, the page title
  `Network Lists`), so the page and its action read as the place and one thing in it.
- **One casing, every button.** A verb that takes no object (`Create and deploy`) and a repeater
  control inside a form (`Add column`, `Add field`, `Add criteria`, `Add behavior`) follow the same
  sentence case as the create button, so no label depends on a casing rule the reader cannot see.
- **What the button opens repeats its label.** The create page's title and breadcrumb and the drawer's
  title are the trigger's string exactly. A button reading `Create variable` that opens a drawer titled
  `Add environment variable` is two names for one act.
- **The submit inside is short and names its own act**, never the trigger's label again: a create page
  ends in `Save`, a create drawer in `Add` or `Create` (`Save` when it edits), and an action that runs
  something in its own verb (`Purge`, `Deploy`). Which surface takes which is in
  [Create flows](../../azion-ui-create-surface/SKILL.md).
- **The empty state's action is that same button.** A module's first use call to action carries the
  identical label as the heading's create button, because it starts the identical flow.

## Save, build and deploy

A version is kept, built, then deployed, and each button says which of the three it does:

| The label | Where | What it does |
| --- | --- | --- |
| `Save` | A settings page, a create page, a draft version | Keeps the values; a draft stays a draft |
| `Save and build` | The primary of a draft version | Builds the version; it does not deploy |
| `Build and deploy` | The same primary, on a resource with the `latest` version policy, with a hint in the bar that says so | Builds the version, and the build deploys |
| `Review and deploy` | The title of the release review page or step | Nothing yet: its commit deploys |
| `Deploy` | A resource, a version that is ready | Puts the package into traffic |

Never call a build a deploy: the reader decides from the label whether traffic changes.
