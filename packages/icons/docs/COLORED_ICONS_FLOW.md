# `@aziontech/icons` — build flow & the colored-icon implementation

> How SVG sources become the shipped `dist/`, why colored icons take a different path
> from monochrome ones, and precise answers to the three doubts:
> **(1) is there duplicated compilation? (2) how is the SVG used? (3) font-family or base64?**

---

## TL;DR — the three answers

| Question                                 | Answer                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Is it duplicated compilation?**        | The two colored steps aren't _redundant_ (they serve different consumption modes), **but the colored SVG payload is duplicated across two `dist` files** — `azionicons-color.css` and `color-catalog.json` both embed every colored SVG. Each script also re-reads `az-color/` from disk independently. The **monochrome** catalog embeds _no_ SVG (names only), so this duplication is unique to the colored path. |
| **How is the SVG used in the icon?**     | Two delivery modes. **(a) CSS class** — the SVG becomes a `background-image` data-URI on `.az-color.az-<name>`, sized to `1em`, used as `<i class="az-color az-google"></i>`. **(b) Inline SVG string** — `color-catalog.json` stores the raw `<svg>` markup, which a consumer injects into the DOM (e.g. `colored-icon.vue` via a render function + `innerHTML`).                                                  |
| **Compiled to `font-family` or base64?** | **Neither, for colored.** Colored icons are **percent-encoded (URL-encoded) UTF-8 SVG data-URIs** (`data:image/svg+xml,%3Csvg…`) — _not_ base64 — plus raw inline SVG in the catalog. **`font-family` is the _monochrome_ path only** (woff2 glyphs via `@font-face` + `content: '\fXXX'`).                                                                                                                         |

---

## Why two pipelines exist

A woff2 **font glyph is single-color** — it's painted with the surrounding `color`/`currentColor`. That's perfect for UI icons (`fill="currentColor"`) but impossible for a brand logo that carries its **own** palette (Angular's two reds + white, Astro's pink→purple gradient, etc.).

So the package splits by _colorability_:

|               | Monochrome (`az`)                             | Colored (`az-color`)                                                     |
| ------------- | --------------------------------------------- | ------------------------------------------------------------------------ |
| Source        | `src/svg-raw/az/`                             | `src/svg-raw/az-color/`                                                  |
| SVG fill      | `fill="currentColor"` (recolorable)           | `fill="#DA0B36"`, gradients, `fill="white"` (fixed palette)              |
| Compiler      | **fantasticon** → woff2 font                  | custom scripts → CSS data-URI + JSON                                     |
| Delivery      | `@font-face` glyph                            | `background-image` data-URI **+** inline SVG                             |
| CSS mechanism | `.az.az-x-brand::before { content: '\f101' }` | `.az-color.az-x-brand { background-image: url("data:image/svg+xml,…") }` |
| Recolorable?  | ✅ via `color`                                | ❌ keeps its own palette                                                 |
| Catalog       | `catalog.json` (name + class, **no SVG**)     | `color-catalog.json` (name + **inline SVG**)                             |

### Artwork for dark

A colored icon is one drawing for both themes, with two exceptions. An SVG with `currentColor` ink parts gets a black copy and a white copy. A brand with an official reversed logo keeps that drawing in `src/svg-dark/az-<name>.svg`, with the same name and view box as its file in `src/svg-raw/az-color/`; `build-color-css.mjs` shows it in dark and the brand colours in light. Use only the reversed logo the brand publishes, never a recolored copy.

---

## The build flow

`npm run build` → `node scripts/build-icons.mjs`, a 7-step orchestrator:

```mermaid
flowchart TD
    subgraph SRC["src/svg-raw/ (source of truth)"]
        AI["az/ — monochrome<br/>fill=currentColor"]
        COR["az-color/ — colored<br/>hex fills + gradients"]
    end

    BUILD["scripts/build-icons.mjs<br/>(orchestrator, 7 steps)"]
    VAL["check-svg.mjs<br/>(step 1 — gate)"]

    subgraph MONO["MONOCHROME → FONT"]
        FANT["build-woff2.mjs → fantasticon<br/>(fantasticon.config.mjs)<br/>step 3"]
        CAT["build-catalog.mjs<br/>step 7"]
    end

    subgraph COLOR["COLORED → CSS + JSON (no font)"]
        CCSS["build-color-css.mjs<br/>SVG → percent-encoded data-URI<br/>step 7"]
        CCAT["build-color-catalog.mjs<br/>SVG → inline string<br/>step 7"]
    end

    subgraph DIST["dist/ (published)"]
        WOFF["azionicons.woff2"]
        MCSS["azionicons.css<br/>@font-face + content:'\fXXX'"]
        MJSON["catalog.json<br/>name + font class (NO svg)"]
        COLCSS["azionicons-color.css<br/>.az-color.az-* { background-image: data-URI }"]
        COLJSON["color-catalog.json<br/>name + INLINE svg string"]
        BARREL["index.css<br/>@import all three CSS"]
    end

    BUILD --> VAL
    VAL -->|pass| MONO
    AI --> FANT --> WOFF & MCSS
    AI --> CAT --> MJSON

    COR -->|read #1| CCSS --> COLCSS
    COR -->|read #2| CCAT --> COLJSON

    MCSS --> BARREL
    COLCSS --> BARREL

    classDef dup fill:#ffe6e6,stroke:#d40000;
    class CCSS,CCAT,COLCSS,COLJSON dup
```

> 🔴 The red nodes are the colored path. Note `az-color/` fans out into **two** independent
> readers (`read #1`, `read #2`), each serializing the same SVGs into a different `dist` file —
> this is the "duplication" the questions ask about.

### Step-by-step (`build-icons.mjs`)

1. **Validate** — `check-svg.mjs` gates the build; failure aborts.
2. **Clean** — wipe & recreate `dist/`.
3. **Fonts** — `build-woff2.mjs` runs **fantasticon** for `az` (per `fantasticon.config.mjs`): emits `azionicons.woff2` + `azionicons.css` from the `templates/css.hbs` Handlebars template. **Colored icons are not touched here.**
4. **Barrel** — write `index.css` = `@import` of `azionicons.css` only. The colour logos are opt-in: `azionicons-color.css` (every logo) or, in a Tailwind v4 stylesheet, `azionicons-color-utilities.css` (one `@utility` per logo, compiled only when a source names it; `@aziontech/ui/styles` imports it).
5. **Catalogs + colored CSS** — runs three scripts in sequence:
   - `build-catalog.mjs` → `catalog.json` (mono `az`; **name + class only, no SVG bytes**)
   - `build-color-catalog.mjs` → `color-catalog.json` (colored; **inline SVG strings**)
   - `build-color-css.mjs` → `azionicons-color.css` and `azionicons-color-utilities.css` (colored; **data-URI `background-image`**)

---

## Question 1 — is there duplicated compilation?

**Two things are duplicated, one thing is not.**

**✅ Duplicated: the colored SVG _payload_ (in `dist`).** The same vectors are serialized into **both**:

- `dist/azionicons-color.css` — as percent-encoded `background-image` data-URIs
- `dist/color-catalog.json` — as raw inline `<svg>` strings

A consumer that pulls **both** (the icons-gallery does — CSS for the `<i>` grid, catalog for search/preview) ships the colored vector data **twice**. It gzips well and each mode is usually used alone, so the practical cost is small — but the bytes are genuinely duplicated.

**✅ Duplicated: the source _read_ (at build time).** `build-color-css.mjs` and `build-color-catalog.mjs` each read the colour entries of `src/icons.json` and do a per-file `readFileSync`. Because both follow the same list, **the two outputs cannot drift** — they're always the same icon set. Cost is negligible.

**❌ Not duplicated / not redundant: the _purpose_.** The two outputs are not interchangeable:

|                                      | `azionicons-color.css` (data-URI) | `color-catalog.json` (inline) |
| ------------------------------------ | --------------------------------- | ----------------------------- |
| Drop-in as a font-like `<i>` class   | ✅                                | ❌                            |
| Recolor / inspect nodes in DOM       | ❌ (it's a background image)      | ✅ (real `<svg>` elements)    |
| Programmatic list / search / gallery | ❌                                | ✅                            |

So: the **compilation steps are justified** (two real consumption modes), but the **colored SVG bytes are duplicated across two artifacts** — and unlike the mono path, whose `catalog.json` stores only names (glyph outlines live solely in the woff2), the colored path has no single source of truth in `dist`.

> **If dedup ever matters:** make one artifact the source and derive the other — e.g. generate `azionicons-color.css` _from_ `color-catalog.json` (or drop the CSS and have consumers render only from the catalog). Today it's a deliberate trade: two ergonomic entry points at the cost of the overlap.

---

## Question 2 — how is the SVG used in the icon?

### Mode A — CSS `background-image` (`azionicons-color.css`)

`build-color-css.mjs` emits **one shared rule** (the box) + **one rule per icon** (the image):

```css
/* shared box — every colored icon */
.az-color {
  width: 1em; /* scales with font-size, like a glyph's box */
  height: 1em;
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  vertical-align: -0.125em;
}

/* display sits in a cascade layer under Tailwind utilities, so hidden, block and sm:block win */
@layer components {
  .az-color {
    display: inline-block;
  }
}

/* per icon — the vector */
.az-color.az-google {
  background-image: url("data:image/svg+xml,%3Csvg width='14' … %3E%3C/svg%3E");
}
```

Usage — identical ergonomics to a font icon:

```html
<i class="az-color az-google"></i>
<!-- two classes: sizes to 1em -->
<i
  class="az-color az-google"
  style="font-size:32px"
></i>
<!-- scales via font-size -->
```

> The file name is the plain `az-<name>.svg`; the `az-color/` folder is what marks it colored. Like a monochrome icon (`.az` sets `font-family`, `.az-x` the glyph), a colored icon takes **two** classes: `.az-color` (the 1em box) and `.az-<name>` (the image). There is no `az-<name>-color` class, and `az az-<name>` means the monochrome glyph, which can exist under the same name (`az az-svelte` vs `az-color az-svelte`).

### Mode B — inline SVG string (`color-catalog.json`)

```json
{
  "icon": "az-color az-angular",
  "name": "az-angular",
  "colored": true,
  "svg": "<svg width=\"14\" … <path fill=\"#DA0B36\" …/></svg>"
}
```

The consumer injects the markup as **real DOM `<svg>`**. Example — the gallery's `colored-icon.vue`:

```js
render() {
  return h('span', {
    class: 'inline-flex [&>svg]:w-full [&>svg]:h-full',
    style: { width: `${this.size}px`, height: `${this.size}px` },
    innerHTML: this.svg          // build-time package asset, never user input
  })
}
```

This keeps gradients, `clipPath`, and multiple fills as inspectable nodes — which a `background-image` cannot expose.

### (For contrast) Monochrome — font glyph

`az` SVGs are baked into `azionicons.woff2` by fantasticon; the CSS maps class → codepoint:

```css
@font-face {
  font-family: 'azionicons';
  src: url('azionicons.woff2') format('woff2');
}
.az {
  font-family: 'azionicons'; /* … */
}
.az.az-angular::before {
  content: '\f10a';
}
```

```html
<i
  class="az az-angular"
  style="color: var(--primary)"
></i>
<!-- recolorable -->
```

---

## Question 3 — `font-family` or base64?

**Colored icons are neither a font nor base64.**

- **Encoding is percent-encoding (URL-encoded UTF-8), not base64.** `svgToDataUri()` in `build-color-css.mjs` follows the _mini-svg-data-uri_ approach: collapse whitespace, convert `"` → `'`, then escape only the characters that break `url()` — `% # { } < >`:

  ```js
  return `data:image/svg+xml,${encoded}` // NOT ;base64,
  ```

  Verified in `dist`: the string is `data:image/svg+xml,%3Csvg …` and **`grep base64` returns 0 matches**.

- **Why not base64?** Base64 inflates payload ~33 % and is opaque. Percent-encoded SVG stays smaller, remains human-readable in the CSS, and compresses better under gzip/brotli.

- **`font-family` is exclusively the monochrome path** — `azionicons` woff2 via `@font-face`. Colored icons never enter the font.

| Icon kind                        | Mechanism                               | Encoding                               |
| -------------------------------- | --------------------------------------- | -------------------------------------- |
| Monochrome (`az`)                | woff2 `@font-face` + `content: '\fXXX'` | binary glyph in woff2                  |
| Colored — CSS (`.az-color.az-*`) | `background-image` data-URI             | **percent-encoded UTF-8** (not base64) |
| Colored — catalog                | inline `<svg>` string                   | **none** (raw markup in JSON)          |

---

## Published surface (`dist/` → `package.json#exports`)

| Export               | File                   | Contains                                |
| -------------------- | ---------------------- | --------------------------------------- |
| `.`                  | `index.css`            | `@import` barrel of all three CSS files |
| `./azionicons`       | `azionicons.css`       | mono font-face + glyph classes          |
| `./azionicons-color` | `azionicons-color.css` | colored `background-image` data-URIs    |
| `./catalog`          | `catalog.json`         | mono list (name + class, no SVG)        |
| `./color-catalog`    | `color-catalog.json`   | colored list (name + inline SVG)        |

**Consumers**: `apps/icons-gallery` (`colored-icon.vue`, `app.vue`) read the catalogs; any app importing `@aziontech/icons/azionicons-color` gets the `<i class="az-color az-<name>">` classes.

---

## Summary

- **One source of truth** (`src/svg-raw/`), **two pipelines** split by colorability.
- **Monochrome → font** (`fantasticon`, woff2, `font-family`, recolorable, `content:'\fXXX'`).
- **Colored → CSS data-URI + inline JSON** (no font; **percent-encoded**, not base64).
- **Duplication is real but narrow**: the colored SVG payload lives in _both_ `azionicons-color.css` and `color-catalog.json`, and each build script re-reads `az-color/` independently. The steps aren't redundant (distinct consumption modes) — the _bytes_ overlap. The monochrome catalog avoids this by storing names only.
