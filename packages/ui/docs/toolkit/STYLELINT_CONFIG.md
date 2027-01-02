# Azion UI Stylelint config — `@aziontech/ui/stylelint-config`

Shareable [Stylelint](https://stylelint.io/) config that forbids hardcoded colors, hardcoded motion timing and a zero with a unit in CSS/SCSS and Vue `<style>` blocks, steering authors to design tokens from [`@aziontech/theme`](https://www.npmjs.com/package/@aziontech/theme) referenced as `var(--*)`. It ships **inside** `@aziontech/ui` as a subpath export; there is no separate config package.

It is the styles-side complement to the [Azion UI ESLint plugin](./ESLINT_PLUGIN.md), which owns JS/TS and Vue `<template>` class strings. Together they keep every color in your codebase pointing at a token instead of a literal.

## What it enforces

Built on Stylelint's built-in rules only (zero runtime dependencies):

| Rule                                         | Catches                                                                                    | Write instead                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `color-no-hex`                               | `#fff`, `#ffffff`, `#ffffffff`                                                             | `var(--bg-surface)`                                          |
| `function-disallowed-list`                   | `rgb()`, `rgba()`, `hsl()`, `hsla()`                                                       | `var(--text-default)`                                        |
| `length-zero-no-unit`                        | a zero length with a unit: `0px`, `0rem`, `0em`                                            | `0`                                                          |
| `declaration-property-value-disallowed-list` | common named colors (`black`, `white`, `red`, …) on color-bearing properties               | `var(--border-default)`                                      |
| `declaration-property-value-disallowed-list` | a literal `ms` or `s` duration or a raw `cubic-bezier()` in `transition*` and `animation*` | an `animate-*` utility, `var(--duration-*)`, `var(--ease-*)` |
| `declaration-property-value-disallowed-list` | `transition: all`                                                                          | the properties that change                                   |

`var(--*)`, `currentColor`, `transparent`, and `inherit` all pass untouched. Every message names the token or the value to use.

## Install

```sh
npm install --save-dev stylelint
```

The config itself comes with `@aziontech/ui`; `stylelint` (>=16) is a peer dependency you install yourself.

## Usage

Add it to your Stylelint config (`.stylelintrc.json`, `stylelint.config.js`, or the `stylelint` key in `package.json`):

```json
{
  "extends": ["@aziontech/ui/stylelint-config"]
}
```

That is all you need for plain `.css`.

### Linting `.vue` and `.scss`

This config ships **only rules**: it does not depend on any custom syntax. To lint Vue `<style>` blocks and SCSS you install the matching PostCSS syntaxes and wire them with `overrides`:

```sh
npm install --save-dev postcss-html postcss-scss
```

```json
{
  "extends": ["@aziontech/ui/stylelint-config"],
  "overrides": [
    {
      "files": ["**/*.vue"],
      "customSyntax": "postcss-html"
    },
    {
      "files": ["**/*.scss"],
      "customSyntax": "postcss-scss"
    }
  ]
}
```

Then run Stylelint over the file types you care about:

```sh
stylelint "src/**/*.{css,scss,vue}"
```

## License

MIT
