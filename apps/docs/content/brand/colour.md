---
title: Colour
description: The brand palette for slides, documents and print, the pairings that keep contrast, and how it maps to the product colours.
page: /brand/colour
source: Azion Brand Book v3 (2026-03-17), pages 54 to 58
data: '@aziontech/theme/brand-palette'
---

# Colour

Azion is mostly black, white and grey, with one orange that carries the brand. Lavender adds a quiet second accent and never competes with the orange. Use this palette for slides, documents, social pieces, events and print. Interfaces built with Azion UI use the theme's semantic colours instead (Foundations › Color); only the logo orange is shared.

## The palette

| Colour        | Hex       | RGB         | CMYK       | Pantone         | What it is for                                                                  |
| ------------- | --------- | ----------- | ---------- | --------------- | ------------------------------------------------------------------------------- |
| Black         | `#0A0A0C` | 10 10 12    | 17 17 0 95 | Neutral Black C | The main background of slides, social pieces and print.                         |
| Near black    | `#121212` | 18 18 18    | 0 0 0 93   | Black 7 C       | Text on light backgrounds; a raised panel on the black base.                    |
| Mid grey      | `#6F6F6F` | 111 111 111 | 0 0 0 56   | Cool Gray 9 C   | A bridge between black and white: dividers, secondary panels, large text only.  |
| Warm grey     | `#CBC7C8` | 203 199 200 | 3 4 4 15   | 427 C           | A light background that softens white.                                          |
| Light grey    | `#F4F0F2` | 244 240 242 | 2 2 2 0    | 663 C           | Text on dark backgrounds; the light page of a print piece.                      |
| Azion orange  | `#F3652B` | 243 101 43  | 0 59 96 0  | 165 C           | The one accent: the logo, highlights, graphic details, the main call to action. |
| Deep orange   | `#CB4D17` | 203 77 23   | 0 62 97 20 | 7579 C          | Print and slides only, where the orange needs more weight.                      |
| Lavender      | `#B8B5FF` | 184 181 255 | 28 29 0 0  | 2716 C          | A second accent for graphic details on black or dark lavender.                  |
| Dark lavender | `#2E2A3E` | 46 42 62    | 26 32 0 76 | 2765 C          | The background for lavender elements.                                           |

The same values, with the pairings below, are data in `@aziontech/theme/brand-palette`, so a slide template or a print tool reads them from one place.

## How the colours work together

- **Black is the base.** Most pieces start on black; other colours come forward from it.
- **Light grey is for words.** Use it for text and functional elements on dark backgrounds.
- **Greys soften.** They sit between black and white and calm down high-contrast layouts.
- **Orange is the accent.** One orange element leads the eye: a highlight, a key shape, the call to action. Orange is a mark or a fill, never the colour of a sentence.
- **Deep orange is rare.** Reach for it only where the orange needs more weight against its background.
- **Lavender stays second.** It never outweighs the orange in size or position. Put lavender elements on black or dark lavender.

## Pairings that keep contrast

Every text pairing below passes WCAG 2.1 AA: 4.5:1 for body text, 3:1 for large text (24 px, or 19 px bold, and up). Marks are shapes, icons and graphic details.

| Background    | Text                                 | Marks                        | Note                                                 |
| ------------- | ------------------------------------ | ---------------------------- | ---------------------------------------------------- |
| Black         | Light grey, warm grey, lavender      | Orange, lavender, light grey | Any colour of the palette that keeps contrast.       |
| Warm grey     | Black, near black                    | Orange, black                | Black or near-black text with orange accents.        |
| Mid grey      | Light grey or black, large text only | Orange, black                | Use the dark or light logo here, not the orange one. |
| Dark lavender | Light grey, lavender                 | Lavender, light grey         | Lavender and light grey only.                        |
| Azion orange  | Black                                | Black, light grey            | Neutrals only; the logo is the dark ink.             |
| Lavender      | Black                                | Black, light grey            | Neutrals only.                                       |
| Deep orange   | Light grey or black, large text only | Black, light grey            | Neutrals only, and large text only.                  |

## Status colours

Red, yellow and green belong to the product, where they say error, warning and success. They are the theme's `danger`, `warning` and `success` colours (Foundations › Color), checked for contrast in both themes. Don't use them in marketing or event pieces.

## Do

- Start a slide or a print piece on black or light grey, and add one orange accent.
- Take every value from the table above or from `@aziontech/theme/brand-palette`.
- Check a text pairing against the pairings table before you ship it.

## Don't

- Don't set a sentence in orange, deep orange or lavender.
- Don't put orange next to lavender at the same size: the orange leads.
- Don't use the brand palette in interface code; the theme's semantic colours already carry the brand.
- Don't use the status colours to decorate a marketing piece.
