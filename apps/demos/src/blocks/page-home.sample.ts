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
              href: 'https://www.azion.com/en/solutions/web-apps/'
            }
          },
          {
            illustration: 'improve-application-performance-and-reliability',
            title: 'Optimized workloads',
            description:
              'Speed up applications, deliver content through the CDN, and process images on demand.',
            action: {
              label: 'Learn more',
              href: 'https://www.azion.com/en/solutions/performance/'
            }
          },
          {
            illustration: 'ai-applications',
            title: 'AI applications',
            description:
              'Build and deploy AI agents and AI-powered applications on a distributed platform, with inference close to users.',
            action: {
              label: 'Learn more',
              href: 'https://www.azion.com/en/solutions/ai/'
            }
          },
          {
            illustration: 'automate-threat-mitigation',
            title: 'Protected applications and APIs',
            description:
              'Protect web applications and APIs (WAAP), manage bots, and enforce programmable security policies at scale.',
            action: {
              label: 'Learn more',
              href: 'https://www.azion.com/en/solutions/security/'
            }
          },
          {
            illustration: 'content-and-media-delivery',
            title: 'Media and streaming content',
            description:
              'Stream video and deliver large files at low latency to audiences of any size, with media processed close to viewers.',
            action: {
              label: 'Learn more',
              href: 'https://www.azion.com/en/solutions/streaming/'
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
          href: 'https://www.azion.com/en/success-case/',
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
