# Contributing to `@aziontech/icons`

How to draw, check, build and release the icons. The naming rules are in the
[README](README.md#how-the-icons-are-organised); how a colour logo becomes CSS and inline SVG is in
[`docs/COLORED_ICONS_FLOW.md`](docs/COLORED_ICONS_FLOW.md). To add an icon, follow
[`contributing/commands/icons-add.md`](../../contributing/commands/icons-add.md).

---

## Designing

### Drawing Icons

Use the [Figma template file to draw](https://www.figma.com/design/aerxJReCkLz3x3z29IERE9/Azion-Icons?node-id=937-361) and turn new icons available in [Icon Library](https://www.figma.com/design/aerxJReCkLz3x3z29IERE9/Azion-Icons?node-id=933-65) across design files in Figma.

<img width="192" height="192" alt="image" src="https://github.com/user-attachments/assets/6616ec55-a7eb-4517-8dd4-de0593d549d6" />

Follow these rules when drawing icons:

- Size: 90 × 90 px
- Stroke: 6pt
- Grid: 4px
- Grid 2: 2px
- Color: #000000 or text-color
- Layer name: Vector

After the icon is finished move to the Library page, put in the right category in 14x14px size and organize the layers as in this sample:

<img width="422" height="303" alt="image" src="https://github.com/user-attachments/assets/e4d9feb1-4c6b-411c-b86b-afff689f9561" />

_Always use the Union feature to convert strokes into a unified path._

### Preparing SVG files for export

To ensure compatibility with our icon font pipeline (fantasticon + validation script), all SVGs must be properly cleaned and normalized before being added to src/svg-raw/.

We recommend using the Figma [SVG Export plugin](https://www.figma.com/community/plugin/814345141907543603/svg-export) with the linked preset (Icons Library) to automatically prepare icons according to our standards.

Preset reference file: [`presets/svg-export.json`](presets/svg-export.json)

- Convert all shapes to `<path>`
- Remove unnecessary metadata and attributes
- Merge paths when possible
- Remove strokes
- Normalize fills
- Minify + optimize path data (multipass)
- Convert `black` to `currentColor`
- Remove hard-coded fills and strokes

### Checking the SVG

Your SVG should look like this in code:

```
<svg width="14" height="14" fill="currentColor">
  <path d="M6.882.032a.581.581 0 0 1 .35.036l6.4 2.8a.58.58 0 0 1 .348.532v7.2a.58.58 0 0 1-.348.531l-6.4 2.8a.58.58 0 0 1-.464 0l-6.4-2.8A.58.58 0 0 1 .02 10.6V3.4a.58.58 0 0 1 .348-.532l6.4-2.8.114-.036ZM1.18 10.22l5.24 2.293V6.579L1.18 4.286v5.934Zm6.4-3.64v5.932l5.24-2.292V4.286L7.58 6.58ZM2.047 3.4 7 5.566 11.953 3.4 7 1.233 2.046 3.4Z"/>
</svg>
```

---

## Development

### Project structure

```
@aziontech/icons/
├── dist/                     # npm publishable output (gitignored)
│   ├── azionicons.css
│   ├── azionicons-color.css  # colour .az-color.az-<name> rules (background-image)
│   ├── azionicons-color-utilities.css  # the same logos as Tailwind v4 utilities
│   ├── azionicons.woff2
│   ├── index.css
│   ├── catalog.json          # font icons with group, category and description
│   ├── color-catalog.json    # colour icons as inline SVG (az-color az-<name>)
│   ├── icons.json            # copy of src/icons.json (@aziontech/icons/manifest)
│   └── ICONS.md              # copy of docs/ICONS.md
├── docs/
│   └── ICONS.md              # grouped icon reference, generated from src/icons.json
├── src/
│   ├── icons.json            # one documented entry per icon (source of truth)
│   └── svg-raw/
│       ├── az/               # monochrome SVG sources (→ font)
│       └── az-color/         # colour logos (inline SVG, NOT fonted)
├── scripts/
│   ├── build-icons.mjs       # Build orchestrator: validate → fonts → docs → catalogs
│   ├── build-woff2.mjs       # Font generation via fantasticon
│   ├── build-catalog.mjs     # Generates dist/catalog.json
│   ├── build-color-catalog.mjs # Generates dist/color-catalog.json (colour SVGs)
│   ├── build-color-css.mjs   # Generates dist/azionicons-color.css and -utilities.css (colour classes)
│   ├── build-docs.mjs        # Generates docs/ICONS.md from src/icons.json
│   ├── check-manifest.mjs    # Fails when an icon has no entry or breaks a naming rule
│   ├── check-svg.mjs         # SVG validation script
│   └── lib/                  # icons-manifest.mjs (reads src/icons.json), icon-keywords.mjs
├── fantasticon.config.mjs    # Font generation configuration
├── templates/
│   └── css.hbs               # Handlebars CSS template for generated font files
└── jsconfig.json             # JS/TS path aliases (@/ → src/)
```

### Build pipeline (`build`)

The [`scripts/build-icons.mjs`](scripts/build-icons.mjs) orchestrator runs these steps:

1. **Validate SVGs and the manifest** — runs `scripts/check-svg.mjs` and `scripts/check-manifest.mjs` (blocks on errors)
2. **Clean `dist/`** — removes and recreates the output directory
3. **Generate fonts** — runs `scripts/build-woff2.mjs` (fantasticon for `az`; the colored `az-color` folder is not a font input)
4. **Create `index.css` and the docs** — barrel file importing `azionicons.css` (the colour logos are opt-in, see [Usage](README.md#usage)); writes `docs/ICONS.md` and copies it and `src/icons.json` into `dist/`
5. **Generate catalogs & colored CSS** — `dist/catalog.json` (font icons, via `build-catalog.mjs`), `dist/color-catalog.json` (colored SVGs, via `build-color-catalog.mjs`), and `dist/azionicons-color.css` + `dist/azionicons-color-utilities.css` (colored `.az-color.az-<name>` rules and their Tailwind utilities, via `build-color-css.mjs`)

### Publishing

Releases run through release-please: merging the release pull request tags the version, and
`.github/workflows/publish-icons.yml` builds and publishes the package. Never publish by hand.
`package.json#files` limits the tarball to `dist/`, `LICENSE` and `README.md`, so the SVG sources, the
build scripts and fantasticon's `tmp/` logs never ship, and fantasticon is a dev dependency: installing
`@aziontech/icons` adds no other package.

```bash
# Build the package, from the repository root
pnpm build:icons

# Preview the package contents
pnpm --filter @aziontech/icons pack:dry
```

---

## Tech stack

| Tool                                                   | Purpose                          |
| ------------------------------------------------------ | -------------------------------- |
| [fantasticon](https://github.com/tancredi/fantasticon) | SVG → woff2 icon font generation |
| [ESLint](https://eslint.org/)                          | Linting                          |
| [Oxfmt](https://oxc.rs/docs/guide/usage/formatter)     | Code formatting                  |
