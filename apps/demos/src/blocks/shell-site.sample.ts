import type { SiteLayoutFooter, SiteLayoutNavigation } from '@aziontech/ui/site-layout'

export const sampleNavigation: SiteLayoutNavigation = {
  home: 'https://www.azion.com/en/',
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
                href: 'https://www.azion.com/en/solutions/web-apps/'
              },
              {
                label: 'Performance and Reliability',
                description: 'Improve application performance and reliability',
                href: 'https://www.azion.com/en/solutions/performance/'
              },
              {
                label: 'Artificial Intelligence (AI)',
                description: 'Build and run AI workloads',
                href: 'https://www.azion.com/en/solutions/ai/'
              },
              {
                label: 'Application Security',
                description: 'Secure applications and networks',
                href: 'https://www.azion.com/en/solutions/security/'
              },
              {
                label: 'Media and Streaming',
                description: 'Deliver media and streaming content',
                href: 'https://www.azion.com/en/solutions/streaming/'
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
                href: 'https://www.azion.com/en/solutions/financial-services/'
              },
              {
                label: 'Technology',
                description: 'Build high-performance applications',
                href: 'https://www.azion.com/en/solutions/technology/'
              },
              {
                label: 'Retail',
                description: 'Build high-performance shopping experiences',
                href: 'https://www.azion.com/en/solutions/retail/'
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
                href: 'https://www.azion.com/en/documentation/platform/workloads/'
              },
              {
                label: 'Applications',
                description: 'Deliver and configure web applications',
                href: 'https://www.azion.com/en/documentation/platform/applications/'
              },
              {
                label: 'Functions',
                description: 'Run code globally with low latency and no cold starts',
                href: 'https://www.azion.com/en/products/functions/'
              },
              {
                label: 'Cache',
                description: 'Speed up delivery and reduce origin load',
                href: 'https://www.azion.com/en/products/cache/'
              },
              {
                label: 'Application Accelerator',
                description: 'Speed up dynamic content and APIs',
                href: 'https://www.azion.com/en/products/application-accelerator/'
              },
              {
                label: 'Image Processor',
                description: 'Resize, crop, and convert images on the fly',
                href: 'https://www.azion.com/en/products/image-processor/'
              },
              {
                label: 'AI Inference',
                description: 'Run AI inference close to users',
                href: 'https://www.azion.com/en/products/ai-inference/'
              },
              {
                label: 'AI Gateway',
                description: 'Route, secure and log every model call',
                href: 'https://www.azion.com/en/products/ai-gateway/'
              },
              {
                label: 'Durable Objects',
                description: 'Run stateful code worldwide',
                href: 'https://www.azion.com/en/products/durable-objects/'
              },
              {
                label: 'Orchestrator',
                description: 'Deploy, manage, monitor and automate workloads',
                href: 'https://www.azion.com/en/products/orchestrator/'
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
                href: 'https://www.azion.com/en/products/sql-database/'
              },
              {
                label: 'Object Storage',
                description: 'Store and deliver data globally',
                href: 'https://www.azion.com/en/products/object-storage/'
              },
              {
                label: 'KV Store',
                description: 'Store key-value data with low latency',
                href: 'https://www.azion.com/en/products/kv-store/'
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
                href: 'https://www.azion.com/en/products/web-application-firewall/'
              },
              {
                label: 'Firewall',
                description: 'Filter every request before it reaches your code',
                href: 'https://www.azion.com/en/documentation/platform/firewall/'
              },
              {
                label: 'DDoS Protection',
                description: 'Stop volumetric attacks automatically',
                href: 'https://www.azion.com/en/documentation/platform/workloads/ddos-protection/ddos-mitigation/'
              },
              {
                label: 'Bot Manager',
                description: 'Block bots and protect traffic',
                href: 'https://www.azion.com/en/products/bot-manager/'
              },
              {
                label: 'Network Shield',
                description: 'Stop network attacks before they reach you',
                href: 'https://www.azion.com/en/products/network-shield/'
              },
              {
                label: 'Edge DNS',
                description: 'Resolve DNS quickly and securely',
                href: 'https://www.azion.com/en/products/edge-dns/'
              },
              {
                label: 'Load Balancer',
                description: 'Spread traffic across origins and drop unhealthy ones',
                href: 'https://www.azion.com/en/products/load-balancer/'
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
                href: 'https://www.azion.com/en/products/data-stream/'
              },
              {
                label: 'Real-Time Events',
                description: 'Query request-level logs in real time',
                href: 'https://www.azion.com/en/documentation/platform/real-time-events/'
              },
              {
                label: 'Real-Time Metrics',
                description: 'See traffic and performance as they happen',
                href: 'https://www.azion.com/en/documentation/platform/real-time-metrics/'
              },
              {
                label: 'Edge Pulse',
                description: 'Measure real user performance in the browser',
                href: 'https://www.azion.com/en/products/edge-pulse/'
              }
            ]
          },
          {
            label: 'Platform',
            items: [
              {
                label: 'Our Network',
                description: 'Global delivery across 100+ data centers',
                href: 'https://www.azion.com/en/products/our-network/'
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
                href: 'https://www.azion.com/en/documentation/'
              },
              {
                label: 'Guides',
                description: 'Practical, step-by-step guides',
                href: 'https://www.azion.com/en/documentation/guides/'
              },
              {
                label: 'Dev Tools',
                description: 'CLI, API, and Terraform tools',
                href: 'https://www.azion.com/en/documentation/devtools/'
              },
              {
                label: 'Release Notes',
                description: 'Product updates and new features',
                href: 'https://www.azion.com/en/documentation/changelog/'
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
                href: 'https://www.azion.com/en/blog/'
              },
              {
                label: 'Learning',
                description: 'Fundamentals, subject by subject',
                href: 'https://www.azion.com/en/learning/'
              },
              {
                label: 'Resource Hub',
                description: 'Useful materials in one place',
                href: 'https://www.azion.com/en/resource-hub/'
              },
              {
                label: 'Success Stories',
                description: 'Real results from our customers',
                href: 'https://www.azion.com/en/success-case/'
              },
              {
                label: 'Partners',
                description: 'Let’s build together',
                href: 'https://www.azion.com/en/partners/'
              },
              {
                label: 'Marketplace',
                description: 'Ready-made apps and solutions',
                href: 'https://www.azion.com/en/marketplace/'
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
                href: 'https://www.azion.com/en/support/'
              },
              {
                label: 'Professional Services',
                description: 'Specialist guidance to move faster',
                href: 'https://www.azion.com/en/professional-services/'
              }
            ]
          }
        ]
      ]
    }
  ],
  links: [{ label: 'Pricing', href: 'https://www.azion.com/en/pricing/' }],
  contact: { label: 'Contact', href: 'https://www.azion.com/en/contact/' },
  primaryAction: { label: 'Start for free', href: 'https://console.azion.com/signup' },
  secondaryAction: { label: 'Sign in', href: 'https://console.azion.com/login' }
}

export const sampleFooter: SiteLayoutFooter = {
  variant: 'site',
  home: 'https://www.azion.com/en/',
  homeAriaLabel: 'Azion home',
  columns: [
    {
      title: 'Products',
      links: [
        { label: 'Functions', href: 'https://www.azion.com/en/products/functions/' },
        { label: 'Cache', href: 'https://www.azion.com/en/products/cache/' },
        { label: 'Object Storage', href: 'https://www.azion.com/en/products/object-storage/' },
        { label: 'SQL Database', href: 'https://www.azion.com/en/products/sql-database/' },
        { label: 'WAF', href: 'https://www.azion.com/en/products/web-application-firewall/' },
        { label: 'Edge DNS', href: 'https://www.azion.com/en/products/edge-dns/' },
        { label: 'Data Stream', href: 'https://www.azion.com/en/products/data-stream/' }
      ]
    },
    {
      title: 'Solutions',
      links: [
        { label: 'Web Apps', href: 'https://www.azion.com/en/solutions/web-apps/' },
        { label: 'AI', href: 'https://www.azion.com/en/solutions/ai/' },
        { label: 'Application Security', href: 'https://www.azion.com/en/solutions/security/' },
        {
          label: 'Financial Services',
          href: 'https://www.azion.com/en/solutions/financial-services/'
        },
        { label: 'Retail', href: 'https://www.azion.com/en/solutions/retail/' },
        { label: 'Technology', href: 'https://www.azion.com/en/solutions/technology/' }
      ]
    },
    {
      title: 'Developers',
      links: [
        { label: 'Docs', href: 'https://www.azion.com/en/documentation/' },
        { label: 'API Reference', href: 'https://api.azion.com/' },
        { label: 'Dev Tools', href: 'https://www.azion.com/en/documentation/devtools/' },
        { label: 'Release Notes', href: 'https://www.azion.com/en/documentation/changelog/' },
        { label: 'Marketplace', href: 'https://www.azion.com/en/marketplace/' },
        { label: 'Status', href: 'https://status.azion.com/' }
      ]
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: 'https://www.azion.com/en/about-us/' },
        { label: 'Customers', href: 'https://www.azion.com/en/success-case/' },
        { label: 'Partners', href: 'https://www.azion.com/en/partners/' },
        { label: 'Careers', href: 'https://www.azion.com/en/careers/' },
        { label: 'Blog', href: 'https://www.azion.com/en/blog/' },
        { label: 'Contact', href: 'https://www.azion.com/en/contact/' }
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
  statusSeverity: 'success',
  languages: ['EN', 'PT-BR', 'ES'],
  languageAriaLabel: 'Language'
}

export const sampleFigures = [
  { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
  { value: '24', suffix: '/7', label: 'Support on every plan' },
  { value: '99.99', suffix: '%', label: 'Availability, contractual' }
]
