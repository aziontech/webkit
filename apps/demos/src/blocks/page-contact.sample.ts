import type { SitePageProps } from '@aziontech/ui/site-page'

export const sampleContactPage: SitePageProps = {
  hero: [
    {
      _id: 'hero-form-section',
      props: {
        eyebrow: 'Sales',
        titleHighlight: '',
        title: 'Talk to our sales team',
        description:
          'Get a custom demo, plan your migration, and explore plans and pricing built for your company.',
        items: [
          {
            icon: 'az az-ai-inference',
            title: 'Build AI applications',
            description: 'Run AI agents and inference close to your users.'
          },
          {
            icon: 'az az-build-pillar',
            title: 'Modernize applications',
            description: 'Go from commit to a live URL in minutes.'
          },
          {
            icon: 'az az-secure-pillar',
            title: 'Protect applications and APIs',
            description: 'Block DDoS attacks, malicious bots, and API abuse.'
          },
          {
            icon: 'az az-application-accelerator',
            title: 'Speed up every workload',
            description: '100+ data centers, with a 30 ms median latency.'
          }
        ],
        formAriaLabel: 'Contact sales',
        fields: [
          {
            name: 'firstname',
            autocomplete: 'given-name',
            type: 'text',
            label: 'First name',
            half: true,
            required: true
          },
          {
            name: 'lastname',
            autocomplete: 'family-name',
            type: 'text',
            label: 'Last name',
            half: true,
            required: true
          },
          {
            name: 'email',
            type: 'email',
            label: 'Work email',
            placeholder: 'm@example.com',
            required: true
          },
          {
            name: 'role',
            type: 'select',
            label: 'Role',
            placeholder: 'Select your role',
            half: true,
            required: true,
            options: [
              'Administrator',
              'Advisor',
              'Analyst',
              'Architect',
              'Assistant',
              'Auditor',
              'Buyer',
              'CDO - Chief Data Officer',
              'CDO - Chief Digital Officer',
              'CEO – Chief Executive Officer',
              'CFO – Chief Financial Officer',
              'CHRO – Chief Human Resources Officer',
              'CIO - Chief Information Officer',
              'CISO - Chief Information Security Officer',
              'CMO – Chief Marketing Officer',
              'Consultant',
              'Controller',
              'COO – Chief Operating Officer',
              'Coordinator',
              'CPO - Chief Product Owner',
              'CRO - Chief Revenue Officer',
              'CTO - Chief Technology Officer',
              'CXO - Chief Experience officer',
              'Dean',
              'Designer',
              'Developer',
              'Director',
              'Engineer',
              'Expert',
              'Founder',
              'Head',
              'Manager',
              'Owner',
              'Partner',
              'President',
              'Secretary',
              'Specialist',
              'Superintendent',
              'Supervisor',
              'Vice President'
            ]
          },
          {
            name: 'company',
            autocomplete: 'organization',
            type: 'text',
            label: 'Company',
            half: true,
            required: true
          },
          {
            name: 'mobilephone',
            type: 'phone',
            label: 'Phone',
            country: 'US',
            required: true
          },
          {
            name: 'message',
            type: 'textarea',
            label: 'How can we help?',
            placeholder:
              'Tell us about your current stack, your use case, and what you want to run on Azion.',
            required: true
          }
        ],
        submitLabel: 'Contact sales',
        messages: {
          missing: 'This field is required.',
          invalidEmail: 'Enter a valid email address.',
          success: 'Thanks, we received your request.',
          successDescription: 'A specialist will reply by email within one business day.',
          error: 'We could not send your message. Try again.'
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
        ]
      },
      submission: {
        endpoint: 'https://api.example.com/forms/contact',
        pageName: 'Contact',
        hiddenFields: {
          form_action: 'contact_us',
          voce_gostaria_de_receber_novos_conteudos_por_whatsapp_: 'Não'
        }
      }
    }
  ],
  sections: [
    {
      _id: 'contact-hub-section',
      props: {
        lanes: [
          {
            icon: 'az az-briefcase',
            title: 'Sales',
            description:
              'Discuss your requirements, get custom pricing, or see the platform running on your own workload.',
            action: {
              label: 'Talk to sales',
              href: '/contact/sales'
            }
          },
          {
            icon: 'az az-headphones',
            title: 'Support',
            description:
              'Log in with your Azion account to open a ticket. Our engineers pick it up 24/7 on paid support plans.',
            action: {
              label: 'Log in to open a ticket',
              href: 'https://console.azion.com/login',
              trailing: true
            },
            statusLink: {
              label: 'System status',
              href: 'https://status.azion.com/',
              target: '_blank'
            }
          }
        ],
        channels: [
          {
            icon: 'az az-triangle-alert',
            title: 'Under a cyberattack?',
            description:
              'Get emergency mitigation for an attack in progress, even before you become a customer.',
            href: 'https://www.azion.com/en/lp/under-attack-mitigation/',
            target: '_blank',
            severity: 'danger'
          },
          {
            icon: 'az az-discord',
            title: 'Join the community',
            description:
              'Ask developers and the Azion team on Discord. Open to everyone, on any plan.',
            href: 'https://discord.com/invite/pM8ANzztuB',
            target: '_blank'
          },
          {
            icon: 'az az-book',
            title: 'Read the docs',
            description: 'Guides, API reference, and troubleshooting for every Azion product.',
            href: 'https://www.azion.com/en/documentation/',
            target: '_blank'
          }
        ]
      }
    },
    {
      _id: 'faq-section',
      props: {
        anchor: 'faq',
        title: 'Frequently asked questions',
        items: [
          {
            question: 'What types of storefronts can I build and deploy on Azion?',
            answer:
              'You can build and deploy storefronts, marketplaces, campaign pages, and supporting retail apps. Any ' +
              'web app or website runs on Azion. The platform also covers much of the backend, for static and ' +
              'dynamic workloads on a distributed architecture.'
          },
          {
            question: 'Which frameworks are compatible?',
            answer:
              'Azion is compatible with modern frameworks such as Next.js, React, Vue, Astro, Angular, Nuxt, ' +
              'Svelte, and others, so you can reuse your current stack without a full rewrite. See the full ' +
              '[frameworks compatibility ' +
              'list](/en/documentation/products/devtools/azion-edge-runtime/frameworks-compatibility/).'
          },
          {
            question: 'How do preview deployments work?',
            answer:
              'You can validate storefront changes in preview environments before release, share results across ' +
              'teams, and promote approved versions to production with a controlled workflow.'
          }
        ]
      }
    }
  ]
}
