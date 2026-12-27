---
title: Slide decks
description: The Azion deck model for PowerPoint and Google Slides — canvas, grid, theme, type, the twelve layouts, charts and tables — with the exact values an agent builds from.
page: /marketing/slides
last_updated: 2026-12-07
source: Brand › Color, Typography, Logo and Imagery; Azion UI 6.0 theme
---

# Slide decks

Every Azion deck is built from one model: a 16:9 dark canvas, one grid, one theme, twelve layouts. A person in PowerPoint, a person in Google Slides and an agent writing a `.pptx` all start from the values on this page, so two decks made by different people look like one series. The brand rules behind each value live in Brand › Color, Typography and Logo; this page turns them into a deck.

The master files (`.potx` and the Google Slides master) are for the Azion team and come with Azion SSO. Until then, every deck is built with the generator in `apps/docs/templates-generator/` in the Azion UI repository: it holds every value on this page as code.

## Canvas and grid

| Property       | Value                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------- |
| Aspect         | 16:9, widescreen                                                                         |
| Size           | 13.333 × 7.5 in (33.867 × 19.05 cm); Google Slides "Widescreen 16:9"                     |
| Reference grid | 1920 × 1080 px; 1 px = 0.5 pt = 1/144 in = 6,350 EMU                                     |
| Margins        | 96 px on every side; nothing but a full-bleed picture crosses them                       |
| Columns        | 12 columns of 112 px with 32 px gutters across the 1,728 px content width                |
| Title zone     | Eyebrow at y 96 (28 px tall), title at y 140 (up to two lines, 160 px)                   |
| Body zone      | y 320 to y 936                                                                           |
| Footer row     | y 1000 to y 1032: logo on the left, footer text in the middle, slide number on the right |

Positions below are in reference pixels (x, y, width, height). Divide by 144 for inches.

## Theme

Set these as the deck's theme, so every new shape, chart and table already carries them. Never type a color by hand into a single shape.

| Theme slot           | Color         | Hex       |
| -------------------- | ------------- | --------- |
| Dark 1 (`dk1`)       | Black         | `#0A0A0C` |
| Light 1 (`lt1`)      | Light gray    | `#F4F0F2` |
| Dark 2 (`dk2`)       | Dark lavender | `#2E2A3E` |
| Light 2 (`lt2`)      | Warm gray     | `#CBC7C8` |
| Accent 1             | Azion orange  | `#F3652B` |
| Accent 2             | Lavender      | `#B8B5FF` |
| Accent 3             | Light gray    | `#F4F0F2` |
| Accent 4             | Mid gray      | `#6F6F6F` |
| Accent 5             | Deep orange   | `#CB4D17` |
| Accent 6             | Near black    | `#121212` |
| Hyperlink            | Lavender      | `#B8B5FF` |
| Followed hyperlink   | Lavender      | `#B8B5FF` |
| Heading font (major) | Rubik         |           |
| Body font (minor)    | Rubik         |           |

The background is black on every layout. The deck has no light variant: a handout or a page to print is a document (Marketing › Documents).

## Type

Rubik for everything you read, Roboto Mono for eyebrows, big numbers, the footer and code. A template that leaves the Azion team never depends on Proto Mono, which is licensed: Roboto Mono stands in for it (Brand › Typography).

In PowerPoint, Word and Excel each weight is its own font name: pick **Rubik Light**, **Rubik**, **Rubik Medium** and **Roboto Mono Medium** from the font list, never Bold on Rubik. Install the static font files (Light, Regular, Medium) on the computer that edits the file.

| Style         | Font                     | Size  | Leading | Color                    | Notes                                                           |
| ------------- | ------------------------ | ----- | ------- | ------------------------ | --------------------------------------------------------------- |
| Cover title   | Rubik Regular            | 60 pt | 64 pt   | Light gray `#F4F0F2`     | Two lines at most                                               |
| Section title | Rubik Regular            | 54 pt | 58 pt   | Light gray `#F4F0F2`     | One line, two at most                                           |
| Slide title   | Rubik Regular            | 36 pt | 40 pt   | Light gray `#F4F0F2`     | Two lines at most; a sentence, in sentence case                 |
| Eyebrow       | Roboto Mono Medium, CAPS | 14 pt | 18 pt   | Light gray `#F4F0F2`     | Letter spacing +10%; a 12 × 12 px orange square 12 px before it |
| Subtitle      | Rubik Regular            | 24 pt | 30 pt   | Warm gray `#CBC7C8`      |                                                                 |
| Body          | Rubik Regular            | 20 pt | 28 pt   | Warm gray `#CBC7C8`      | 6 lines or 40 words at most per text box                        |
| Small body    | Rubik Regular            | 16 pt | 22 pt   | Warm gray `#CBC7C8`      | Captions, table cells, chart labels                             |
| Big number    | Roboto Mono Regular      | 72 pt | 72 pt   | Light gray `#F4F0F2`     | One figure of five characters at most; its label in Small body  |
| Quote         | Rubik Light              | 36 pt | 44 pt   | Light gray `#F4F0F2`     | No quotation-mark artwork; an orange bar on its left            |
| Footer        | Roboto Mono Regular      | 10 pt | 12 pt   | Warm gray `#CBC7C8`      | Deck name, classification, slide number                         |
| Code          | Roboto Mono Regular      | 16 pt | 22 pt   | Light gray on near black | In a near-black `#121212` box, 24 px padding                    |

Leading is an exact value in points (PowerPoint: Line Spacing › Exactly; Google Slides: Custom spacing), never a multiple: Rubik's tall line metrics make a 1.1 multiple render about 30% taller in PowerPoint and LibreOffice than the same multiple on the web, and titles then run into the body. Nothing on a slide is smaller than 14 pt except the footer. Headings stay at regular weight and running text carries no bold.

## Logo on the deck

| Where             | Lockup and ink                                   | Size and place                                              |
| ----------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| Cover             | Default, orange                                  | 40 px tall (200 px wide) at x 96, y 96                      |
| Every other slide | Default, orange                                  | 24 px tall (120 px wide) at x 96, y 1004, in the footer row |
| Closing slide     | Tagline, orange on dark                          | 56 px tall (1,036 px wide), centered at y 480               |
| Partner slide     | Azion first, then partners (Brand › Co-branding) | Logos on one baseline, each in its own equal box            |

Take the files from Brand › Logo (`/logos/azion-logo-<lockup>-<ink>.svg`); never retype "AZION" or crop the "A" out of the wordmark. Keep half the logo's height clear on every side. The extended "technologies" lockup never goes on a slide.

## The twelve layouts

Every slide uses one of these layouts. Name them in the master exactly as below, so an agent and a person pick the same one.

| #   | Layout         | Use it for                                      | Placeholders (x, y, w, h in px)                                                                                                                                                          |
| --- | -------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Cover          | The first slide                                 | Logo (96, 96); eyebrow (96, 548, 1200, 28); title (96, 592, 1392, 256); subtitle, one line (96, 872, 1392, 40); date and speaker in Footer style in the footer row (264, 1006, 1200, 24) |
| 2   | Agenda         | What the deck covers, 3 to 6 items              | Title zone; numbered list (96, 320, 1056, 616), each item a Roboto Mono `01` plus a Body line                                                                                            |
| 3   | Section        | Opens each part of the deck                     | Eyebrow with the section number `02` (96, 440, 600, 28); section title (96, 484, 1392, 140); an orange bar 96 × 8 px at (96, 404)                                                        |
| 4   | Title and body | One message and up to 6 lines of support        | Title zone; body (96, 320, 1056, 616); the right third stays empty or holds one small visual                                                                                             |
| 5   | Two columns    | Two related points, before and after, two lists | Title zone; left (96, 320, 848, 616); right (976, 320, 848, 616)                                                                                                                         |
| 6   | Statement      | One sentence that must land                     | Eyebrow (96, 380, 1200, 28); statement in Section title style (96, 424, 1584, 300)                                                                                                       |
| 7   | Big numbers    | One to three figures                            | Title zone; one to three columns of 544 px at y 400: an 8 px orange bar 160 px tall, the big number (144 px) 32 px right of it, its label 24 px below                                    |
| 8   | Product visual | A screen of the product                         | Title zone; visual frame (96, 320, 1728, 616), the visual centered and never stretched                                                                                                   |
| 9   | Chart          | One chart with one takeaway                     | Title zone, the title saying the takeaway; chart (96, 320, 1728, 560); source line in Footer style (96, 904, 1728, 24)                                                                   |
| 10  | Table          | Up to 6 rows and 5 columns                      | Title zone; table (96, 320, 1728, 560); source line as on Chart                                                                                                                          |
| 11  | Quote          | A customer or a partner in their words          | Orange bar 8 × 240 px at (96, 360); quote (136, 360, 1392, 360); name and role in Small body (136, 760, 1200, 56)                                                                        |
| 12  | Closing        | The last slide                                  | Tagline lockup centered; call to action in Subtitle style centered at y 640; contact or URL in Footer style at y 720                                                                     |

A thirteenth, **Blank** (footer only), is for a full-bleed picture or a layout the twelve do not cover; use it rarely.

## Pictures

- Product screens come from Marketing › Assets, exported with `motion="still"` at one of three sizes (small, medium, large) so a deck keeps one rhythm (Brand › Imagery). Never a screenshot of an old console, never a stock photo of a laptop.
- Diagrams come from the asset library's diagrams, or are drawn with theme shapes: 2 px lines in mid gray, boxes in near black with a light-gray label, one orange element for the path that matters.
- Icons are Azion Icons (Foundations › Icons), in light gray, 32 or 48 px. Don't mix in another icon set.
- No drop shadows, glows, bevels, 3D, gradients on text, or clip art.

## Charts

| Property      | Value                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------- |
| Series colors | In this order: orange `#F3652B`, lavender `#B8B5FF`, light gray `#F4F0F2`, mid gray `#6F6F6F` |
| Series count  | Four at most; group the rest into "Other" in mid gray                                         |
| Text          | Rubik Regular 16 pt, warm gray; axis titles only when the unit is not obvious                 |
| Gridlines     | Horizontal only, 1 px, mid gray `#6F6F6F`; no chart border, no plot fill                      |
| Labels        | Label the series at the end of the line or on the bar; drop the legend when you do            |
| Never         | 3D, pie charts with more than three slices, shadows, a second y axis                          |

The one series the slide is about is orange; every other series is a neutral. Every mark keeps 3:1 against black (orange 6.3:1, lavender 10.5:1, mid gray 3.9:1).

## Tables

Header row in Roboto Mono Medium 14 pt CAPS, light gray, on near black `#121212`; body rows in Small body on black with a 1 px mid-gray divider under each row; no vertical lines; text left, numbers right, with the unit in the header. Highlight the one row that matters with an orange bar 8 px wide on its left edge, not a fill.

## Words on slides

- One message per slide, and the title says it as a sentence: "Cache hit ratio rose to 94%", not "Results".
- Sentence case for every title, American English, numerals for every value (Brand › Writing style).
- Speaker notes hold what you will say; the slide holds what they must remember.
- A deck in Portuguese or Spanish keeps every value on this page and follows that language's number and date format.

## File

| Property   | Value                                                                            |
| ---------- | -------------------------------------------------------------------------------- |
| Format     | `.pptx` (master: `.potx`); Google Slides for a deck edited together              |
| Name       | `azion-<topic>-<audience>-<yyyy-mm-dd>.pptx`, lower case, hyphens                |
| Properties | Title = the cover title; Author = the person who owns the deck; Company = Azion  |
| Fonts      | Embed fonts on save (Rubik and Roboto Mono are open-license and may be embedded) |
| PDF        | Export to PDF for anyone outside Azion who does not need to edit it              |

## Spec for agents

The same values as data. An agent writing a deck reads this block and never guesses a value that is in it.

```yaml
deck:
  canvas: { width_in: 13.333, height_in: 7.5, reference_px: [1920, 1080], px_to_pt: 0.5, px_to_emu: 6350 }
  margins_px: 96
  grid: { columns: 12, column_px: 112, gutter_px: 32 }
  zones_px: { eyebrow_y: 96, title_y: 140, title_h: 160, body_y: 320, body_bottom: 936, footer_y: 1000, footer_bottom: 1032 }
  leading: exact_points
  background: '#0A0A0C'
  theme:
    dk1: '#0A0A0C'
    lt1: '#F4F0F2'
    dk2: '#2E2A3E'
    lt2: '#CBC7C8'
    accents: ['#F3652B', '#B8B5FF', '#F4F0F2', '#6F6F6F', '#CB4D17', '#121212']
    hyperlink: '#B8B5FF'
    fonts: { major: Rubik, minor: Rubik, mono: Roboto Mono }
  styles:
    cover_title: { font: Rubik, weight: 400, pt: 60, leading_pt: 64, color: '#F4F0F2', max_lines: 2 }
    section_title: { font: Rubik, weight: 400, pt: 54, leading_pt: 58, color: '#F4F0F2' }
    slide_title: { font: Rubik, weight: 400, pt: 36, leading_pt: 40, color: '#F4F0F2', max_lines: 2 }
    eyebrow: { font: Roboto Mono, weight: 500, pt: 14, leading_pt: 18, caps: true, tracking: 0.1, color: '#F4F0F2', marker: { size_px: 12, color: '#F3652B' } }
    subtitle: { font: Rubik, weight: 400, pt: 24, leading_pt: 30, color: '#CBC7C8' }
    body: { font: Rubik, weight: 400, pt: 20, leading_pt: 28, color: '#CBC7C8', max_lines: 6 }
    small: { font: Rubik, weight: 400, pt: 16, leading_pt: 22, color: '#CBC7C8' }
    big_number: { font: Roboto Mono, weight: 400, pt: 72, leading_pt: 72, color: '#F4F0F2', max_chars: 5 }
    quote: { font: Rubik, weight: 300, pt: 36, leading_pt: 44, color: '#F4F0F2' }
    footer: { font: Roboto Mono, weight: 400, pt: 10, leading_pt: 12, color: '#CBC7C8' }
    code: { font: Roboto Mono, weight: 400, pt: 16, leading_pt: 22, color: '#F4F0F2', fill: '#121212', padding_px: 24 }
  min_pt: 14
  logo:
    cover: { file: azion-logo-default-orange.svg, height_px: 40, at: [96, 96] }
    slide: { file: azion-logo-default-orange.svg, height_px: 24, at: [96, 1004] }
    closing: { file: azion-logo-tagline-orange-on-dark.svg, height_px: 56, align: center, y: 480 }
    source: https://design.azion.run/logos/
  layouts: [Cover, Agenda, Section, Title and body, Two columns, Statement, Big numbers, Product visual, Chart, Table, Quote, Closing, Blank]
  chart: { series: ['#F3652B', '#B8B5FF', '#F4F0F2', '#6F6F6F'], max_series: 4, gridline: '#6F6F6F', text_pt: 16 }
  table: { header: { font: Roboto Mono, weight: 500, pt: 14, caps: true, fill: '#121212', color: '#F4F0F2' }, row_divider: '#6F6F6F', max_rows: 6, max_columns: 5 }
  file: { name: 'azion-<topic>-<audience>-<yyyy-mm-dd>.pptx', embed_fonts: true }
```

## Build it with an agent

Build every deck with the generator in `apps/docs/templates-generator/` (its README says how): `make_deck.py` already holds one function per layout of the twelve. Write a script that imports its helpers and fills in your content. Don't write the file from scratch or start from an old Azion file: the generator already overrides the defaults an Office library fills in on its own, and a file built without it drifts from this page.

Give the agent the [Azion office templates skill](/templates/agent-skill.md), saved as `SKILL.md` in its skills folder, with this page's Markdown (View Markdown) saved beside it as `slides.md`: the skill makes the agent read the model before it writes anything, and it works the same for decks, documents and spreadsheets.

1. Read this page and Brand › Writing style. Ask for the topic, the audience, the date and the owner if the request does not say.
2. Outline the deck as a list of slides, each with its layout from the twelve and its one message. Open with Cover, close with Closing, put a Section before each part of a deck longer than ten slides.
3. Write a script in the generator folder that imports `make_deck`, sets `DECK` and `CLASSIFICATION`, and calls one layout function per slide, with your words in place of the sample's. The theme, the footer and the logo come from the generator; don't set them by hand.
4. When a slide needs something no layout function does, add a helper built from `brand.py` values instead of placing shapes by hand.
5. Run `render.sh` and `sheet.py`, look at every slide, check the deck against the list below, and fix what overflows.

## Before you share a deck

- Every slide uses one of the named layouts and keeps the 96 px margins.
- Every title is one sentence in sentence case, in two lines or fewer.
- Only Rubik and Roboto Mono, at the sizes above; nothing under 14 pt but the footer.
- One orange element leads each slide; no sentence is orange.
- The cover and the closing slide carry the right lockup; no slide carries the extended one.
- Charts use the series order above, four series at most, with a source line.
- No text overflows its box; no picture is stretched.

## Do

- Start every deck from the master, or from this page's values when the master is not at hand.
- Say the takeaway in the slide title, and put the proof under it.
- Use the product's own screens, exported still, from Marketing › Assets.

## Don't

- Don't start a deck from an old Azion deck: old decks carry retired colors and fonts.
- Don't add a light theme, a gradient background or a second accent color.
- Don't set a sentence, a title or a number in orange; mark it with an orange bar or square instead.
- Don't fill a slide edge to edge with text; split it into two slides.
