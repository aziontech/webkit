# Site pages (Web Design Guide): Copy and labels

> Part of [Site pages (Web Design Guide)](../site-pages.md).

## SD-03 · Section copy is frozen until someone asks

No title, description, eyebrow, label or quote changes unless the person asked for that change, to that section, in this session.

- **Don't:** asked to switch the Cache hero to another layout, the agent also rewrites its description to fit.
- **Do:** the layout changes and the description stays; if the copy no longer fits, the agent says so and waits.

**Why:** copy carries reviewed facts, voice and translations in three languages. A silent edit breaks all three without anyone deciding it.

**Exceptions:** none.

## SD-04 · Action labels come from the Azion UI list

The page actions use these labels, exactly as written (Azion UI owns this list; the sections ship no label of their own):

| Action | Label | Goes to |
| --- | --- | --- |
| Hero primary | `Start for free` | the console sign-up |
| Hero secondary, and any band's single link to the docs | `Docs` | the docs page of that product or Use Case |
| Hero secondary on a Solution page; the closing band's contact | `Talk to sales` | the contact page of that language |
| Hero primary of a product not generally available, or without docs | `Talk to sales` | the contact page; no docs link on the page |

`Docs` stays `Docs` in every language; the other labels are translated with `translate-content`. Any other label (a card's link, a band's secondary action) comes from `azion-brand-voice`. One primary and one outlined action per hero; no phone numbers.

- **Don't:** `Start free`, `Start for Free`, `Talk to a specialist`, or two primary actions in one hero.
- **Do:** `primaryAction: { label: 'Start for free', href }`, `secondaryAction: { label: 'Docs', href }`.

**Why:** one lexicon tells the visitor the same action has the same name everywhere and keeps conversion data comparable.

**Exceptions:** navigation labels in the site header and footer.

## SD-16 · Marketing facts come from the knowledge base

Positioning, claims, metrics, use cases, personas and proof are read from `azion-kb` before any copy is drafted. A slot with no source stays out of the page and goes into the report.

- **Don't:** a hero states a performance figure no knowledge-base file holds; a quote band names a customer with no case study behind it.
- **Do:** every claim in the brief carries its knowledge-base path; a slot with no source is left out and listed.

**Why:** a page is a public claim. The knowledge base is where marketing keeps the claims it stands behind.

**Exceptions:** none. A product with no messaging in the knowledge base gets it written by marketing before the page is built.

## SD-17 · Product names and terms follow the knowledge base

Product names follow `company-definitions/product-naming.md` and terms follow `brand-guidelines/terminology.md`, both in `azion-kb`. No deprecated name, no forbidden term.

- **Don't:** "edge application", "edge firewall", "edge location".
- **Do:** "Applications", "Firewall", "data center".

**Why:** a product name is part of the product; a deprecated one on the site contradicts the console and the docs.

**Exceptions:** none.

## SD-24 · Copy fits its rendered line budget

Copy is measured in rendered lines at 1280 × 800 on the English page, next to SD-07:

| Page | Field | Lines |
| --- | --- | --- |
| Every | hero headline / subheadline | 1–2 / 1–2 |
| Product | headline / subheadline | 1–2 / 1–2 |
| Product | highlight title / description | 1–2 / 2–4 |
| Product | feature and integration description | 1–4 |
| Solution | headline / subheadline | ≤ 2 / ≤ 2 |
| Solution | capability title / description | ≤ 2 / 2–5 |
| Solution | band title / description | ≤ 2 / 2–3 |
| Solution | template description (at 1024) | ≤ 2 |

The hero subheadline (the `description` under the headline) holds at most two lines on every page type, never three, at 1280 and 1440 px: up to 160 characters on the 752 px copy column (`center`, `center-band`, `compact-band`, `copy-on-top-art`), 190 on 876 px (`titleLength: 'long'`), 220 in `title-band` and 110 in `copy-beside-art` (`text-body-lg`, about 3,800 descriptions measured the same way as SD-07).

- **Don't:** a highlight description that runs to six lines, or one line that leaves the card half empty; a hero subheadline of 200 characters that wraps to a third line.
- **Do:** the copy is cut or extended within the budget, and the report lists any field the person keeps outside it.

**Why:** equal line counts keep cards in a row the same height and the page's rhythm even.

**Exceptions:** pt-BR and es may run one line longer, except the hero headline and subheadline, which hold two lines in every language; phone widths are reported, never failed.

## SD-25 · A section prop holds plain text, never markdown

A section renders its props as text. Emphasis is the hero's `titleHighlight`; a link is an action.

- **Don't:** `description: 'Run **anywhere** with [Functions](https://example.com)'`.
- **Do:** `description: 'Run anywhere with Functions'`, and the link as the band's `primaryAction`.

**Why:** the asterisks and brackets render literally on the page and in its translations.

**Exceptions:** none.
