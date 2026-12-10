# PageBlog (`page/page-blog`)

> The blog list as data: `SitePage` renders the page JSON in `sample.ts`: a medium title-band hero, the featured articles after a small gap, the article index with its category filter, search and Load more, and the newsletter sign-up that closes the page. The block takes the page JSON through `page` and re-emits the newsletter `submit`.

- Surface: site
- Source: `blocks/page/page-blog/page-blog.vue` in `@aziontech/ui`
- MCP: `get_block("page/page-blog")`
- Components: `placeholderImage`, [SitePage](../../components/site-page.md)
- Skills: `azion-ui-site-pages`

## Asked as

blog page; blog list; articles list page; blog index; página do blog; lista de artigos; news page

The blog list: the featured articles, the full index with filters, and the newsletter. The whole page is data: one `SitePage` renders the page JSON the Azion site writes, `{ hero, sections }`, where each entry is `{ _id, props }` and `_id` is the section's name. Compose it as a route inside the `shell/shell-site` layout, which owns the bar, the footer and the single `<main>`.

## When to use

- The blog list: the featured articles, the full index with filters, and the newsletter.
- Starting the page for a new site or a demo: copy the block, then replace `sample.ts` with the page JSON from the content source.

## When not to use

- A page of another type: start from its own `page/*` block (the page → sections → example table is `contributing/docs/PATTERNS.md`).
- Product UI (console screens, sign-in, settings): rule `azion-ui-product-screens` and its blocks.
- A band that needs custom markup: no section covers it, so it becomes an Azion UI section first (SD-11); never hand-compose it in the page.

## Building blocks

### A. Page renderer — `SitePage` (required)

Takes the page JSON through the block's `page` prop and renders it: the opening entries full bleed in `hero`, the column entries in `sections`, a hatched gap before each column band (an entry's `gap` changes it) and the closing frame after the last. The page, in order:

1. `hero-section` `variant: 'title-band'`, `size: 'medium'`; the first section takes `gap: 'small'` (the Blog exception of SD-05)
2. `article-highlight-section` — the featured articles under the hero
3. `article-index-section` — every article, with the category filter, search and Load more
4. `newsletter-section` — the sign-up that closes the page on its own frame

Every entry was seeded verbatim from its section's `examples/<section>/site-*.json` (SD-02); the hero copy, where no example fits the page type, follows the action labels of SD-04.

## Do

- Keep the page as data: change an entry's `props`, add or remove entries; the renderer does the layout.
- Keep the section order of the page type (rule `azion-ui-site-pages`).
- Import the logos and illustrations the data shows from `@aziontech/ui/assets/<file>`, as `sample.ts` does.
- The newsletter `submit` is re-emitted from `SitePage`: post from the app, then set the newsletter entry's `loading`, `submitted` or `failed` prop.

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

Each variant is the same screen in another state: `get_block("page/page-blog", { variant })`, or the file under `blocks/page/page-blog/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import SitePage, { type SitePageProps, type SitePageSubmit } from '@aziontech/ui/site-page'

  import { sampleBlogPage } from './sample'

  export interface PageBlogProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample blog list renders. */
    page?: SitePageProps
  }

  withDefaults(defineProps<PageBlogProps>(), {
    page: () => sampleBlogPage
  })

  const emit = defineEmits<{
    /** The newsletter form passed its own validation; the payload carries the entry and the values. */
    submit: [event: SubmitEvent, payload: SitePageSubmit]
  }>()
</script>

<template>
  <SitePage
    data-block="page/page-blog"
    v-bind="page"
    @submit="(event, payload) => emit('submit', event, payload)"
  />
</template>
```

## `sample.ts`

```ts
import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'
import type { SitePageProps } from '@aziontech/ui/site-page'

export const sampleBlogPage: SitePageProps = {
  hero: [
    {
      _id: 'hero-section',
      props: {
        variant: 'title-band',
        size: 'medium',
        eyebrow: 'Blog',
        title: 'News, guides and engineering notes',
        titleLength: 'short',
        description: 'How teams build, run and protect applications on Azion.',
        primaryAction: {
          label: 'Start for free',
          href: 'https://console.azion.com/signup/'
        },
        secondaryAction: {
          label: 'Docs',
          href: 'https://www.azion.com/en/documentation/'
        }
      }
    }
  ],
  sections: [
    {
      _id: 'article-highlight-section',
      props: {
        anchor: 'articles',
        items: [
          {
            key: 'ship-portfolio-two-commands-azion-cli',
            href: '/blog/ship-portfolio-two-commands-azion-cli',
            image: placeholderImage,
            highlightImage: placeholderImage,
            meta: 'Developers • SEP 25, 2026',
            title: 'How I Shipped My Portfolio in Just Two Commands',
            description:
              'See how a portfolio site went from template to live URL with just azion init and azion deploy, ' +
              "running free on Azion's Hobby plan.",
            readTime: '9 min read'
          },
          {
            key: 'how-to-reduce-ai-agent-latency',
            href: '/blog/how-to-reduce-ai-agent-latency',
            image: placeholderImage,
            highlightImage: placeholderImage,
            meta: 'Serverless • SEP 23, 2026',
            title: 'How do you reduce AI agent latency?',
            description:
              'Learn where latency builds up in AI agents and how to reduce delays across inference, tools, memory, ' +
              'and state with distributed architecture, caching, and observability.',
            readTime: '8 min read'
          },
          {
            key: 'cloudflare-alternatives-and-competitors',
            href: '/blog/cloudflare-alternatives-and-competitors',
            image: placeholderImage,
            highlightImage: placeholderImage,
            meta: 'Security • SEP 22, 2026',
            title: 'Best Cloudflare alternatives and competitors',
            description:
              'Compare six Cloudflare alternatives for CDN delivery, security, and application hosting. Assess ' +
              'trade-offs, operating costs, and migration paths with Azion.',
            readTime: '13 min read'
          },
          {
            key: 'which-azion-plan-is-right-for-your-project',
            href: '/blog/which-azion-plan-is-right-for-your-project',
            image: placeholderImage,
            highlightImage: placeholderImage,
            meta: 'Company news • SEP 22, 2026',
            title: 'Which Azion plan is right for your project?',
            description:
              'Compare Azion’s Hobby, Pro, and Enterprise plans for personal projects, production applications, and ' +
              'operations that need customized terms.',
            readTime: '7 min read'
          },
          {
            key: 'how-to-structure-an-ai-saas-with-security',
            href: '/blog/how-to-structure-an-ai-saas-with-security',
            image: placeholderImage,
            highlightImage: placeholderImage,
            meta: 'Security • SEP 18, 2026',
            title: 'How to Structure an AI SaaS with Security on Azion',
            description:
              'Combine your application, database, AI inference and security on Azion, with Firewall and WAF ' +
              'policies versioned alongside the code.',
            readTime: '10 min read'
          }
        ],
        actionLabel: 'Read article',
        ariaLabel: 'Highlight articles'
      },
      gap: 'small'
    },
    {
      _id: 'article-index-section',
      props: {
        anchor: 'posts',
        items: [
          {
            id: 'ship-portfolio-two-commands-azion-cli',
            href: '/blog/ship-portfolio-two-commands-azion-cli',
            image: placeholderImage,
            meta: 'Developers • SEP 25, 2026',
            title: 'How I Shipped My Portfolio in Just Two Commands',
            description:
              'See how a portfolio site went from template to live URL with just azion init and azion deploy, ' +
              "running free on Azion's Hobby plan.",
            byline: 'Jane Doe · 9 min read',
            authors: [
              {
                name: 'Jane Doe'
              }
            ],
            categories: ['Developers']
          },
          {
            id: 'how-to-reduce-ai-agent-latency',
            href: '/blog/how-to-reduce-ai-agent-latency',
            image: placeholderImage,
            meta: 'Serverless • SEP 23, 2026',
            title: 'How do you reduce AI agent latency?',
            description:
              'Learn where latency builds up in AI agents and how to reduce delays across inference, tools, memory, ' +
              'and state with distributed architecture, caching, and observability.',
            byline: 'Priya Patel · 8 min read',
            authors: [
              {
                name: 'Priya Patel'
              }
            ],
            categories: ['Serverless']
          },
          {
            id: 'cloudflare-alternatives-and-competitors',
            href: '/blog/cloudflare-alternatives-and-competitors',
            image: placeholderImage,
            meta: 'Security • SEP 22, 2026',
            title: 'Best Cloudflare alternatives and competitors',
            description:
              'Compare six Cloudflare alternatives for CDN delivery, security, and application hosting. Assess ' +
              'trade-offs, operating costs, and migration paths with Azion.',
            byline: 'Alex Morgan · 13 min read',
            authors: [
              {
                name: 'Alex Morgan'
              }
            ],
            categories: ['Security']
          },
          {
            id: 'which-azion-plan-is-right-for-your-project',
            href: '/blog/which-azion-plan-is-right-for-your-project',
            image: placeholderImage,
            meta: 'Company news • SEP 22, 2026',
            title: 'Which Azion plan is right for your project?',
            description:
              'Compare Azion’s Hobby, Pro, and Enterprise plans for personal projects, production applications, and ' +
              'operations that need customized terms.',
            byline: 'Priya Patel · 7 min read',
            authors: [
              {
                name: 'Priya Patel'
              }
            ],
            categories: ['Company news']
          }
        ],
        categories: [
          'Developers',
          'Security',
          'Company news',
          'Market trends',
          'Serverless',
          'Caching',
          'Observability',
          'Routing and networking'
        ],
        allLabel: 'All articles',
        categoryAriaLabel: 'Category',
        searchPlaceholder: 'Search articles',
        searchAriaLabel: 'Search articles',
        rowLabel: 'Read article',
        moreLabel: 'Load more',
        emptyTitle: 'No articles match these filters',
        emptyActionLabel: 'View all articles',
        ariaLabel: 'Articles'
      }
    },
    {
      _id: 'newsletter-section',
      props: {
        anchor: 'contact',
        eyebrow: 'Stay up to date',
        title: 'Subscribe to our newsletter',
        description:
          'Product updates, event highlights, and industry insights, delivered to your inbox.',
        form: {
          placeholder: 'Your email',
          submitLabel: 'Subscribe',
          successMessage: 'Thanks for subscribing to the Azion newsletter',
          errorMessage: 'We could not subscribe you. Try again.',
          requiredMessage: 'Enter your email address.',
          invalidMessage: 'Enter an email address like name@example.com.'
        }
      }
    }
  ]
}
```
