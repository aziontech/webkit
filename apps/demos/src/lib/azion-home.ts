import agibankReversed from '@aziontech/ui/assets/agibank-extended-reversed.svg'
import dafitiMono from '@aziontech/ui/assets/dafiti-extended-mono.svg'
import exameMono from '@aziontech/ui/assets/exame-extended-mono.svg'
import forresterColor from '@aziontech/ui/assets/forrester-extended-color.svg'
import forresterReversed from '@aziontech/ui/assets/forrester-extended-reversed.svg'
import fourbankColor from '@aziontech/ui/assets/fourbank-extended-color.svg'
import fourbankReversed from '@aziontech/ui/assets/fourbank-extended-reversed.svg'
import frostColor from '@aziontech/ui/assets/frost-and-sullivan-extended-color.svg'
import frostReversed from '@aziontech/ui/assets/frost-and-sullivan-extended-reversed.svg'
import g2Color from '@aziontech/ui/assets/g2-symbol-color.svg'
import gigaomColor from '@aziontech/ui/assets/gigaom-extended-color.svg'
import gigaomReversed from '@aziontech/ui/assets/gigaom-extended-reversed.svg'
import gpaReversed from '@aziontech/ui/assets/gpa-extended-reversed.svg'
import gpaPhoto from '@aziontech/ui/assets/gpa-photo.webp'
import madeiramadeiraColor from '@aziontech/ui/assets/madeiramadeira-extended-color.svg'
import netshoesColor from '@aziontech/ui/assets/netshoes-extended-color.svg'
import netshoesPhoto from '@aziontech/ui/assets/netshoes-photo.webp'
import nznReversed from '@aziontech/ui/assets/nzn-extended-reversed.svg'
import rennerColor from '@aziontech/ui/assets/renner-extended-color.svg'
import rennerReversed from '@aziontech/ui/assets/renner-extended-reversed.svg'
import type { SitePageProps } from '@aziontech/ui/site-page'

const SIGNUP = 'https://console.azion.com/signup/'
const CONTACT = '/site/contact'
const AZION = 'https://www.azion.com/en'

const G2 = { firmName: 'G2', logo: g2Color, logoLight: g2Color }
const GIGAOM = { firmName: 'GigaOm', logo: gigaomReversed, logoLight: gigaomColor }
const FROST = { firmName: 'Frost & Sullivan', logo: frostReversed, logoLight: frostColor }
const FORRESTER = { firmName: 'Forrester', logo: forresterReversed, logoLight: forresterColor }

const learnMore = (href: string) => ({ label: 'Learn more', href })

export const azionHomePage: SitePageProps = {
  hero: [
    {
      _id: 'hero-section',
      props: {
        variant: 'center',
        titleHighlight: 'Invisible infrastructure',
        title: 'for the speed of AI',
        description:
          'Compute, AI, data, security, and observability primitives that run autonomously and scale ' +
          'instantly on 100+ data centers worldwide. One platform, from idea to mission-critical.',
        primaryAction: { label: 'Start for free', href: SIGNUP, trailing: true },
        secondaryAction: { label: 'Talk to sales', href: CONTACT, trailing: true },
        marqueeLabel: 'Proven on mission-critical workloads',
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
        ]
      }
    }
  ],
  sections: [
    {
      _id: 'platform-directory-section',
      props: {
        title: 'Serverless AI-native primitives for autonomous workloads',
        ariaLabel: 'Platform primitives',
        groups: [
          {
            title: 'Compute',
            items: [
              {
                icon: 'az az-functions',
                title: 'Functions',
                description: 'Run serverless code closer to users',
                href: `${AZION}/products/functions/`
              },
              {
                icon: 'az az-durable-objects',
                title: 'Durable Objects',
                description: 'Stateful compute, deployed worldwide',
                href: `${AZION}/products/durable-objects/`
              },
              {
                icon: 'az az-rules-engine',
                title: 'Rules Engine',
                description: 'Automate request handling with programmable rules',
                href: `${AZION}/documentation/products/build/applications/rules-engine/`
              },
              {
                icon: 'az az-load-balancer',
                title: 'Load Balancer',
                description: 'Distribute traffic for performance and availability',
                href: `${AZION}/products/load-balancer/`
              },
              {
                icon: 'az az-image-processor',
                title: 'Image Processor',
                description: 'Optimize and transform images in real time',
                href: `${AZION}/products/image-processor/`
              }
            ]
          },
          {
            title: 'AI',
            items: [
              {
                icon: 'az az-ai-inference',
                title: 'AI Inference',
                description: 'Run AI models closer to users',
                href: `${AZION}/products/ai-inference/`
              },
              {
                icon: 'az az-ai-gateway',
                title: 'AI Gateway',
                description: 'Secure, manage, and optimize AI traffic',
                href: `${AZION}/products/ai-gateway/`
              }
            ]
          },
          {
            title: 'Data',
            items: [
              {
                icon: 'az az-object-storage',
                title: 'Object Storage',
                description: 'Scalable, durable storage for unstructured data',
                href: `${AZION}/products/object-storage/`
              },
              {
                icon: 'az az-sql-database',
                title: 'SQL Database',
                description: 'Relational database built for distributed applications',
                href: '/site/products/sql-database'
              },
              {
                icon: 'az az-kv-store',
                title: 'KV Store',
                description: 'Globally distributed, low-latency key-value store',
                href: `${AZION}/products/kv-store/`
              },
              {
                icon: 'az az-cache',
                title: 'Cache',
                description: 'Accelerate content delivery and reduce origin load',
                href: `${AZION}/products/cache/`
              }
            ]
          },
          {
            title: 'Security',
            items: [
              {
                icon: 'az az-waf',
                title: 'Web Application Firewall',
                description: 'Protect human and AI applications from threats',
                href: `${AZION}/products/web-application-firewall/`
              },
              {
                icon: 'az az-azion-api',
                title: 'API Gateway',
                description: 'Secure, manage, and scale API traffic',
                href: `${AZION}/solutions/api-gateway/`
              },
              {
                icon: 'az az-bot-manager',
                title: 'Bot Manager',
                description: 'Detect and stop automated threats instantly',
                href: `${AZION}/products/bot-manager/`
              },
              {
                icon: 'az az-edge-dns',
                title: 'DNS',
                description: 'Reliably host authoritative DNS zones worldwide',
                href: `${AZION}/products/edge-dns/`
              }
            ]
          }
        ]
      }
    },
    {
      _id: 'network-section',
      props: {
        variant: 'globe',
        eyebrow: 'Region: Earth.',
        title:
          'One distributed infrastructure without the complexity of managing, securing and scaling it',
        description:
          'Compute, AI, data and security run on 100+ data centers worldwide, so every request is answered near the person who made it.',
        benefits: [
          {
            icon: 'az az-globe',
            title: 'Global resilience beyond anycast',
            description:
              "Azion's software-defined global router steers traffic around failures and network degradation faster than BGP can reconverge. Always-on DDoS protection across 100+ data centers worldwide."
          },
          {
            icon: 'az az-stopwatch',
            title: 'Low latency everywhere',
            description:
              'Compute, AI, databases, and security run in every data center, close to your users. Median global latency stays under 30 ms, with a built-in CDN and tiered caching for every app.'
          },
          {
            icon: 'az az-move-vertical',
            title: 'Zero-ops autoscaling and failover',
            description:
              'Absorbs any traffic spike with no cold starts, instantly scaling from zero to millions. No capacity planning, no provisioning. Scale-to-zero with no idle costs: you pay only for what you run.'
          }
        ],
        outcomes: [
          {
            logo: dafitiMono,
            logoAlt: 'Dafiti',
            logoTreatment: 'monochrome',
            text: '86% faster load times, with a 45% cost reduction in data transfer.',
            highlights: ['86% faster load times', '45% cost reduction']
          },
          {
            logo: madeiramadeiraColor,
            logoAlt: 'MadeiraMadeira',
            logoTreatment: 'color',
            text: '90% lower cloud costs and faster applications at scale.',
            highlights: ['90% lower cloud costs']
          },
          {
            logo: rennerColor,
            logoAlt: 'Renner',
            logoTreatment: 'color',
            text: '67% saved on data transfer, even during massive traffic spikes.',
            highlights: ['67% saved']
          },
          {
            logo: fourbankColor,
            logoAlt: 'Fourbank',
            logoTreatment: 'monochrome',
            text: 'DDoS mitigated on applications and APIs, with a programmable security layer.',
            highlights: ['DDoS mitigated']
          }
        ]
      }
    },
    {
      _id: 'feature-tiles-section',
      props: {
        variant: 'artwork',
        eyebrow: 'Why Azion',
        title: 'From commit to observability, on one platform',
        description:
          'Build, ship, and run an application on the same platform that serves it — one place to deploy ' +
          'from, one place to watch it from.',
        tiles: [
          {
            illustration: 'branches',
            title: 'Build at AI speed.',
            description:
              'Go from commit to a live URL in minutes. Test on a preview, promote when you are ready, and ' +
              'roll back without a rebuild.'
          },
          {
            illustration: 'personal-tokens',
            title: 'Secure by default.',
            description:
              'Every workload in its own isolated environment, with WAF, rate limits, and leading ' +
              'compliance practices, with no configuration required.'
          },
          {
            illustration: 'azion-highlight',
            title: 'No ops required.',
            description:
              'A fully autonomous infrastructure on 100+ data centers worldwide, with zero cold starts and ' +
              'instant scale-to-zero, so infrastructure becomes invisible.'
          },
          {
            illustration: 'usage-chart',
            title: 'Faster and more efficient workloads.',
            description:
              "Compute and security are delivered from the location closest to the request, and Azion's " +
              'runtime is 30x more efficient than containers.'
          }
        ]
      }
    },
    {
      _id: 'media-split-stack-section',
      props: {
        bands: [
          {
            illustration: 'object-storage-bucket-objects',
            title: 'Modern applications',
            description:
              'Build static sites, run serverless applications, or modernize legacy systems.',
            action: learnMore(`${AZION}/solutions/web-apps/`)
          },
          {
            illustration: 'edge-pulse-latency-beacons',
            title: 'Optimized workloads',
            description:
              'Speed up applications, deliver content through the CDN, and process images on demand.',
            action: learnMore(`${AZION}/solutions/performance/`)
          },
          {
            illustration: 'ai-gateway-horizontal-hub',
            title: 'AI applications',
            description:
              'Build and deploy AI agents and AI-powered applications on a distributed platform, with ' +
              'inference close to users.',
            action: learnMore(`${AZION}/solutions/ai/`)
          },
          {
            illustration: 'network-shield-allow-deny-lists',
            title: 'Protected applications and APIs',
            description:
              'Protect web applications and APIs (WAAP), manage bots, and enforce programmable security ' +
              'policies at scale.',
            action: learnMore(`${AZION}/solutions/security/`)
          },
          {
            illustration: 'media-streaming-viewer-dot-map',
            illustrationFill: true,
            title: 'Media and streaming content',
            description:
              'Stream video and deliver large files at low latency to audiences of any size, with media ' +
              'processed close to viewers.',
            action: learnMore(`${AZION}/solutions/streaming/`)
          }
        ]
      }
    },
    {
      _id: 'recognition-marquee-section',
      props: {
        eyebrow: 'Analysts',
        title: 'Recognized as a market leader',
        ariaLabel: 'Analyst recognitions',
        items: [
          {
            text:
              'Recognized as a Leader in CDN, Web Security, and DDoS Protection, and a High Performer in ' +
              'Cloud Security, WAF, Bot Detection and Mitigation, SSL & TLS Certificate Tools, and API ' +
              'Security Tools.',
            reportName: 'G2 Spring 2026 Reports',
            ...G2
          },
          {
            text:
              'Recognized as a Leader in CDN and a High Performer in Web Security, DDoS Protection, WAF, Bot ' +
              'Detection and Mitigation, SSL & TLS Certificate Tools, and DNS Security Solutions.',
            reportName: 'G2 Winter 2026 Reports',
            ...G2
          },
          {
            text: 'Named a Leader, and the only vendor whose capabilities meet every key criterion in the report.',
            reportName: 'GigaOm Radar for Edge Platforms',
            ...GIGAOM
          },
          {
            text:
              'Awarded in the Edge Serverless Computing category and recognized for consistently exceeding ' +
              "its customers' performance expectations.",
            reportName: '2023 North American New Product Innovation Award',
            ...FROST
          },
          {
            text: 'Evaluated as a Strong Performer among the edge development platforms that matter most.',
            reportName: 'The Forrester Wave™: Edge Development Platforms',
            ...FORRESTER
          }
        ]
      }
    },
    {
      _id: 'client-mosaic-section',
      props: {
        ariaLabel: 'Client stories',
        linkLabel: 'Read the case study',
        stories: [
          {
            logo: netshoesColor,
            logoAlt: 'Netshoes',
            photo: netshoesPhoto,
            text: 'Netshoes automatically blocks more than 4 million threats in six months',
            href: `${AZION}/success-case/netshoes/`,
            fill: 'surface',
            logoTreatment: 'monochrome'
          },
          {
            logo: gpaReversed,
            logoAlt: 'GPA',
            photo: gpaPhoto,
            text: 'Grupo Pão de Açúcar (GPA) stops a cyberattack and reduces costs by 30%',
            href: `${AZION}/success-case/gpa-solved-cyberattack/`,
            fill: 'surface',
            logoTreatment: 'monochrome'
          }
        ],
        logos: [
          {
            logo: dafitiMono,
            logoAlt: 'Dafiti',
            href: `${AZION}/success-case/dafiti/`,
            fill: 'white',
            logoTreatment: 'knockout'
          },
          {
            logo: agibankReversed,
            logoAlt: 'Agibank',
            href: `${AZION}/success-case/agibank/`,
            logoTreatment: 'monochrome'
          },
          {
            logo: rennerReversed,
            logoAlt: 'Renner',
            href: `${AZION}/success-case/renner/`,
            logoTreatment: 'monochrome'
          },
          {
            logo: fourbankReversed,
            logoAlt: 'Fourbank',
            href: `${AZION}/success-case/fourbank/`,
            fill: 'primary',
            logoTreatment: 'knockout'
          },
          {
            logo: exameMono,
            logoAlt: 'Exame',
            href: `${AZION}/success-case/exame/`,
            logoTreatment: 'monochrome'
          },
          {
            logo: nznReversed,
            logoAlt: 'NZN',
            href: `${AZION}/success-case/nzn/`,
            fill: 'primary',
            logoTreatment: 'knockout'
          }
        ]
      }
    },
    {
      _id: 'closing-call-to-action-section',
      props: {
        variant: 'primary',
        anchor: 'contact',
        title: 'Built by you, or your agents.',
        typedLead: 'Drive one platform from the',
        typedWords: ['Console', 'CLI', 'MCP server'],
        description: 'A person and an agent ship the same way.',
        audiencesAriaLabel: 'Audience',
        lineAriaLabel: 'Prompt',
        audiences: [
          {
            value: 'humans',
            label: 'For humans',
            actions: [
              { label: 'Start for free', href: SIGNUP, variant: 'secondary' },
              { label: 'Talk to sales', href: CONTACT, variant: 'outline', trailing: true }
            ]
          },
          {
            value: 'agents',
            label: 'For agents',
            copy: { label: 'Copy prompt', text: 'Connect Azion MCP: https://mcp.azion.com' },
            actions: [
              {
                label: 'Read the agent docs',
                href: `${AZION}/documentation/`,
                variant: 'outline',
                trailing: true
              }
            ]
          }
        ]
      }
    }
  ]
}
