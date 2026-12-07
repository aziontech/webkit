---
name: azion-office-templates
title: Agent skill — Azion office templates
description: A skill file for any agent that makes an Azion slide deck, document or spreadsheet (PowerPoint, Word, Excel, Google Slides, Docs, Sheets), so every file follows the same model. Save it as SKILL.md in the agent's skills folder.
---

# Skill: Azion office templates

Use this skill whenever you make or change an Azion slide deck, document or spreadsheet: a `.pptx`, `.docx` or `.xlsx` file, or a Google Slides, Docs or Sheets file, for Azion or on Azion's behalf. Save this file as `SKILL.md` in a folder named `azion-office-templates` inside your agent's skills folder.

## The model

Each format has one model on the Azion Design site, in Marketing › Templates, with every value an agent needs (canvas, grid, theme slots, named styles, layouts, charts, tables, file name) and a "Spec for agents" block with the same values as data. The template pages are for the Azion team, behind Azion SSO, so an agent cannot fetch them on its own: keep a copy of each model next to this file.

| You are making                       | Model file next to this skill | Where to download it (Azion SSO)                        |
| ------------------------------------ | ----------------------------- | ------------------------------------------------------- |
| A deck (PowerPoint, Google Slides)   | `slides.md`                   | https://design.azion.com/llms/templates/slides.md       |
| A document (Word, Google Docs)       | `documents.md`                | https://design.azion.com/llms/templates/documents.md    |
| A spreadsheet (Excel, Google Sheets) | `spreadsheets.md`             | https://design.azion.com/llms/templates/spreadsheets.md |

These are public and the agent may fetch them live:

| Any of them        | Read                                                                     |
| ------------------ | ------------------------------------------------------------------------ |
| The words          | https://design.azion.com/llms/content/style.md                           |
| Colors, type, logo | https://design.azion.com/llms/brand/color.md, `typography.md`, `logo.md` |
| The logo files     | https://design.azion.com/logos/ (`azion-logo-<lockup>-<ink>.svg`)        |

Read the model file for the format before you write anything, every time. If it is missing, ask the person to download it (the "View Markdown" button on the template page) and stop; don't rebuild the model from memory or from an old Azion file. Each model starts with its `last_updated` date: when the person says the page changed, ask for a fresh copy.

## Workflow

1. **Settle the brief.** Format, purpose, audience, language, owner and date. For a document, the kind (proposal, report, letterhead, administrative). Ask for what the request does not say.
2. **Read the model** for the format, and the writing style.
3. **Build the frame before the content.** Theme slots and fonts, then every named style (paragraph styles, cell styles, slide layouts), then the cover, header and footer or the About sheet. Use the names the model gives, exactly.
4. **Write the content into the frame.** Every text takes a named style; every color comes from the theme; every chart takes the series order of its format. Never format one paragraph, cell or shape by hand.
5. **Place the logo** from the logo files, in the lockup, ink and size the model gives for that place.
6. **Check.** Render the file (slides and pages to images or PDF; a workbook opened and recalculated), look at every slide, page or sheet, and run the "Before you share" list of the model. Fix what fails, then check again.
7. **Report** what you made, the file name, and any field you left for its owner (a legal line, a document code, a classification).

## Don't

- Don't start from an old Azion deck, document or workbook, or copy a color, font or logo out of one.
- Don't use a font other than Rubik and Roboto Mono, or a color outside the model's theme.
- Don't set a sentence in orange, or use red, yellow or green to decorate.
- Don't use the extended "technologies" lockup in a deck, a document or a workbook: every file carries the default "Azion" wordmark.
- Don't make up a legal line, an address, a tax ID, a document code, a customer quote or a figure.
- Don't ship a file you have not rendered and looked at.
