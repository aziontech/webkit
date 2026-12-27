# Design tokens: 1. Foundations — design tokens

> Part of [Design tokens](../tokens.md).

**Every visual decision comes from a token.** Raw values are blocked; the token is always the answer, and using it is what makes light/dark theming work for free.

| Foundation | ✅ Use | ❌ Never |
| --- | --- | --- |
| Color | `var(--primary)` · `var(--bg-surface)` · `var(--text-default)` · `var(--border-default)` · feedback `--success/--warning/--danger/--info` (+ `-foreground`/`-border`) | `#f3652b` · `rgb(…)` · `hsl(…)` · Tailwind palette (`text-blue-600`, `bg-gray-500`) |
| Typography | generated classes — `text-heading-md`, `text-body-sm`, `text-button-lg`, `text-label-md`, `text-overline-md` (font + size + line-height + tracking bundled) | `text-sm` · `leading-*` · `tracking-*` · `font-family` · `text-[length:…]` |
| Spacing | the semantic scale `var(--spacing-2xs…2xl)` — `p-(--spacing-md)`, `gap-(--spacing-sm)` | the primitive numeric scale (`--spacing-1…-96`) · `p-4` when a token applies · `p-[13px]` |
| Shape | `rounded-(--shape-button)` · `--shape-card` · `--shape-control` · `rounded-[inherit]` for pseudo-elements | `rounded-lg` · numeric radii |
| Shadow | `shadow-(--shadow-md)` | bare `shadow-md` · hex/rgb elevation · legacy `--card-shadow` |
| Motion | catalogued `animate-*` utilities + `transition-*` with token durations; **every** motion class pairs with `motion-reduce:` | local `@keyframes` · `animate-[…]` / `duration-[…]` arbitrary values · animation libraries |

If a design needs a color/size that has no token, that is a **theme gap**: record it and propose the token, never inline the raw value "until the theme catches up".

**Enforced by:** `validate-tokens` (write-time + the CI ratchet) · `azion-ui/no-hardcoded-color` + the stylelint config (consumer lint).

---
