---
title: "Docs"
description: "A documentation site: a home page, a tutorial, a product reference, setup guides for coding agents and release notes."
install: "npx @aziontech/ui add flow/docs"
url: "https://design.azion.run/product-ui/demos/docs"
md_url: "https://design.azion.run/product-ui/demos/docs.md"
demo_url: "https://design.azion.run/demos/docs"
---

# Docs

> A documentation site: a home page, a tutorial, a product reference, setup guides for coding agents and release notes. The sidebar and the search stay in place while people read, and long pages carry an outline.

- Install: `npx @aziontech/ui add flow/docs` (35 files)
- Open: https://design.azion.run/demos/docs
- MCP: `search_demos("docs")`

## When to use

- You publish guides and reference pages that people search and read in order.
- Your readers include developers who copy commands or hand a prompt to a coding agent.
- The docs need their own layout, apart from the console and the website.

## When not to use

- The pages present or sell the product: start from `flow/site`.
- People ask questions and expect an answer: start from `flow/chat`.
- The reader needs help from a person: start from `flow/support`.

## Steps

1. **Azion Docs**, `/docs`. Pick a way in: Get started, a card for an interface or a goal, or the search in the header. Search finds pages and some sections inside them. Page: `src/pages/docs/docs-home-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).
2. **First deploy in a few minutes**, `/docs/get-started/first-deploy`. Follow a tutorial with numbered steps. Copy the commands, or copy the prompt and let a coding agent run them. Page: `src/pages/docs/docs-guide-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).
3. **Applications**, `/docs/applications`. Look up a product: the path of a request, a rule in JSON and its limits. The outline jumps to each section. Page: `src/pages/docs/docs-reference-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).
4. **Agent setup**, `/docs/agent-setup`. Choose a coding agent. Filter the cards by Terminal, IDE or Extension, or compare the agents in the table. Page: `src/pages/docs/docs-agent-setup-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).
5. **Claude Code**, `/docs/agent-setup/claude-code`. Connect one agent step by step, then copy an example prompt. The FAQ and Troubleshooting answers open in place. Page: `src/pages/docs/docs-agent-guide-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).
6. **Release notes**, `/docs/release-notes`. See what changed, newest first, and jump to a release from the outline. Page: `src/pages/docs/docs-release-notes-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).
7. **Topic**, `/docs/:page+`. Open any other page of the docs tree. It lists the pages under it and beside it, and Previous and Next walk the section. Page: `src/pages/docs/docs-topic-page.vue`. Blocks: [`shell/shell-docs`](../../blocks/shell/shell-docs.md).

## States

- [Not found](https://design.azion.run/demos/docs/unknown): An address outside the docs tree keeps the sidebar and the search, with a button back to the overview.

## Adapt it

- Set your sidebar, sections and footer in `src/pages/docs/docs-layout-page.vue`, through `navigation`, `sections` and `footerColumns` of the docs shell. Left out, they draw sample data.
- `src/lib/docs.ts` holds the search sections and the release notes. Fill both from your content.
- Copy as Markdown and View as Markdown read the open article in `src/lib/docs-markdown.ts`. Serve the source file of the page instead when you have one.
- The `/docs/:page+` pages hold only a title, a description and links, read from `sampleTopics` in `src/blocks/shell-docs.sample.ts`. Render your Markdown there.
- The home, tutorial, reference and agent pages are written by hand in the `src/blocks/shell-docs-*` files. Replace their text with yours.

## Blocks

- [`shell/shell-docs`](../../blocks/shell/shell-docs.md): The documentation shell is `DocLayout`, composed once around the app's router view: this block's primary is the app's `App.vue` and every variant is a page body (an `<article>` only, with no header, rail, outline or footer of its own) that renders inside it.

## Files

The command writes 35 files: the pages and shared files below, the copies of 1 blocks and their parts, and one file of routes.

### Pages

- `src/pages/docs/docs-agent-guide-page.vue`
- `src/pages/docs/docs-agent-setup-page.vue`
- `src/pages/docs/docs-guide-page.vue`
- `src/pages/docs/docs-home-page.vue`
- `src/pages/docs/docs-layout-page.vue`
- `src/pages/docs/docs-not-found-page.vue`
- `src/pages/docs/docs-reference-page.vue`
- `src/pages/docs/docs-release-notes-page.vue`
- `src/pages/docs/docs-topic-page.vue`

### Shared files

- `src/lib/docs-markdown.ts`
- `src/lib/docs.ts`
- `src/lib/in-app-links.ts`
- `src/lib/settings.ts`

