# Site pages (Web Design Guide): Copy and labels

> Part of [Site pages (Web Design Guide)](../site-pages.md).

## SD-03 · Section copy is frozen until someone asks

No title, description, eyebrow, label or quote changes unless the person asked for that change to that section, in this session.

- **Don't:** asked for another layout of the Cache hero, the agent also rewrites its description.
- **Do:** the layout changes and the description stays; if it no longer fits, the agent says so and waits.

**Why:** copy carries reviewed facts, voice and translations in three languages; a silent edit breaks all three.

## SD-04 · Action labels come from the Azion UI list

The page actions use these labels, exactly as written (the sections ship no label of their own):

| Action | Label | Goes to |
| --- | --- | --- |
| Hero primary | `Start for free` | the console sign-up |
| Hero secondary, and any band's single link to the docs | `Docs` | the docs page of that product or Use Case |
| Hero secondary on a Solution page; the closing band's contact | `Talk to sales` | the contact page of that language |
| Hero primary of a product not generally available, or without docs | `Talk to sales` | the contact page; no docs link on the page |

`Docs` stays `Docs` in every language; the other labels are translated with `translate-content`. Any other label (a card's link, a band's secondary action) comes from `azion-brand-voice`. No phone numbers.

- **Don't:** `Start free`, `Start for Free`, `Talk to a specialist`, or two primary actions in one hero.
- **Do:** `primaryAction: { label: 'Start for free', href }`, `secondaryAction: { label: 'Docs', href }`.

**Why:** the same action has the same name everywhere, and conversion data stays comparable.

**Exceptions:** navigation labels in the site header and footer.

## SD-16 · Marketing facts come from the knowledge base

Positioning, claims, metrics, use cases, personas and proof are read from `azion-kb` before any copy is drafted.

- **Don't:** a performance figure no knowledge-base file holds; a quote from a customer with no case study.
- **Do:** every claim in the brief carries its knowledge-base path; a slot with no source is left out and listed.

**Why:** a page is a public claim, and the knowledge base holds the claims marketing stands behind. A product with no messaging there gets it written by marketing before the page is built.

## SD-17 · Product names and terms follow the knowledge base

Product names and terms follow the two `azion-kb` files listed under Where the content comes from. No deprecated name, no forbidden term.

- **Don't:** "edge application", "edge firewall", "edge location".
- **Do:** "Applications", "Firewall", "data center".

**Why:** a deprecated product name on the site contradicts the console and the docs.

## SD-24 · Copy fits its rendered line budget

Copy is measured in rendered lines at 1280 × 800 on the English page:

| Page | Field | Lines |
| --- | --- | --- |
| Every | hero headline / subheadline | 1–2 / 1–2 |
| Product | highlight title / description | 1–2 / 2–4 |
| Product | feature and integration description | 1–4 |
| Solution | capability title / description | ≤ 2 / 2–5 |
| Solution | band title / description | ≤ 2 / 2–3 |
| Solution | template description (at 1024) | ≤ 2 |

The hero subheadline (the `description` under the headline) never holds three lines at 1280 and 1440 px: up to 160 characters on the 752 px copy column (`center`, `center-band`, `compact-band`, `copy-on-top-art`), 190 on 876 px (`titleLength: 'long'`), 220 in `title-band` and 110 in `copy-beside-art`, measured in `text-body-lg` the same way as SD-07.

- **Don't:** a highlight description of six lines, or of one that leaves the card half empty; a hero subheadline of 200 characters on three lines.
- **Do:** copy cut or extended to its budget; the report lists any field the person keeps outside it.

**Why:** equal line counts keep cards in a row the same height.

**Exceptions:** pt-BR and es may run one line longer, except the hero headline and subheadline; phone widths are reported, never failed.

## SD-25 · A section prop holds plain text, never markdown

A section renders its props as text. Emphasis is the hero's `titleHighlight`; a link is an action.

- **Don't:** `description: 'Run **anywhere** with [Functions](https://example.com)'`.
- **Do:** `description: 'Run anywhere with Functions'`, and the link as the band's `primaryAction`.

**Why:** the asterisks and brackets render literally on the page and in its translations.
