# Docs content sources

Page sources for the Brand area (its visual pages and its Content section) and the office templates of Marketing, written from the Azion Brand Book v3 (2026-03-17) so the PDF can be retired. Each file's front matter names the page it fills (`page:`), a one-line `description` and its `source`. Where the Brand Book and Azion UI 6.0 differ, the files say what 6.0 keeps.

The owner of Azion Design writes and approves this text himself (OD-1201-4). It is English only and never translated (OD-1201-6), and it never ships in the npm package: agents read it from the live site, at `/brand/<page>.md` and `/content/<page>.md`, listed in the site's `/llms.txt` (OD-1201-7). The logo files are public, served at `/logos/<file>.svg` (OD-1201-5).

| Folder              | What it holds                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand/`            | Overview, logo, color, typography, imagery, iconography, co-branding                                                                        |
| `brand/logo-files/` | Every lockup in every ink as a clean SVG, generated from the library's drawings (`pnpm build:logo-files`)                                   |
| `content/`          | Voice and tone, messaging, writing style: the Content section of Brand, at `/brand/<page>`; messages and errors, at `/foundations/messages` |
| `foundations/`      | The Foundations overview, at `/foundations`                                                                                                 |
| `templates/`        | The deck, document and spreadsheet models of Marketing › Azion Kit, at `/marketing/<page>`, and the agent skill (`agent-skill.md`)          |

The color values live once, as data, in `@aziontech/theme/brand-palette`; the logo files are rebuilt from `packages/ui/src/svg/azion/` and `test/brand-content.test.ts` fails when they drift. `test/brand-content.test.ts` holds the Markdown to the Do / Don't vocabulary.
