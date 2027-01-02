---
name: kebab-event
category: action
structure: monolithic
status: draft
spec_version: 1
created: 2026-05-22
last_updated: 2026-05-22
---

# Kebab Event — Component Spec

## Purpose

Fixture: an event uses camelCase instead of kebab-case — spec-validator must reject.

## Props

| Prop   | Type        | Default     | Required | JSDoc           |
| ------ | ----------- | ----------- | -------- | --------------- |
| `kind` | `'primary'` | `'primary'` | no       | Visual variant. |

## Events

| Event     | Payload      | Notes                     |
| --------- | ------------ | ------------------------- |
| `onClick` | `MouseEvent` | Wrong: should be `click`. |

## Slots

| Slot      | Scope | Notes |
| --------- | ----- | ----- |
| `default` | —     | Body. |

## States

- `default`, `hover`

## Tokens

| Region     | Token (TOKENS.md) |
| ---------- | ----------------- |
| typography | `.text-button-lg` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |

## Accessibility (WCAG 2.2 AA)

- Visible focus ring.

## Examples

- Default
- LightDark
- Playground

## Constraints — DO NOT

Every constraint in [`_constraints.md`](../_constraints.md) applies to this component. Read that file before you write or change any of its code.
