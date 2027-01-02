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
          href: 'https://www.azion.com/en/documentation/platform/sql-database/'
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
          href: 'https://www.azion.com/en/documentation/fundamentals/how-it-works/',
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
          href: 'https://console.azion.com/signup/'
        },
        secondaryAction: {
          label: 'Docs',
          href: 'https://www.azion.com/en/documentation/platform/sql-database/',
          trailing: true
        },
        columns: 3,
        items: [
          {
            title: 'Ask your coding agent.',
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
            title: 'Build it in the Console.',
            description:
              'Choose the application it runs on, write the handler in the editor, name it, and create it. The rule ' +
              'that runs it is drafted for you.',
            illustration: 'build-applications',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/platform/sql-database/'
            }
          },
          {
            title: 'Ship it from the terminal.',
            description:
              'azion init scaffolds from 25 presets, azion dev serves it on localhost:3333, and azion deploy puts it on a live domain.',
            illustration: 'quick-start-with-templates',
            action: {
              label: 'Docs',
              href: 'https://www.azion.com/en/documentation/platform/sql-database/'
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
          href: 'https://www.azion.com/en/documentation/platform/sql-database/',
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
          href: 'https://www.azion.com/en/success-case/',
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
          href: 'https://console.azion.com/signup/'
        },
        secondaryAction: {
          label: 'Docs',
          href: 'https://www.azion.com/en/documentation/',
          trailing: true
        }
      }
    }
  ]
}
