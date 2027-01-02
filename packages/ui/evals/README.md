# Evals of the docs an agent reads

They answer one question: with a given version of the skills, the rules, the `AGENTS.md` block and the
`llms/` text, does an agent build a working screen, and what does it cost? Nothing here ships to npm
and no workflow runs it: each session is paid.

## How one run works

1. `create-vite` makes a clean app from the packed `@aziontech/ui`, theme and icons. Every arm has the
   same library code.
2. The fixture of the task goes on top: an API module that can be slow, empty, down or flaky.
3. The arm sets the docs: `before` and `now` take them from two folders, `none` has no docs at all.
4. `claude -p` does the task with no user settings, no MCP server, no web tool and no browser.
5. Code grades the result; no model does. It type-checks, builds, runs `check --strict`, looks for the
   expected components, then uses the page in Chromium and runs axe on each state.

A run **works** when it type-checks, builds and passes every behavior check. It is **to standard** when
`check --strict` and axe find nothing and the expected components are there.

## Run it

```bash
node evals/run.mjs plan                                  # what would run; free
node evals/run.mjs run --work <folder> --tarballs <folder> --before <folder> --now <folder> --pay
node evals/run.mjs grade --work <folder>                 # free, run it again after a grader changes
node evals/run.mjs report --work <folder> --out <file>
```

- `--tarballs` holds the output of `packWorkspace` in `scripts/lib/consumer-app.mjs`.
- `--before` and `--now` are repository files of two commits, made with `git archive`, never with a
  checkout.
- `--cells list-filters:now:2` repeats one task and arm.

The limits are in `lib/plan.mjs`: 30 runs, 40 US dollars, 3 at once. `run` stops before it can pass one.

## Do and don't

- Do look at the screenshots in `<work>/shots` before you believe a failure: when every arm fails
  the same check, the grader is usually wrong.
- Do repeat a cell before you call a difference real.
- Do run the graders on the untouched fixtures after you change one: every task must fail.
- Don't name a component or a block in a prompt.
- Don't change the library, the model and the docs in the same comparison.

The harness passes the app's `AGENTS.md` with `--append-system-prompt`, because Claude Code does not
load `CLAUDE.md` from a session scratch folder. In a real app the same text arrives by itself.

Results are in [`results/`](./results/).
