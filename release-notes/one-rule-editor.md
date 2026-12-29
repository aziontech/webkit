---
type: improved
package: ui
names: ViewRuleList, EditRuleBuilder
for: Apps that copied the rules list with its own rule drawer.
do: Add EditRuleBuilder beside the list and open it from `edit` and `create`. Pass `default-phase` for the phase whose Add rule was pressed, and `show-status` as `false` when your rules have no status. The list no longer brings a drawer.
---

There is now one screen to add and edit a rule, for applications and firewalls: EditRuleBuilder. It stays open while a rule is saving and keeps behaviors it does not know.
