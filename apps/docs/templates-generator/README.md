# Office templates generator

This folder builds every Azion deck, document and workbook. It is the code behind the models in Marketing › Slide decks, Documents and Spreadsheets (`apps/docs/content/templates/`): each value on those pages, such as the theme, the named styles, the layouts, the header with the logo and the tables, is already written here as Python.

**To make a new `.pptx`, `.docx` or `.xlsx` file, start from this generator.** Write your content with its helpers. Don't build the file from scratch, and don't start from an old Azion file. A file built from scratch drifts from the model, because Office applications and libraries fill every gap with their own defaults (Calibri, theme fonts, auto-fit tables, Office colors). The helpers here already override each of those defaults.

## Set up

```sh
cd apps/docs/templates-generator
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
```

To render the files you make (needs Docker):

```sh
docker build -t azion-office-render -f Dockerfile.render .
```

## What is here

| File            | Builds                     | Use it for                                                                                                                                                                                                                                                                                                                      |
| --------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand.py`      | Nothing on its own         | The colors, fonts and logo files every script reads. Change a value here only when the model page changes.                                                                                                                                                                                                                      |
| `make_deck.py`  | A 12-slide sample deck     | Decks. One function per layout of the twelve: `cover`, `agenda`, `section`, `title_body`, `two_columns`, `statement`, `big_numbers`, `product_visual`, `chart`, `table`, `quote`, `closing`. Lower-level helpers: `new_slide`, `title_zone`, `text`, `rect`, `footer`.                                                          |
| `make_docs.py`  | Proposal, contract, policy | Documents of every family. `brand_styles` and `legal_styles` set the theme and the named styles, `page_header` and `page_footer` set the frame, and `table`, `control_grid` and `clause` add content. The `proposal()`, `contract()` and `policy()` functions are the models of a commercial, a legal and a corporate document. |
| `make_sheet.py` | A pricing workbook         | Workbooks: `named_styles`, the `about` sheet, a data table, a summary with a chart, the drop-down lists and `print_setup`.                                                                                                                                                                                                      |
| `render.sh`     | PDF and PNG per page       | Looking at what you made, in LibreOffice with Rubik and Roboto Mono from the repository's `assets/fonts`.                                                                                                                                                                                                                       |
| `sheet.py`      | One contact sheet          | Seeing every page or slide of a file in one image.                                                                                                                                                                                                                                                                              |
| `assets/`       | -                          | The default "Azion" wordmark (every file) and the tagline lockup (the closing slide), as PNG, because Office files can't hold SVG reliably.                                                                                                                                                                                     |

## Make a new file

1. Read the model page for the format (`apps/docs/content/templates/<format>.md`) and Brand › Writing style.
2. Write a new script in this folder, for example `make_acme_proposal.py`. Import the helpers (`import brand as b`, `from make_docs import *`, or `import make_deck as d`) and copy the sample function closest to what you need (`proposal()`, `contract()`, `policy()`, the deck's `main()`, the workbook's `main()`). For a deck, set `d.DECK` and `d.CLASSIFICATION` first: every footer reads them.
3. Replace only the content: the words, the rows, the figures, the file name. Keep the calls that set the theme, the styles, the header, the footer and the logo. When a slide or a page needs something no helper does, add a helper and build it from `brand.py` values.
4. Run it and render the result:

   ```sh
   python make_acme_proposal.py
   ./render.sh azion-proposal-acme-2026-01-07.docx
   python sheet.py azion-proposal-acme-2026-01-07 4
   ```

5. Look at every page in `preview/` and run the model's "Before you share" list. Fix what overflows, then render again.
6. Hand over the file from `out/`. Keep one-off scripts and the files they make out of the repository. `out/` and `preview/` are ignored, and a script with a customer's content doesn't belong here.

For Google Slides, Docs or Sheets, build the Office file here and import it (File › Import). Then check the fonts and the logo in Google's view.

## Change the generator

When a model page changes, change the helper that holds that value in the same commit. Then run all three samples and look at them:

```sh
python make_deck.py && python make_docs.py && python make_sheet.py
./render.sh $(ls out)
```

The samples use made-up data (Acme, example.com). Keep it that way.
