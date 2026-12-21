---
flow: docs
---

A documentation site: a home page, a tutorial, a product reference, setup guides for coding agents and release notes. The sidebar and the search stay in place while people read, and long pages carry an outline.

## When to use

- You publish guides and reference pages that people search and read in order.
- Your readers include developers who copy commands or hand a prompt to a coding agent.
- The docs need their own layout, apart from the console and the website.

## When not to use

- The pages present or sell the product: start from `flow/site`.
- People ask questions and expect an answer: start from `flow/chat`.
- The reader needs help from a person: start from `flow/support`.

## Steps

### /docs

Pick a way in: Get started, a card for an interface or a goal, or the search in the header. Search finds pages and some sections inside them.

### /docs/get-started/first-deploy

Follow a tutorial with numbered steps. Copy the commands, or copy the prompt and let a coding agent run them.

### /docs/applications

Look up a product: the path of a request, a rule in JSON and its limits. The outline jumps to each section.

### /docs/agent-setup

Choose a coding agent. Filter the cards by Terminal, IDE or Extension, or compare the agents in the table.

### /docs/agent-setup/claude-code

Connect one agent step by step, then copy an example prompt. The FAQ and Troubleshooting answers open in place.

### /docs/release-notes

See what changed, newest first, and jump to a release from the outline.

### /docs/:page+

Open any other page of the docs tree. It lists the pages under it and beside it, and Previous and Next walk the section.

## States

- `/docs/unknown`: Not found. An address outside the docs tree keeps the sidebar and the search, with a button back to the overview.

## Adapt it

- Set your sidebar, sections and footer in `src/pages/docs/docs-layout-page.vue`, through `navigation`, `sections` and `footerColumns` of the docs shell. Left out, they draw sample data.
- `src/lib/docs.ts` holds the search sections and the release notes. Fill both from your content.
- Copy as Markdown and View as Markdown read the open article in `src/lib/docs-markdown.ts`. Serve the source file of the page instead when you have one.
- The `/docs/:page+` pages hold only a title, a description and links, read from `sampleTopics` in `src/blocks/shell-docs.sample.ts`. Render your Markdown there.
- The home, tutorial, reference and agent pages are written by hand in the `src/blocks/shell-docs-*` files. Replace their text with yours.
