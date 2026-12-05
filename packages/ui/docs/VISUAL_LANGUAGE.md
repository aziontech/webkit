# Visual language

Every picture Azion puts on a page comes from one asset system. Illustrations, product visuals,
scenes, diagrams and backdrops are all written in code from the same tokens, the same parts and the
same rules. Only the output differs: an illustration is an SVG, a product visual or a scene is a Vue
component, a diagram is a data preset. Because they share one standard, they look like one family,
follow light and dark, and stay current when the product changes.

The bank itself, every name you can use, is in **Marketing › Assets** (`/marketing/assets`). This page
is the standard those assets are built to.

## The kinds

| Kind               | What it is                                                                                                  | Output                                   | Rendered by                                     | Motion                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------- | ----------------------- |
| **Illustration**   | A product concept drawn as a picture: a deploy, a request path, a global network. No real screen behind it. | SVG in `src/assets/illustrations/`       | `Illustration name`                             | Static                  |
| **Product visual** | A small mock of a real console screen or fragment, built from Azion UI components with sample data.         | Vue in `console-mockup/widgets/`         | `ConsoleMockup name`                            | Scripted or interactive |
| **Scene**          | A large, choreographed composition: a whole console page, a trace, the runtime hero.                        | Vue in `src/assets/scenes/`              | Its own `@aziontech/ui/assets/<name>` component | Scripted                |
| **Diagram**        | A product architecture drawn from data: nodes, edges and labels.                                            | Data preset in `src/assets/diagrams/`    | `Diagram name`                                  | Static or ambient       |
| **Backdrop**       | An ambient layer behind words: dots, grid, lines, the network map, the globe.                               | Vue and CSS                              | `Texture`, `NetworkMap`, `Backdrop`             | Static or ambient       |
| **Brand mark**     | A client, analyst, framework or certification logo.                                                         | SVG in `src/assets/logos/` and `brands/` | `Marquee`, `QuoteTabs`, `LogoWall`              | Static                  |

Icons are not assets: they are a font (`@aziontech/icons`), covered in Foundations › Icons.

### Which kind to use

Ask what the picture shows.

- **A screen, or part of one** → a **product visual**. Never draw console UI as an illustration: a
  drawing of a screen goes out of date and cannot move. If the product visual does not exist yet,
  add it.
- **A concept with no screen** (speed, reach, isolation, migration, pricing) → an **illustration**.
- **How the pieces connect** (client, firewall, function, origin) → a **diagram**.
- **A whole workflow played out**, as the main picture of a band or a hero → a **scene**.
- **Nothing in particular, just depth behind words** → a **backdrop**.

## The shared standard

Every kind follows all of these.

### Color

- Draw only with theme roles, never with raw values. Illustrations and diagrams use the
  `--illustration-*` roles: `ground`, `surface`, `surface-raised`, `block`, `line`, `line-muted`,
  `line-strong`, `ink`, `ink-muted`, `primary`, `accent`, `highlight`, the four feedback roles
  (`success`, `warning`, `danger`, `info`) and their `-surface` fills, and the code roles. Product
  visuals and scenes use the semantic tokens of the components they are built from.
- Draw once, in dark. The roles repaint every asset for light and dark, so there is no second copy.
- One accent per picture. The primary color marks the one thing the sentence beside it talks about.

### Shape and type

- Corners, borders and spacing come from the shape and spacing tokens (`--shape-*`, `--spacing-*`).
- Text inside an asset uses the type roles (`text-body-sm`, `text-code-sm`); an illustration keeps
  text to short labels.
- Lines are hairlines (1px at the canvas size), boxes are flat, and depth comes from surface steps,
  never from drop shadows or gradients.

### Canvas and crop

- An illustration scene is 592×300; a tile or a crop uses its own registered canvas. The canvas is
  recorded in the registry (`frames.ts`), so a page can size it from the container.
- A product visual crops to the part of the screen the sentence talks about and fades the edges it
  cuts through (`fade`), so the crop reads as intentional.
- One idea per picture.

### Motion

| Level           | What moves                                                                                            | Used by                                   |
| --------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Static**      | Nothing                                                                                               | Illustrations, brand marks, most diagrams |
| **Ambient**     | A slow loop that needs no attention: a cursor blink, a shimmer, a wave in a texture                   | Backdrops, diagrams                       |
| **Scripted**    | A short story that plays once or loops: typing, a highlight stepping down the lines, a drawer opening | Product visuals, scenes                   |
| **Interactive** | Responds to the host: plays on hover (`hovered`) or when its tab is showing (`active`)                | Product visuals in grids and tabs         |

- Timing comes only from the motion tokens (`duration-*`, `ease-*`) and the catalogued `animate-*`
  utilities, as in Foundations › Motion.
- Only `transform` and `opacity` animate.
- Every moving asset settles to a meaningful still frame under `prefers-reduced-motion: reduce`.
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

- A name not in the registry renders a placeholder (illustrations) or nothing, and warns in the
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
2. Build it from the shared parts (the `--illustration-*` roles, the console mockup shell and its
   fade, the motion tokens, sample data).
3. Register it under its name, then run `pnpm --filter @aziontech/ui build:catalog` so the bank, the
   catalog and the MCP list it.
4. Check it in light, dark and reduced motion before it ships.
