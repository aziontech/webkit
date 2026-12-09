---
title: Spreadsheets
description: The Azion spreadsheet model for Excel and Google Sheets — workbook structure, the About sheet, data and report sheets, cell styles, number formats and charts — with the exact values an agent builds from.
page: /marketing/spreadsheets
last_updated: 2026-12-07
source: Brand › Color, Typography, Logo and Writing style; Azion UI 6.0 theme
---

# Spreadsheets

Every Azion workbook is built from one model: an About sheet first, then data sheets and report sheets, one set of cell styles and one set of number formats. A pricing model in Excel, a tracker in Google Sheets and a workbook an agent writes as `.xlsx` read the same way, because each starts from the values on this page. A spreadsheet is a working tool first: the brand shows in its fonts, its header row and its one orange accent, never at the cost of sorting, filtering or formulas.

The master files (`.xltx` and the Google Sheets template) are for the Azion team and come with Azion SSO. Until then, every workbook is built with the generator in `apps/docs/templates-generator/` in the Azion UI repository: it holds every value on this page as code.

## Workbook

| Sheet         | What it holds                                                                                                               | Required                                  |
| ------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| About         | Logo, title, purpose, owner, source of the data, last updated, how to use it, the list of sheets, the legend of cell styles | Always, and first                         |
| Report sheets | A summary for people to read: a title block, key figures, charts, small tables                                              | When the workbook reports                 |
| Data sheets   | One table each, starting at A1, that formulas, filters and imports read                                                     | When the workbook holds data              |
| Lists         | The allowed values behind drop-downs                                                                                        | When inputs use drop-downs; may be hidden |

Order the tabs About, then report sheets, then data sheets, then lists. Name each sheet in sentence case, 24 characters or fewer, without symbols: "About", "Summary", "Customers", "Price list". Only the About tab has a color: Azion orange.

## Theme

Set these as the workbook's theme (Page Layout › Themes in Excel), so new cells, tables and charts already carry them.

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
| Heading and body font | Rubik         |                       |

The default font of the workbook (Normal style) is Rubik 10 pt. In PowerPoint, Word and Excel each weight is its own font name: pick **Rubik Light**, **Rubik**, **Rubik Medium** and **Roboto Mono Medium** from the font list, never Bold on Rubik. Install the static font files (Light, Regular, Medium) on the computer that edits the file. Rubik and Roboto Mono are in Google Sheets under "More fonts".

## About sheet

Gridlines off. Column A is 2 characters wide as a margin; content starts in B.

| Cell or range | Content                                                                                  | Style                                 |
| ------------- | ---------------------------------------------------------------------------------------- | ------------------------------------- |
| B2            | The default orange logo, 24 px tall (120 px wide), placed over the cell                  | —                                     |
| B4            | Eyebrow: the kind of workbook (`MODEL`, `TRACKER`, `REPORT`, `PRICE LIST`)               | Azion Eyebrow                         |
| B5            | Title                                                                                    | Azion Title                           |
| B6            | One sentence on what the workbook is for                                                 | Azion Subtitle                        |
| B8:C13        | Owner, Source of the data, Last updated (`yyyy-mm-dd`), Version, Classification, Contact | Label in Azion Label, value in Normal |
| B15 down      | How to use it: numbered steps, one per row                                               | Normal                                |
| Next block    | Sheets: each sheet's name as a link to it, and one line on what it holds                 | Normal                                |
| Next block    | Legend: one sample cell for each of Input, Calculated, Check, with one line each         | Those styles                          |

## Report sheets

Gridlines off, column A 2 characters wide, content from column B.

- Rows 2 to 4 hold the title block: Azion Eyebrow, Azion Title, Azion Subtitle (the period and the source).
- Key figures from row 6: one figure per cell in Azion Big number, its label in Azion Label under it, side by side with one empty column between them. A figure column is at least 26 characters wide and the spacer columns 4; big numbers drop the decimals (`"$"#,##0`), so a figure never shows `###`.
- Inputs that drive the sheet (a budget, a target) sit under the figures: their label in Azion Label, the value in an Input cell under it, and a Check cell beside it that says the result.
- Charts and small tables below, aligned to the same columns, one empty row between blocks.
- Every figure on a report sheet is a formula pointing to a data sheet, never a typed copy.

## Data sheets

- The table starts at A1 with its header row; no title rows, no blank rows, no blank columns inside it, no merged cells anywhere on the sheet.
- Format the range as a table (Excel: Insert › Table, named `tbl_<sheet_name>`, style "Azion Table"; Sheets: Format › Convert to table) so filters, totals and references follow it.
- Freeze the header row, and the first column when it names the row.
- One kind of value per column, one record per row; a column header says the unit ("Price (USD)", "Latency (ms)").
- Gridlines stay on.

## Cell styles

Create these as named cell styles (Excel: Home › Cell Styles › New Cell Style) so the whole workbook changes in one place. In Google Sheets, apply the same values; Sheets has no named styles, so the About legend is the reference.

| Style            | Font                     | Size  | Color                 | Fill                 | Border                            | Use                                                       |
| ---------------- | ------------------------ | ----- | --------------------- | -------------------- | --------------------------------- | --------------------------------------------------------- |
| Normal           | Rubik Regular            | 10 pt | Near black `#121212`  | None                 | None                              | Every cell by default                                     |
| Azion Title      | Rubik Regular            | 20 pt | Near black            | None                 | None                              | The title of About and report sheets                      |
| Azion Subtitle   | Rubik Regular            | 11 pt | Mid gray `#6F6F6F`    | None                 | None                              | The line under a title                                    |
| Azion Eyebrow    | Roboto Mono Medium, CAPS | 8 pt  | Mid gray              | None                 | None                              | Above a title                                             |
| Azion Header     | Roboto Mono Medium, CAPS | 9 pt  | Light gray `#F4F0F2`  | Near black `#121212` | None                              | The header row of every table; row 24 px tall, text wraps |
| Azion Label      | Rubik Regular            | 9 pt  | Mid gray              | None                 | None                              | The label of a figure or a field                          |
| Azion Big number | Roboto Mono Regular      | 24 pt | Near black            | None                 | 3 pt orange `#F3652B` on the left | A key figure on a report sheet                            |
| Input            | Rubik Regular            | 10 pt | Near black            | Light gray `#F4F0F2` | 1 pt warm gray `#CBC7C8` below    | A value people type: an assumption, a choice              |
| Calculated       | Rubik Regular            | 10 pt | Near black            | None                 | None                              | A formula; locked when the sheet is protected             |
| Check            | Rubik Medium             | 10 pt | Deep orange `#CB4D17` | None                 | None                              | A cell that warns when a value is out of range            |
| Total            | Rubik Medium             | 10 pt | Near black            | None                 | 1 pt near black above             | The total row of a table                                  |

The "Azion Table" table style: header row in Azion Header, body rows in Normal with a 0.5 pt warm-gray line under each row, no vertical lines, no banded rows, total row in Total. A tool that cannot write a custom table style (openpyxl, Google Sheets) uses a built-in style without banded rows and applies the named cell styles to the cells.

Orange appears in two places only: the 3 pt border of a big number and the About tab. Red, yellow and green fills are not part of the model; a value out of range is a Check cell that says why ("Over budget by 12%").

## Number formats

| Kind            | Format code (en-US) | Shows            |
| --------------- | ------------------- | ---------------- |
| Integer         | `#,##0`             | 10,000           |
| Decimal         | `#,##0.00`          | 9.50             |
| Percentage      | `0.0%`              | 94.3%            |
| US dollars      | `"$"#,##0.00`       | $1,000.00        |
| Brazilian reais | `"R$" #,##0.00`     | R$ 1,000.00      |
| Large numbers   | `#,##0.0,,"M"`      | 25.5M            |
| Date            | `yyyy-mm-dd`        | 2026-01-07       |
| Date and time   | `yyyy-mm-dd hh:mm`  | 2026-01-07 14:30 |
| Duration (ms)   | `#,##0" ms"`        | 18 ms            |

Negative numbers take a minus sign, never red and never parentheses. Text aligns left, numbers right, and a header aligns with its column. A workbook for Portuguese or Spanish readers sets the file's locale to that language; the format codes above stay and the separators follow the locale.

## Charts

| Property      | Value                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| Series colors | In this order: orange `#F3652B`, near black `#121212`, mid gray `#6F6F6F`; "Other" in warm gray `#CBC7C8` |
| Text          | Rubik 9 pt, near black for labels, mid gray for axes                                                      |
| Title         | The takeaway as a sentence ("Cache hit ratio rose to 94%"), Rubik 11 pt                                   |
| Gridlines     | Horizontal only, 0.5 pt warm gray                                                                         |
| Legend        | Top left, or none when the series are labeled directly                                                    |
| Never         | 3D, shadows, chart borders, plot fills, a second y axis, pie charts with more than three slices           |

## Printing

Landscape, fit to one page wide, the header row repeated on every page. Header: the workbook title on the left. Footer: the classification on the left, "Page &[Page] of &[Pages]" on the right, both in Roboto Mono 8 pt.

## File

| Property   | Value                                                                                                                  |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| Format     | `.xlsx` (master: `.xltx`); `.xlsm` only when the workbook needs macros; Google Sheets for a workbook edited together   |
| Name       | `azion-<subject>-<kind>-<yyyy-mm-dd>.xlsx`, lower case, hyphens: `azion-pricing-model-2026-01-07.xlsx`                 |
| Properties | Title = the workbook title; Author = the owner; Company = Azion                                                        |
| Opens on   | The About sheet, cell A1                                                                                               |
| Protection | Protect report sheets and Calculated cells when others will type in Input cells; no password unless the owner sets one |

## Spec for agents

The same values as data. An agent writing a workbook reads this block and never guesses a value that is in it.

```yaml
workbook:
  sheets_order: [About, report sheets, data sheets, Lists]
  sheet_name: { case: sentence, max_chars: 24 }
  tab_color: { About: '#F3652B', others: none }
  theme:
    dk1: '#121212'
    lt1: '#FFFFFF'
    dk2: '#2E2A3E'
    lt2: '#F4F0F2'
    accents: ['#F3652B', '#121212', '#6F6F6F', '#CBC7C8', '#CB4D17', '#2E2A3E']
    hyperlink: { color: '#121212', underline: true }
    fonts: { major: Rubik, minor: Rubik, mono: Roboto Mono }
  default_font: { name: Rubik, pt: 10 }
  about:
    gridlines: false
    column_a_width_chars: 2
    cells: { logo: B2, eyebrow: B4, title: B5, subtitle: B6, fields: 'B8:C13', how_to_use: B15 }
    fields: [Owner, Source, Last updated, Version, Classification, Contact]
    logo: { file: azion-logo-default-orange.svg, height_px: 24 }
  report_sheet: { gridlines: false, column_a_width_chars: 2, title_rows: [2, 3, 4], figures_row: 6 }
  data_sheet: { header_cell: A1, table_name: 'tbl_<sheet_name>', table_style: Azion Table, freeze: header_row, merged_cells: false, gridlines: true }
  cell_styles:
    Normal: { font: Rubik, weight: 400, pt: 10, color: '#121212' }
    Azion Title: { font: Rubik, weight: 400, pt: 20, color: '#121212' }
    Azion Subtitle: { font: Rubik, weight: 400, pt: 11, color: '#6F6F6F' }
    Azion Eyebrow: { font: Roboto Mono, weight: 500, pt: 8, caps: true, color: '#6F6F6F' }
    Azion Header: { font: Roboto Mono, weight: 500, pt: 9, caps: true, color: '#F4F0F2', fill: '#121212', row_height_px: 24, wrap: true }
    Azion Label: { font: Rubik, weight: 400, pt: 9, color: '#6F6F6F' }
    Azion Big number: { font: Roboto Mono, weight: 400, pt: 24, color: '#121212', border_left: { pt: 3, color: '#F3652B' } }
    Input: { font: Rubik, weight: 400, pt: 10, color: '#121212', fill: '#F4F0F2', border_bottom: { pt: 1, color: '#CBC7C8' } }
    Calculated: { font: Rubik, weight: 400, pt: 10, color: '#121212', locked: true }
    Check: { font: Rubik, weight: 500, pt: 10, color: '#CB4D17' }
    Total: { font: Rubik, weight: 500, pt: 10, color: '#121212', border_top: { pt: 1, color: '#121212' } }
  table_style: { name: Azion Table, header: Azion Header, row_rule: { pt: 0.5, color: '#CBC7C8' }, banded_rows: false, vertical_lines: false, total: Total }
  number_formats:
    integer: '#,##0'
    decimal: '#,##0.00'
    percent: '0.0%'
    usd: '"$"#,##0.00'
    brl: '"R$" #,##0.00'
    millions: '#,##0.0,,"M"'
    date: 'yyyy-mm-dd'
    datetime: 'yyyy-mm-dd hh:mm'
    ms: '#,##0" ms"'
  negatives: minus_sign
  chart: { series: ['#F3652B', '#121212', '#6F6F6F'], other: '#CBC7C8', text_pt: 9, title_pt: 11, gridline: { pt: 0.5, color: '#CBC7C8' } }
  print: { orientation: landscape, fit_width_pages: 1, repeat_header: true, footer_font: { name: Roboto Mono, pt: 8 } }
  logo_source: https://design.azion.com/logos/
  file: { name: 'azion-<subject>-<kind>-<yyyy-mm-dd>.xlsx', opens_on: 'About!A1' }
```

## Build it with an agent

Build every workbook with the generator in `apps/docs/templates-generator/` (its README says how): `make_sheet.py` already holds the named cell styles, the About sheet, the data tables, the summary chart and the print setup. Write a script that imports its helpers and fills in your content. Don't write the file from scratch or start from an old Azion file: the generator already overrides the defaults an Office library fills in on its own, and a file built without it drifts from this page.

Give the agent the [Azion office templates skill](/llms/templates/agent-skill.md), saved as `SKILL.md` in its skills folder, with this page's Markdown (View Markdown) saved beside it as `spreadsheets.md`: the skill makes the agent read the model before it writes anything, and it works the same for decks, documents and spreadsheets.

1. Read this page and Brand › Writing style. Settle what the workbook is for, who types in it, where its data comes from and who owns it.
2. Plan the sheets: About, then the report sheets, then one data sheet per table, then the lists behind drop-downs.
3. Write a script in the generator folder that imports `make_sheet` and starts from its `main()`: it sets the theme, the default font and every named cell style, and builds the About sheet. Data sheets are tables at A1; every report figure is a formula.
4. Write formulas, not typed results, so the workbook recalculates; keep inputs in Input cells and point formulas at them.
5. Fill the About sheet last, so its list of sheets and its legend match what exists.
6. Open the file, recalculate, and check it against the list below: no `#REF!`, `#DIV/0!` or `#N/A`, no text stored as a number.

## Before you share a workbook

- The About sheet is first, filled in, and the file opens on it.
- Every data sheet is a table at A1 with a frozen header row and no merged cells.
- Only Rubik and Roboto Mono, through the named cell styles.
- Inputs, calculated cells and checks look different and the About legend says how.
- Number formats follow the table above; negatives use a minus sign.
- Orange appears only on big-number borders and the About tab.
- Every formula resolves without an error, and every report figure is a formula.

## Do

- Start every workbook from the master, or from this page's values when the master is not at hand.
- Keep data and presentation apart: data sheets for formulas and imports, report sheets for people.
- Say the unit in the column header, so a cell holds only the number.

## Don't

- Don't merge cells, leave blank rows inside a table, or start a table below a title on a data sheet.
- Don't color cells red, yellow or green to mean good or bad; use a Check cell that says why.
- Don't type a result that a formula can compute.
- Don't put the logo on any sheet but About.
