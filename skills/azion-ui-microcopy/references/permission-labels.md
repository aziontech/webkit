# Permission labels

Part of [Interface text](../SKILL.md), which holds the rules every string follows.

A permission label names one thing a role, a team or a token may do: a verb, then what it reaches. It
reads the same everywhere it appears: the tag in a table, the checkbox in a matrix, the option in a
select, the toast and the audit log.

## Case

Sentence case. The verb starts with a capital letter, and **the name of a product or of a resource
keeps its capitals**. Everything else is lowercase.

| What follows the verb | Written | Examples |
| --- | --- | --- |
| A product | its name, in full | `Edit Object Storage`, `View Edge DNS` |
| A resource: a kind of object with its own list in the Console | plural, every word capitalized | `View Applications`, `Edit Domains`, `Manage Teams`, `View Certificates`, `Manage Personal Tokens` |
| An area or a kind of data: nobody creates one | lowercase | `Edit billing`, `View metrics`, `View logs` |
| What is inside a resource | lowercase | `Read files` |

One question settles a doubtful word: can someone open a list of these in the Console and create one?
A domain, a team, a certificate, a user: yes, so it is a resource. Billing, metrics, logs: no.

The label for the whole set is `All permissions`.

Resource names: `Applications`, `Buckets`, `Certificates`, `Connectors`, `Custom Pages`,
`Deployments`, `Domains`, `Firewall`, `Functions`, `Network Lists`, `Personal Tokens`, `Teams`,
`Users`, `Variables`, `Workloads`.

✅ `Edit billing`, `Edit Domains`, `Manage Personal Tokens`. ❌ `Edit Billing`, `Edit domains`,
`Manage personal tokens`.

## Where it applies

- **To the label of a permission, and to every place that carries the name**: the menu item, the page
  title, the breadcrumb, the heading of the table. `Personal Tokens`, `Custom Pages`, `Network Lists`,
  never `Personal tokens`.
- **Not to the things themselves.** A button, or a sentence about one item, keeps the noun lowercase
  (`Create domain`, `Delete this certificate?`, `Ask an owner to add you to a team.`), and so does a
  count or a group of them: `Delete 2 custom pages?`, `No personal tokens yet`.
- **In a tag too.** A permission shown as a tag keeps this case (`View logs`), not the capital on every
  word that other tags take. Mark the list with `data-copy="permission"`, as
  `account/account-team-permissions` does.
- **A consent screen speaks to the person.** There the line is a sentence about their own things, so
  the noun is lowercase: `Read your workloads`.
- **The label is stored whole**, one string per permission. Code never joins a verb and a noun, or
  changes the case of either.
- **Another language** keeps the same split: the product and resource names take their capitals
  (`Editar Domínios`, `Tokens Pessoais`, `Páginas Personalizadas`), the rest is lowercase
  (`Editar cobrança`).
