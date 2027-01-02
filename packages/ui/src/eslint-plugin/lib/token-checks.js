const TOKEN_CHECKS = [
  {
    id: 'hex-color',
    regex: /#[0-9a-fA-F]{3,8}\b/g,
    message:
      'Hex color hardcoded. Use semantic tokens (var(--primary), var(--bg-surface), var(--text-default), ...).'
  },
  {
    id: 'rgb-hsl',
    regex: /\b(rgba?|hsla?)\s*\(/g,
    message: 'RGB/HSL hardcoded. Use semantic tokens via var(--*).'
  },
  {
    id: 'tailwind-palette',
    regex:
      /\b(?:bg|text|border|ring|outline|fill|stroke|divide|placeholder|caret|accent)-(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
    message:
      'Tailwind palette color. Use semantic Azion UI tokens (var(--primary), var(--text-default), var(--bg-surface), ...).'
  },
  {
    id: 'typography-raw-size',
    regex: /\btext-(?:xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b(?!-)/g,
    message:
      'Raw Tailwind text size. Use a generated typography class (text-heading-md, ' +
      'text-body-sm, text-button-lg, text-label-md, ...) — ask the Azion UI MCP: list_tokens (no ' +
      'category) returns every typography class.'
  },
  {
    id: 'typography-raw-length',
    regex: /text-(?:\[length:var\(|\(length:)--text-/g,
    message:
      'Raw typography token. Use a generated typography class (text-heading-md, text-body-sm, text-button-lg, ...) — ask the Azion UI MCP: list_tokens (no category) returns every typography class.'
  },
  {
    id: 'leading-raw',
    regex: /\bleading-(?:\d+|tight|snug|relaxed|loose|[[(])/g,
    message:
      'Raw leading-* class. Line-height is part of the generated typography class (ask the Azion UI MCP: list_tokens); do not override.'
  },
  {
    id: 'tracking-raw',
    regex: /\btracking-(?:tightest|tighter|tight|wide|wider|widest|[[(])/g,
    message:
      'Raw tracking-* class. Letter-spacing is part of the generated typography class (ask the Azion UI MCP: list_tokens); do not override.'
  },
  {
    id: 'font-family-raw',
    regex:
      /\b(?:font-(?:sans|serif|mono|rubik|proto-mono)\b|(?<![\w-])font-(?:code|display)\b|font-[[(]family-name:)/g,
    message:
      'Raw font-family. Font family is part of the generated typography class (ask the Azion UI MCP: list_tokens); do not override.'
  },
  {
    id: 'font-weight-raw',
    wide: true,
    regex:
      /(?<![\w-])(?:font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\w-])|font-\[(?:weight:|\d)|font-\((?:weight|number):|\[font-weight:(?!inherit\]))/g,
    message:
      'Raw font-weight. The weight is part of the generated typography class (text-title-sm is ' +
      '500, text-body-sm 400; ask the Azion UI MCP: list_tokens); do not add font-medium, ' +
      'font-semibold, font-normal or a font-[…] weight next to it. To drop the browser bold of a ' +
      'th, strong or b, give it a typography class or [font-weight:inherit] ' +
      '(contributing/rules/styling.md).'
  },
  {
    id: 'legacy-color-util',
    regex:
      /(?<![\w-])(?:text-color|surface-(?:0|50|100|200|300|400|500|600|700|800|900|ground|section|card|overlay|border|hover))\b/g,
    message:
      'Legacy/external color utility. Use semantic Azion UI tokens (var(--text-default), var(--bg-surface), ...).'
  },
  {
    id: 'zero-with-unit',
    regex:
      /(?<![\w.])(?<!(?:calc|min|max|clamp)\((?:[^()]|\([^()]*\)|[\w-]+\()*)0(?:px|rem|em|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax|cm|mm|Q|in|pt|pc)(?![\w%])/gi,
    message:
      'Zero with a unit. A zero length takes no unit — write `0`, not `0px` / `0rem` / `0em` (contributing/rules/styling.md).'
  },
  {
    id: 'zero-unit-in-calc',
    regex:
      /(?<=(?:calc|min|max|clamp)\((?:[^()]|\([^()]*\)|[\w-]+\()*)(?<![\w.])0(?!rem)(?:px|rem|em|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax|cm|mm|Q|in|pt|pc)(?![\w%])/gi,
    message:
      'Zero with the wrong unit inside a math function. `calc()`/`min()`/`max()`/`clamp()` require a unit on the zero — write `0rem`, not `0px` / `0em` (contributing/rules/styling.md).'
  },
  {
    id: 'dead-token-shorthand',
    regex: /-\((?=[^)]*--)[^)]*\s[^)]*\)|\[--\(/g,
    message:
      'Malformed token shorthand — the style NEVER applies (Tailwind emits nothing for a space ' +
      'inside the parens; an inverted `[--(token)]` emits an invalid value the browser ' +
      'discards). Write `prop-(--token)` / `prop-(type:--token)` with no whitespace inside the ' +
      'parens, and `[--token:value]` to DECLARE a custom property (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'container-query-on-container',
    regex: /(["'`])(?=[^"'`]*@container\/([\w-]+)(?![\w-]))[^"'`]*@[^\s"'`/]*\/\2:/g,
    message:
      'Container-query variant on the element that declares the container. A container query ' +
      'never matches its own container, so `@xl/name:` on the `@container/name` element NEVER ' +
      'applies. Put the variant on a child of the container (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'nth-child-of-selector',
    regex: /:nth-(?:last-)?child\([^)\s"'`]*_of_/g,
    message:
      'An `:nth-child(… of S)` or `:nth-last-child(… of S)` variant. Chromium re-checks the ' +
      'selector list against every sibling whenever one is inserted, so on a list or a virtual ' +
      'table body each mounted row restyles all its siblings (the composed Table body went from ' +
      '196 ms to 672 ms of scroll style recalc). Use a plain `:last-child` / `:first-child`, ' +
      'move the odd row out of the list, or mark it with a data attribute (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'has-on-scroll-frame',
    regex: /(?<![\w-])(?:group|peer)-has-(?:\[[^\s"'`]*\]|[\w-]+)\/scroll:/g,
    message:
      'A :has() variant read from the scroll frame (`group-has-[…]/scroll:`). The frame wraps ' +
      'every row, so Chromium re-checks the :has() whenever a row mounts and restyles the ' +
      'whole table on every scroll frame (the 10k-row virtual DataTable went from 228 ms to ' +
      '3,580 ms of style recalc). Get the result from the stacking order (the table scroll cue ' +
      'sits below the frozen cells), or measure the state in script, set a data attribute on ' +
      'the frame and read it with `group-data-[…]/scroll:` (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'universal-sibling-selector',
    wide: true,
    regex: /\[&[^\]\s"'`]*?[+~]_?\*\]:/g,
    message:
      'A sibling variant whose subject is the universal selector (`[&+*]:`, `[&~*]:`, ' +
      '`[&>*+*]:`). It compiles to a rule like `.x + *`, so Chromium checks every element ' +
      'inserted anywhere the stylesheet applies against it (one such rule made each scroll frame ' +
      'of the virtual DataTable restyle three quarters of the table). Put the spacing on the ' +
      'element itself with `not-last:` or `not-first:`, use `[&>*:not(:first-child)]:`, or name ' +
      'the sibling (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'rtl-double-flip',
    wide: true,
    regex:
      /(["'`])(?=[^"'`]*(?<![\w-])az-(?:(?:circle-(?:chevron|arrow)|chevrons?|arrow(?:-down|-up)?|caret)-(?:left|right)(?:-to-line)?|panel-left(?:-close|-open)?|panel-right|delete-left|forward|log-(?:in|out)|reply|send|undo)(?![\w-]))[^"'`]*?(?<![^\s"'`])(?:[^\s"'`]*:)?rtl:-?rotate-180(?![^\s"'`])/g,
    message:
      'rtl:rotate-180 on a directional icon. `@aziontech/ui/styles` already mirrors every ' +
      'directional `az-*` glyph under RTL with `scale: -1 1`; adding a rotation composes with ' +
      'it and the arrow points the WRONG way. Drop the rotation (or use `rtl:-scale-x-100`, ' +
      'which sets the same scale) (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'truncate-tight-code',
    wide: true,
    regex:
      /(["'`])(?=[^"'`]*(?<![\w-])(?:truncate|line-clamp-\d+|text-ellipsis)(?![\w-]))[^"'`]*?(?<![\w-])(?:[^\s"'`]*:)?text-label-code-(?:sm|md|lg)(?![\w-])|(["'`])(?=[^"'`]*(?<![\w-])text-label-code-(?:sm|md|lg)(?![\w-]))[^"'`]*?(?<![\w-])(?:truncate|line-clamp-\d+|text-ellipsis)(?![\w-])/g,
    message:
      'A truncating line in a text-label-code-* class. The code label roles have line-height 1, so ' +
      'the overflow clip of truncate or line-clamp cuts the descenders (g, p, y, the underscore) ' +
      'off a single line. Keep the truncate and swap the role for the code body role of the same ' +
      'size (text-label-code-sm to text-body-code-sm, -md to text-body-code-md, -lg to ' +
      'text-body-code-lg), which has a real line height (contributing/rules/styling-utilities.md).'
  },
  {
    id: 'off-brand-orange',
    wide: true,
    regex:
      /(?<!\w)(?:--text-(?:primary|brand)(?![\w-])|(?:--color-)?(?:alpha-orange|brand-primary|orange)-(?!500(?![\w-]))\d{2,3}(?![\w-]))/g,
    message:
      'An orange text colour or an orange that is not the logo orange. Content uses one orange, ' +
      'the logo orange #F3652B as var(--primary): a fill behind --primary-foreground text, or a ' +
      'bar, underline, glyph or glow beside text in --text-default. It is never the colour of text, ' +
      'which misses WCAG AA on light surfaces. --text-primary and --text-brand were removed in 6.0 ' +
      '(use --text-default), and the other steps of the orange scale stay inside the theme ' +
      '(rules/azion-ui-tokens.md).'
  },
  {
    id: 'status-fill-as-text',
    wide: true,
    regex: /(?<![\w-])text-\((?:color:)?--(?:danger|success|warning|info)\)/g,
    message:
      'A status fill colour used as text or icon colour. --danger, --success, --warning and ' +
      '--info are fills and vanish on a surface: a status icon on a surface is the -mark ' +
      'token, error text is --text-danger, text on the fill is its -foreground ' +
      '(rules/azion-ui-tokens.md).'
  },
  {
    id: 'color-logo-interpolated',
    wide: true,
    regex: /(?<![\w-])az-color\s+(?:az-)?(?:\$\{|["'`]\s*\+)/g,
    message:
      'A colour logo class built at runtime (`az-color az-${name}`). The stylesheet compiles only ' +
      'the colour logos whose whole class appears in scanned source, so a built class paints ' +
      "nothing. Write each full class ('az-color az-react'), or list a logo that only arrives in " +
      'data with @source inline("az-react") in azion-ui.css (rules/azion-ui-performance.md).'
  },
  {
    id: 'long-form-focus-ring',
    wide: true,
    regex:
      /(?<![^\s"'`])(?<!focus-visible:ring-1(?![\w-])[^"'`]*)(?:[^\s"'`]*:)?focus-visible:ring-(?:2|\((?:color:)?--ring-color\))(?![^\s"'`])(?![^"'`]*focus-visible:ring-1(?![\w-]))/g,
    message:
      'A long-form focus ring (`focus-visible:ring-2 focus-visible:ring-(--ring-color)`). Use the ' +
      'theme utility, so every control draws one indicator and the browser outline stays off: ' +
      '`focus-ring`, `focus-ring-offset` (2px clear of the control on --bg-canvas) or ' +
      '`focus-ring-inset`; a variant prefix works on them (`data-[link]:focus-ring-offset`), and ' +
      'another offset goes beside `focus-ring` (contributing/rules/accessibility.md).'
  },
  {
    id: 'disabled-pointer-events',
    wide: true,
    regex:
      /(?<![\w-])(?:(?:group|peer)-)?(?:(?:aria|data)-)?\[?disabled(?![\w-])[^\s"'`:]*:(?:[^\s"'`]*:)?pointer-events-none(?![\w-])/g,
    message:
      'pointer-events-none on a disabled part hides the not-allowed cursor and the disabledReason title; the disabled attribute or the click guard already blocks the action. ' +
      'Show `cursor-not-allowed`, with the hover and press fills off (contributing/rules/component-states.md, decision F16-3).'
  },
  {
    id: 'arbitrary-transition',
    wide: true,
    regex: /(?<![\w-])transition-\[/g,
    message:
      'An arbitrary transition property list (`transition-[…]`). Use the named utility that covers every property the element animates: `transition-transform` (transform, translate, ' +
      'scale, rotate), `transition-opacity`, `transition-colors`, `transition-shadow`, `transition` (all of those plus filter) when it moves and fades, or `transition-all` on a box ' +
      'that only changes its size (a 0fr to 1fr grid track, a measured height). A hand-written list drifts: `transition-[transform]` never animates `translate-*` or `scale-*`, ' +
      'which Tailwind v4 compiles to the standalone translate and scale properties (skills/azion-ui-motion-polish).'
  },
  {
    id: 'class-in-defineprops',
    regex: /defineProps\s*[<(][^>)]*['"]?class['"]?\s*:/s,
    message:
      '`class` declared in defineProps. Use useAttrs() + inheritAttrs:false + rootClasses with attrs.class.'
  },
  {
    id: 'any-type',
    regex: /(?::\s*any\b(?!-)|<any>|\bas\s+any\b|Array<any>|Record<[^>]*any[^>]*>)/g,
    message: '`any` type. Provide a proper TypeScript type.'
  },
  {
    id: 'ts-ignore',
    regex: /\/\/\s*@ts-(?:ignore|nocheck|expect-error)\b/g,
    message: '`@ts-ignore`/`@ts-nocheck`/`@ts-expect-error`. Fix the underlying type issue.'
  },
  {
    id: 'js-class-preset',
    regex: /\bconst\s+\w*[Cc]lasses\s*=\s*(?:[{[]|computed\b)/g,
    message:
      'JS class preset (const *Classes = {…}/[…]/computed). Put utilities inline on the root class + switch variants with data-* (contributing/rules/styling.md).'
  },
  {
    id: 'style-block',
    regex: /<style[\s>]/g,
    message:
      'Component-local <style> block. Styles live inline on the root class as Tailwind utilities; no <style>/scoped CSS (contributing/rules/styling.md).'
  },
  {
    id: 'keyframes-local',
    regex: /@keyframes\b/g,
    message:
      'Component-local @keyframes. Add the animation to packages/theme/src/tokens/primitives/animations/animate.js (run /animation-add) and use the animate-* utility.'
  },
  {
    id: 'animate-arbitrary',
    regex: /\banimate-[[(]/g,
    message:
      'Arbitrary animate-[…] value. Use a catalogued animate-* utility, or add one via /animation-add (primitives/animations/animate.js).'
  },
  {
    id: 'motion-hardcoded',
    regex: /\b(?:duration|delay|ease)-[[(]/g,
    message:
      'Hardcoded duration/ease/delay. Use the duration/ease tokens (ask the Azion UI MCP: list_tokens category "ease", or "animations" for the catalogued animate-* utilities).'
  }
]

export const TOKEN_MESSAGES = Object.fromEntries(TOKEN_CHECKS.map((c) => [c.id, c.message]))

export function tokenChecksApply(rel) {
  return (
    rel.startsWith('packages/ui/src/components/') &&
    !/\.(test|spec)\.[tj]s$/.test(rel) &&
    /\.(vue|css|scss|ts)$/.test(rel)
  )
}

export const WIDE_TOKEN_DIRS = ['packages/ui/blocks/', 'packages/ui/examples/']

const WIDE_TOKEN_CHECKS = TOKEN_CHECKS.filter((c) => c.wide)

export function tokenChecksFor(rel, wideDirs = WIDE_TOKEN_DIRS) {
  if (tokenChecksApply(rel)) return TOKEN_CHECKS
  if (
    wideDirs.some((dir) => rel.startsWith(dir)) &&
    !/\.(test|spec)\.[tj]s$/.test(rel) &&
    /\.(vue|css|scss|ts|js)$/.test(rel)
  ) {
    return WIDE_TOKEN_CHECKS
  }
  return []
}

export function scanTokens(content, checks = TOKEN_CHECKS) {
  const found = []
  for (const c of checks) {
    c.regex.lastIndex = 0
    const matches = content.match(c.regex)
    if (matches) for (let i = 0; i < matches.length; i++) found.push(c.id)
    c.regex.lastIndex = 0
  }
  return found
}
