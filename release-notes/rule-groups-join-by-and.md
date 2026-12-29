---
type: fixed
package: ui
names: AttributeEditor, EditRuleBuilder, ViewRuleList
for: Apps that show rule criteria in groups.
do: In your copy of a rule block, rename the label `addOrGroup` to `addAndGroup`.
---

Groups of conditions that choose their own “and” or “or” are now joined by “and”, as a rule really runs: every group must match. The box around a group has the same space on all four sides.
