---
name: qr-code
category: content
structure: monolithic
status: implemented
spec_version: 6
template: 2
checksum: c19a4a687b8aad03df87d4e6c7665c6a8ba146283579e57a4f2d97e929cb21b7
created: 2026-11-11
last_updated: 2026-12-29
---

# QrCode — Component Spec

## Purpose

A QR code drawn as SVG from a string, with no image request and no dependency: Azion UI's own encoder (byte mode, UTF-8, versions 1–40, error correction L/M/Q/H) turns the value into modules, and the component draws them as one path. It is for setup flows that hand a URI to a phone, first the `otpauth://` URI of an authenticator app in `auth#MfaSetup`, where it replaces the image the API returned and the framed placeholder of the demo. The code is always dark on a light plate (the plate pins the light theme), because several authenticator scanners do not read an inverted code.

## When to use

- A phone has to pick up a value the screen shows: an authenticator `otpauth://` URI, a pairing link, a short download URL.
- Next to a typed alternative: the same value (or its secret) in a `CopyText` (`copyValue` when the secret shows grouped), for people who cannot scan.

## When NOT to use

- The value is only for reading or copying on the same device: show it in a `CopyText`.
- A brand or partner logo: use `Brand` or the partner's asset.
- A long payload (over a few hundred characters): link to it; a dense code is hard to scan from a screen.

## Related

- `copy-text`: the typed alternative beside the code.
- `otp-input`: the 6-digit code the app shows after the scan.

## Best practices

- Always give the code a typed alternative next to it: the setup key or the link as text.
- Name the code after what it does (`QR code to add jane.doe@example.com to an authenticator app`), not `QR code`.
- Keep the default `M` error correction; raise it only when the code is printed or shown small.

## Usage

```vue
<script setup>
  import QrCode from '@aziontech/ui/qr-code'
</script>

<template>
  <QrCode
    value="otpauth://totp/Azion:jane.doe@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Azion"
    aria-label="QR code to add jane.doe@example.com to an authenticator app"
  />
</template>
```

## Props

| Prop              | Type                             | Default    | Required | JSDoc                                                                                                                                  |
| ----------------- | -------------------------------- | ---------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `value`           | `string`                         | —          | true     | The text the code carries (a URI, a key), encoded as UTF-8 bytes.                                                                      |
| `ariaLabel`       | `string`                         | `''`       | false    | Accessible name of the image. Empty uses the catalog's `QR code`; name it after what the scan does.                                    |
| `errorCorrection` | `'L' \| 'M' \| 'Q' \| 'H'`       | `'M'`      | false    | Error-correction level: `L` 7 %, `M` 15 %, `Q` 25 %, `H` 30 % of the code can be lost and still read. Higher levels make denser codes. |
| `size`            | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Rendered width: `small` 128 px, `medium` 160 px, `large` 224 px, quiet zone included.                                                  |

## Events

_none_

## Slots

_none_

## States

- `data-size`: `small` | `medium` | `large`.
- `data-version` on the root: the QR version the encoder picked (1–40); `data-modules`: the module count per side.
- An empty value draws no code: the plate keeps its size and `data-version` is absent. A value too long for version 40 at the chosen level draws no code either and logs one warning.
- `data-empty` marks a plate that draws no code (empty or unencodable value). That plate is `aria-hidden` and carries no `role` or name, so a screen reader never hears an image that is not there; the app shows its own message beside it.

## Motion & Animations

| Trigger | Animation / Transition | Token | Reduced-motion fallback |
| ------- | ---------------------- | ----- | ----------------------- |
| —       | none (static image)    | —     | —                       |

## Tokens

| Region       | Token                                            |
| ------------ | ------------------------------------------------ |
| plate        | `var(--bg-surface)` under `data-theme="light"`   |
| plate border | `var(--border-default)`                          |
| modules      | `var(--text-default)` under `data-theme="light"` |
| plate radius | `var(--shape-control)`                           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- When a code is drawn, the root is `role="img"` named by `ariaLabel` (the consumer writes `aria-label`; catalog `QR code` when empty); the SVG inside is `aria-hidden` and not focusable; the code takes no focus.
- The code is never the only way: the page puts the value or its secret beside it as text.
- Contrast: dark modules on a light plate in both themes (the plate sets `data-theme="light"`); `forced-color-adjust: none` keeps the code dark on light in forced colors, so a scanner still reads it.

## Internationalization

| Key            | English source | Override prop |
| -------------- | -------------- | ------------- |
| `qrCode.label` | `QR code`      | `ariaLabel`   |

- The value is encoded as UTF-8 bytes, so non-Latin text works; most authenticator URIs are ASCII.

## Right-to-left

- Layout: the code is never mirrored (`dir="ltr"` on the SVG); the plate is symmetric.
- Icons: none.
- Keyboard: none.
- User data: the value is not shown as text by the component.

## Responsive

- Container queries: none.
- Narrow: fixed size; `shrink-0`; `max-w-full` so it never overflows a 320 px column.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `qr-code` entry in `.size-limit.json` (the encoder with its block tables).
- Runtime budget: one encode per value change (a version-5 code takes well under 5 ms); one SVG path.
- Heavy parts: none; the encoder is plain arithmetic, no canvas.

## Examples

- Default: an authenticator URI with its label.
- Sizes: `small`, `medium`, `large`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
