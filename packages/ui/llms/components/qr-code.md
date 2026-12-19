---
title: "Qr Code"
description: "A QR code drawn as SVG from a string, with no image request and no dependency: Azion UI's own encoder (byte mode, UTF-8, versions 1–40, error correction L/M/Q/H) turns the value into modules, and the component draws t…"
import: "@aziontech/ui/qr-code"
structure: monolithic
stability: ga
url: https://design.azion.run/components/qr-code
md_url: https://design.azion.run/components/qr-code.md
json_url: https://design.azion.run/components/qr-code.json
---

# Qr Code

> A QR code drawn as SVG from a string, with no image request and no dependency: Azion UI's own encoder (byte mode, UTF-8, versions 1–40, error correction L/M/Q/H) turns the value into modules, and the component draws them as one path. It is for setup flows that hand a URI to a phone, first the `otpauth://` URI of an authenticator app in `auth#MfaSetup`, where it replaces the image the API returned and the framed placeholder of the demo. The code is always dark on a light plate (the plate pins the light theme), because several authenticator scanners do not read an inverted code.

- Import: `import QrCode from '@aziontech/ui/qr-code'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [qr-code.json](qr-code.json)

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

## When to use

- A phone has to pick up a value the screen shows: an authenticator `otpauth://` URI, a pairing link, a short download URL.
- Next to a typed alternative: the same value (or its secret) as text with a `CopyButton`, for people who cannot scan.

## When not to use

- The value is only for reading or copying on the same device: show it as text with `CopyButton`.
- A brand or partner logo: use `Brand` or the partner's asset.
- A long payload (over a few hundred characters): link to it; a dense code is hard to scan from a screen.

## Do

- Always give the code a typed alternative next to it: the setup key or the link as text.
- Name the code after what it does (`QR code to add jane.doe@example.com to an authenticator app`), not `QR code`.
- Keep the default `M` error correction; raise it only when the code is printed or shown small.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `label` is now `ariaLabel`.

## Related

- [copy-button](copy-button.md): the typed alternative beside the code.
- [otp-input](otp-input.md): the 6-digit code the app shows after the scan.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` |  | **Required.** The text the code carries (a URI, a key), encoded as UTF-8 bytes. |
| `ariaLabel` | `string` | `''` | Accessible name of the image. Empty uses the catalog's `QR code`; name it after what the scan does. |
| `errorCorrection` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | Error-correction level: `L` 7 %, `M` 15 %, `Q` 25 %, `H` 30 % of the code can be lost and still read. Higher levels make denser codes. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Rendered width: `small` 128 px, `medium` 160 px, `large` 224 px, quiet zone included. |

## States

- `data-size`: `small` | `medium` | `large`.
- `data-version` on the root: the QR version the encoder picked (1–40); `data-modules`: the module count per side.
- An empty value draws no code: the plate keeps its size and `data-version` is absent. A value too long for version 40 at the chosen level draws no code either and logs one warning.
- `data-empty` marks a plate that draws no code (empty or unencodable value). That plate is `aria-hidden` and carries no `role` or name, so a screen reader never hears an image that is not there; the app shows its own message beside it.

## Accessibility

- When a code is drawn, the root is `role="img"` named by `ariaLabel` (the consumer writes `aria-label`; catalog `QR code` when empty); the SVG inside is `aria-hidden` and not focusable; the code takes no focus.
- The code is never the only way: the page puts the value or its secret beside it as text.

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

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `qrCode.label` | `QR code` | `ariaLabel` |

- The value is encoded as UTF-8 bytes, so non-Latin text works; most authenticator URIs are ASCII.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to hand a link or a secret to a phone, such as adding an account to an authenticator app: an `otpauth://` URI drawn as a QR code, named after what the scan does. Give the setup key as text with a `CopyButton` beside it for people who cannot scan.

File: `examples/qr-code/default.vue`

### Sizes

#### Sizes

The whole scale side by side on the same short link: `small` (128 px), `medium` (160 px) and `large` (224 px). The code stays dark on a light plate in both themes.

File: `examples/qr-code/sizes.vue`
