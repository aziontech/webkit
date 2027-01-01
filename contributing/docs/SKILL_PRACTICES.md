# Writing practices for skills, rules and agent instructions

How to write the text an AI agent reads, so it costs little and nothing important gets lost. Azion UI
follows these practices, and tests hold the ones a machine can check. They apply to any repository
with skills, so other Azion teams can take them as they are.

## Why it matters

Everything an agent reads takes space from the task. Before these practices, a session in this
repository started with about 100,000 tokens of rules, even to change one icon, and an app using
Azion UI was told to read 450,000 characters before its first screen. An agent also follows a long
text worse: when a conversation is summarized, Claude Code keeps only the first 5,000 tokens or so of
each skill.

## The limits

CI holds every limit in this table for every `.md` file of the repository. No file is recorded as an
exception.

| Text | Target | Limit |
| --- | --- | --- |
| `SKILL.md` | 20,000 characters | 24,000 |
| A file in the skill's `references/` | 20,000 | 24,000 |
| A rule, for an app or for contributors | 20,000 | 24,000 |
| An agent brief or a command | 20,000 | 24,000 |
| `AGENTS.md`, `CLAUDE.md` and the `AGENTS.md` block an app installs | as short as it can be | 24,000 |
| The `description` of a skill, an agent or a command | 300 to 500 | 1,024 |
| Every other document: README, guide, package docs, spec, block guidelines | 30,000 | 40,000 |
| An answer of an MCP tool (pages for a list, parts for a text) | as short as the question allows | 40,000 |
| What an agent reads before its first task (index and entry skill) | 40,000 | 60,000 |

Four characters are about one token.

Two groups have no limit here:

- **Registers.** A record an agent searches and never reads from top to bottom, such as the decision
  register, the roadmap or a changelog. Each one is named in one list with its reason. A long guide is
  not a register: split it.
- **Generated pages.** Their generator has its own check.

## Practices

### 1. Split by task, not by size

`SKILL.md` holds what every task needs: when to use the skill, the decision tables, each hard rule in
one line, and a table that says which file to open for which task. The detail of one task goes in
`references/<topic>.md`.

- A reference stands alone: it has a title, says what it covers and never needs a second reference to
  make sense.
- The link says when to open it: "Before you write a drawer, read `references/drawers.md`", not
  "see also".
- References go one level deep. A reference never sends the reader to another reference for a rule.

### 2. Keep the hard rules in the first file

A rule that must never be broken stays in `SKILL.md`, in one line, even when its explanation moves to
a reference. A rule that lives only in a reference is a rule an agent may never see.

### 3. Say each rule once

One rule has one home. Other files link to it. Two copies drift apart, and an agent that finds both
follows either one.

### 4. Load a rule only for the files it covers

A rule for one kind of file names those files. In Claude Code, that is the `paths` list at the top of a
file in `.claude/rules/`:

```yaml
---
paths:
  - 'packages/ui/src/components/**/*.vue'
---
```

Only the short index and the rules of every task (branches and pull requests, for example) load
always. The index says how to find the rest, so an agent without this feature finds them too.

### 5. Write the description for the choice

The description is all an agent sees when it decides whether to open the skill, and every description
sits in every conversation. Say what the skill does and when to use it, with the words a person would
type. Leave out how it works.

### 6. Make every example run

An agent copies an example as it is. Compile or run the samples in a test. Take names, props and
commands from the code, never from memory.

### 7. Point at the source instead of copying it

A number, a list or a table that lives in code or in a data file is linked, not copied. A copied
number is wrong after the next change.

### 8. Leave the history out

Decision codes, dates, who asked and how it used to work belong in the decision register. The skill
says what to do today, and why when the reason helps the choice.

### 9. Write only what the reader can open

A published skill links only to files that ship with it or to public pages.

### 10. Prove nothing was lost

When you split or shorten a text, compare the old and the new one sentence by sentence with a script,
and account for every sentence that is gone.

## Do

- Start a new skill from the task: what does the agent have in front of it, and what must it decide?
- Prefer a table for a choice, a numbered list for steps and one sentence for a rule.
- Give a check for each rule: a lint rule, a test, or a named review.
- Measure after a change: how many characters does an agent read to finish one real task?

## Don't

- Add a paragraph to a long skill because it is the easiest place.
- Repeat a rule to make it stronger.
- Tell an agent to read everything first.
- Raise a limit to make a check pass. Split the text.

## How to apply them to an existing skill

1. Measure every `SKILL.md`, its description and everything that loads at the start of a session.
2. Fix wrong and contradicting text first, so an error does not end up in two files.
3. Mark each section as "every task" or "one task". The first group stays; each task in the second
   becomes a reference.
4. Merge the repeated rules and keep the clearest wording.
5. Write the "which file for which task" table.
6. Compare old and new, and account for what is missing.
7. Add the size check to CI, so the text does not grow back.

## What checks them here

- `pnpm --filter @aziontech/ui check:doc-size`: the size of every `.md` file and every description,
  on every pull request. It walks the files git knows, so a new document is measured with nothing to
  add, and it fails a document in a folder that has no kind yet. The kinds, the registers and the
  generated pages are one table in `contributing/hooks/lib/doc-size.mjs`.
- `contributing/hooks/validate-authoring-docs.mjs`: the same check when an agent writes the file.
- `packages/ui/test/standards/first-read.test.mjs`: what an app's agent reads before its first task.
- `packages/ui/test/standards/invariant.test.mjs`: every contributor rule names the files it covers.
- `packages/ui/test/standards/skill-samples.test.mjs`: the samples compile.
- `packages/ui/test/standards/doc-links.test.mjs`: the links resolve.
