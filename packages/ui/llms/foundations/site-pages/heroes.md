# Site pages (Web Design Guide): Heroes

> Part of [Site pages (Web Design Guide)](../site-pages.md).

A hero is one of two families. A **band hero** is a ruled strip at the top of the column: `hero-section` `variant` `title-band`, `center-band` and `compact-band`. A **screen hero** fills the first screen: `center`, `copy-beside-art`, `copy-on-top-art` and `pixel-floor`. Which variant each page type opens with is the matrix in `hero-section`'s When to use. Every hero carries one primary action followed by one outlined action (`primaryAction`, `secondaryAction`), labelled from SD-04.

## SD-05 · A band hero is followed by no gap

After a band hero, the first column section opens on the hero's bottom rule: its `SitePage` entry takes `gap: 'none'`.

- **Don't:** a `title-band` hero, a hatched `Spacer`, then the first section.
- **Do:** `{ _id: 'capability-grid-section', gap: 'none', props }` as the first entry of `sections` under a `title-band` hero.

**Why:** a band hero is already a ruled strip of the column; a gap under it cuts the opening off from the content it introduces.

**Exceptions:** the Blog: its `title-band` hero (`size: 'medium'`) is followed by a small gap (`gap: 'small'`). A screen hero may be followed by a gap.

## SD-06 · The client marquee belongs to the screen hero

The client marquee (`marqueeMarks`) appears only on the `center` screen hero, and only on Home and the product index page. No band hero carries one.

- **Don't:** a Support page opens with a `center-band` hero carrying a strip of client logos; a product page opens on `center` with the marquee.
- **Do:** the Support page keeps `center-band` and drops the strip; the product page opens on `title-band` with `marqueeMarks` left empty.

**Why:** a band hero is a compact strip; the marquee needs the first screen to read as proof, not decoration.

**Exceptions:** none.

## SD-07 · A hero headline holds two lines, never three

At 1280 and 1440 px every hero headline renders in one or two lines, never three. A headline of a few words (up to about 20 characters) may sit on one line; any longer one breaks into two balanced lines. `titleLength` matches the copy: `short` (the default) for up to 45 characters, set on a measure derived from the headline's length so it breaks into two even lines; `long` for 46 to 55 characters, set on the whole copy column. A headline that does not fit its layout's budget is rewritten, never left to wrap. Count the string as it renders (the highlight, a space and the title), in each locale.

| Layout | Copy column | `short` | `long` |
| --- | --- | --- | --- |
| `center`, `center-band`, `compact-band` | 752 px (876 long) | ≤ 45 | 46 to 55 |
| `title-band` | 1024 px | ≤ 65 | ≤ 65 |
| `copy-on-top-art` (ignores the length) | 752 px | ≤ 45 | ≤ 45 |
| `copy-beside-art` (ignores the length) | 524 px | ≤ 28 | ≤ 28 |

The budgets are measured, not estimated: `text-heading-3xl` (56 px Rubik) in Chromium, about 13,000 headlines of random product vocabulary, half of them opening on a `titleHighlight`, rendered at both widths. None ran to three lines within its budget; the first three-line render came at 49 characters on the 752 px column, 58 on 876 px, 70 on 1024 px and 30 beside the art.

- **Don't:** a 65-character headline left `short` in a `center` hero, past both budgets, so it runs to three lines; a 30-character headline set `long`, so it runs on one line.
- **Do:** the headline is cut to its layout's budget and `titleLength` matches it; the rendered headline holds two lines (one for a few words), and its description holds two lines (SD-24).

**Why:** a two-line headline keeps every opening on the same rhythm and leaves the first screen for the sentence and the actions; a third line pushes them below the fold on a laptop.

**Exceptions:** the count is measured at desktop widths (1280 and 1440 px). At phone widths most headlines wrap further; the count is reported there, never failed.

## SD-09 · Every hero has an eyebrow with the `//` prefix

Every hero carries an `eyebrow`, and the hero draws it with its `//` prefix. On a product page the eyebrow is the product's name as the site menu writes it.

- **Don't:** a hero with no eyebrow, or an eyebrow that types its own `//` into the string.
- **Do:** `eyebrow: 'Cache'`, which the hero renders as `// Cache`.

**Why:** the eyebrow places the page in the site before the headline is read, and the prefix is part of the site's typographic signature.

**Exceptions:** none. Section eyebrows are SD-10.
