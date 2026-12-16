# E13, the page builder check: what it would check

Status: proposal for the owner (lane F, 2026-12-16). Nothing is built.

## Why there is no check yet

E13 is named once, in round 2 of the site request (R2-OQ5): "the product-page builder check". No
spec, issue or note in the repo says what it checks, and run R4 left it out for that reason
(R4-ST-10). Building it without a spec would break `no-invention`. This page writes down a spec for
the owner to approve, change or drop.

## What already checks a page today

| Check                                                               | Where                                    | When                         |
| ------------------------------------------------------------------- | ---------------------------------------- | ---------------------------- |
| An `_id` no section is registered as                                | `SitePage` (`resolveSection`) warns once | in the browser, dev only     |
| A scene no component is registered as                               | `SitePage` warns once                    | in the browser, dev only     |
| A chart, diagram or content scene on a textured band                | `texture-backdrop` engine over page JSON | write time and CI            |
| Sample hosts, invented brands, regional formats in a block's sample | `example-data` engine                    | write time and CI            |
| A built page's roles, names and actions                             | `azion-ui page`, MCP `check_page`        | on demand, on a running page |

Nothing checks the page JSON itself before it reaches a browser: a misspelled prop, a value outside
a section's union or a missing required prop renders a broken band with no error.

## Proposed check

`azion-ui check <page>.json` (the CLI check, given a page file) and the MCP tool `validate_page`, one engine, reading the
section contracts from `catalog.json`. For a page `{ hero, sections }`:

1. Every entry is `{ _id, props }`, and `_id` is a registered section (the `sitePageSections` keys,
   or a legacy id `SitePage` still translates, reported as a rename).
2. Every key of `props` is a prop of that section's spec; an unknown key fails, with the closest
   prop name as a hint.
3. A prop typed as a union (`variant`, `align`, `columns`) holds one of its values.
4. A required prop is present, and a required text prop is not empty.
5. A `scene.component` is a registered scene, and a content scene sits on a band without a texture
   (the `texture-backdrop` engine, called from here).
6. Links are absolute or root-relative; `#` alone fails (the `dead-link` case of `example-data`).
7. One `h1`: exactly one hero entry, and no section in `sections` set to render an `h1`.

It reports every finding with the JSON path (`sections[3].props.variant`) and exits non-zero on
any. The page blocks (`page/page-*`) run it over their `sample.ts` in their test.

## Questions for the owner

- Is this the E13 you meant, or was it a check inside the site's own builder (the CMS)? If the
  latter, it lives in the site repo and this page only lists the contract the site can reuse.
- CLI and MCP both, or MCP only?
