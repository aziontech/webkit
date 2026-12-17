# Visual language

Every picture Azion puts on a page comes from one asset system. Product visuals, scenes, diagrams
and backdrops are all written in code from the same tokens, the same parts and the same rules. Only
the output differs: a product visual or a scene is a Vue component, a diagram is a data preset, a
backdrop is a pattern. Because they share one standard, they look like one family,
follow light and dark, and stay current when the product changes.

The bank itself, every name you can use, is in **Marketing › Assets**, one page per kind (`/marketing/assets/<kind>`). This page
is the standard those assets are built to.

## The kinds

| Kind               | What it is                                                                                               | Output                                   | Rendered by                                     | Motion                  |
| ------------------ | -------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------- | ----------------------- |
| **Product visual** | A small mock of a real console screen or fragment, built from Azion UI components with sample data.      | Vue in `src/assets/visuals/`             | `ConsoleMockup name`                            | Scripted or interactive |
| **Scene**          | A large, choreographed composition: a whole console page, a trace, the runtime hero.                     | Vue in `src/assets/scenes/`              | Its own `@aziontech/ui/assets/<name>` component | Scripted                |
| **Diagram**        | A product architecture drawn from data: nodes, edges and labels.                                         | Data preset in `src/assets/diagrams/`    | `Diagram name`                                  | Static or ambient       |
| **Backdrop**       | An ambient layer behind words: dots, grid, lines, the network map, the globe.                            | Vue and CSS                              | `Texture`, `NetworkMap`, `Backdrop`             | Static or ambient       |
| **Brand mark**     | A client, analyst, framework or certification logo.                                                      | SVG in `src/assets/logos/` and `brands/` | `Marquee`, `QuoteTabs`, `LogoWall`              | Static                  |
| ~~Illustration~~   | **Deprecated.** The old SVG scenes. They still render so live pages keep working; no new page takes one. | SVG in `src/assets/illustrations/`       | `Illustration name`                             | Static                  |

Icons are not assets: they are a font (`@aziontech/icons`), covered in Foundations › Icons.

### Illustrations are deprecated

Do not add an illustration or put one on a new page. A drawing of a screen goes out of date and
cannot move, and a drawn concept reads better as a diagram. Each illustration moves to a product
visual as one is built; the catalog records it as `replacedBy` (for example
`improve-application-performance-and-reliability` → `real-time-metrics-performance-score`), and a
page that still names an illustration should switch to its replacement.

The illustrations that still render share one box standard, measured at the canvas size:

| Part      | Standard                                                                                                                                                                                                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Border    | 1.5px inside the box, a corner gradient (bright at the corners, faint along the sides); white at 10% on a neutral tile or pill, white at 20% with the sides at 50% on a neutral box 120px or longer (a panel, so its frame reads complete), the primary at full strength on the one box the copy talks about |
| Icon tile | 32, 48 or 64px; the primary tile 48, 64 or 96px. Where tiles overlap, the Azion tile is in front                                                                                                                                                                                                             |
| Corners   | Tiles 6, 8, 12 and 16px by size; a pill 6px, a card 8px, a panel 12px                                                                                                                                                                                                                                        |
| Glyph     | Half its tile; the Azion mark 0.4 of it                                                                                                                                                                                                                                                                      |
| Connector | 1px dashed, `2 2`, horizontal and vertical runs only, with 8px rounded elbows and T-junctions off a trunk; no curves, diagonals or arrowheads. Orange on the primary path, `--illustration-danger` on a blocked one                                                                                          |
| Mark      | A data point or a connector end under 12px keeps a solid 1px stroke, orange or white; it is not a box and takes no gradient                                                                                                                                                                                  |
| Text      | Proto Mono for labels; Roboto Mono for code (paths, commands, hosts, records, status codes)                                                                                                                                                                                                                  |
| Shadow    | None                                                                                                                                                                                                                                                                                                         |

The corner gradient is the one gradient the illustrations keep; the other kinds stay flat.

### Product visual categories

The product visuals are filed by the platform resource they show, and Marketing › Assets › Product
visuals has one page per category. The catalog carries the category on every name.

| Category       | Covers                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `workloads`    | Workloads, deployments, domains, topology                                                          |
| `applications` | Applications and their modules: rules engine, cache, accelerator, image processing, load balancing |
| `functions`    | Functions: code, editor, agent-assisted start                                                      |
| `firewall`     | Firewalls and their modules: WAF, DDoS Protection, Bot Manager, Network Shield                     |
| `metrics`      | Real-Time Metrics: dashboards, panels, error rates, scores                                         |
| `events`       | Real-Time Events and Data Stream                                                                   |
| `storage`      | Object Storage, SQL Database, KV Store                                                             |
| `dns`          | Edge DNS                                                                                           |
| `ai`           | AI Inference                                                                                       |
| `platform`     | The account and its tools: CLI, environments, variables, personal tokens, teams, SSO               |

A new product visual is named after its product (`real-time-metrics-…`), which files it in its
category.

### Which kind to use

Ask what the picture shows.

- **A screen, or part of one**: a **product visual**. Never draw console UI as an illustration: a
  drawing of a screen goes out of date and cannot move. If the product visual does not exist yet,
  add it.
- **A concept with no screen** (speed, reach, isolation, how the pieces connect): a **diagram**, or
  the product visual of the screen where the customer sees that outcome (a score, a chart).
- **A whole workflow played out**, as the main picture of a band or a hero: a **scene**.
- **Nothing in particular, just depth behind words**: a **backdrop**.

## The shared standard

Every kind follows all of these.

### Color

- Draw only with theme roles, never with raw values. Diagrams use the
  `--illustration-*` roles: `ground`, `surface`, `surface-raised`, `block`, `line`, `line-muted`,
  `line-strong`, `ink`, `ink-muted`, `primary`, `accent`, `highlight`, the four feedback roles
  (`success`, `warning`, `danger`, `info`) and their `-surface` fills, and the code roles. Product
  visuals and scenes use the semantic tokens of the components they are built from.
- Draw once, in dark. The roles repaint every asset for light and dark, so there is no second copy.
- One accent per picture. The primary color marks the one thing the sentence beside it talks about.

### Shape and type

- Corners, borders and spacing come from the shape and spacing tokens (`--shape-*`, `--spacing-*`).
- Text inside an asset uses the type roles (`text-body-sm`, `text-code-sm`); a diagram keeps text to
  short labels.
- Lines are hairlines (1px at the canvas size), boxes are flat, and depth comes from surface steps,
  never from drop shadows or gradients.

### Canvas and crop

- A product visual crops to the part of the screen the sentence talks about and fades the edges it
  cuts through (`fade`), so the crop reads as intentional.
- One idea per picture.

### Motion

| Level           | What moves                                                                                            | Used by                           |
| --------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------- |
| **Static**      | Nothing                                                                                               | Brand marks, most diagrams        |
| **Ambient**     | A slow loop that needs no attention: a cursor blink, a shimmer, a wave in a texture                   | Backdrops, diagrams               |
| **Scripted**    | A short story that plays once or loops: typing, a highlight stepping down the lines, a drawer opening | Product visuals, scenes           |
| **Interactive** | Responds to the host: plays on hover (`motion="hover"`) or when its tab is showing (`active`)         | Product visuals in grids and tabs |

A product visual takes one `motion` setting, the same for every name:

- `play` (the default): the visual plays its beat on its own, over and over, while it is in view, on
  touch screens as well as with a mouse.
- `hover`: it plays while the host is hovered (`hovered`); on a screen that cannot hover it falls
  back to `play`.
- `still`: it holds its last beat. Use it for print, PDF and slides, and for any page that must not
  move. The docs pages switch every visual to it with Motion off (`?motion=off`).

Every name is checked in both `play` and `still`: it moves in the first and shows a complete,
meaningful picture in the second.

- Timing comes only from the motion tokens (`duration-*`, `ease-*`) and the catalogued `animate-*`
  utilities, as in Foundations › Motion.
- Only `transform` and `opacity` animate.
- Every moving asset settles to a meaningful still frame under `prefers-reduced-motion: reduce`
  (the same frame as `motion="still"`).
  The still frame is the last beat, not the first: the reader still sees the outcome.
- Only the asset in view plays. Off-screen or inactive assets pause.

### Content

- Every value in a picture is sample data: `example.com`, the company Acme, fictional people
  (Foundations › Sample data).
- Code shown in an asset is real, runnable code for the product it describes.
- Product names and labels match the console exactly.

### Accessibility

- An asset is decorative by default (hidden from assistive tech) because the copy beside it carries
  the claim. Give it a label only when it says something the copy does not.
- Text inside an asset meets the same contrast as the page in both themes.

## The closed registries

Each kind has one registry, and a page can use only the names in it.

- A name not in the registry renders nothing (an illustration: a placeholder), and warns in the
  console. Never guess a name from a file name or a page title.
- The names are listed in Marketing › Assets, in `catalog.json#assets`, in the
  `llms/foundations/<kind>.md` pages and through the MCP tool `list_assets` (`kind`:
  `illustrations`, `productVisuals`, `scenes`, `diagrams`, `backdrops`, `brandMarks`).
- Names are kebab-case and say what the picture shows, starting with the product for a product
  visual: `function-code`, `waf-threat`, `sql-database-query`.

## Adding an asset

Assets are built with an AI agent from this standard. Contributors follow the `asset-create`
skill in `contributing/skills/`, which walks the same steps for every kind:

1. Pick the kind with the questions above, and check the bank for an existing asset first.
2. Build it from real Azion UI components and the shared parts (the console mockup shell and its
   fade, `useMockupFrames` driven by `hovered`, the motion tokens, the `--illustration-*` roles for a
   diagram, sample data). A product visual never hand-draws a control, a chart or a table that Azion
   UI has as a component.
3. Register it under its name, then run `pnpm --filter @aziontech/ui build:catalog` so the bank, the
   catalog and the MCP list it.
4. Check it in light, dark, `motion="play"` and `motion="still"`, at desktop and phone widths,
   before it ships.
