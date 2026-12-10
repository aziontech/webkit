# PageProduct (`page/page-product`)

> A product page as data, in the product pattern (SD-22): `SitePage` renders the page JSON in `sample.ts`: a large title-band hero, highlights on its rule, three features, four use cases, the integrations with code, the client quotes, the FAQ and the primary closing band. The block takes the page JSON through `page`.

- Surface: site
- Source: `blocks/page/page-product/page-product.vue` in `@aziontech/ui`
- MCP: `get_block("page/page-product")`
- Components: `axurExtendedReversed`, `dafitiExtendedReversed`, `herosparkExtendedColor`, `magaluExtendedColor`, `placeholderImage`, `zoopExtendedColor`, [SitePage](../../components/site-page.md)
- Skills: `azion-ui-site-pages`

## Asked as

product page; product landing page; página de produto; feature page; product marketing page; SD-22 product pattern

A product page, in the eight-band product pattern of rule `azion-ui-site-pages` (SD-22). The whole page is data: one `SitePage` renders the page JSON the Azion site writes, `{ hero, sections }`, where each entry is `{ _id, props }` and `_id` is the section's name. Compose it as a route inside the `shell/shell-site` layout, which owns the bar, the footer and the single `<main>`.

## When to use

- A product page, in the eight-band product pattern of rule `azion-ui-site-pages` (SD-22).
- Starting the page for a new site or a demo: copy the block, then replace `sample.ts` with the page JSON from the content source.

## When not to use

- A page of another type: start from its own `page/*` block (the page → sections → example table is `contributing/docs/PATTERNS.md`).
- Product UI (console screens, sign-in, settings): rule `azion-ui-product-screens` and its blocks.
- A band that needs custom markup: no section covers it, so it becomes an Azion UI section first (SD-11); never hand-compose it in the page.

## Building blocks

### A. Page renderer — `SitePage` (required)

Takes the page JSON through the block's `page` prop and renders it: the opening entries full bleed in `hero`, the column entries in `sections`, a hatched gap before each column band (an entry's `gap` changes it) and the closing frame after the last. The page, in order:

1. `hero-section` `variant: 'title-band'`, `size: 'large'`, eyebrow = the product's menu name, Start for free + Docs (SD-22 band 1)
2. `capability-grid-section` — highlights, on the hero's rule (`gap: 'none'`)
3. `feature-widgets-section` — exactly three features
4. `customer-use-cases-section` — exactly four use cases
5. `feature-scroll-section` — integrations with code, the only code slot
6. `client-quotes-section` — the category's quotes
7. `faq-section` — the first question is "What is <product>?" on a real page
8. `closing-call-to-action-section` `variant: 'primary'` — the category's closing band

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

Each variant is the same screen in another state: `get_block("page/page-product", { variant })`, or the file under `blocks/page/page-product/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import SitePage, { type SitePageProps } from '@aziontech/ui/site-page'

  import { sampleProductPage } from './sample'

  export interface PageProductProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample product page renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageProductProps>(), {
    page: () => sampleProductPage
  })
</script>

<template>
  <SitePage
    data-block="page/page-product"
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

export const sampleProductPage: SitePageProps = {
  hero: [
    {
      _id: 'hero-section',
      props: {
        variant: 'title-band',
        size: 'large',
        eyebrow: 'SQL Database',
        title: 'Relational data, next to every user',
        titleLength: 'short',
        description:
          'Query a distributed SQL database from your functions, with reads served from the nearest location.',
        primaryAction: {
          label: 'Start for free',
          href: 'https://console.azion.com/signup/'
        },
        secondaryAction: {
          label: 'Docs',
          href: 'https://www.azion.com/en/documentation/products/store/sql-database/'
        }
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
      },
      gap: 'none'
    },
    {
      _id: 'feature-widgets-section',
      props: {
        anchor: 'get-started',
        eyebrow: 'Get started',
        title: 'Start where you already work',
        description:
          'The same function, three ways to ship it. Hand it to a coding agent, build it in the Console, or ' +
          'deploy it from the terminal.',
        primaryAction: {
          label: 'Start for free',
          href: '/signup'
        },
        secondaryAction: {
          label: 'Docs',
          href: '/site/docs',
          trailing: true
        },
        columns: 3,
        items: [
          {
            title: 'Ask your coding agent',
            description:
              'Connect the Azion MCP servers to Claude Code, Cursor or ChatGPT, and the agent creates, instances ' +
              'and routes the function, with a dry run before every write.',
            illustration: 'deploy-secure-mcp-server',
            copy: {
              label: 'Copy prompt',
              text: 'Create a function that answers 401 when a request has no Authorization header.'
            }
          },
          {
            title: 'Build it in the Console',
            description:
              'Choose the application it runs on, write the handler in the editor, name it, and create it. The rule ' +
              'that runs it is drafted for you.',
            illustration: 'build-applications',
            action: {
              label: 'Docs',
              href: '/site/docs'
            }
          },
          {
            title: 'Ship it from the terminal',
            description:
              'azion init scaffolds from 25 presets, azion dev serves it on localhost:3333, and azion deploy puts it on a live domain.',
            illustration: 'quick-start-with-templates',
            action: {
              label: 'Docs',
              href: '/site/docs'
            }
          }
        ]
      }
    },
    {
      _id: 'customer-use-cases-section',
      props: {
        eyebrow: 'SQL Database',
        title: 'What teams use SQL Database for',
        description: 'Four ways teams put vector search and SQL to work.',
        primaryAction: {
          label: 'Docs',
          href: '/site/docs',
          trailing: true
        },
        items: [
          {
            icon: 'az az-comments',
            title: 'RAG Applications',
            description: 'Build topic-specific chatbots with the topic data stored in SQL Database.'
          },
          {
            icon: 'az az-search',
            title: 'Search applications',
            description: 'Power search with vector similarity queries on stored embeddings.'
          },
          {
            icon: 'az az-sync',
            title: 'AI Context Injection',
            description: 'Give AI applications relevant context from vector embeddings.'
          },
          {
            icon: 'az az-globe',
            title: 'AI Workflows',
            description:
              'Pair stored embeddings with AI Inference to run RAG applications on Azion.'
          }
        ]
      }
    },
    {
      _id: 'feature-scroll-section',
      props: {
        eyebrow: 'Ship It',
        title: 'Everything you need to build and deploy',
        description:
          'Deploy from Git or the CLI, automate with APIs and Terraform, and query every metric over GraphQL. ' +
          'One platform carries your web app from the first push to the traffic it serves.',
        items: [
          {
            title: 'Automated deployment via Git or CLI',
            description:
              'Run one command from the project you already have, or connect the repository and let every push to ' +
              'the branch ship itself.',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/devtools/',
              trailing: true
            },
            code: {
              fileName: 'deploy.sh',
              fileIcon: 'az az-azion-cli',
              language: 'bash',
              code:
                '# Ship the project in front of you\nazion deploy\n\n# Or link the repo once, and every push to main ' +
                'deploys\nazion link --preset next\ngit push origin main\n\n# Then roll back if it should not have gone ' +
                'out\nazion rollback --to previous',
              copyAriaLabel: 'Copy the deploy.sh sample'
            }
          },
          {
            title: 'Compatibility with modern web frameworks',
            description:
              'Next, Nuxt, Astro, Svelte and twenty more build through a preset the CLI detects, so the config file stays this short.',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/devtools/',
              trailing: true
            },
            code: {
              fileName: 'azion.config.js',
              fileIcon: 'az-color az-javascript',
              language: 'javascript',
              code:
                "import { defineConfig } from 'azion'\n\nexport default defineConfig({\n  build: {\n    entry: " +
                "'src/index.ts',\n    worker: true,\n    preset: 'next'\n  },\n  functions: [\n    { name: 'storefront', " +
                "path: '.edge/worker.js' }\n  ]\n})",
              copyAriaLabel: 'Copy the azion.config.js sample'
            }
          },
          {
            title: 'APIs for automation and integration',
            description:
              'Everything the console does is a call you can make yourself, so a workload can be created by the ' +
              'pipeline that needed it.',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/devtools/',
              trailing: true
            },
            code: {
              fileName: 'create-workload.sh',
              fileIcon: 'az az-azion-cli',
              language: 'bash',
              code:
                '# Create the workload the pipeline just built for\ncurl -X POST https://api.azion.com/v4/workloads \\\n ' +
                '-H "Authorization: Token $AZION_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "name": ' +
                '"storefront",\n    "domains": ["storefront.example.com"]\n  }\'',
              copyAriaLabel: 'Copy the create-workload.sh sample'
            }
          },
          {
            title: 'Infrastructure as code with Terraform',
            description:
              'Declare workloads, applications and domains in the provider and apply them under the same review as ' +
              'the rest of your estate.',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/devtools/',
              trailing: true
            },
            code: {
              fileName: 'main.tf',
              fileIcon: 'az-color az-terraform',
              language: 'hcl',
              code:
                'resource "azion_application" "storefront" {\n  name                    = "storefront"\n  ' +
                'edge_functions          = true\n  application_accelerator = true\n}\n\nresource "azion_workload" ' +
                '"storefront" {\n  name    = "storefront"\n  domains = ["storefront.example.com"]\n\n  application {\n    ' +
                'id = azion_application.storefront.id\n  }\n}',
              copyAriaLabel: 'Copy the main.tf sample'
            }
          },
          {
            title: 'Metrics and events via GraphQL API',
            description:
              'Query the same numbers the console charts, from one endpoint, so a dashboard you already run can carry the platform too.',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/devtools/',
              trailing: true
            },
            code: {
              fileName: 'requests.graphql',
              fileIcon: 'az-color az-graphql',
              language: 'graphql',
              code:
                'query RequestsByStatus($begin: DateTime!, $end: DateTime!) {\n  httpMetrics(\n    limit: 100\n    ' +
                'filter: { tsRange: { begin: $begin, end: $end } }\n    groupBy: [status]\n  ) {\n    status\n    ' +
                'requests: sum(field: requests)\n    p95: percentile(field: requestTime, percentile: 95)\n  }\n}',
              copyAriaLabel: 'Copy the requests.graphql sample'
            }
          }
        ]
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
      _id: 'faq-section',
      props: {
        anchor: 'faq',
        title: 'Frequently asked questions',
        items: [
          {
            question: 'What is SQL Database?',
            answer:
              'A distributed relational database you query from your functions, with reads served from the nearest location.'
          },
          {
            question: 'Which SQL dialect does it speak?',
            answer: 'SQLite-compatible SQL, so existing queries and tools work unchanged.'
          },
          {
            question: 'Where are reads served from?',
            answer: 'From the replica closest to the request; writes go to the primary.'
          },
          {
            question: 'Can I store vector embeddings?',
            answer:
              'Yes. Store embeddings next to your rows and power search with vector similarity queries.'
          },
          {
            question: 'Does it work with AI Inference?',
            answer:
              'Pair stored embeddings with AI Inference to run retrieval-augmented generation on Azion.'
          },
          {
            question: 'What do teams build with it?',
            answer: 'RAG applications, search applications, AI context injection and AI workflows.'
          }
        ]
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
