# Brand mark sources

Where each third-party mark in Azion UI comes from, under which terms it ships, and the marks we
asked for but did not add. One row per file. A new third-party mark lands with its row here: the
source URL, the licence or usage line quoted from the owner, and the date it was fetched. This
register stays in the repository: the npm packages ship the short form, `THIRD_PARTY_NOTICES.md` in
`packages/ui` and `packages/icons`, and a mark under Shipped has a row there too.

Files are taken as published. The only changes allowed are SVG optimization and, for a
monochrome glyph in `@aziontech/icons`, `fill="currentColor"`. A colour logo in `@aziontech/icons`
(`az-color`) may also take the brand's symbol out of its published lockup and scale it uniformly
onto the 14×14 canvas, with a black ink part turned into `currentColor` so it follows the theme
(R3-LOGO-2); the path data is the source's, moved and scaled, never redrawn.

## Shipped

### Datadog — `frameworks/datadog-symbol-color.svg`

- **Source:** Datadog press kit, https://www.datadoghq.com/about/resources/ →
  https://corp.dd-static.net/zip/Logo_Assets.zip, file
  `Logo Assets/DD Vector Logos/Icon/SVG/dd_icon_rgb.svg`.
- **Fetched:** 2026-11-12. The file in this folder is byte-identical to the press-kit file.
- **Terms (datadoghq.com/about/resources):** "Please don't invert the colors of the logo or modify
  the logo in the other ways outlined below." … "Don't modify color of logo" … "Don't contain logo
  in a box" … "Don't outline logo". The page publishes the files with no permission requirement.
- **Use:** the purple file as is, on light backgrounds. Do not recolour it.

## Brand marks with the owner's consent

Owner decision of 2026-12-10: Azion has the consent of Splunk, Google, Amazon Web Services, the Rust
Foundation and Datadog; consent confirmed by the owner 2026-12-10 (F12-ZC-2). Each mark is a
`src/assets/logos/marks/<name>.vue` entry of `brandMarks`, under the name its text wordmark had
(A15), so call sites did not change. Fetched 2026-12-10. The path data is the source's, never
redrawn; the only changes are SVG optimization, the fill moved to `currentColor` so the mark takes
the row's ink (all but Datadog), and a `viewBox` cropped to the drawing where the source has a
padded canvas.

### Splunk — `marks/splunk.vue` (`splunk`)

- **Source:** Splunk media kit, https://www.splunk.com/en_us/newsroom/media-kit.html → Splunk Logos,
  https://www.splunk.com/content/dam/splunk-conf/2026/media-kit/splunk-logos.zip, file
  `Splunk Logo, Black/logo_splunk-by-cisco_rgb_k.svg` (the "splunk> by cisco" lockup).
- **Terms:** consent confirmed by the owner 2026-12-10.

### Google BigQuery — `marks/bigquery.vue` (`bigquery`)

- **Source:** Google Cloud icons, https://cloud.google.com/icons → core products,
  https://services.google.com/fh/files/misc/core-products-icons.zip, file
  `Unique Icons/BigQuery/SVG/BigQuery-512-color.svg`.
- **Changes:** the four colour fills become one `currentColor` ink; the empty bounding box is left out.
- **Terms:** consent confirmed by the owner 2026-12-10.

### Amazon S3 — `marks/amazon-s3.vue` (`amazon-s3`)

- **Source:** AWS Architecture Icons, https://aws.amazon.com/architecture/icons/ → Icon package
  (07/31/2026), file
  `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_Amazon-Simple-Storage-Service_64.svg`.
- **Changes:** the service glyph only, in `currentColor`; the green category tile is left out, so a
  one-ink row does not draw a solid square.
- **Terms:** consent confirmed by the owner 2026-12-10.

### Amazon Kinesis — `marks/amazon-kinesis.vue` (`amazon-kinesis`)

- **Source:** the same AWS icon package, file
  `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-Kinesis_64.svg`.
- **Changes:** as Amazon S3: the glyph without its purple tile, in `currentColor`.
- **Terms:** consent confirmed by the owner 2026-12-10.

### Rust — `marks/rust.vue` (`rust`)

- **Source:** the Rust logo the Rust Foundation's trademark policy covers
  (https://rustfoundation.org/policy/rust-trademark-policy/), from the Rust project's artwork
  repository, https://github.com/rust-lang/rust-artwork, file `logo/rust-logo-single-path.svg`.
- **Terms:** the artwork is CC-BY (credit: the Rust Foundation and the Rust project); trademark use
  consent confirmed by the owner 2026-12-10.

### Datadog — `marks/datadog.vue` (`datadog`)

- **Source:** the Datadog press kit above, files
  `Logo Assets/DD Vector Logos/Horizontal/SVG/dd_logo_h_rgb.svg` (purple) and
  `dd_logo_h_white.svg` (white).
- **Changes:** none to either artwork. The mark carries both and shows one by colour scheme, with
  `fill: light-dark(…)`: the purple file on a light theme, Datadog's own white file on a dark one.
  It never takes the row's ink, because Datadog forbids recolouring (F12-ZC-5).
- **Terms:** consent confirmed by the owner 2026-12-10.

### Nitro — `@aziontech/icons`, `packages/icons/src/svg-raw/az/az-nitro.svg` (`az az-nitro`)

- **Source:** the Nitro repository's own icon,
  https://raw.githubusercontent.com/nitrojs/nitro/main/docs/.docs/public/icon.svg (last changed in
  commit `f62ba45fa5421d597c6a9c50b8735f8f1a9bb0e1`). Nitro is not in Simple Icons and publishes
  no brand kit or trademark policy.
- **Fetched:** 2026-11-12.
- **Licence:** MIT, https://github.com/nitrojs/nitro/blob/main/LICENSE — "Copyright (c) Pooya
  Parsa <pooya@pi0.io> and Nitro contributors. Permission is hereby granted, free of charge, to
  any person obtaining a copy of this software … to use, copy, modify, merge, publish,
  distribute, sublicense, and/or sell copies of the Software … The above copyright notice and
  this permission notice shall be included in all copies or substantial portions of the
  Software." The notice ships in the `@aziontech/icons` `THIRD_PARTY_NOTICES.md`.
- **Changes:** the glyph is the source's mark path, coordinates unchanged, filled with
  `currentColor`. The source's gradient, its blurred glow layer (a mask and a filter) and the
  clip rectangle are dropped, because a font glyph holds one solid colour. The circle and the
  bolt wind in opposite directions, so the bolt stays a hole under the font's nonzero fill.
- **Not used:** the copy on unjs.io — that site is "licensed under CC BY-NC-SA 4.0", which bars
  commercial use.

### Stencil — `@aziontech/icons`, `packages/icons/src/svg-raw/az/az-stencil.svg` (`az az-stencil`)

- **Source:** Simple Icons `stencil`,
  https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/stencil.svg (24×24),
  whose recorded source is Ionic's own Ionicons, https://ionic.io/ionicons. The path is the
  Ionicons `logo-stencil.svg`
  (https://raw.githubusercontent.com/ionic-team/ionicons/main/src/svg/logo-stencil.svg, 512×512)
  scaled by 3/64. Ionic owns Stencil.
- **Fetched:** 2026-11-12.
- **Licence:** Ionicons, https://github.com/ionic-team/ionicons — "Use them wherever you see fit,
  personal or commercial. They are free to use and licensed under MIT." (LICENSE: "Copyright (c)
  2015-present Ionic (http://ionic.io/)"); "All brand icons are trademarks of their respective
  owners. The use of these trademarks does not indicate endorsement of the trademark holder by
  Ionic, nor vice versa." Simple Icons
  (https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md): "Simple Icons is
  released under CC0 - though that doesn't mean to imply that all icons within the project are
  also CC0."
- **Changes:** `fill="currentColor"` only.

### Devin — `@aziontech/icons`, `packages/icons/src/svg-raw/az-color/az-devin.svg` (`az-color az-devin`)

- **Source:** the Devin brand assets page, https://devin.ai/brand → "Devin · Symbol · SVG",
  https://devin.ai/assets/brand/logos/devin/Devin_Symbol.svg (71×80). Devin Desktop (formerly
  Windsurf) is one of the coding agents in `AgentSetupCard` and the `shell-docs` agent guide.
- **Fetched:** 2026-12-09.
- **Terms (devin.ai/brand):** "The official logos and motion assets for Devin and Cognition. Ready
  for whatever you're making." The page publishes the files for download with no permission
  requirement and no further usage rules.
- **Changes:** the one path, scaled by 0.175 and centred on the 14×14 canvas; its `#0D0D09` ink is
  `currentColor` (R3-LOGO-2), so it turns light in the dark theme.

### Vendors with Azion's consent — `@aziontech/icons` colour logos

**Consent:** owner decision of 2026-12-04 (R3-LOGO-1): Azion has the consent of DataDome,
Radware, Axur, IPQualityScore and ButterCMS to show their logos for their Marketplace
integrations. None of them publishes usage terms; the consent is the licence. Each file is the
vendor's own vector from its own public site, fetched on 2026-12-04, with nothing else from the
source (no scripts, `foreignObject`, external references or embedded bitmaps; there were none in the
parts used). Each mark is drawn edge to edge on the 14×14 canvas, centred on its short side.

#### DataDome — `packages/icons/src/svg-raw/az-color/az-datadome.svg` (`az-color az-datadome`)

- **Source:** DataDome's favicon on its own asset host,
  https://static.datadome.co/common/Logo-2024/SVG/Favicon/DataDome-Favicon-Dark.svg (1000×1000;
  the PNG of the same file is the favicon of https://app.datadome.co/). datadome.co itself refuses
  automated requests.
- **Changes:** scaled by 0.014. The tile `rect` (`rx="150"`) is written as the equivalent rounded
  path; the clip rectangle, which only trims 0.07 units off the mark, is dropped.

#### Radware — `packages/icons/src/svg-raw/az-color/az-radware.svg` (`az-color az-radware`)

- **Source:** the header logo of https://www.radware.com/,
  https://www.radware.com/RadwareSite/MediaLibraries/Images/logo.svg (566.12×165.41).
- **Changes:** the eight dots of the symbol only (the wordmark and the white background `rect`
  are left out), scaled by 0.1432. The black dot is `currentColor`, so it turns light in the dark
  theme; the grey, red, orange and green dots keep the file's colours.

#### Axur — `packages/icons/src/svg-raw/az-color/az-axur.svg` (`az-color az-axur`)

- **Source:** the header logo of https://www.axur.com/,
  https://cdn.prod.website-files.com/686fc31bac575ba9d246a49d/69cc2a6939756d289fe5da93_a0c1f947fd063f09b7a732ea5bac9eae_LOGO_BLACK.svg
  (146×17). The three slashes are the symbol Axur uses on its own (its apple-touch icon).
- **Changes:** the three `#FF5824` slashes only (the wordmark and the "An Infoblox Company" line are
  left out), scaled by 0.5386. A wide mark, listed in `INTENTIONALLY_NON_SQUARE`.

#### IPQualityScore — `packages/icons/src/svg-raw/az-color/az-ipqualityscore.svg` (`az-color az-ipqualityscore`)

- **Source:** the flame on https://www.ipqualityscore.com/,
  https://www.ipqualityscore.com/templates/frontend/img/ipqs_flame.svg (15×17), the same flame as
  the header logo `templates/front-facing/img/logo.svg`.
- **Changes:** scaled by 0.8485.

#### ButterCMS — `packages/icons/src/svg-raw/az-color/az-buttercms.svg` (`az-color az-buttercms`)

- **Source:** the header logo of https://buttercms.com/ (`alt="ButterCMS Logo"`),
  https://cdn.buttercms.com/nDD3LeMXQxiR9aJRpRLE (an SVG, 146×25).
- **Changes:** the yellow tile and the blue butter block only (the wordmark is left out), scaled by
  0.6416. The favicon (https://cdn.buttercms.com/E9s0C9vETriyFGeiPn77) cuts the butter out of the
  tile instead; the header colours are used.

## Not added

Each needs a file Azion UI cannot fetch from a public source, or has no official vector. Checked on
2026-11-12; the brands that consented on 2026-12-10 moved to Shipped.

| Mark                              | Why not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Owner's terms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| G2 Leader / High Performer badges | Only the awardee may republish an earned badge, on its own website, with a backlink; redistributing badge files is not licensed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | "If Client has earned a G2 Badge, Client may republish the badge on Client's website, provided that such republication contains a backlink to the G2 page for Client's applicable product or service." "Except as expressly permitted herein, G2 grants no license or right to Client to republish, share, duplicate, abridge or otherwise modify any G2 Content." — https://legal.g2.com/g2-profile-free-service-description; businesses must not "Republish, in whole or in part, any G2 Badge (except 'Users Love Us' badges) without a license." — https://legal.g2.com/community-guidelines |
| Emscripten (`emscripten` preset)  | Rechecked 2026-12-04: Azion has the Emscripten team's consent (owner, 2026-12-04, R3-LOGO-1), but no vector mark exists. The official files (https://github.com/emscripten-core/emscripten/tree/main/media, `logo.svg`, `switch_logo.svg`, `powered_by_logo.svg`, `powered_by_logo_mini.svg`) are bitmaps wrapped in SVG (`<image>`, masks, filters), and so is the Wikimedia Commons copy (https://commons.wikimedia.org/wiki/File:Emscripten_logo.svg, 11 embedded images). Needs a vector logo from the Emscripten team; the `emscripten-starter` template keeps the `az az-microchip` glyph until then. | Code under MIT or NCSA; the repository states no terms for the logo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

G2 Leader and G2 High Performer are recognitions, not brand marks (F12-ZC-4). Their badge files are
in G2's vendor portal (my.G2, Marketing Content › G2 Badges), behind a signed-in account on a paid
plan since the Summer 2025 reports; no public press or badge kit carries them (checked 2026-12-10:
https://company.g2.com/brand-resources offers the G2 logo only). With no badge file in the kit,
`g2-leader` and `g2-high-performer` render as their names in plain text, from
`RECOGNITION_NAMES` in `src/assets/logos/recognitions/names.ts`. A badge file joins
`recognitions/` with a row under Shipped and an artwork entry in `recognitions/registry.ts`; call
sites do not change.

## Recognitions

Analyst firms, review sites and their badges (Forrester, Frost & Sullivan, Gartner, GigaOm, G2) are
the Recognitions group (F12-ZC-3): the files in `recognitions/` (formerly `analysts/`), indexed by
`recognitions/registry.ts` (`@aziontech/ui/assets/recognition-registry`). Like the client logos,
they are for the Azion team (Marketing › Recognitions) and stay out of the public Brand marks
gallery; their brand-mark names (`gigaom`, `forrester`, …) keep working wherever a component asks
for a mark.

## Clients

Zoop is an Azion client, not a partner or an integration (owner decision of 2026-12-10,
F12-ZC-1). Its logo is the client file `clients/zoop-extended-color.svg`
(`@aziontech/ui/assets/zoop-extended-color.svg`), listed in `clients/registry.ts` and used on the
azion.com customer pages; it has no brand-mark name.
