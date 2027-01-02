# Docs pages

What a documentation site built on Azion UI adds: its home page, code samples and diagrams. The shell is
`DocLayout` ([The app layout](app-layout.md)).

## The docs home

**A docs home is `shell/shell-docs --variant Landing`.** It opens on `DocHero` (display
title with air above it, deck, `Get started` then `CopyPromptButton`: the dark "Copy prompt"
chip carrying the Claude, ChatGPT, Gemini and Cursor marks, and a note), then the first section
opens on `DocAgentCard` ("Your AI agent, fluent in Azion" with the inline Copy prompt; "Prefer the
guided route?" with the orange Agent setup over a halftone) above the Console, CLI and API
`DocCard`s (`az az-azion`, `az az-azion-cli`, `az az-azion-api`). Framework templates use the
brand-colour icons (`az-color az-react`). Do not substitute `DocPageHeader`, a `DocPrompt` or a
`DocCard` with an overline for these.

## Code samples and diagrams

- A code sample is `DocCodeGroup`. Set `language` on every sample; the block shows a label header
  with its readable name (Shell, JavaScript, JSON) by default.
- A **command** block holds only what the reader runs; its copy control copies exactly that (a
  leading `$ ` prompt is drawn but not copied). What the command prints goes in the sample's
  `output` field, drawn as a separate muted "Output" block with no copy control, or in prose. Never
  write output into the command as `# HTTP/2 200` (lint `azion-ui/no-output-in-command`, rule
  `azion-ui-code-samples`).
- A standalone printout (a deploy log) is `<DocCodeGroup type="output" …>`, not a "Text" sample.
- A flow diagram in a docs column is `Diagram` with one `row`: in the docs column it stacks, the
  nodes are centred, connectors run through the centre of each node and an edge label sits on its
  line. Do not offset nodes or labels to fake that.
