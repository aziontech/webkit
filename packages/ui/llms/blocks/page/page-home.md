# PageHome (`page/page-home`)

> The site home page as data: `SitePage` renders the page JSON `{ hero, sections }` in `sample.ts`, each entry `{ _id, props }` seeded from its section's site JSON. The opening is the centred screen hero with the client marquee; the column runs the platform grid, the solutions stack, the console showcase, the reach figures, the client quotes and the primary closing band. Compose it inside the `shell/shell-site` layout; the block takes the page JSON through `page`.

- Surface: site
- Source: `blocks/page/page-home/page-home.vue` in `@aziontech/ui`
- MCP: `get_block("page/page-home")`
- Components: `axurExtendedReversed`, `dafitiExtendedReversed`, `herosparkExtendedColor`, `magaluExtendedColor`, `placeholderImage`, `zoopExtendedColor`, [SitePage](../../components/site-page.md)
- Skills: `azion-ui-site-pages`

## Asked as

home page; site home; marketing home page; landing home; página inicial; home do site; azion.com home; homepage

The site's home page: what Azion is, the solutions, proof and the closing call to action. The whole page is data: one `SitePage` renders the page JSON the Azion site writes, `{ hero, sections }`, where each entry is `{ _id, props }` and `_id` is the section's name. Compose it as a route inside the `shell/shell-site` layout, which owns the bar, the footer and the single `<main>`.

## When to use

- The site's home page: what Azion is, the solutions, proof and the closing call to action.
- Starting the page for a new site or a demo: copy the block, then replace `sample.ts` with the page JSON from the content source.

## When not to use

- A page of another type: start from its own `page/*` block (the page → sections → example table is `contributing/docs/PATTERNS.md`).
- Product UI (console screens, sign-in, settings): rule `azion-ui-product-screens` and its blocks.
- A band that needs custom markup: no section covers it, so it becomes an Azion UI section first (SD-11); never hand-compose it in the page.

## Building blocks

### A. Page renderer — `SitePage` (required)

Takes the page JSON through the block's `page` prop and renders it: the opening entries full bleed in `hero`, the column entries in `sections`, a hatched gap before each column band (an entry's `gap` changes it) and the closing frame after the last. The page, in order:

1. `hero-section` `variant: 'center'` with the client marquee (`marqueeMarks`): Home and the product index are the only pages that open on the screen hero with the marquee (SD-06)
2. `capability-grid-section` — the platform in one grid
3. `media-split-stack-section` — the solutions, one band each
4. `console-showcase-section` — the console with its tabs
5. `stats-section` — the reach figures
6. `client-quotes-section` — the client quotes
7. `closing-call-to-action-section` `variant: 'primary'` — the closing band

Every entry was seeded verbatim from its section's `examples/<section>/site-*.json` (SD-02); the hero copy, where no example fits the page type, follows the action labels of SD-04.

## Do

- Keep the page as data: change an entry's `props`, add or remove entries; the renderer does the layout.
- Keep the section order of the page type (rule `azion-ui-site-pages`).
- Import the logos and illustrations the data shows from `@aziontech/ui/assets/<file>`, as `sample.ts` does.

## Don't

- Don't wrap a section in your own padding, border or width, and don't put a `Spacer` between entries: `SitePage` lays the column.
- Don't place `SiteHeaderSection` or `SiteFooterSection` in the page JSON: `shell/shell-site` owns them.
- Don't copy root-relative `/marketing-components/…` or `/media/…` URLs from azion.com into the data.

## Copy

- Action labels come from the SD-04 list: Start for free, Docs, Talk to sales.
- Section copy is the marketing site's; it changes only when someone asks for a named band (SD-03).

## Accessibility

- The page has one `h1`, in the opening; every column band's headline is an `h2`.
- `SitePage` keeps one landmark per band; the layout owns the `<main>`.

## States

- Default: the sample page JSON, every section with content.
- A section entry whose content is missing renders nothing (each section renders nothing without its items), so the page closes up instead of drawing an empty band.

## Related

- `shell/shell-site` — the site layout this page renders inside.
- `page/page-home`, `page/page-pricing`, `page/page-product`, `page/page-blog`, `page/page-contact` — the other page compositions.
- Rule `azion-ui-site-pages` — the Web Design Guide (SD-01 to SD-25).

## Variants

- `Default` — primary (the code below)

Each variant is the same screen in another state: `get_block("page/page-home", { variant })`, or the file under `blocks/page/page-home/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  import { sampleHomePage } from './sample'

  export interface PageHomeProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample home page renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageHomeProps>(), {
    page: () => sampleHomePage
  })
</script>

<template>
  <SitePage
    data-block="page/page-home"
    v-bind="page"
  />
</template>
```

## `sample.ts`

```ts
import axurExtendedReversed from '@aziontech/ui/assets/axur-extended-reversed.svg'
import dafitiExtendedReversed from '@aziontech/ui/assets/dafiti-extended-reversed.svg'
import herosparkExtendedColor from '@aziontech/ui/assets/herospark-extended-color.svg'
import magaluExtendedColor from '@aziontech/ui/assets/magalu-extended-color.svg'
import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'
import zoopExtendedColor from '@aziontech/ui/assets/zoop-extended-color.svg'
import type { SitePageProps } from '@aziontech/ui/site-page'

export const sampleHomePage: SitePageProps = {
  hero: [
    {
      _id: 'hero-section',
      props: {
        variant: 'center',
        titleHighlight: 'Build and run applications',
        title: 'globally, with no ops',
        description:
          'Run code, AI, data, and security on 100+ data centers worldwide, with no cold starts and instant ' +
          'scale. One platform, from first commit to production traffic.',
        primaryAction: {
          label: 'Start for free',
          href: 'https://console.azion.com/signup/'
        },
        secondaryAction: {
          label: 'Docs',
          href: 'https://www.azion.com/en/documentation/'
        },
        marqueeLabel: 'Trusted by teams running critical workloads',
        marqueeMarks: [
          'global-fashion-group',
          'herospark',
          'itau',
          'nzn',
          'netshoes',
          'caixa',
          'agibank',
          'prime-video',
          'america-movil',
          'gpa',
          'fourbank'
        ],
        eyebrow: 'Azion Web Platform',
        titleLength: 'long'
      }
    }
  ],
  sections: [
    {
      _id: 'capability-grid-section',
      props: {
        eyebrow: 'Platform',
        title: 'Everything an application needs, in one place',
        description: 'Compute, storage and security that deploy together.',
        primaryAction: {
          label: 'Explore the platform',
          href: '/platform',
          trailing: true
        },
        items: [
          {
            icon: 'az az-bolt',
            title: 'Functions',
            description: 'Run JavaScript and WebAssembly close to every user.'
          },
          {
            icon: 'az az-database',
            title: 'Object Storage',
            description: 'Keep files where they are read, with no egress to plan for.'
          },
          {
            icon: 'az az-shield',
            title: 'Firewall',
            description: 'Stop bots and attacks before they reach your origin.'
          }
        ]
      }
    },
    {
      _id: 'media-split-stack-section',
      props: {
        bands: [
          {
            illustration: 'quick-start-with-templates',
            title: 'Modern applications',
            description:
              'Build static sites, run serverless applications, or modernize legacy systems.',
            action: {
              label: 'Learn more',
              href: '/en/solutions/web-apps/'
            }
          },
          {
            illustration: 'improve-application-performance-and-reliability',
            title: 'Optimized workloads',
            description:
              'Speed up applications, deliver content through the CDN, and process images on demand.',
            action: {
              label: 'Learn more',
              href: '/en/solutions/performance/'
            }
          },
          {
            illustration: 'ai-applications',
            title: 'AI applications',
            description:
              'Build and deploy AI agents and AI-powered applications on a distributed platform, with inference close to users.',
            action: {
              label: 'Learn more',
              href: '/en/solutions/ai/'
            }
          },
          {
            illustration: 'automate-threat-mitigation',
            title: 'Protected applications and APIs',
            description:
              'Protect web applications and APIs (WAAP), manage bots, and enforce programmable security policies at scale.',
            action: {
              label: 'Learn more',
              href: '/en/solutions/security/'
            }
          },
          {
            illustration: 'content-and-media-delivery',
            title: 'Media and streaming content',
            description:
              'Stream video and deliver large files at low latency to audiences of any size, with media processed close to viewers.',
            action: {
              label: 'Learn more',
              href: '/en/solutions/streaming/'
            }
          }
        ]
      }
    },
    {
      _id: 'console-showcase-section',
      props: {
        eyebrow: 'Console',
        title: 'One console for every workload',
        description: 'Build, route and secure an application from the same page.',
        tabs: [
          {
            value: 'build',
            title: 'Build'
          },
          {
            value: 'device-groups',
            title: 'Device Groups'
          },
          {
            value: 'rules-engine',
            title: 'Rules Engine'
          }
        ],
        crop: 0.2,
        primaryAction: {
          label: 'Start for free',
          href: 'https://console.azion.com/signup/'
        }
      },
      scenes: {
        scene: {
          component: 'ConsoleApplicationScene',
          props: {
            width: 760
          }
        }
      }
    },
    {
      _id: 'stats-section',
      props: {
        eyebrow: 'Network',
        title: 'Measured on every request',
        items: [
          {
            value: '100',
            suffix: 'ms',
            label: 'Median response, worldwide'
          },
          {
            value: '24',
            suffix: '/7',
            label: 'Support on every plan'
          },
          {
            value: '99.99',
            suffix: '%',
            label: 'Availability, contractual'
          }
        ],
        primaryAction: {
          label: 'See the network',
          href: 'https://www.azion.com/en/products/our-network/',
          trailing: true
        }
      }
    },
    {
      _id: 'client-quotes-section',
      props: {
        eyebrow: 'Clients',
        title: 'Teams that run on Azion',
        ariaLabel: 'Client stories',
        items: [
          {
            logo: dafitiExtendedReversed,
            clientName: 'Dafiti',
            text:
              "One of the best CDN and WAF solutions I've ever used. Easy to implement and integrate, with speed " +
              'and low latency that make a real difference for our customers.',
            name: 'Jane Doe',
            jobTitle: 'IT operations manager at Dafiti'
          },
          {
            logo: axurExtendedReversed,
            clientName: 'Axur',
            text:
              'With Azion, we scale proprietary AI models without managing infrastructure—inspecting millions of ' +
              'websites daily and automating the market’s fastest threat takedown.',
            name: 'John Smith',
            jobTitle: 'CEO at Axur'
          },
          {
            logo: magaluExtendedColor,
            clientName: 'Magalu',
            text:
              'Azion shielded us from sophisticated cyberattacks and empowered us to modernize our infrastructure, ' +
              'reduce costs, and deliver the best shopping experiences to millions of customers across Latin ' +
              'America.',
            name: 'Alex Morgan',
            jobTitle: 'Head of technology at Magalu'
          },
          {
            logo: herosparkExtendedColor,
            clientName: 'HeroSpark',
            text:
              'Azion transformed our operations, reducing costs and improving performance while freeing 200+ ' +
              'monthly hours for strategic development.',
            name: 'Sam Lee',
            jobTitle: 'CTO at HeroSpark'
          },
          {
            logo: zoopExtendedColor,
            clientName: 'Zoop',
            text:
              'Azion delivered the advanced protection and superior performance we needed, with fast implementation ' +
              'and immediate results.',
            name: 'Priya Patel',
            jobTitle: 'Information security manager at Zoop'
          },
          {
            logo: placeholderImage,
            clientName: 'Contabilizei',
            text:
              'With Azion, Contabilizei improved request delivery at the Edge, reduced infrastructure costs, and ' +
              'gained fast access to support whenever needed.',
            name: 'Chris Taylor',
            jobTitle: 'DevSecOps manager at Contabilizei'
          }
        ],
        primaryAction: {
          label: 'See customer stories',
          href: '/success-cases',
          trailing: true
        }
      }
    },
    {
      _id: 'closing-call-to-action-section',
      props: {
        variant: 'primary',
        anchor: 'contact',
        title: 'Build, run, and protect applications everywhere.',
        description:
          'Get faster launches, lower latency, and less infrastructure overhead from day one.',
        primaryAction: {
          label: 'Start for free',
          href: '/signup'
        },
        secondaryAction: {
          label: 'Docs',
          href: '/docs',
          trailing: true
        }
      }
    }
  ]
}
```
