---
name: hex-token
category: action
structure: monolithic
status: draft
spec_version: 1
created: 2026-05-22
last_updated: 2026-05-22
---

# Hex Token — Component Spec

## Purpose

Fixture: the Tokens table references a HEX literal instead of a TOKENS.md token. spec-validator must reject.

## Props

| Prop   | Type        | Default     | Required | JSDoc           |
| ------ | ----------- | ----------- | -------- | --------------- |
| `kind` | `'primary'` | `'primary'` | no       | Visual variant. |

## Events

| Event   | Payload      | Notes           |
| ------- | ------------ | --------------- |
| `click` | `MouseEvent` | Fires on click. |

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
| surface    | `#0066ff`         |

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
