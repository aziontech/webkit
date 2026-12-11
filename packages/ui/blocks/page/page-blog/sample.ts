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
            href: 'https://www.azion.com/en/blog/ship-portfolio-two-commands-azion-cli/',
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
            href: 'https://www.azion.com/en/blog/how-to-reduce-ai-agent-latency/',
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
            href: 'https://www.azion.com/en/blog/cloudflare-alternatives-and-competitors/',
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
            href: 'https://www.azion.com/en/blog/which-azion-plan-is-right-for-your-project/',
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
            href: 'https://www.azion.com/en/blog/how-to-structure-an-ai-saas-with-security-on-azion/',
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
            href: 'https://www.azion.com/en/blog/ship-portfolio-two-commands-azion-cli/',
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
            href: 'https://www.azion.com/en/blog/how-to-reduce-ai-agent-latency/',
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
            href: 'https://www.azion.com/en/blog/cloudflare-alternatives-and-competitors/',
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
            href: 'https://www.azion.com/en/blog/which-azion-plan-is-right-for-your-project/',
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
