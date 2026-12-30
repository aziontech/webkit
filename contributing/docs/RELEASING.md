# Releasing Azion UI

How a version reaches npm and how its notes are written. Read it when you prepare a release or write a
release note. The steps of the 6.0 release are in [`RELEASE_RUNBOOK.md`](./RELEASE_RUNBOOK.md).

Releases are automated by [release-please](https://github.com/googleapis/release-please) ([`release-please.yml`](../../.github/workflows/release-please.yml)) — the Release PR model. Merging `feat` / `fix` / breaking commits to `main` creates or updates a pending **Release PR** (version bumps + changelogs); merging that Release PR creates the release. The four packages share one version: one Release PR bumps all four `package.json` files and the root [`CHANGELOG.md`](../../CHANGELOG.md) together, and merging it creates one `vX.Y.Z` tag and one GitHub Release. The same job then dispatches the four publish workflows from `main` with that tag (a release published by hand fires them through `release: published`):

- [`publish-icons.yml`](../../.github/workflows/publish-icons.yml) → `@aziontech/icons`
- [`publish-theme.yml`](../../.github/workflows/publish-theme.yml) → `@aziontech/theme`
- [`publish-ui.yml`](../../.github/workflows/publish-ui.yml) → `@aziontech/ui`
- [`publish-ui-mcp.yml`](../../.github/workflows/publish-ui-mcp.yml) → `@aziontech/ui-mcp`

Each of them calls one shared workflow, [`release-package.yml`](../../.github/workflows/release-package.yml), which runs in the `npm` GitHub environment, so it waits for a required reviewer to approve the deployment before it gets an npm token. A publish run only starts from `main` or from a release tag of its own package, and it refuses a tag whose commit is not on `main`. It packs the tarball once, writes an SBOM of what a consumer installs (Syft, SPDX and CycloneDX), stops on a high or critical vulnerability (Grype), signs the tarball (Cosign, keyless), publishes that exact tarball with npm provenance, and attaches the SBOM, the signature bundle and `SHA256SUMS` to the GitHub Release.

[`security.yml`](../../.github/workflows/security.yml) runs the Azion security scan on every pull request that runs `governance`, on every push to `main` and every week: Gitleaks over the full history, osv-scanner over the lockfiles and Semgrep. A reviewed Gitleaks finding goes in `.gitleaksignore`, which `@aziontech/security-office` owns. The repository follows the Azion Engineering Playbook compliance checks. The one waiver, in `.azion-compliance.yml`, covers the per-package tags made before the switch to one version (`@aziontech/ui@5.13.0` and older), which stay as they are; every new tag is `vX.Y.Z`. `release-please-config.json` sets `last-release-sha` to the 5.13.0 release commit so the first shared changelog starts there: move it to the last 5.x release commit if `main` releases again before 6.0 merges, and delete it once `v6.0.0` is out. Report a vulnerability as described in [`SECURITY.md`](../../SECURITY.md).

## Release notes

People who use Azion UI, its theme, icons and MCP server, the brand pages or the templates read notes written for them, not commit titles.

1. **With the change.** A pull request that ships a `feat`, a `fix` or a breaking change of a published package adds one small file in [`release-notes/`](../../release-notes/README.md): what changed, who it affects and what to do. `check:release-note` fails without it. When nobody can notice the change, write `Release-note: none, <reason>` in the commit message or in the pull request body; a breaking change always has a note. A change to a brand page or a template needs none, and may carry one when people should hear about it.
2. **Until the release.** The notes show on [Releases](https://design.azion.run/releases) as not released yet, and `pnpm sync:base` puts them in the catalog, so the published package carries them for agents (the MCP tool `list_releases`, and `llms/releases.md`).
3. **At the release.** release-please cuts the version and dispatches [`release-notes.yml`](../../.github/workflows/release-notes.yml), which runs [`scripts/release-notes.mjs`](../../scripts/release-notes.mjs): it writes the notes that were at the tag to `apps/docs/content/releases/<version>.md` and to the entry of that version in `CHANGELOG.md` ("What changed for you"), deletes their files, and opens a pull request titled `docs(ui): release notes for <version>`. Read it and merge.

A release with no note file falls back to notes Claude writes from the merged pull requests that touch a component, a block, a demo, a pattern, the theme, the icons, the MCP server, a brand page or a template; only that path needs the `ANTHROPIC_API_KEY` secret. To run it for one version by hand, use the workflow's `version` input. The notes of 6.0 are written ahead, in [`6.0.0.md`](../../apps/docs/content/releases/6.0.0.md): it has no date until the release gives it one, and until then an edit to it counts as a note.

The 6.0 launch is the exception: its one-time settings, approvals and first publish are listed in order in [`contributing/docs/RELEASE_RUNBOOK.md`](./RELEASE_RUNBOOK.md). Otherwise there is no manual release step. If you need a merge that does not produce a release, use `chore:` or `docs:` (no version bump).
