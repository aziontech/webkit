---
title: Documents
description: The Azion document model for Word and Google Docs — page, styles, cover, header and footer, tables and the four document kinds — with the exact values an agent builds from.
page: /marketing/documents
source: Brand › Color, Typography, Logo and Writing style; Azion UI 6.0 theme
---

# Documents

Every Azion document is built from one model: a white page, one set of named styles, one cover, one header and footer. A proposal written in Word, a policy written in Google Docs and a report an agent writes as `.docx` come out the same, because each starts from the values on this page. The brand rules behind each value live in Brand › Color, Typography and Logo; this page turns them into a document.

The master files (`.dotx` and the Google Docs template) are for the Azion team and come with Azion SSO. Until then, build from this page: every value a master holds is written here.

## The four kinds

| Kind           | What it is                                             | Logo                      | Cover |
| -------------- | ------------------------------------------------------ | ------------------------- | ----- |
| Proposal       | A commercial or technical proposal for a customer      | Default, orange           | Yes   |
| Report         | A report, a white paper, a study, a technical guide    | Default, orange           | Yes   |
| Letterhead     | A letter, a statement, a short notice on company paper | Extended, orange on light | No    |
| Administrative | A contract, a policy, an invoice, a form, minutes      | Extended, orange on light | No    |

The extended "technologies" lockup belongs only to company and administrative documents (Brand › Logo). A proposal or a report uses the default wordmark.

## Page

| Property          | Value                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Size              | A4, 210 × 297 mm; US Letter (8.5 × 11 in) when every reader is in the United States or Canada |
| Orientation       | Portrait; a landscape section only for a wide table                                           |
| Margins           | Top 30 mm, bottom 25 mm, left 25 mm, right 25 mm                                              |
| Header and footer | 12.5 mm from the edge of the page                                                             |
| Background        | White `#FFFFFF`; the page is paper, so the light-gray brand page is not used here             |
| Columns           | One                                                                                           |

## Theme

Set these as the document's theme (Design › Colors and Fonts in Word), so every heading, table and chart already carries them.

| Theme slot            | Color         | Hex                   |
| --------------------- | ------------- | --------------------- |
| Dark 1 (`dk1`)        | Near black    | `#121212`             |
| Light 1 (`lt1`)       | White         | `#FFFFFF`             |
| Dark 2 (`dk2`)        | Dark lavender | `#2E2A3E`             |
| Light 2 (`lt2`)       | Light gray    | `#F4F0F2`             |
| Accent 1              | Azion orange  | `#F3652B`             |
| Accent 2              | Near black    | `#121212`             |
| Accent 3              | Mid gray      | `#6F6F6F`             |
| Accent 4              | Warm gray     | `#CBC7C8`             |
| Accent 5              | Deep orange   | `#CB4D17`             |
| Accent 6              | Dark lavender | `#2E2A3E`             |
| Hyperlink             | Near black    | `#121212`, underlined |
| Followed hyperlink    | Near black    | `#121212`, underlined |
| Heading and body font | Rubik         |                       |

Links are near black and underlined: orange on white is 3.1:1, too weak for text.

## Styles

Use the built-in style names, so the navigation pane, the table of contents and an export to PDF with bookmarks all work. Change the style, never one paragraph's formatting.

| Style (Word name) | Font                     | Size    | Line | Space before / after | Color                              | Notes                                             |
| ----------------- | ------------------------ | ------- | ---- | -------------------- | ---------------------------------- | ------------------------------------------------- |
| Title             | Rubik Regular            | 28 pt   | 1.1  | 0 / 8 pt             | Near black `#121212`               | Cover and first page only                         |
| Subtitle          | Rubik Regular            | 14 pt   | 1.3  | 0 / 24 pt            | Mid gray `#6F6F6F`                 |                                                   |
| Heading 1         | Rubik Regular            | 20 pt   | 1.15 | 24 / 8 pt            | Near black                         | Keep with next                                    |
| Heading 2         | Rubik Regular            | 15 pt   | 1.2  | 18 / 6 pt            | Near black                         | Keep with next                                    |
| Heading 3         | Rubik Medium             | 11.5 pt | 1.3  | 12 / 4 pt            | Near black                         | Keep with next; no deeper level                   |
| Normal            | Rubik Regular            | 10.5 pt | 1.4  | 0 / 8 pt             | Near black                         | Left aligned, never justified                     |
| List Bullet       | Normal                   | 10.5 pt | 1.4  | 0 / 4 pt             | Near black                         | "•", indent 6 mm, hanging 4.5 mm                  |
| List Number       | Normal                   | 10.5 pt | 1.4  | 0 / 4 pt             | Near black                         | "1.", indent 6 mm, hanging 4.5 mm                 |
| Eyebrow (custom)  | Roboto Mono Medium, CAPS | 8.5 pt  | 1.2  | 0 / 6 pt             | Mid gray `#6F6F6F`                 | Letter spacing +10%; above a Title or a Heading 1 |
| Quote             | Rubik Light              | 13 pt   | 1.35 | 12 / 12 pt           | Near black                         | Left border 3 pt orange, indent 6 mm              |
| Callout (custom)  | Rubik Regular            | 10.5 pt | 1.4  | 12 / 12 pt           | Near black on light gray `#F4F0F2` | Left border 3 pt orange, padding 8 pt             |
| Caption           | Rubik Regular            | 8.5 pt  | 1.3  | 4 / 12 pt            | Mid gray                           | Under figures and tables: "Table 2. …"            |
| Code (custom)     | Roboto Mono Regular      | 9 pt    | 1.4  | 6 / 6 pt             | Near black on light gray           | Padding 6 pt                                      |
| Footer            | Roboto Mono Regular      | 8 pt    | 1.0  | 0 / 0                | Mid gray                           |                                                   |

Headings stay at regular weight; Heading 3 is the one Medium, because at text size weight is the only thing that sets it apart. Running text carries no bold and no italics for emphasis; write the sentence so the important word comes first. Nothing in a document is orange except the logo, the 2 mm bar on the cover and the 3 pt borders of a quote or a callout.

## Cover

Proposals and reports open with a cover page that carries no header or footer.

| Element                | Place and value                                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Logo                   | Default, orange, 10 mm tall (50 mm wide), at the top-left margin                                                                  |
| Orange bar             | 24 × 2 mm, Azion orange, at 120 mm from the top                                                                                   |
| Eyebrow                | The kind of document, 6 mm under the bar: `PROPOSAL`, `REPORT`, `WHITE PAPER`                                                     |
| Title and Subtitle     | Under the eyebrow, in their styles; the title says what the document is about                                                     |
| Document control table | At the bottom margin, no borders, Footer style labels and Normal values: Prepared for, Prepared by, Date, Version, Classification |

## Header and footer

| Kind             | Header                                                                                              | Footer                                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Proposal, report | From page 2: default orange logo 5 mm tall at the left; the short title at the right, Footer style  | Classification and date at the left; "Page X of Y" at the right                                              |
| Letterhead       | First page: extended lockup, orange on light, 12 mm tall at the left; later pages: none             | First page: the legal line (legal name, address, tax ID), Footer style, centered; later pages: "Page X of Y" |
| Administrative   | Every page: extended lockup, orange on light, 8 mm tall at the left; the document code at the right | Classification, version and "Page X of Y"                                                                    |

The legal line and the document code come from the Legal and Finance teams. Never write them from memory or make them up: leave the field marked until the owner fills it.

## Tables

| Part       | Value                                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| Style name | "Azion Table" (custom), set as the default table style                                                                     |
| Header row | Roboto Mono Medium 8.5 pt, CAPS, near black, on light gray `#F4F0F2`; 1 pt near-black line under it; repeats on every page |
| Body rows  | Rubik Regular 9.5 pt, near black; 0.5 pt warm-gray `#CBC7C8` line under each row                                           |
| Lines      | No vertical lines and no outer border                                                                                      |
| Padding    | 4 pt top and bottom, 6 pt left and right                                                                                   |
| Alignment  | Text left, numbers right, the unit in the header ("Latency (ms)")                                                          |
| Width      | The full text width; a table wider than seven columns goes in a landscape section                                          |
| Emphasis   | One row at most, with a 3 pt orange left border on its first cell, never a fill                                            |

Every table and every figure has a caption under it, numbered in order.

## Charts and figures

On white, chart series take this order: orange `#F3652B`, near black `#121212`, mid gray `#6F6F6F`; group the rest as "Other" in warm gray `#CBC7C8` and label it directly. Rubik 8.5 pt for every chart text, horizontal gridlines only in 0.5 pt warm gray, no 3D, no shadows, no chart border. Product screens come from Marketing › Assets exported with `motion="still"`; set them at the full text width or half of it.

## Words in documents

- Sentence case for titles and headings, American English, numerals for every value, dates as "January 7, 2026" (Brand › Writing style).
- A document in Portuguese or Spanish keeps every value on this page and follows that language's spelling, number and date format ("7 de janeiro de 2026", "1.000,50").
- Ask the content team to proofread a customer-facing document before it goes out.

## File

| Property   | Value                                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| Format     | `.docx` (master: `.dotx`); Google Docs for a document edited together                                      |
| Name       | `azion-<kind>-<subject>-<yyyy-mm-dd>.docx`, lower case, hyphens: `azion-proposal-acme-cdn-2026-01-07.docx` |
| Properties | Title = the document title; Author = the owner; Company = Azion; language set to the text's language       |
| Fonts      | Embed fonts on save (Rubik and Roboto Mono are open-license and may be embedded)                           |
| PDF        | Send a PDF, with bookmarks from the headings, to anyone outside Azion who does not edit it                 |

In Google Docs, set File › Page setup, then style each named style once and choose "Update to match" and Options › "Save as my default styles"; Rubik and Roboto Mono are in the font menu under "More fonts".

## Spec for agents

The same values as data. An agent writing a document reads this block and never guesses a value that is in it.

```yaml
document:
  page: { size: A4, alt_size: Letter, margins_mm: { top: 30, bottom: 25, left: 25, right: 25 }, header_footer_mm: 12.5, background: '#FFFFFF' }
  theme:
    dk1: '#121212'
    lt1: '#FFFFFF'
    dk2: '#2E2A3E'
    lt2: '#F4F0F2'
    accents: ['#F3652B', '#121212', '#6F6F6F', '#CBC7C8', '#CB4D17', '#2E2A3E']
    hyperlink: { color: '#121212', underline: true }
    fonts: { major: Rubik, minor: Rubik, mono: Roboto Mono }
  styles:
    Title: { font: Rubik, weight: 400, pt: 28, line: 1.1, before: 0, after: 8, color: '#121212' }
    Subtitle: { font: Rubik, weight: 400, pt: 14, line: 1.3, before: 0, after: 24, color: '#6F6F6F' }
    Heading 1: { font: Rubik, weight: 400, pt: 20, line: 1.15, before: 24, after: 8, color: '#121212', keep_with_next: true }
    Heading 2: { font: Rubik, weight: 400, pt: 15, line: 1.2, before: 18, after: 6, color: '#121212', keep_with_next: true }
    Heading 3: { font: Rubik, weight: 500, pt: 11.5, line: 1.3, before: 12, after: 4, color: '#121212', keep_with_next: true }
    Normal: { font: Rubik, weight: 400, pt: 10.5, line: 1.4, before: 0, after: 8, color: '#121212', align: left }
    List Bullet: { based_on: Normal, after: 4, glyph: '•', indent_mm: 6, hanging_mm: 4.5 }
    List Number: { based_on: Normal, after: 4, format: '1.', indent_mm: 6, hanging_mm: 4.5 }
    Eyebrow: { font: Roboto Mono, weight: 500, pt: 8.5, caps: true, tracking: 0.1, after: 6, color: '#6F6F6F' }
    Quote: { font: Rubik, weight: 300, pt: 13, line: 1.35, before: 12, after: 12, border_left: { pt: 3, color: '#F3652B' }, indent_mm: 6 }
    Callout: { based_on: Normal, fill: '#F4F0F2', border_left: { pt: 3, color: '#F3652B' }, padding_pt: 8, before: 12, after: 12 }
    Caption: { font: Rubik, weight: 400, pt: 8.5, before: 4, after: 12, color: '#6F6F6F' }
    Code: { font: Roboto Mono, weight: 400, pt: 9, line: 1.4, fill: '#F4F0F2', padding_pt: 6 }
    Footer: { font: Roboto Mono, weight: 400, pt: 8, color: '#6F6F6F' }
  table:
    name: Azion Table
    header: { font: Roboto Mono, weight: 500, pt: 8.5, caps: true, color: '#121212', fill: '#F4F0F2', rule_below: { pt: 1, color: '#121212' }, repeat: true }
    body: { font: Rubik, weight: 400, pt: 9.5, color: '#121212', rule_below: { pt: 0.5, color: '#CBC7C8' } }
    vertical_lines: false
    padding_pt: { vertical: 4, horizontal: 6 }
  chart: { series: ['#F3652B', '#121212', '#6F6F6F'], other: '#CBC7C8', text_pt: 8.5, gridline: { pt: 0.5, color: '#CBC7C8' } }
  kinds:
    proposal: { logo: azion-logo-default-orange.svg, cover: true }
    report: { logo: azion-logo-default-orange.svg, cover: true }
    letterhead: { logo: azion-logo-extended-orange-on-light.svg, cover: false, legal_line: required_from_owner }
    administrative: { logo: azion-logo-extended-orange-on-light.svg, cover: false, document_code: required_from_owner }
  cover: { logo_mm: 10, bar_mm: [24, 2], bar_top_mm: 120, control_table: [Prepared for, Prepared by, Date, Version, Classification] }
  header_logo_mm: { default: 5, extended_first_page: 12, extended_every_page: 8 }
  logo_source: https://design.azion.com/logos/
  file: { name: 'azion-<kind>-<subject>-<yyyy-mm-dd>.docx', embed_fonts: true }
```

## Build it with an agent

Give the agent the [Azion office templates skill](/llms/templates/agent-skill.md), saved as `SKILL.md` in its skills folder: it sends the agent to this page before it writes anything, and it works the same for decks, documents and spreadsheets.

1. Read this page and Brand › Writing style. Settle the kind (proposal, report, letterhead, administrative), the language, the reader and the owner before writing.
2. Build the theme and every named style first, then the cover, header and footer of that kind, then the text.
3. Write headings as Heading 1 to 3, lists as List Bullet or List Number, tables with "Azion Table" and a caption. Never format one paragraph by hand.
4. Take the logo files from `/logos/` and place them at the sizes above.
5. Check the document against the list below, render it to PDF, look at every page, and fix widows, overflowing tables and empty pages.

## Before you share a document

- The kind carries its logo: default on a proposal or a report, extended on a letterhead or an administrative document.
- Only the named styles are used; the navigation pane shows a clean outline.
- Only Rubik and Roboto Mono; body text 10.5 pt, left aligned.
- Nothing but the logo, the cover bar and quote or callout borders is orange.
- Every table uses "Azion Table" and has a numbered caption; numbers are right aligned.
- The header, footer and page numbers match the kind; the legal line and codes come from their owners.
- File name and properties follow the pattern above.

## Do

- Start every document from the master, or from this page's values when the master is not at hand.
- Use the built-in style names, so the outline, the table of contents and the PDF bookmarks work.
- Put the extended lockup only on letterheads and administrative documents.

## Don't

- Don't start from an old Azion document or the old letterhead: they carry the retired fonts.
- Don't justify text, set it in a second color, or make a sentence bold to stand out.
- Don't put the light-gray brand page behind the text; the page is white.
- Don't make up a legal line, an address, a tax ID or a document code.
