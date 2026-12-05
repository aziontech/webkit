# PageContact (`page/page-contact`)

> The contact page as data: `SitePage` renders the page JSON in `sample.ts`: the sales form opening, the contact channels and the FAQ. The form never posts: the block re-emits `SitePage`'s `submit` (the entry with its `submission` and the values), and the page hands the outcome back through `loading`, `submitted` and `failed`, which it binds onto the form entry.

- Surface: site
- Source: `blocks/page/page-contact/page-contact.vue` in `@aziontech/ui`
- MCP: `get_block("page/page-contact")`
- Components: [SitePage](../../components/site-page.md)
- Skills: `azion-ui-site-pages`

## Asked as

contact page; contact sales page; talk to sales page; página de contato; fale conosco; lead form page; contact us

The contact page: the sales form, the other channels and the questions before getting in touch. The whole page is data: one `SitePage` renders the page JSON the Azion site writes, `{ hero, sections }`, where each entry is `{ _id, props }` and `_id` is the section's name. Compose it as a route inside the `shell/shell-site` layout, which owns the bar, the footer and the single `<main>`.

## When to use

- The contact page: the sales form, the other channels and the questions before getting in touch.
- Starting the page for a new site or a demo: copy the block, then replace `sample.ts` with the page JSON from the content source.

## When not to use

- A page of another type: start from its own `page/*` block (the page → sections → example table is `contributing/docs/PATTERNS.md`).
- Product UI (console screens, sign-in, settings): rule `azion-ui-product-screens` and its blocks.
- A band that needs custom markup: no section covers it, so it becomes an Azion UI section first (SD-11); never hand-compose it in the page.

## Building blocks

### A. Page renderer — `SitePage` (required)

Takes the page JSON through the block's `page` prop and renders it: the opening entries full bleed in `hero`, the column entries in `sections`, a hatched gap before each column band (an entry's `gap` changes it) and the closing frame after the last. The page, in order:

1. `hero-form-section` — the sales form beside the copy, the page's `h1`
2. `contact-hub-section` — the other ways to reach Azion
3. `faq-section` — questions before getting in touch

Every entry was seeded verbatim from its section's `examples/<section>/site-*.json` (SD-02); the hero copy, where no example fits the page type, follows the action labels of SD-04.

## Do

- Keep the page as data: change an entry's `props`, add or remove entries; the renderer does the layout.
- Keep the section order of the page type (rule `azion-ui-site-pages`).
- Import the logos and illustrations the data shows from `@aziontech/ui/assets/<file>`, as `sample.ts` does.
- `submit` is re-emitted from `SitePage`: post the values to the entry's `submission.endpoint` from the app, then set `loading`, `submitted` or `failed`.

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

- Default: the sample page JSON.
- Sending: `loading`: the form button shows its loading state and a second submit is ignored.
- Sent: `submitted`: the form gives way to its success message in the same footprint.
- Failed: `failed`: the form's error message shows under the button; the form stays editable.

## Related

- `shell/shell-site` — the site layout this page renders inside.
- `page/page-home`, `page/page-pricing`, `page/page-product`, `page/page-blog`, `page/page-contact` — the other page compositions.
- Rule `azion-ui-site-pages` — the Web Design Guide (SD-01 to SD-25).

## Variants

- `Default` — primary (the code below)

Each variant is the same screen in another state: `get_block("page/page-contact", { variant })`, or the file under `blocks/page/page-contact/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import SitePage, { type SitePageProps, type SitePageSubmit } from '@aziontech/ui/site-page'
  import { computed } from 'vue'

  import { sampleContactPage } from './sample'

  export interface PageContactProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample contact page renders. */
    page?: SitePageProps
    /** The site is sending the form: bound onto the form entry as its `loading`. */
    loading?: boolean
    /** The site sent the form: bound onto the form entry as its `submitted`. */
    submitted?: boolean
    /** The site could not send the form: bound onto the form entry as its `failed`. */
    failed?: boolean
  }

  const props = withDefaults(defineProps<PageContactProps>(), {
    page: () => sampleContactPage,
    loading: false,
    submitted: false,
    failed: false
  })

  const emit = defineEmits<{
    /** The form passed its own validation; the payload carries the entry (with its `submission`) and the values. */
    submit: [event: SubmitEvent, payload: SitePageSubmit]
  }>()

  const hero = computed(() =>
    (props.page.hero ?? []).map((entry) =>
      entry._id === 'hero-form-section'
        ? {
            ...entry,
            props: {
              ...entry.props,
              loading: props.loading,
              submitted: props.submitted,
              failed: props.failed
            }
          }
        : entry
    )
  )
</script>

<template>
  <SitePage
    :hero="hero"
    :sections="page.sections"
    @submit="(event, payload) => emit('submit', event, payload)"
  />
</template>
```

## `sample.ts`

```ts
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
```
