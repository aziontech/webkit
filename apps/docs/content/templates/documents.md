---
title: Documents
description: The Azion document model for Word and Google Docs — page, styles, cover, header and footer, tables and the four document kinds — with the exact values an agent builds from.
page: /marketing/documents
last_updated: 2026-12-07
source: Brand › Color, Typography, Logo and Writing style; Azion UI 6.0 theme
---

# Documents

Every Azion document is built from one model: a white page, one set of named styles, one cover, one header and footer, in four families. A proposal written in Word, a contract the other party redlines, a policy written in Google Docs and a report an agent writes as `.docx` come out the same, because each starts from the values on this page. The brand rules behind each value live in Brand › Color, Typography and Logo; this page turns them into a document.

The master files (`.dotx` and the Google Docs template) are for the Azion team and come with Azion SSO. Until then, every document is built with the generator in `apps/docs/templates-generator/` in the Azion UI repository: it holds every value on this page as code.

## The four families

Pick the family first: it sets the logo, the typeface, the cover and the header and footer.

| Family     | Kinds                                                                                                    | Typeface              | Cover             |
| ---------- | -------------------------------------------------------------------------------------------------------- | --------------------- | ----------------- |
| Commercial | Proposal, quote, business case, solution design                                                          | Rubik and Roboto Mono | Yes               |
| Report     | Report, white paper, case study, study, technical guide, post-incident report                            | Rubik and Roboto Mono | Yes               |
| Legal      | Contract, master services agreement, statement of work, NDA, amendment, terms, data processing agreement | Georgia               | No; a title block |
| Corporate  | Letter, memo, policy, procedure, minutes, declaration                                                    | Rubik and Roboto Mono | No                |

Every family carries the same logo in the same place: the default "Azion" wordmark, orange (`azion-logo-default-orange.svg`), 6 mm tall (30 mm wide), at the top-left margin of the page header, on every page. No document uses the extended "technologies" lockup, and the logo never sits in the body text.

Invoices, receipts and payslips come out of the finance and HR systems with their own layouts; this model does not cover them.

### Why contracts use Georgia

A contract is read closely, printed, signed and edited by people outside Azion, on computers that don't have Rubik. Georgia is installed on every Windows and Mac computer and is in Google Docs, so the other party sees and redlines the same text Azion sent, and its serif design reads well across long clauses in print. Legal documents therefore set every line, headings included, in Georgia; the brand shows in the logo and the page model, not in the typeface. When Georgia is missing, Times New Roman is the fallback.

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

In PowerPoint, Word and Excel each weight is its own font name: pick **Rubik Light**, **Rubik**, **Rubik Medium** and **Roboto Mono Medium** from the font list, never Bold on Rubik. Install the static font files (Light, Regular, Medium) on the computer that edits the file.

Use the built-in style names, so the navigation pane, the table of contents and an export to PDF with bookmarks all work. Change the style, never one paragraph's formatting.

| Style (Word name)    | Font                     | Size    | Line | Space before / after | Color                              | Notes                                                            |
| -------------------- | ------------------------ | ------- | ---- | -------------------- | ---------------------------------- | ---------------------------------------------------------------- |
| Title                | Rubik Regular            | 28 pt   | 1.1  | 0 / 8 pt             | Near black `#121212`               | Cover and first page only                                        |
| Subtitle             | Rubik Regular            | 14 pt   | 1.3  | 0 / 24 pt            | Mid gray `#6F6F6F`                 |                                                                  |
| Heading 1            | Rubik Regular            | 20 pt   | 1.15 | 24 / 8 pt            | Near black                         | Keep with next                                                   |
| Heading 2            | Rubik Regular            | 15 pt   | 1.2  | 18 / 6 pt            | Near black                         | Keep with next                                                   |
| Heading 3            | Rubik Medium             | 11.5 pt | 1.3  | 12 / 4 pt            | Near black                         | Keep with next; no deeper level                                  |
| Normal               | Rubik Regular            | 10.5 pt | 1.4  | 0 / 8 pt             | Near black                         | Left aligned, never justified                                    |
| List Bullet          | Normal                   | 10.5 pt | 1.4  | 0 / 4 pt             | Near black                         | "•", indent 6 mm, hanging 4.5 mm                                 |
| List Number          | Normal                   | 10.5 pt | 1.4  | 0 / 4 pt             | Near black                         | "1.", indent 6 mm, hanging 4.5 mm                                |
| Eyebrow (custom)     | Roboto Mono Medium, CAPS | 8.5 pt  | 1.2  | 0 / 6 pt             | Mid gray `#6F6F6F`                 | Letter spacing +10%; above a Title or a Heading 1                |
| Quote                | Rubik Light              | 13 pt   | 1.35 | 12 / 4 pt            | Near black                         | Left border 3 pt orange, indent 6 mm                             |
| Attribution (custom) | Roboto Mono Regular      | 8 pt    | 1.3  | 0 / 12 pt            | Mid gray                           | Under a Quote, same border, so the bar runs on                   |
| Callout (custom)     | Rubik Regular            | 10.5 pt | 1.4  | 12 / 12 pt           | Near black on light gray `#F4F0F2` | Left border 3 pt orange, padding 5 pt top and bottom, 6 pt sides |
| Caption              | Rubik Regular            | 8.5 pt  | 1.3  | 4 / 12 pt            | Mid gray                           | Under figures and tables: "Table 2. …"                           |
| Code (custom)        | Roboto Mono Regular      | 9 pt    | 1.4  | 6 / 6 pt             | Near black on light gray           | Padding 6 pt                                                     |
| Footer               | Roboto Mono Regular      | 8 pt    | 1.0  | 0 / 0                | Mid gray                           |                                                                  |

Headings stay at regular weight; Heading 3 is the one Medium, because at text size weight is the only thing that sets it apart. Running text carries no bold and no italics for emphasis; write the sentence so the important word comes first. Nothing in a document is orange except the logo, the 2 mm bar on the cover and the 3 pt borders of a quote or a callout.

## Legal documents

Legal documents keep the page, the theme, the tables and the file rules above and replace the styles with these. Every one is Georgia, near black `#121212`.

| Style (Word name)          | Size  | Line | Space before / after | Notes                                                                               |
| -------------------------- | ----- | ---- | -------------------- | ----------------------------------------------------------------------------------- |
| Title                      | 18 pt | 1.2  | 0 / 6 pt             | Bold, CAPS: `MASTER SERVICES AGREEMENT`                                             |
| Subtitle                   | 11 pt | 1.4  | 0 / 18 pt            | The contract number and the date, mid gray `#6F6F6F`                                |
| Heading 1 (clause)         | 11 pt | 1.5  | 18 / 6 pt            | Bold, CAPS, numbered `1.`; keep with next                                           |
| List Number 2 (sub-clause) | 11 pt | 1.5  | 0 / 6 pt             | Numbered `1.1`, hanging indent 10 mm                                                |
| List Number 3 (item)       | 11 pt | 1.5  | 0 / 6 pt             | Numbered `1.1.1`, indent 14 mm; `(a)`, `(b)` below that                             |
| Normal                     | 11 pt | 1.5  | 0 / 6 pt             | Left aligned, never justified                                                       |
| Defined term (character)   | 11 pt | —    | —                    | Bold, in quotes, where the term is defined ("**Services**"); plain everywhere after |
| Footer                     | 8 pt  | 1.0  | 0 / 0                | Mid gray                                                                            |

- **Title block, not a cover.** Page 1 opens, under the page header, on Title, Subtitle (contract number, version, date) and the parties paragraph. Clauses start on page 1.
- **Numbering** is real multilevel list numbering tied to the styles (`1.`, `1.1`, `1.1.1`, `(a)`), never typed by hand, so cross references ("see clause 4.2") survive edits.
- **Header** on every page, page 1 included: the logo at the left; the contract number at the right, Footer style; a 0.5 pt warm-gray rule under both.
- **Footer**: version and "Page X of Y" at the right; on a contract signed on paper in Brazil, an initials line at the left on every page (`Initials: ______ / ______`).
- **Signature block**: a two-column borderless table that never splits across pages, one column per party: a signature line, then name, title and date, each on its own line.
- **Tables** inside a contract (prices, service levels) use "Azion Table" with Georgia in place of Rubik and Roboto Mono.
- **Fonts are not embedded** in a legal document: Georgia is already on the other party's computer, and an embedded font can block their edits.
- **Track changes** stay on once a draft leaves Azion; accept or reject every change before signature.

The Legal team owns the text of every clause, the parties' legal names, addresses and tax IDs and the contract number. An agent never writes a clause from memory or makes up any of these: it leaves the field marked (`[PARTY LEGAL NAME]`) for Legal to fill.

## Cover

Proposals and reports open with a cover page. Its header holds only the logo, in the same place as on every other page, with no label and no rule; it has no footer.

| Element               | Place and value                                                                                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logo                  | In the page header, as on every page; never repeated in the body                                                                                                                                                                                  |
| Orange bar            | 24 × 2 mm, Azion orange, at 120 mm from the top                                                                                                                                                                                                   |
| Eyebrow               | The kind of document, 6 mm under the bar: `PROPOSAL`, `REPORT`, `WHITE PAPER`                                                                                                                                                                     |
| Title and Subtitle    | Under the eyebrow, in their styles; the title says what the document is about                                                                                                                                                                     |
| Document control grid | Near the bottom, three columns, a label (Roboto Mono 7.5 pt CAPS, mid gray) over each value (Rubik 9.5 pt); a 1 pt near-black rule above and a 0.5 pt warm-gray rule below: Prepared for, Prepared by, Date, Version, Classification, Valid until |

## Header and footer

Every page header is the same frame: the logo 6 mm tall at the top-left margin, a short label at the right margin in Footer style, and a 0.5 pt warm-gray `#CBC7C8` rule 6 pt under both. Only the label changes by family.

| Family     | Header label (right)                           | Footer                                                                                                                                |
| ---------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Commercial | The short title; none on the cover             | Classification and date at the left; "Page X of Y" at the right; none on the cover                                                    |
| Report     | As Commercial                                  | As Commercial                                                                                                                         |
| Legal      | The contract number, on every page             | The initials line at the left where a paper signature asks for it; "Page X of Y" at the right                                         |
| Corporate  | The document code and version (a letter: none) | Page 1 of a letter: the legal line (legal name, address, tax ID), centered; every other page: classification, title and "Page X of Y" |

A policy or a procedure opens, under its title, with a document control grid like the cover's: code, version, owner, approved by, effective date, next review. It ends with a revision history table (version, date, change, approved by).

The legal line, the document code and the contract number come from the Legal and Finance teams. Never write them from memory or make them up: leave the field marked until the owner fills it.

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
| Total row  | Rubik Medium (Georgia bold in a legal document), 1 pt near-black line above it, no fill                                    |
| Columns    | Fixed widths written into the table grid, so every editor keeps them; rows never split across pages                        |

Google Docs has no table styles, and some editors ignore the header-row part of a Word table style: format the header row directly with the same values as well, so the table reads the same everywhere.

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
    Eyebrow: { font: Roboto Mono, weight: 500, pt: 8.5, line: 1.2, caps: true, tracking: 0.1, before: 0, after: 6, color: '#6F6F6F' }
    Quote: { font: Rubik, weight: 300, pt: 13, line: 1.35, before: 12, after: 4, color: '#121212', border_left: { pt: 3, color: '#F3652B' }, indent_mm: 6 }
    Attribution: { based_on: Quote, font: Roboto Mono, weight: 400, pt: 8, line: 1.3, before: 0, after: 12, color: '#6F6F6F' }
    Callout: { based_on: Normal, fill: '#F4F0F2', border_left: { pt: 3, color: '#F3652B' }, padding_pt: { vertical: 5, horizontal: 6 }, before: 12, after: 12 }
    Caption: { font: Rubik, weight: 400, pt: 8.5, line: 1.3, before: 4, after: 12, color: '#6F6F6F' }
    Code: { font: Roboto Mono, weight: 400, pt: 9, line: 1.4, before: 6, after: 6, fill: '#F4F0F2', padding_pt: 6 }
    Footer: { font: Roboto Mono, weight: 400, pt: 8, line: 1.0, color: '#6F6F6F' }
  table:
    name: Azion Table
    header: { font: Roboto Mono, weight: 500, pt: 8.5, caps: true, color: '#121212', fill: '#F4F0F2', rule_below: { pt: 1, color: '#121212' }, repeat: true }
    body: { font: Rubik, weight: 400, pt: 9.5, color: '#121212', rule_below: { pt: 0.5, color: '#CBC7C8' } }
    vertical_lines: false
    padding_pt: { vertical: 4, horizontal: 6 }
  chart: { series: ['#F3652B', '#121212', '#6F6F6F'], other: '#CBC7C8', text_pt: 8.5, gridline: { pt: 0.5, color: '#CBC7C8' } }
  families:
    commercial: { kinds: [proposal, quote, business case, solution design], cover: true, fonts: brand }
    report: { kinds: [report, white paper, case study, study, technical guide, post-incident report], cover: true, fonts: brand }
    legal: { kinds: [contract, master services agreement, statement of work, nda, amendment, terms, data processing agreement], cover: false, title_block: true, fonts: legal, embed_fonts: false, owner_fields: [party legal names, addresses, tax IDs, contract number, clause text] }
    corporate: { kinds: [letter, memo, policy, procedure, minutes, declaration], cover: false, fonts: brand, owner_fields: [legal line, document code] }
  legal_styles:
    font: Georgia
    fallback: Times New Roman
    color: '#121212'
    Title: { pt: 18, bold: true, caps: true, line: 1.2, after: 6 }
    Subtitle: { pt: 11, line: 1.4, after: 18, color: '#6F6F6F' }
    Heading 1: { pt: 11, bold: true, caps: true, line: 1.5, before: 18, after: 6, numbering: '1.', keep_with_next: true }
    List Number 2: { pt: 11, line: 1.5, after: 6, numbering: '1.1', hanging_mm: 10 }
    List Number 3: { pt: 11, line: 1.5, after: 6, numbering: '1.1.1', indent_mm: 14 }
    Normal: { pt: 11, line: 1.5, after: 6, align: left }
    Defined term: { bold: true, quoted: true, first_use_only: true }
    Footer: { pt: 8, color: '#6F6F6F' }
    signature_block: { columns: 2, borders: false, keep_together: true, lines: [signature, name, title, date] }
    initials_line: 'Initials: ______ / ______'
  logo: { file: azion-logo-default-orange.svg, place: page header top-left, pages: all, height_mm: 6, width_mm: 30, extended_lockup: never, in_body: never }
  header: { label: right margin, style: Footer, rule_below: { pt: 0.5, color: '#CBC7C8', space_pt: 6 }, cover: logo only }
  cover: { bar_mm: [24, 2], bar_top_mm: 120, control_grid: { columns: 3, fields: [Prepared for, Prepared by, Date, Version, Classification, Valid until] } }
  logo_source: https://design.azion.run/logos/
  file: { name: 'azion-<kind>-<subject>-<yyyy-mm-dd>.docx', embed_fonts: true }
```

## Build it with an agent

Build every document with the generator in `apps/docs/templates-generator/` (its README says how): `make_docs.py` already holds the theme, the named styles, the page header with the logo, the tables and the three sample kinds (`proposal()`, `contract()`, `policy()`). Write a script that imports its helpers and fills in your content. Don't write the file from scratch or start from an old Azion file: the generator already overrides the defaults an Office library fills in on its own, and a file built without it drifts from this page.

Give the agent the [Azion office templates skill](/templates/agent-skill.md), saved as `SKILL.md` in its skills folder, with this page's Markdown (View Markdown) saved beside it as `documents.md`: the skill makes the agent read the model before it writes anything, and it works the same for decks, documents and spreadsheets.

1. Read this page and Brand › Writing style. Settle the family (commercial, report, legal, corporate) and the kind, the language, the reader and the owner before writing.
2. Write a script in the generator folder that imports `make_docs` and copies the sample of the nearest kind: `proposal()` for commercial and report, `contract()` for legal, `policy()` for corporate. It sets the theme, every named style, the cover, and the page header with the logo (6 mm, every page) and the footer; keep those calls.
3. Replace the sample text with yours. Headings are Heading 1 to 3, lists are List Bullet or List Number, and tables go through `table()` with a caption. Never format one paragraph by hand.
4. Run `render.sh` and `sheet.py`, look at every page, check the document against the list below, and fix widows, overflowing tables and empty pages.

## Before you share a document

- The default "Azion" logo sits in the page header of every page, 6 mm tall, at the top-left margin; no extended lockup anywhere.
- A legal document is all Georgia, numbered with real list numbering, with every owner field marked for Legal.
- Only the named styles are used; the navigation pane shows a clean outline.
- Only Rubik and Roboto Mono (Georgia in a legal document); body text left aligned.
- Nothing but the logo, the cover bar and quote or callout borders is orange.
- Every table uses "Azion Table" and has a numbered caption; numbers are right aligned.
- The header, footer and page numbers match the kind; the legal line and codes come from their owners.
- File name and properties follow the pattern above.

## Do

- Start every document from the master, or from this page's values when the master is not at hand.
- Use the built-in style names, so the outline, the table of contents and the PDF bookmarks work.
- Put the default "Azion" logo in the page header of every page, the same size and place in every family.
- Set contracts in Georgia, so the other party reads and edits the same text.

## Don't

- Don't start from an old Azion document or the old letterhead: they carry the retired fonts.
- Don't use the extended "technologies" lockup, and don't put the logo in the body text.
- Don't justify text, set it in a second color, or make a sentence bold to stand out.
- Don't put the light-gray brand page behind the text; the page is white.
- Don't make up a legal line, an address, a tax ID or a document code.
