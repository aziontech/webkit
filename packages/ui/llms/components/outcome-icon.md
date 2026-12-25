---
title: "Outcome Icon"
description: "Use OutcomeIcon for the bare round glyph that says how one run ended, or whether a value is set: a setting on or off, a certificate issued or not."
import: "@aziontech/ui/outcome-icon"
structure: monolithic
stability: ga
url: https://design.azion.run/components/outcome-icon
md_url: https://design.azion.run/components/outcome-icon.md
json_url: https://design.azion.run/components/outcome-icon.json
---

# Outcome Icon

> Use OutcomeIcon for the bare round glyph that says how one run ended, or whether a value is set: a setting on or off, a certificate issued or not. The live state of a resource with a label (Active, Running) is a StatusIndicator. A small round mark that states how something ended: a check for success, a cross for danger, an exclamation for warning and a dash for neutral (not set, not run). With `animated` the disc scales in and the glyph draws itself when the mark appears and every time its severity changes, so an outcome screen or a finished row can mark the moment a run lands; under reduced motion it shows at once.

- Import: `import OutcomeIcon from '@aziontech/ui/outcome-icon'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [outcome-icon.json](outcome-icon.json)

## Usage

```vue
<script setup>
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
</script>

<template>
  <OutcomeIcon
    severity="success"
    size="large"
    animated
    aria-label="Deployed"
  />
</template>
```

## When to use

- At the head of an outcome screen (deploy succeeded or failed), at the large size, animated.
- In a checklist of finished items, at the small size, to say one is done or not set.
- Beside a label that reports a finished run, when the run's state turns from running to an outcome.
- Beside a value that is on or off, or set or missing, at the small size: `success` when it is on or set, `neutral` when it is off or missing. A capability of a deployment setting reads Enabled or Disabled; a domain's certificate reads its name, or No certificate.

## When not to use

- A state that is still running: use `spinner` or `status-indicator` with `loading`.
- Steps that can still be running, or a static icon: an `az-circle-*` icon in `-mark`.
- A labelled status pill in a table cell: use `tag` or `status-indicator`. A cell that holds a value set or missing (a certificate) is the exception: the mark beside the value, never a `tag`.
- A value that is simply off or missing: never `danger`; danger is a run that failed.
- A message with text and actions: use `alert` or `toast`.

## Do

- Pair the mark with words that say the same thing; the mark is not the only cue.
- Animate only the mark that just changed; a list of animated marks on load is noise.
- Give a specific `ariaLabel` (`Deployed`, `Done`) when the catalog name is too generic.
- On or off, set or missing: the check (`success`) for on or set, the dash (`neutral`) for off or missing, the label in `--text-default` for on and `--text-muted` for off, with `--spacing-xs` between the mark and the label.
- When the label already states the outcome (Enabled, Disabled, No certificate), hide the mark with `aria-hidden="true"`; when the label only names the value (a certificate's name), name the mark with the outcome (`aria-label="Verified"`).

## Related

- [status-indicator](status-indicator.md): a coloured dot with a label, for live states.
- [tag](tag.md): a labelled pill for a state.
- [toast](toast.md): reports the outcome of an async action wherever the user is.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `severity` | `'success' \| 'danger' \| 'warning' \| 'neutral'` | `'success'` | The outcome the mark shows: a check, a cross, an exclamation or a dash. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token: 16, 20 or 48 px. |
| `animated` | `boolean` | `false` | Scales the disc in and draws the glyph when it appears or its severity changes; static under reduced motion. |
| `ariaLabel` | `string` | `''` | Accessible name. Empty uses the locale catalog name of the severity. |

## States

- `data-severity`: `success` | `danger` | `warning` | `neutral`; `data-size`: `small` | `medium` | `large`
- `data-state`: `pending` (disc scaled down and transparent, glyph undrawn) | `settled`; a static mark is always `settled`. `pending` applies at once and only the way back to `settled` is animated, so every severity change replays in full
- `data-animated` mirrors the `animated` prop

## Accessibility

- Not focusable; no keyboard map.
- ARIA: the root `svg` is `role="img"` named by `ariaLabel` or the catalog name of the severity.
- The shape of the glyph tells the outcomes apart without colour (WCAG 1.4.1); the disc is a mark-weight status colour (`--*-mark`) that meets 3:1 and APCA Lc 45 on every surface, and the glyph (`--text-contrast`) meets the same against the disc, in both themes (WCAG 1.4.11; `packages/theme/test/status-mark-role.test.mjs`).

## Right-to-left

- Layout: no layout of its own.
- Icons: the check, cross, exclamation and dash are not mirrored.
- Keyboard: none.

## Responsive

- Container queries: none: fixed size per `size`.
- Narrow: unchanged.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `outcomeIcon.success` | Succeeded | `ariaLabel` |
| `outcomeIcon.danger` | Failed | `ariaLabel` |
| `outcomeIcon.warning` | Needs attention | `ariaLabel` |
| `outcomeIcon.neutral` | Not set | `ariaLabel` |

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Severities

#### Default

`severity="success"` (the default) at the medium size: a check for something that finished well. The locale catalog names it Succeeded. Each severity draws its own glyph, so the outcome never rests on colour alone.

File: `examples/outcome-icon/default.vue`

#### Danger

`severity="danger"` for something that failed: a cross, named Failed by the locale catalog.

File: `examples/outcome-icon/danger.vue`

#### Warning

`severity="warning"` for something that finished but needs attention: an exclamation, named Needs attention by the locale catalog.

File: `examples/outcome-icon/warning.vue`

#### Neutral

`severity="neutral"` for something off, missing or not run yet: a dash, named Not set by the locale catalog.

File: `examples/outcome-icon/neutral.vue`

### Sizes

#### Sizes

Pick the size by where the mark sits: small (16 px) for rows and checklists, medium (20 px) beside a label, large (48 px) at the head of an outcome screen.

File: `examples/outcome-icon/sizes.vue`

### Behavior

#### Animated

Use `animated` when the outcome arrives while the person watches. It scales the disc in and draws the glyph when the mark appears and every time its severity changes; under reduced motion it shows at once. Here a deploy finishes and the mark turns from neutral to success or danger.

File: `examples/outcome-icon/animated.vue`

### Compositions

#### With label

Use it for a value that is on or off, or set or missing: the check for Enabled or a certificate's name, the dash for Disabled or No certificate. The label is muted when off, and the mark is hidden from screen readers when the label already says the outcome, as deployment settings and the Domains certificate column use it.

File: `examples/outcome-icon/with-label.vue`
