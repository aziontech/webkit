---
name: bad-checksum
category: action
structure: monolithic
status: approved
spec_version: 1
checksum: ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
created: 2026-05-22
last_updated: 2026-05-22
---

# Bad Checksum — Component Spec

## Purpose

Fixture: status is `approved` but the checksum does not match sha256(body).
enforce-spec-exists must block.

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
