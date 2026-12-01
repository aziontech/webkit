---
title: Iconography
description: The icon sets, how product icons are named, and how to draw a new icon on the construction grid.
page: /foundations/icons
source: Azion Brand Book v3 (2026-03-17), pages 59 and 60; packages/icons/README.md
---

# Iconography

An icon helps people find an action or a piece of information at a glance, as long as its meaning is obvious. Azion has one icon library, `@aziontech/icons`, shared by the product, the site and the docs. Browse it in Foundations › Icons.

## The sets

| Set              | Class                | What it holds                                                                                   |
| ---------------- | -------------------- | ----------------------------------------------------------------------------------------------- |
| Interface        | `az az-<name>`       | One-colour glyphs for actions and objects, named the way Lucide names them (`az-x`, `az-menu`). |
| Product          | `az az-<product>`    | One icon per Azion product, named after the product (`az-functions`, `az-sql-database`).        |
| Colour and brand | `az-color az-<name>` | Full-colour marks: other companies' logos and frameworks, spelled out (`az-color az-openai`).   |

The Brand Book split icons into Product (light stroke), System (bold stroke) and Brand (solid) styles. The 6.0 library keeps one stroke weight per set instead, so an interface icon and a product icon sit side by side without one looking heavier: the product and interface sets share one line weight, and brand marks stay solid.

## Drawing a new icon

1. Decide the icon's shape first: circular, square, horizontal or vertical.
2. Draw it inside the matching keyline of the construction grid: the circle, the square, or the wide or tall rectangle. The keylines keep the visual weight of a round icon equal to a square one.
3. Follow the drawing rules of the icons package: a 90 × 90 artboard, a 6 pt stroke on a 4 px grid (2 px for detail), black or the text colour, then outline the strokes into one path.
4. Name it with a whole English word, and add it with the icons workflow so it lands in the font, the catalog and Foundations › Icons.

## Do

- Use an existing icon before drawing a new one.
- Pair an icon with a label, or give an icon-only button an accessible name.
- Use the product's own icon whenever the product is named.

## Don't

- Don't mix icons from another library into a screen or a slide.
- Don't recolour an interface icon to decorate it; it takes the text colour.
- Don't rotate or flip a directional icon by hand: the stylesheet mirrors it in right-to-left languages.
