# ShellSite (`shell/shell-site`)

> The website shell: `SiteLayout` composed once in the app around RouterView, so the chrome is never rebuilt per page. The navigation is the SiteHeaderSection data (the azion.com mega-menus, Pricing, Contact, Login and Start for free, every item with its `href`) in `navigation`, and the footer is the SiteFooterSection data (`variant: 'site'`, columns, socials, status line, languages) in `footer`; the layout paints the canvas, owns the single `<main>`, and opens a ⌘K / Ctrl K Command palette that lists every navigation destination. Every page is only its sections in the default slot: one `Hero` band opening the page, then every section stacked inside one framed `Container max-width="site"` separated by hatched `Spacer`s, ending on a closing frame that draws no rule of its own, so the SiteFooterSection's full-width top rule, with its corner marks, closes the page frame. The hero and the sections resolve to the site measure, which is the only reason the side rules running down the page are continuous; the footer spans the page like the bar. Built from `SiteLayout`, `Hero`, `Button`, `Container`, `Spacer`, `Module`, `RegistrationFrame`, `Stats` and `Texture`. The full mega-menus and the navigation sheet are documented on the SiteHeaderSection component page (Marketing › Website › Page sections).

- Surface: site
- Source: `blocks/shell/shell-site/shell-site.vue` in `@aziontech/ui`
- MCP: `get_block("shell/shell-site")`
- Components: [Button](../../components/button.md), [Container](../../components/container.md), [Hero](../../components/hero.md), [Module](../../components/module.md), [RegistrationFrame](../../components/registration-frame.md), [SiteLayout](../../components/site-layout.md), [Spacer](../../components/spacer.md), [Stats](../../components/stats.md), [Texture](../../components/texture.md)
- Skills: `azion-ui-layout`

## Asked as

site shell; marketing site layout; landing page layout; website layout; marketing page frame; layout do site; estrutura do site; página de marketing; website shell; marketing site shell; site layout component; SiteLayout; layout do site com SiteHeaderSection

The marketing shell: one continuous frame — the site bar, a hero band that states the offer and the two next steps, every section stacked inside one framed container separated by hatched gaps, and the site footer closing the frame. The chrome is `SiteLayout`, composed once in the app around `RouterView` with the `SiteHeaderSection` and `SiteFooterSection` data; each page is only its sections, in the layout's slot.

## When to use

- Product, solution, company and landing pages on the public site.

## When not to use

- Documentation: `shell/shell-docs`. Product UI: `shell/shell-console`.
- A one-off campaign page with no site navigation: render its sections on their own.

## Building blocks

### A. Site chrome — `SiteLayout` (required)

Composed once in the app's root around `RouterView`. `navigation` is the `SiteHeaderSection` data (menus, Pricing link, Contact, Login, Start for free) with an `href` on every item, so each one is also a palette destination; `footer` is the `SiteFooterSection` data with `variant: 'site'` (columns, socials, status line, languages). It owns the bar, the single `<main>`, the footer, the ⌘K / Ctrl K search palette and the canvas paint. The block takes both through its own `navigation` and `footer` props (`ShellSiteProps` is exported from `shell-site.vue`); left out, the azion.com data in `sample.ts` renders. Its default slot is the page's sections (`<RouterView />` in the app); left empty, a sample landing page (hero, figures, closing frame) stands in.

### B. Opening band — `Hero` (required)

`variant="band"`, `size="large"`, `max-width="site"`; `Hero.Title` carries the eyebrow, title, description and the two actions, centred.

### C. Actions — `Button` (required)

The hero's primary and outlined large buttons, worded like the bar's actions.

### D. Frame — `Container` (required)

`max-width="site"`; every section after the hero stacks inside it.

### E. Separator — `Spacer` (required)

`hatch` between sections. Use it instead of margins.

### F. Section — `Module` (required)

One per section; here unpadded and undivided around a framed figure row.

### G. Framed area — `RegistrationFrame` (required)

Draws borders and corner marks; the closing frame uses `borders="none"` so it draws no rule of its own and hands the corner to the footer. It follows the last section with no `Spacer` before it: its fill is the one band between the last section and the footer. When the page ends on a closing section (`ClosingCallToActionSection`, `NewsletterSection`, or `TemplateGallerySection` with `closing`), drop both the trailing `Spacer` and this closing frame: the section draws its own, and a second one doubles the close (`azion-ui/no-gap-after-closing-section`).

### H. Figures — `Stats` (optional)

A row of headline figures inside a `RegistrationFrame`.

### I. Texture — `Texture` (optional)

`variant="lines"`, the decorative fill of the closing frame.

## Do

- Compose `SiteLayout` once, in the app's root, and render each route's sections in its default slot.
- Set `data-theme="dark"` on `<html>` (in `index.html`) for the dark site, so the layout, the teleported mega-menus and the palette all resolve the dark tokens.
- Keep every band on the site measure; one off-measure section breaks the side rules.
- Give every navigation item an `href`; add extra palette groups (articles, docs results) in the `search` slot.
- Separate sections with `Spacer`, not with spacing utilities.
- Keep one primary action per band.

## Don't

- Never add `SiteHeaderSection`, `SiteFooterSection`, `AppHeader` or `Footer` to a page; the layout already renders them.
- Never render a second `<main>`; the layout owns the landmark.
- Don't wrap the layout's slot content in a border, padding or `max-w-*` of its own.
- Don't nest a second `Container`.
- Don't put interactive content inside `Texture`; it is decoration.

## Copy

- **Translate or reword through `labels`:** every string lives in `site-copy.ts`; pass `labels` with any key (`{ startForFree: 'Comece grátis' }`) to replace it.
- **Hero title:** the outcome in sentence case, under ten words. **Eyebrow:** the product name: `Functions`.
- **Hero actions:** match the bar's wording and capitalization (`Start for free`, `Talk to sales`).
- **Figures:** a number and a short noun phrase.
- **Palette placeholder:** `Search azion.com`.

## Accessibility

- Landmarks come from the layout: the bar is the banner named "Azion", the page is its single `main`, the footer is the `contentinfo`.
- One `h1` (the hero title) per page; sections use `h2`.
- ⌘K / Ctrl K opens the palette; `Escape` closes it and returns focus to the bar's search button.
- The sticky bar must not cover anchor targets; scroll with an offset.
- Decorative textures and hatches are hidden from assistive technology.

## States

- Default: the page with the palette closed; the palette opens from the bar's search button or ⌘K / Ctrl K, and the bar's mega-menus and sheet own their states.

## Related

- `shell/shell-console` — the signed-in counterpart, on `ConsoleLayout`.
- `shell/shell-docs` — the docs counterpart, shares the footer anatomy in its `content` placement.

## Variants

- `Default` — primary (the code below)

Each variant is the same screen in another state: `get_block("shell/shell-site", { variant })`, or the file under `blocks/shell/shell-site/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Container from '@aziontech/ui/container'
  import Hero from '@aziontech/ui/hero'
  import Module from '@aziontech/ui/module'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
  import SiteLayout, {
    type SiteLayoutFooter,
    type SiteLayoutNavigation
  } from '@aziontech/ui/site-layout'
  import Spacer from '@aziontech/ui/spacer'
  import Stats from '@aziontech/ui/stats'
  import Texture from '@aziontech/ui/texture'
  import { computed } from 'vue'

  import { sampleFigures, sampleFooter, sampleNavigation } from './sample'
  import { SITE_COPY, type SiteCopy } from './site-copy'

  export type ShellSiteLabels = Partial<SiteCopy>

  export interface ShellSiteProps {
    /** The header's menus and actions. Left out, the sample azion.com navigation renders. */
    navigation?: SiteLayoutNavigation
    /** The footer's columns, socials and status line. Left out, the sample footer renders. */
    footer?: SiteLayoutFooter
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellSiteLabels
  }

  const props = withDefaults(defineProps<ShellSiteProps>(), {
    navigation: () => sampleNavigation,
    footer: () => sampleFooter,
    labels: () => ({})
  })

  defineSlots<{
    /** The page's sections: the route's view; a sample landing page stands in for RouterView. */
    default(): unknown
  }>()

  const copy = computed<SiteCopy>(() => ({ ...SITE_COPY, ...props.labels }))
</script>

<template>
  <SiteLayout
    :navigation="navigation"
    :footer="footer"
    :search-placeholder="copy.searchPlaceholder"
  >
    <slot>
      <Hero
        variant="band"
        size="large"
        max-width="site"
      >
        <Hero.Title
          :align="'center'"
          :eyebrow="copy.heroEyebrow"
          eyebrow-prefix="//"
          :title="copy.heroTitle"
          :description="copy.heroDescription"
        >
          <template #actions>
            <Button
              :label="copy.startForFree"
              variant="primary"
              size="large"
              href="https://console.azion.com/signup"
            />
            <Button
              :label="copy.talkToSales"
              variant="outline"
              size="large"
              href="/en/contact/"
            />
          </template>
        </Hero.Title>
      </Hero>

      <Container max-width="site">
        <Spacer hatch />

        <Module
          :divided="false"
          :padded="false"
        >
          <RegistrationFrame
            flush
            borders="y"
            marks="bottom"
          >
            <Stats :items="sampleFigures" />
          </RegistrationFrame>
        </Module>

        <RegistrationFrame
          borders="none"
          marks="all"
          data-hatch="true"
          class="h-[calc(var(--spacing-2xl)*2)]"
        >
          <Texture variant="lines" />
        </RegistrationFrame>
      </Container>
    </slot>
  </SiteLayout>
</template>
```

## `sample.ts`

```ts
import type { SiteLayoutFooter, SiteLayoutNavigation } from '@aziontech/ui/site-layout'

export const sampleNavigation: SiteLayoutNavigation = {
  home: '/en/',
  menus: [
    {
      value: 'solutions',
      label: 'Solutions',
      columns: [
        [
          {
            label: 'By Need',
            items: [
              {
                label: 'Application Development',
                description: 'Build and run applications',
                href: '/en/solutions/application-development/'
              },
              {
                label: 'Performance and Reliability',
                description: 'Improve application performance and reliability',
                href: '/en/solutions/performance-and-reliability/'
              },
              {
                label: 'Artificial Intelligence (AI)',
                description: 'Build and run AI workloads',
                href: '/en/solutions/ai/'
              },
              {
                label: 'Application Security',
                description: 'Secure applications and networks',
                href: '/en/solutions/application-security/'
              },
              {
                label: 'Media and Streaming',
                description: 'Deliver media and streaming content',
                href: '/en/solutions/media-and-streaming/'
              }
            ]
          }
        ],
        [
          {
            label: 'By Industry',
            items: [
              {
                label: 'Financial Services',
                description: 'Speed up digital financial services',
                href: '/en/solutions/financial-services/'
              },
              {
                label: 'Technology',
                description: 'Build high-performance applications',
                href: '/en/solutions/technology/'
              },
              {
                label: 'Retail',
                description: 'Build high-performance shopping experiences',
                href: '/en/solutions/retail/'
              }
            ]
          }
        ]
      ]
    },
    {
      value: 'products',
      label: 'Products',
      columns: [
        [
          {
            label: 'Build',
            items: [
              {
                label: 'Workloads',
                description: 'Serve an application on your domain, globally',
                href: '/en/products/workloads/'
              },
              {
                label: 'Applications',
                description: 'Deliver and configure web applications',
                href: '/en/products/applications/'
              },
              {
                label: 'Functions',
                description: 'Run code globally with low latency and no cold starts',
                href: '/en/products/functions/'
              },
              {
                label: 'Cache',
                description: 'Speed up delivery and reduce origin load',
                href: '/en/products/cache/'
              },
              {
                label: 'Application Accelerator',
                description: 'Speed up dynamic content and APIs',
                href: '/en/products/application-accelerator/'
              },
              {
                label: 'Image Processor',
                description: 'Resize, crop, and convert images on the fly',
                href: '/en/products/image-processor/'
              },
              {
                label: 'AI Inference',
                description: 'Run AI inference close to users',
                href: '/en/products/ai-inference/'
              },
              {
                label: 'AI Gateway',
                description: 'Route, secure and log every model call',
                href: '/en/products/ai-gateway/'
              },
              {
                label: 'Durable Objects',
                description: 'Run stateful code worldwide',
                href: '/en/products/durable-objects/'
              },
              {
                label: 'Orchestrator',
                description: 'Deploy, manage, monitor and automate workloads',
                href: '/en/products/orchestrator/'
              }
            ]
          }
        ],
        [
          {
            label: 'Store',
            items: [
              {
                label: 'SQL Database',
                description: 'Store relational and structured data',
                href: '/en/products/sql-database/'
              },
              {
                label: 'Object Storage',
                description: 'Store and deliver data globally',
                href: '/en/products/object-storage/'
              },
              {
                label: 'KV Store',
                description: 'Store key-value data with low latency',
                href: '/en/products/kv-store/'
              }
            ]
          }
        ],
        [
          {
            label: 'Secure',
            items: [
              {
                label: 'Web Application Firewall (WAF)',
                description: 'Block common attacks, enforce policies',
                href: '/en/products/web-application-firewall/'
              },
              {
                label: 'Firewall',
                description: 'Filter every request before it reaches your code',
                href: '/en/products/firewall/'
              },
              {
                label: 'DDoS Protection',
                description: 'Stop volumetric attacks automatically',
                href: '/en/products/ddos-protection/'
              },
              {
                label: 'Bot Manager',
                description: 'Block bots and protect traffic',
                href: '/en/products/bot-manager/'
              },
              {
                label: 'Network Shield',
                description: 'Stop network attacks before they reach you',
                href: '/en/products/network-shield/'
              },
              {
                label: 'Edge DNS',
                description: 'Resolve DNS quickly and securely',
                href: '/en/products/edge-dns/'
              },
              {
                label: 'Load Balancer',
                description: 'Spread traffic across origins and drop unhealthy ones',
                href: '/en/products/load-balancer/'
              }
            ]
          }
        ],
        [
          {
            label: 'Observe',
            items: [
              {
                label: 'Data Stream',
                description: 'Stream event data to your tools as it happens',
                href: '/en/products/data-stream/'
              },
              {
                label: 'Real-Time Events',
                description: 'Query request-level logs in real time',
                href: '/en/products/real-time-events/'
              },
              {
                label: 'Real-Time Metrics',
                description: 'See traffic and performance as they happen',
                href: '/en/products/real-time-metrics/'
              },
              {
                label: 'Edge Pulse',
                description: 'Measure real user performance in the browser',
                href: '/en/products/edge-pulse/'
              }
            ]
          },
          {
            label: 'Platform',
            items: [
              {
                label: 'Our Network',
                description: 'Global delivery across 100+ data centers',
                href: '/en/network-map/'
              }
            ]
          }
        ]
      ]
    },
    {
      value: 'developer',
      label: 'Developer',
      columns: [
        [
          {
            label: 'Docs',
            items: [
              {
                label: 'Azion Docs',
                description: 'Documentation and technical references',
                href: '/en/documentation/'
              },
              {
                label: 'Guides',
                description: 'Practical, step-by-step guides',
                href: '/en/documentation/products/guides/'
              },
              {
                label: 'Dev Tools',
                description: 'CLI, API, and Terraform tools',
                href: '/en/documentation/devtools/'
              },
              {
                label: 'Release Notes',
                description: 'Product updates and new features',
                href: '/en/documentation/products/release-notes/'
              }
            ]
          }
        ],
        [
          {
            label: 'API',
            items: [
              {
                label: 'API Reference',
                description: 'Automate Azion with the API',
                href: 'https://api.azion.com/'
              }
            ]
          },
          {
            label: 'Community',
            items: [
              {
                label: 'Join our community',
                description: 'Developers and the Azion team on Discord',
                icon: 'az-color az-discord',
                href: 'https://discord.gg/azion'
              }
            ]
          }
        ]
      ]
    },
    {
      value: 'resources',
      label: 'Resources',
      columns: [
        [
          {
            label: 'Content',
            items: [
              {
                label: 'Blog',
                description: 'Insights and industry trends',
                href: '/en/blog/'
              },
              {
                label: 'Learning',
                description: 'Fundamentals, subject by subject',
                href: '/en/learning/'
              },
              {
                label: 'Resource Hub',
                description: 'Useful materials in one place',
                href: '/en/resources/'
              },
              {
                label: 'Success Stories',
                description: 'Real results from our customers',
                href: '/en/success-stories/'
              },
              {
                label: 'Partners',
                description: 'Let’s build together',
                href: '/en/partners/'
              },
              {
                label: 'Marketplace',
                description: 'Ready-made apps and solutions',
                href: '/en/marketplace/'
              }
            ]
          }
        ],
        [
          {
            label: 'Services',
            items: [
              {
                label: 'Support',
                description: 'Expert help when you need it',
                href: '/en/support/'
              },
              {
                label: 'Professional Services',
                description: 'Specialist guidance to move faster',
                href: '/en/professional-services/'
              }
            ]
          }
        ]
      ]
    }
  ],
  links: [{ label: 'Pricing', href: '/en/pricing/' }],
  contact: { label: 'Contact', href: '/en/contact/' },
  primaryAction: { label: 'Start for free', href: 'https://console.azion.com/signup' },
  secondaryAction: { label: 'Sign in', href: 'https://console.azion.com/login' }
}

export const sampleFooter: SiteLayoutFooter = {
  variant: 'site',
  home: '/en/',
  homeAriaLabel: 'Azion home',
  columns: [
    {
      title: 'Products',
      links: [
        { label: 'Functions', href: '/en/products/functions/' },
        { label: 'Cache', href: '/en/products/cache/' },
        { label: 'Object Storage', href: '/en/products/object-storage/' },
        { label: 'SQL Database', href: '/en/products/sql-database/' },
        { label: 'WAF', href: '/en/products/web-application-firewall/' },
        { label: 'Edge DNS', href: '/en/products/edge-dns/' },
        { label: 'Data Stream', href: '/en/products/data-stream/' }
      ]
    },
    {
      title: 'Solutions',
      links: [
        { label: 'Web Apps', href: '/en/solutions/application-development/' },
        { label: 'AI', href: '/en/solutions/ai/' },
        { label: 'Application Security', href: '/en/solutions/application-security/' },
        { label: 'Financial Services', href: '/en/solutions/financial-services/' },
        { label: 'Retail', href: '/en/solutions/retail/' },
        { label: 'Technology', href: '/en/solutions/technology/' }
      ]
    },
    {
      title: 'Developers',
      links: [
        { label: 'Docs', href: '/en/documentation/' },
        { label: 'API Reference', href: 'https://api.azion.com/' },
        { label: 'Dev Tools', href: '/en/documentation/devtools/' },
        { label: 'Release Notes', href: '/en/documentation/products/release-notes/' },
        { label: 'Marketplace', href: '/en/marketplace/' },
        { label: 'Status', href: 'https://status.azion.com/' }
      ]
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/en/about/' },
        { label: 'Customers', href: '/en/success-stories/' },
        { label: 'Partners', href: '/en/partners/' },
        { label: 'Careers', href: '/en/careers/' },
        { label: 'Blog', href: '/en/blog/' },
        { label: 'Contact', href: '/en/contact/' }
      ]
    }
  ],
  socials: [
    { icon: 'az az-github', label: 'Azion on GitHub', href: 'https://github.com/aziontech' },
    {
      icon: 'az az-linkedin',
      label: 'Azion on LinkedIn',
      href: 'https://www.linkedin.com/company/aziontech'
    },
    {
      icon: 'az az-youtube',
      label: 'Azion on YouTube',
      href: 'https://www.youtube.com/aziontech'
    },
    { icon: 'az az-x-brand', label: 'Azion on X', href: 'https://x.com/aziontech' },
    {
      icon: 'az az-instagram',
      label: 'Azion on Instagram',
      href: 'https://www.instagram.com/aziontech'
    },
    { icon: 'az az-discord', label: 'Azion on Discord', href: 'https://discord.gg/azion' },
    { icon: 'az az-reddit', label: 'Azion on Reddit', href: 'https://www.reddit.com/r/aziontech' }
  ],
  statusLabel: 'All systems operational',
  languages: ['EN', 'PT-BR', 'ES'],
  languageAriaLabel: 'Language'
}

export const sampleFigures = [
  { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
  { value: '24', suffix: '/7', label: 'Support on every plan' },
  { value: '99.99', suffix: '%', label: 'Availability, contractual' }
]
```

## `site-copy.ts`

```ts
export const SITE_COPY = {
  searchPlaceholder: 'Search azion.com',

  heroEyebrow: 'Functions',
  heroTitle: 'Run serverless code at the edge',
  heroDescription:
    'Functions execute on 100+ data centers worldwide, with no servers to provision and nothing to scale by hand.',
  startForFree: 'Start for free',
  talkToSales: 'Talk to sales'
}

export type SiteCopy = typeof SITE_COPY
```
