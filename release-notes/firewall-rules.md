---
type: new
package: ui
names: EditRuleBuilder, ViewRuleList
for: Apps that list and edit the rules of an application or a firewall.
do: Start from the firewall sources and the Firewall variant for a firewall. If you copied the list with its own drawer, open EditRuleBuilder from `edit` and `create`, pass `default-phase` for the phase whose Add rule was pressed, and `show-status` as `false` when your rules have no status.
---

One screen now adds and edits the rules of applications and firewalls, with the firewall's own variables and behaviors. It stays open while a rule is saving and keeps behaviors it does not know. The list shows a firewall's rules in one table, with no phases.
