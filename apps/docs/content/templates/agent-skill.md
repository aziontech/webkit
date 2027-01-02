---
name: azion-office-templates
title: Agent skill — Azion office templates
description: A skill file for any agent that makes an Azion slide deck, document or spreadsheet (PowerPoint, Word, Excel, Google Slides, Docs, Sheets), so every file follows the same model. Save it as SKILL.md in the agent's skills folder.
---

# Skill: Azion office templates

Use this skill whenever you make or change an Azion slide deck, document or spreadsheet: a `.pptx`, `.docx` or `.xlsx` file, or a Google Slides, Docs or Sheets file, for Azion or on Azion's behalf. Save this file as `SKILL.md` in a folder named `azion-office-templates` inside your agent's skills folder.

## The model

Each format has one model on the Azion Design site, in Marketing › Azion Kit, with every value an agent needs (canvas, grid, theme slots, named styles, layouts, charts, tables, file name) and a "Spec for agents" block with the same values as data. The template pages are for the Azion team, behind Azion SSO, so an agent cannot fetch them on its own: keep a copy of each model next to this file.

| You are making                       | Model file next to this skill | Where to download it (Azion SSO)                   |
| ------------------------------------ | ----------------------------- | -------------------------------------------------- |
| A deck (PowerPoint, Google Slides)   | `slides.md`                   | https://design.azion.run/templates/slides.md       |
| A document (Word, Google Docs)       | `documents.md`                | https://design.azion.run/templates/documents.md    |
| A spreadsheet (Excel, Google Sheets) | `spreadsheets.md`             | https://design.azion.run/templates/spreadsheets.md |

These are public and the agent may fetch them live:

| Any of them        | Read                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| The words          | https://design.azion.run/content/style.md                                                      |
| Colors, type, logo | https://design.azion.run/brand/color.md, `typography.md`, `logo.md`                            |
| The logo files     | https://design.azion.run/brand/logo lists them, each at `/logos/azion-logo-<lockup>-<ink>.svg` |

Read the model file for the format before you write anything, every time. If it is missing, ask the person to download it (the "View Markdown" button on the template page) and stop; don't rebuild the model from memory or from an old Azion file. Each model starts with its `last_updated` date: when the person says the page changed, ask for a fresh copy.

## The generator

Every Azion file is built with the generator in `apps/docs/templates-generator/` in the Azion UI repository. It is Python (python-pptx, python-docx, openpyxl) and holds every value of the three models as code: the theme, the named styles, the slide layouts, the page header with the logo, the tables, the cell styles. Its README says how to set it up and run it.

Use it for every `.pptx`, `.docx` and `.xlsx` file. Write a script that imports its helpers and copies the sample closest to what you need, then replace the content. For a Google Slides, Docs or Sheets file, build the Office file with the generator and import it. Don't write the file from scratch with an Office library: the library fills every gap with its own defaults (Calibri, theme fonts, auto-fit tables, Office colors), and the generator is where those defaults are already overridden. If you can't get the repository, ask the person for the generator folder and stop.

## Workflow

1. **Settle the brief.** Format, purpose, audience, language, owner and date. For a document, the kind (proposal, report, letterhead, administrative). Ask for what the request does not say.
2. **Read the model** for the format, and the writing style.
3. **Start from the generator.** Write a script in its folder that imports its helpers and copies the sample closest to the request. The generator sets the frame: the theme, the named styles, the layouts, the cover, the header and footer with the logo, the About sheet. Keep those calls.
4. **Write the content into the frame.** Every text takes a named style; every color comes from the theme; every chart takes the series order of its format. Never format one paragraph, cell or shape by hand. When the model asks for something no helper does, add a helper built from `brand.py` values.
5. **Check the logo** is the one the model gives for each place, from the generator's `assets/`: the default "Azion" wordmark on every file, and the tagline lockup only on a deck's closing slide.
6. **Check.** Render the file with the generator's `render.sh` (slides and pages to images or PDF; a workbook opened and recalculated), look at every slide, page or sheet, and run the "Before you share" list of the model. Fix what fails, then check again.
7. **Report** what you made, the file name, and any field you left for its owner (a legal line, a document code, a classification).

## Don't

- Don't build a file without the generator, or start from an old Azion deck, document or workbook, or copy a color, font or logo out of one.
- Don't use a font other than Rubik and Roboto Mono, or a color outside the model's theme.
- Don't set a sentence in orange, or use red, yellow or green to decorate.
- Don't use the extended "technologies" lockup in a deck, a document or a workbook: every file carries the default "Azion" wordmark.
- Don't make up a legal line, an address, a tax ID, a document code, a customer quote or a figure.
- Don't ship a file you have not rendered and looked at.
