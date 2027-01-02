# Component requirements

The component pattern moved to the one guide, [Build a component or a block](./BUILD_GUIDE.md)
(`/product-ui/build` on the docs site): the steps from the request to the pull request, and a
checklist per kind of piece that links each rule in [`contributing/rules/`](../rules/README.md) with
the gate that checks it. The rules are the source; nothing is copied here.

This file keeps its name because `.specs/_constraints.md` cites it. Read the guide
instead, and edit the rules, not this file.

| Looking for                                            | Where it is now                                                                                                                |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Retired v6 names                                       | [`naming`](../rules/naming.md), `packages/ui/src/cli/migrations/v6.json`                                                       |
| Folder layout and script order                         | [`component-structure`](../rules/component-structure.md)                                                                       |
| Props, v-model, events, slots                          | [`props`](../rules/props.md), [`v-model`](../rules/v-model.md), [`emits`](../rules/emits.md), [`slots`](../rules/slots.md)     |
| `data-testid`, root element, `cn`, `data-state`        | [`testid`](../rules/testid.md), [`root-element`](../rules/root-element.md), [`component-states`](../rules/component-states.md) |
| Composition anatomy and folders                        | [`compound-api`](../rules/compound-api.md)                                                                                     |
| Styling discipline, hover and active layers | [`styling`](../rules/styling.md), [`styling-utilities`](../rules/styling-utilities.md), [`styling-boxes`](../rules/styling-boxes.md), [`styling-page`](../rules/styling-page.md), [`TOKENS.md`](./TOKENS.md) |
| Accessibility and usability                            | [`accessibility`](../rules/accessibility.md)                                                                                   |
| Examples discipline                                    | the guide, step 7, and [`example-data`](../rules/example-data.md)                                                              |
| Form fields (`Field` around a plain control)           | `.specs/field.md` and the `azion-ui-form` skill                                                                                |
| Code Connect (`<name>.figma.ts`, `FIGMA_ACCESS_TOKEN`) | the [`code-connect-write`](../skills/code-connect-write/SKILL.md) skill                                                        |
| The validation commands                                | the guide, step 8                                                                                                              |
