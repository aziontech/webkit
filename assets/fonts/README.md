# Fonts

The font files this repository uses. The site [fonts.azion.com](https://fonts.azion.com) is published
from another repository, [aziontech/fonts](https://github.com/aziontech/fonts), which keeps every
format and the older families. A change here does not change that site.

| Family | Files | Used by |
| --- | --- | --- |
| Rubik | `rubik/`, `rubik.css` | The slide, document and spreadsheet templates, when they are drawn (`apps/docs/templates-generator/render.sh`). Open license: [`rubik/OFL.txt`](./rubik/OFL.txt) |
| Roboto Mono | `roboto-mono/`, `roboto-mono.css` | The same templates |
| Proto Mono | `proto-mono/*.woff2`, `proto-mono/proto-mono-woff2.css` | The docs site, the demos and the `Stats` test. A commercial font: each app or designer licenses it |

An app does not copy files from here: it imports `@aziontech/theme/fonts.css`, which ships Rubik and
Roboto Mono.
