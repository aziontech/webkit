---
title: Logo
description: The four Azion lockups, the three inks, clear space, minimum size and what never to do to the logo.
page: /brand/logo
source: Azion Brand Book v3 (2026-03-17), pages 41 to 50
---

# Logo

The Azion logo is the AZION wordmark. Its straight lines and square base read as digital, and its slight slant reads as speed. In an interface, a page or a demo, draw it with the `Brand` component; for a slide, a document or print, take a file from the logo pack. Never redraw it.

## The four lockups

| Lockup   | What it shows                                               | Use it for                                                                                    | Component                      |
| -------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| Default  | The AZION wordmark                                          | Almost everything: headers, footers, sign-in, slides, print. The preferred version.           | `<Brand />`                    |
| Reduced  | The "A" on its own                                          | Small spaces once the full logo is already on screen, social avatars, favicons and app icons. | `<Brand variant="reduced" />`  |
| Extended | The wordmark over "technologies"                            | Company and administrative documents: contracts, letterheads, invoices.                       | `<Brand variant="extended" />` |
| Tagline  | The wordmark beside "THE WEB PLATFORM FOR MODERN WORKLOADS" | Pieces that introduce Azion: a site footer, the closing slide of a deck, an event banner.     | `<Brand variant="tagline" />`  |

The reduced "A" is its own file. Don't crop it out of the wordmark.

The tagline of the tagline lockup is set in Roboto Mono, the mono face the product already uses, and drawn as outlines in the lockup. Don't reset it in another face, Proto Mono included: take the lockup as it is.

## The three inks

The orange logo is the first choice. When the background takes contrast away from it, switch to the dark or the light ink.

| Ink    | Value     | Use it on                                    | Not on                                     |
| ------ | --------- | -------------------------------------------- | ------------------------------------------ |
| Orange | `#F3652B` | Black, white, dark gray, light gray          | Mid grays (the colors vibrate), any orange |
| Dark   | `#1E1E1E` | Every orange background, light and mid grays | Black and dark grays                       |
| Light  | `#F2F2F2` | Black, dark grays, mid grays                 | Light grays, any orange                    |

In the product the `Brand` component picks the ink for you: `treatment="color"` keeps the orange wordmark and draws any text line in the page's text color, `treatment="monochrome"` follows the theme (near-black in light mode, near-white in dark mode), and `treatment="knockout"` is the label color of an orange fill. Those values come from the 6.0 theme and differ slightly from the print inks above; that is deliberate. In the orange lockups of the logo pack, "technologies" and the tagline take the dark or the light ink, never orange: the logo orange is never the color of text.

## Clear space

Keep an empty margin around the logo equal to half the height of the "A" on every side. Nothing enters it: no text, no edge of the page, no other logo.

## Minimum size

- On screen: 45 px wide for the wordmark. The `Brand` component's smallest size (`small`, 16 px tall, 80 px wide) is already above it.
- In print: 12 mm wide.
- Show the extended and tagline lockups only at their large size (32 px tall or more on screen): below that the second line cannot be read.

## Where to place it

- Put the logo where it is easy to see and away from the content: a corner of a social post, the top or bottom of a slide, the footer of a page.
- When the logo is the message (a giveaway, the first and last seconds of a video, a booth wall), it can sit in the center and large.
- When it signs a piece that has its own message (a post, a banner, a flyer), keep it small and in the same place on every piece of a series.
- Keep orange text and orange shapes away from the orange logo.

## Do

- Draw the logo with `Brand` in code and take a file from the logo pack everywhere else.
- Pick the ink from the background, using the table above.
- Respect the clear space and the minimum size.
- Use the reduced "A" only where the full logo is already on screen or cannot fit.

## Don't

- Don't stretch, squash or skew the logo.
- Don't add an outline, a shadow, a glow or any other effect.
- Don't rotate the logo or set it at an angle.
- Don't recolor it with a color outside the three inks.
- Don't retype "AZION" in a font, or change the letters.
- Don't put the logo on a background that takes its contrast away, such as orange on a mid gray.
- Don't crowd it: nothing inside the clear space.
- Don't use the extended lockup on marketing pieces; it belongs to company documents.

## Logo files

The logo pack has every lockup in every ink as a clean SVG, generated from the same drawings the `Brand` component uses: `azion-logo-<lockup>-<ink>.svg`, with `orange-on-dark` and `orange-on-light` for the lockups that carry a line of text.

The logo files are public: anyone may download them from this site at `/logos/<file>`, for example [the default orange logo](/logos/azion-logo-default-orange.svg). [Brand › Downloads](/brand/downloads) lists the whole pack.
