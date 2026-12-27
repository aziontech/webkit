# TopBarAuth

The top bar of every signed-out and first-run screen: sign in, sign up, password recovery and the onboarding steps. The user has no session yet, so the bar has one job: say where they are (Azion) and offer the one way out that needs no account, the documentation. Everything a signed-in bar carries (navigation, search, Create, the account avatar) is left out because there is nothing to act on.

## When to use

- Use top-bar-auth on signed-out and onboarding screens (brand + Documentation, no navigation).
- Above the auth card on sign in, sign up, reset password and MFA screens (`auth/auth-sign-in`).
- Above the onboarding steps that run before the organization exists (`account/account-onboarding-form`).

## When not to use

- Any page with a session: `ConsoleLayout` already renders the console bar (`shell/shell-console`); a create, edit or deploy flow uses `top-bar/top-bar-creation`.
- Documentation pages: `DocLayout` renders their bar (`shell/shell-docs`). Marketing pages: `SiteLayout` and `SiteHeaderSection` render theirs (`shell/shell-site`).

## Building blocks

### A. Bar — `AppHeader` (required)

The bar in its default `content` placement, labelled `aria-label="Console"`. Fill `AppHeader.Brand` and `AppHeader.End`; keep `AppHeader.Center` empty. Never a bare `<header>`.

### B. Brand — `Brand` (required)

`variant="default"`, `size="small"`, inside `AppHeader.Brand` with `href` set to the home route and `aria-label="Azion home"`, so the brand renders as the link. `AppHeader.Brand` carries the focus ring and a hover opacity that respects `motion-reduce`; do not wrap the logo in a hand-made anchor.

### C. Documentation — `Button` (required)

One outlined, medium button with the book icon and an `href` to the docs. It is the only action in the bar; do not add Contact, Sign up or a language switch next to it.

## Data

The bar shows no records and fetches nothing; a real app sets only where its two links go. `AuthBarProps` is exported from `top-bar-auth.vue`.

| Prop       | Type            | What it does                                         |
| ---------- | --------------- | ---------------------------------------------------- |
| `homeHref` | `string`        | Where the brand goes (`/home`).                      |
| `docsHref` | `string`        | Where Documentation goes (`/docs`).                  |
| `labels`   | `AuthBarLabels` | Copy that replaces the English defaults, key by key. |

| Event  | Payload   | When                                                              |
| ------ | --------- | ----------------------------------------------------------------- |
| `docs` | `(event)` | Documentation was clicked; call `preventDefault` to route in-app. |

To go live, point the links at the app's routes:

```vue
<script setup lang="ts">
  import TopBarAuth from './top-bar-auth.vue'
</script>

<template>
  <TopBarAuth
    home-href="/"
    docs-href="https://example.com/docs"
  />
</template>
```

## Do

- Keep the bar identical across every signed-out step so the user knows they are still in the same flow.
- Let the page under it own the heading and the primary action (the auth card).

## Don't

- Don't add an avatar, a menu or a search: a control that implies a session reads as broken when there is none.
- Don't put the Sign in or Sign up switch in the bar; it lives in the card as a link.

## Copy

- **Translate or reword through `labels`:** every string lives in `auth-copy.ts`; pass `labels` with any key (`{ documentation: 'Documentação' }`) to replace it.
- **Documentation button:** one noun, sentence case, no icon-only variant: `Documentation`.
- **Brand link label:** names the destination: `Azion home`.

## Accessibility

- The `AppHeader` is a landmark with its own label (`Console`); keep one per page.
- The brand is a link with an accessible name, not a decorative image.
- Tab order is brand, then Documentation; nothing else in the bar takes focus.

## States

- Default: the only state; the bar never changes between signed-out steps, and `homeHref` / `docsHref` only move its links.

## Related

- `auth/auth-sign-in`: the sign-in and sign-up card this bar sits above.
- `account/account-onboarding-form`: the first-run steps render the same bar.
- `shell/shell-console`: the bar once the user is signed in, rendered by `ConsoleLayout`.
- `top-bar/top-bar-creation`: the bar of a signed-in focused flow.
