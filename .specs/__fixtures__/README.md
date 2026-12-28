# `.specs/__fixtures__/` — invalid specs

Each file in this directory is **intentionally broken**, and a test proves its check catches it.

Fixtures are **not** real components and are excluded from `/component-create` discovery (any name starting with `_` is ignored).

## Catalog

| Fixture | What's wrong | Test that reads it |
| --- | --- | --- |
| `_missing-jsdoc.md` | A row in the Props table has an empty JSDoc cell. | `packages/ui/test/standards/spec-prose.test.mjs` |
| `_kebab-event.md` | An event is named `onClick` instead of kebab-case. | `packages/ui/test/standards/spec-prose.test.mjs` |
| `_hex-token.md` | The Tokens table maps a region to `#0066ff` instead of a `var(--*)`. | `packages/ui/test/standards/spec-prose.test.mjs` |
| `_missing-constraints.md` | The Constraints section, which links `_constraints.md`, is absent. | `packages/ui/test/standards/spec-prose.test.mjs`, `contributing/hooks/test/run.mjs` |
| `_bad-checksum.md` | `status: approved` but `checksum` is wrong. | `packages/ui/test/standards/spec-prose.test.mjs` |

The same checks run on every real spec: props, events, tokens and the link to `_constraints.md` in `spec-prose.test.mjs`, the checksum in `check:spec-integrity`.

Update this README every time you add a fixture.
