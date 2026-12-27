# Azion UI components: Documentation

> Part of [Azion UI components](components.md). The components of the Documentation category of `@aziontech/ui`, each with what it is for. Import each from its own subpath, `@aziontech/ui/<name>`.

- [DocAccordion](components/doc-accordion.md): One collapsible entry inside a `DocAccordionGroup`.
- [DocAccordionGroup](components/doc-accordion-group.md): The FAQ and "expand for detail" block of a documentation page.
- [DocAgentCard](components/doc-agent-card.md): The "Your AI agent, fluent in Azion" card that opens the first section of a documentation home.
- [DocCallToAction](components/doc-call-to-action.md): The closing offer of a documentation page, parked at the foot of the "On this page" rail after the outline.
- [DocCallout](components/doc-callout.md): The admonition a documentation page interrupts itself with rendered on the Azion UI `Alert` surface, so the border, the icon and the radius come from the design system rather than from this layer.
- [DocCard](components/doc-card.md): One cell of the grid a documentation page scans across: a leading glyph, an optional eyebrow, the title, the copy, and an optional call-to-action row at the foot.
- [DocCardGroup](components/doc-card-group.md): The framed, responsive grid a `DocCard` set sits in.
- [DocChangelogEntry](components/doc-changelog-entry.md): One entry in a changelog: what shipped, when, and under which version.
- [DocCodeGroup](components/doc-code-group.md): One or more code samples of the same thing in different languages or package managers, rendered on `CodeBlock` so the docs inherit its header, copy control and syntax surface.
- [DocFrame](components/doc-frame.md): The bordered surface every screenshot, diagram and clip in a documentation page sits on, so no media floats loose on the canvas and all of it shares one border, radius and inset.
- [DocHeading](components/doc-heading.md): A documentation section heading that is also the link to itself.
- [DocHero](components/doc-hero.md): The masthead of a documentation home: a display-size `h1`, a deck capped at a readable measure, an action row and one muted note under it that says what the prompt does.
- [DocItem](components/doc-item.md): One row of the documentation's related-content list: a leading glyph in a framed 32px tile, the row's name, and the sentence that says what the thing is.
- [DocLayout](components/doc-layout.md): The documentation chrome, composed once in the app: header, navigation rail, article, outline and footer.
- [DocMarkdown](components/doc-markdown.md): Renders a documentation page written in Markdown with Mintlify-style MDX component tags into the documentation components.
- [DocPageHeader](components/doc-page-header.md): The masthead of a documentation page.
- [DocPager](components/doc-pager.md): Preview. The compact previous / next pair for the header of a documentation page.
- [DocPreviousNext](components/doc-previous-next.md): The previous / next pair that closes a documentation page.
- [DocPrompt](components/doc-prompt.md): DocPrompt renders text the reader is meant to **run, not read**: the block a documentation page uses when the next step is "say this to your agent".
- [DocProse](components/doc-prose.md): The typography contract every documentation page inherits.
- [DocSteps](components/doc-steps.md): The ordered walkthrough from the docs frame: a column of `DocSteps.Step` children joined by a rail.
- [DocTableOfContents](components/doc-table-of-contents.md): The "On this page" rail: the page's own headings, the active one lit, nested headings indented under their parent, followed by the rail's complementary groups.
