# Docs content sources

Page sources for the Brand and Content areas, written from the Azion Brand Book v3 (2026-03-17) so the PDF can be retired. Each file's front matter names the page it fills (`page:`), a one-line `description` and its `source`. Where the Brand Book and Azion UI 6.0 differ, the files say what 6.0 keeps.

| Folder              | What it holds                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `brand/`            | Overview, logo, colour, typography, imagery, iconography, partners and co-branding                        |
| `brand/logo-files/` | Every lockup in every ink as a clean SVG, generated from the library's drawings (`pnpm build:logo-files`) |
| `content/`          | Voice and tone, messaging, writing style, glossary                                                        |

The colour values live once, as data, in `@aziontech/theme/brand-palette`; the logo files are rebuilt from `packages/ui/src/svg/azion/` and `test/brand-content.test.ts` fails when they drift. `test/brand-content.test.ts` holds the Markdown to the Do / Don't vocabulary.
