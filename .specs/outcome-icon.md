---
name: outcome-icon
category: feedback
structure: monolithic
status: implemented
spec_version: 7
template: 2
checksum: 43056a9ae0cbc5883a632a805586761b82a9e6b72512d746bc8da3f9755b16aa
created: 2026-11-11
last_updated: 2026-12-28
---

# OutcomeIcon — Component Spec

## Purpose

Use OutcomeIcon for the bare round glyph that says how one run ended, or whether a value is set: a setting on or off, a certificate issued or not. The live state of a resource with a label (Active, Running) is a StatusIndicator.

A small round mark that states how something ended: a check for success, a cross for danger, an exclamation for warning and a dash for neutral (not set, not run). With `animated` the disc scales in and the glyph draws itself when the mark appears and every time its severity changes, so an outcome screen or a finished row can mark the moment a run lands; under reduced motion it shows at once.

## When to use

- At the head of an outcome screen (deploy succeeded or failed), at the large size, animated.
- In a checklist of finished items, at the small size, to say one is done or not set.
- Beside a label that reports a finished run, when the run's state turns from running to an outcome.
- Beside a value that is on or off, or set or missing, at the small size: `success` when it is on or set, `neutral` when it is off or missing. A capability of a deployment setting reads Enabled or Disabled; a domain's certificate reads its name, or No certificate.

## When NOT to use

- A state that is still running: use `spinner` or `status-indicator` with `loading`.
- Steps that can still be running, or a static icon: an `az-circle-*` icon in `-mark`.
- A labelled status pill in a table cell: use `tag` or `status-indicator`. A cell that holds a value set or missing (a certificate) is the exception: the mark beside the value, never a `tag`.
- A value that is simply off or missing: never `danger`; danger is a run that failed.
- A message with text and actions: use `alert` or `toast`.

## Related

- `status-indicator`: a coloured dot with a label, for live states.
- `tag`: a labelled pill for a state.
- `toast`: reports the outcome of an async action wherever the user is.

## Best practices

- Pair the mark with words that say the same thing; the mark is not the only cue.
- Animate only the mark that just changed; a list of animated marks on load is noise.
- Give a specific `ariaLabel` (`Deployed`, `Done`) when the catalog name is too generic.
- On or off, set or missing: the check (`success`) for on or set, the dash (`neutral`) for off or missing, the label in `--text-default` for on and `--text-muted` for off, with `--spacing-xs` between the mark and the label.
- When the label already states the outcome (Enabled, Disabled, No certificate), hide the mark with `aria-hidden="true"`; when the label only names the value (a certificate's name), name the mark with the outcome (`aria-label="Verified"`).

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

## Props

| Prop        | Type                                              | Default     | Required | JSDoc                                                                                                        |
| ----------- | ------------------------------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `severity`  | `'success' \| 'danger' \| 'warning' \| 'neutral'` | `'success'` | false    | The outcome the mark shows: a check, a cross, an exclamation or a dash.                                      |
| `size`      | `'small' \| 'medium' \| 'large'`                  | `'medium'`  | false    | Size token: 16, 20 or 48 px.                                                                                 |
| `animated`  | `boolean`                                         | `false`     | false    | Scales the disc in and draws the glyph when it appears or its severity changes; static under reduced motion. |
| `ariaLabel` | `string`                                          | `''`        | false    | Accessible name. Empty uses the locale catalog name of the severity.                                         |

## Events

_none_

## Slots

_none_

## States

- `data-severity`: `success` | `danger` | `warning` | `neutral`; `data-size`: `small` | `medium` | `large`
- `data-state`: `pending` (disc scaled down and transparent, glyph undrawn) | `settled`; a static mark is always `settled`. `pending` applies at once and only the way back to `settled` is animated, so every severity change replays in full
- `data-animated` mirrors the `animated` prop

## Motion & Animations

| Trigger                           | Animation / Transition                                                                                                                                                                | Token                                               | Reduced-motion fallback                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------- |
| appear or severity change (disc)  | `transition duration-moderate-02 ease-expressive-entrance`                                                                                                                            | duration `moderate-02`, curve `expressive-entrance` | `motion-reduce:transition-none`; the flip is skipped |
| appear or severity change (glyph) | `transition-all duration-slow-01 ease-expressive-entrance`, delayed by `[transition-delay:var(--transition-duration-moderate-01)]` (the `moderate-01` value; there is no delay token) | duration `slow-01`, curve `expressive-entrance`     | `motion-reduce:transition-none`                      |

## Tokens

| Region                      | Token                                                                      |
| --------------------------- | -------------------------------------------------------------------------- |
| success disc / glyph        | `var(--success-mark)` / `var(--text-contrast)`                             |
| danger disc / glyph         | `var(--danger-mark)` / `var(--text-contrast)`                              |
| warning disc / glyph        | `var(--warning-mark)` / `var(--text-contrast)`                             |
| neutral disc / ring / glyph | `var(--bg-surface-raised)` / `var(--border-default)` / `var(--text-muted)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Not focusable; no keyboard map.
- ARIA: the root `svg` is `role="img"` named by `ariaLabel` or the catalog name of the severity.
- The shape of the glyph tells the outcomes apart without colour (WCAG 1.4.1); the disc is a mark-weight status colour (`--*-mark`) that meets 3:1 and APCA Lc 45 on every surface, and the glyph (`--text-contrast`) meets the same against the disc, in both themes (WCAG 1.4.11; `packages/theme/test/status-mark-role.test.mjs`).
- Motion is decorative and skipped under `prefers-reduced-motion`.

## Internationalization

| Key                   | English source  | Override prop |
| --------------------- | --------------- | ------------- |
| `outcomeIcon.success` | Succeeded       | `ariaLabel`   |
| `outcomeIcon.danger`  | Failed          | `ariaLabel`   |
| `outcomeIcon.warning` | Needs attention | `ariaLabel`   |
| `outcomeIcon.neutral` | Not set         | `ariaLabel`   |

- Formatting: none.

## Right-to-left

- Layout: no layout of its own.
- Icons: the check, cross, exclamation and dash are not mirrored.
- Keyboard: none.
- User data: none.

## Responsive

- Container queries: none: fixed size per `size`.
- Narrow: unchanged.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `outcome-icon` entry in `.size-limit.json`.
- Runtime budget: none: two `requestAnimationFrame` ticks per replay.
- Heavy parts: none.

## Examples

- Default: the four severities.
- Danger: `severity="danger"` for something that failed: a cross, named Failed by the locale catalog.
- Warning: `severity="warning"` for something that finished but needs attention: an exclamation, named Needs attention by the locale catalog.
- Neutral: `severity="neutral"` for something off, missing or not run yet: a dash, named Not set by the locale catalog.
- Sizes: small, medium and large in context.
- Animated: justified: the mark turns from neutral to an outcome on a button press, which is the only way to show the replay.
- WithLabel: justified: the on or off and set or missing pattern beside a label, as deployment settings and certificates use it, with the accessible name rule.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
