# TopBarAuth (`top-bar/top-bar-auth`)

> The console bar for the signed-out and onboarding screens: sign in, sign up, password recovery and the first-run steps. A `AppHeader` in its default `content` placement with the brand at the start and one outlined Documentation button at the end. There is no navigation, no search and no account control, because there is no session to act on yet. Built from `AppHeader`, `Button` and `Brand`.

- Surface: app
- Source: `blocks/top-bar/top-bar-auth/top-bar-auth.vue` in `@aziontech/ui`
- MCP: `get_block("top-bar/top-bar-auth")`
- Components: [AppHeader](../../components/app-header.md), [Brand](../../components/brand.md), [Button](../../components/button.md)
- Skills: `azion-ui-navigation`, `azion-ui-layout`

## Asked as

auth header; signed-out header; login page header; onboarding header; public console header; header without navigation; logged-out top bar; cabeçalho de login; cabeçalho deslogado; barra do topo sem navegação; top bar; auth bar; signed-out top bar; barra de autenticação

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

| Prop       | Type     | What it does                        |
| ---------- | -------- | ----------------------------------- |
| `homeHref` | `string` | Where the brand goes (`/home`).     |
| `docsHref` | `string` | Where Documentation goes (`/docs`). |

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

- `auth/auth-sign-in` — the sign-in and sign-up card this bar sits above.
- `account/account-onboarding-form` — the first-run steps render the same bar.
- `shell/shell-console` — the bar once the user is signed in, rendered by `ConsoleLayout`.
- `top-bar/top-bar-creation` — the bar of a signed-in focused flow.

## Variants

- `Default` — primary (the code below)

Each variant is the same screen in another state: `get_block("top-bar/top-bar-auth", { variant })`, or the file under `blocks/top-bar/top-bar-auth/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { AUTH_COPY, type AuthCopy } from './auth-copy'

  /** Copy that replaces the English defaults, key by key. */
  export type AuthBarLabels = Partial<AuthCopy>

  export interface AuthBarProps {
    /** Where the brand goes. */
    homeHref?: string
    /** Where Documentation goes. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: AuthBarLabels
  }

  const props = withDefaults(defineProps<AuthBarProps>(), {
    homeHref: '/home',
    docsHref: '/docs',
    labels: () => ({})
  })

  const emit = defineEmits<{
    docs: [event: MouseEvent]
  }>()

  const copy = computed<AuthCopy>(() => ({ ...AUTH_COPY, ...props.labels }))
</script>

<template>
  <div class="w-full bg-(--bg-canvas)">
    <AppHeader
      :aria-label="copy.headerLabel"
      class="shrink-0"
    >
      <AppHeader.Brand
        :href="homeHref"
        :aria-label="copy.homeLabel"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
      <AppHeader.Center />
      <AppHeader.End>
        <Button
          :label="copy.documentation"
          variant="outline"
          size="medium"
          icon="az az-book"
          :href="docsHref"
          @click="(event: MouseEvent) => emit('docs', event)"
        />
      </AppHeader.End>
    </AppHeader>
  </div>
</template>
```

## `auth-copy.ts`

```ts
export const AUTH_COPY = {
  headerLabel: 'Console',
  homeLabel: 'Azion home',
  documentation: 'Documentation'
}

export type AuthCopy = typeof AUTH_COPY
```
