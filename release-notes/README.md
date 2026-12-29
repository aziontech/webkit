# Release notes

One small file per change that people will notice: in a component, a block, a demo or a pattern, in the
theme tokens and fonts, the icons, the MCP server, a brand page or a template. At a release the files
become the page of that version on [Releases](https://design.azion.run/releases), a
section of `CHANGELOG.md` and the answer of the MCP tool `list_releases`. Commit titles say what we did;
a note says what it means for the person who uses it.

## When a note is needed

A pull request titled `feat`, `fix` or with `!` (a breaking change) that changes a file shipped in
`@aziontech/ui`, `@aziontech/theme`, `@aziontech/icons` or `@aziontech/ui-mcp` needs one. The
`release-note` gate asks for it. Tests, docs, tooling and derived files do not count. CI reads the pull request title; on
your machine the gate reads the commits you have not pushed.

When nobody who uses the package would notice, say so in a commit message or in the pull request
body, on its own line, with the reason:

```
Release-note: none, the fix only touches a component that was never released
```

A breaking change always needs its note.

Brand pages and templates ship in no package, so the gate never asks for a note about them. Add one
all the same when the people who use them should hear about the change, such as a new slide layout or a
new rule for the logo. It goes out with the next version.

## How to write one

Add `release-notes/<short-name>.md`:

```md
---
type: new
package: ui
names: Button
for: Apps with a toolbar over an image.
do: Nothing. Set `variant="ghost"` where you want it.
---

A ghost look with no border and no fill until the pointer is over it.
```

| Line | What goes there |
| --- | --- |
| `type` | `breaking`, `new`, `improved` or `fixed` |
| `package` | `ui`, `theme` (tokens and fonts), `icons`, `ui-mcp` (the MCP server), `brand` (brand pages) or `templates` (slides, documents, spreadsheets); more than one with commas |
| `names` | The components, blocks, tokens, icons, tools, pages or templates, as people know them, with commas |
| `for` | Who the change affects |
| `do` | What that person has to do; `Nothing.` when it is nothing |
| text | What changed, in one or two short sentences (400 characters at most) |

- **Do:** write for a person who has not read the code. Say what they can do now, or what stopped
  going wrong.
- **Do:** put two unrelated changes in two files.
- **Don't:** repeat the commit title, or name a pull request, an issue, a decision or a file of this
  repository.

## What happens to the files

1. The note merges with its change. The Releases page shows it at once, under the version that is not
   out yet.
2. release-please cuts the version from the commit titles, as before.
3. `release-notes.yml` then opens one pull request that moves the notes of that tag to
   `apps/docs/content/releases/<version>.md` and `CHANGELOG.md`, and deletes the files here. Notes
   that merged after the tag stay for the next version.

To write the page of the next version ahead of time, as 6.0 does, add
`apps/docs/content/releases/<version>.md` with no `date`. The notes join it, and the release fills in
the date.
