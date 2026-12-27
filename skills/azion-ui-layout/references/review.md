# Reviewing a page layout

The output of `/azion-ui-layout <file>`, with a worked entry for each common gap. It is a reference
file of [Page layout](../SKILL.md), whose hard rules are what the review checks.

## Report format

Per gap:

```
✗ ApplicationsList.vue:12
  quoted: <main class="mx-auto w-full max-w-(--container-7xl) p-(--spacing-lg)">
  rule:   a page carries a column class and a boundary, never a hand-rolled cap — and no main,
          which the app layout owns
  fix:    <div class="layout-column layout-boundary flex min-w-0 flex-col"> — the cap then grows
          by the inset it contains, so this page and a padded sibling land on the same column

✗ CreateWorkload.vue:84
  quoted: <footer class="sticky bottom-0 mx-auto max-w-(--container-4xl) px-(--spacing-lg)">
  rule:   a bar aligns with the body it submits by carrying the SAME column class
  fix:    layout-column-form layout-boundary-inline — the form above uses layout-column-form

✗ ZoneDetail.vue:31
  quoted: <section class="layout-section-start flex flex-col gap-(--layout-section-gap)">
            <section class="layout-section-start …">
  rule:   layout-section-start belongs to exactly one element per page stack
  fix:    drop it from the inner section — the parent's gap already spaces it; carrying both
          pushes this section lower than its siblings

✗ DeploymentSettings.vue:27
  quoted: <section class="layout-section-start flex min-w-0 flex-col">
            <Alert … />  <div><SettingsGroup …/></div>
  rule:   the parent section carries the section step; without it the banner sits flush on the
          first band's heading
  fix:    <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">

✗ Settings.vue:55
  quoted: <div class="flex flex-1 justify-end" style="max-width: 256px">
  rule:   the control cap is a token so a band retunes all of its rows at once
  fix:    class="layout-field-control"
```

Close with `Layout sound` or `N gaps — fix before polish`.
