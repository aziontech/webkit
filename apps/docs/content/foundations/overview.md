---
title: Foundations
description: What a foundation is in Azion UI, how components and blocks build on it, and how teams and AI agents use it.
page: /foundations
source: Azion UI 6.0, @aziontech/theme and rules/azion-ui-tokens.md
---

# Foundations

Foundations are the decisions every Azion screen shares before it has a single component on it: the colors, the type, the spacing, the motion, how a page lays out, and how it reads in another language or direction. They are made once, here, so a console page, a docs page and a site page look and behave as one product.

## What a foundation is

A foundation is a shared rule with a value behind it. Most are **tokens**: named values such as `--bg-surface`, `--spacing-md` or `text-heading-lg` that `@aziontech/theme` ships as CSS variables and classes, with a light and a dark value where it matters. The rest are **behaviors** every screen keeps, written as rules and built into the components.

- **Look:** [Color](/foundations/color), [Typography](/foundations/typography), [Spacing](/foundations/spacing), [Radius](/foundations/radius), [Shadows](/foundations/shadow), [Motion](/foundations/motion), [Z-index](/foundations/z-index) and [Icons](/foundations/icons).
- **Reach:** [Languages](/foundations/internationalization), [Right-to-left](/foundations/right-to-left), [Layout and devices](/foundations/devices), [Accessibility](/foundations/accessibility) and [Keyboard](/foundations/keyboard).
- **Content:** [Surfaces](/foundations/surfaces), [Visual language](/foundations/visual-language), [Messages and errors](/foundations/messages) and [Sample data](/foundations/sample-data).

A token is picked by its purpose, never by its value. `--bg-surface` and `--bg-canvas` may share a gray today and part tomorrow; a screen that asked for the purpose keeps working.

## How foundations, components and blocks fit

Each layer builds on the one below it, and a change flows up.

| Layer      | What it is                                                     | Where it lives                               |
| ---------- | -------------------------------------------------------------- | -------------------------------------------- |
| Foundation | Tokens and shared behaviors: color, type, space, motion, keys. | `@aziontech/theme` and these pages           |
| Component  | A part such as `Button` or `Table`, drawn only with tokens.    | `@aziontech/ui`, Product UI › Components     |
| Block      | A whole screen made of components, copied into an app.         | `npx @aziontech/ui add`, Product UI › Blocks |

So a new dark value for `--bg-surface` reaches every card, table and copied screen without a single component change. A component owns its role, keyboard, focus and reduced motion, so a screen built from components inherits accessibility, languages and right-to-left for free.

## How product teams use them

Install the theme with the library, and `npx @aziontech/ui init` imports it in `src/azion-ui.css`. From then on, style with tokens: `bg-(--bg-surface)`, `p-(--spacing-md)`, `text-body-md`. Set the language and direction once on `ConfigProvider`, and every component follows. When the theme has no token for what you need, that is a gap in the design system: raise it instead of writing a hex value.

For a design tool, a native app or another token pipeline, the theme also ships the same values as JSON in the [Design Tokens format](https://www.designtokens.org/tr/2025.10/format/): `@aziontech/theme/tokens/base.tokens.json`, with `light.tokens.json` or `dark.tokens.json` loaded over it. A tool that reads resolver documents takes `azion.resolver.json` instead. An app that uses the components needs only the stylesheet.

## How AI agents use them

`npx @aziontech/ui init` writes the Azion UI block into the app's `AGENTS.md`, which points the agent to the shipped rules. The `azion-ui-tokens` rule tells it to use theme tokens and never a raw color or an off-scale number. The MCP server `@aziontech/ui-mcp` answers with `list_tokens`: every token with its light and dark value and a one-line purpose, by group (such as the background colors) or by one name such as `--bg-surface`. The foundations are also plain Markdown for agents, beside each foundation page, at `/foundations/<page>.md` (`tokens.md`, `color.md`, `spacing.md` and the rest).

## Where to start

- **New to Azion UI:** read [Color](/foundations/color), [Typography](/foundations/typography) and [Spacing](/foundations/spacing). Most screens need nothing else.
- **Building a console screen:** add [Layout and devices](/foundations/devices) and [Keyboard](/foundations/keyboard).
- **Shipping to more markets:** read [Languages](/foundations/internationalization) and [Right-to-left](/foundations/right-to-left).
- **Writing examples or screenshots:** use [Sample data](/foundations/sample-data).
- **Setting up an agent:** start from [Get started](/product-ui), then ask the MCP for `list_tokens`.

## Do

- Take every color, space, radius, shadow and type style from the theme, by its purpose.
- Use logical sides (`ms-*`, `pe-*`, `start`, `end`) so a screen mirrors in right-to-left.
- Reuse a component before you style one by hand: it already carries the foundations.

## Don't

- Don't write a hex color, a raw font size or an off-scale spacing value; raise the missing token.
- Don't pick a token because its value looks right today; pick the one whose purpose fits.
- Don't hard-code text that a reader sees in one language; components take their strings from `ConfigProvider`.
