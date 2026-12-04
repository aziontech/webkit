import StatsBand from '@aziontech/webkit/stats-band'

import { toSfc } from '../../../../_shared/story-source'
import {
  MARKETPLACE_SECTION,
  REACH_SECTION
} from '../../../../templates/marketing/_sections/stats-band'

const IMPORT = "import StatsBand from '@aziontech/webkit/stats-band'"

/** @type {import('@storybook/vue3').Meta<typeof StatsBand>} */
const meta = {
  title: 'Components/Marketing/Sections/StatsBand',
  component: StatsBand,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    a11y: {
      config: {
        rules: [{ id: 'color-contrast', enabled: true }]
      }
    },
    docs: {
      description: {
        component:
          "The proof-by-numbers band of a marketing page: a framed row of big figures, each with its caption and optional prefix or unit, optionally opened by a section title with up to two buttons. It is a page section — the site places it from a `{ _id: 'stats-band', props }` entry and binds `props` straight onto it — and it composes `section-module`, `section-title`, `frame-box` and `big-numbers`, which owns the figures' scale and layout. The frame draws a registration mark on all four corners."
      },
      canvas: { sourceState: 'shown' }
    }
  },
  argTypes: {
    items: {
      control: 'object',
      description:
        'The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it.',
      table: {
        category: 'props',
        type: { summary: 'StatsBandItem[]' },
        defaultValue: { summary: '[]' }
      }
    },
    eyebrow: {
      control: 'text',
      description: 'Overline above the section title.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    title: {
      control: 'text',
      description:
        'Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    description: {
      control: 'text',
      description: 'Supporting sentence under the headline.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    kind: {
      control: 'select',
      options: ['centered', 'left', 'horizontal'],
      description:
        'Layout of the header: `centered`, `left`, or `horizontal` with the headline and description in two columns.',
      table: {
        category: 'props',
        type: { summary: "'centered' | 'left' | 'horizontal'" },
        defaultValue: { summary: "'centered'" }
      }
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
      description: 'Step of the section title on the heading scale.',
      table: {
        category: 'props',
        type: { summary: "'small' | 'medium' | 'large'" },
        defaultValue: { summary: "'medium'" }
      }
    },
    primaryAction: {
      control: 'object',
      description: 'Filled button under the section title; `{ label, href, trailing?, target? }`.',
      table: {
        category: 'props',
        type: { summary: 'StatsBandAction' },
        defaultValue: { summary: 'undefined' }
      }
    },
    secondaryAction: {
      control: 'object',
      description: 'Outlined button beside the first; `{ label, href, trailing?, target? }`.',
      table: {
        category: 'props',
        type: { summary: 'StatsBandAction' },
        defaultValue: { summary: 'undefined' }
      }
    }
  },
  args: REACH_SECTION.props
}

export default meta

const Template = (args) => ({
  components: { StatsBand },
  setup() {
    return { args }
  },
  template: '<StatsBand v-bind="args" />'
})

const DEFAULT_MARKUP = `<StatsBand
  :items="[
    { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
    { value: '24', suffix: '/7', label: 'Support on every plan' },
    { value: '99.99', suffix: '%', label: 'Availability, contractual' }
  ]"
/>`

/** @type {import('@storybook/vue3').StoryObj<typeof StatsBand>} */
export const Default = {
  render: Template,
  parameters: {
    docs: {
      description: {
        story:
          'The band as the reach section of a marketing page places it: three figures, each with its unit as suffix and a caption beneath. Edit the items in the Controls panel — a band with no items renders nothing at all.'
      },
      source: { code: toSfc(IMPORT, DEFAULT_MARKUP) }
    }
  }
}

const WITH_HEADER_MARKUP = `<StatsBand
  kind="horizontal"
  size="large"
  title="A catalog that grows with every publisher"
  description="Every listing runs on the same distributed network as the applications it serves, and reaches customers inside Azion Console."
  :primary-action="{
    label: 'Explore the Marketplace',
    href: 'https://console.azion.com/marketplace',
    trailing: true,
    target: '_blank'
  }"
  :items="[
    { value: '12', label: 'Software vendors already publishing' },
    { value: '4', label: 'Ways to charge, from free to BYOL' },
    { prefix: '+', value: '100', label: 'Data centers every listing runs on' }
  ]"
/>`

/** @type {import('@storybook/vue3').StoryObj<typeof StatsBand>} */
export const WithHeader = {
  render: Template,
  args: MARKETPLACE_SECTION.props,
  parameters: {
    docs: {
      description: {
        story:
          'The band opened by a horizontal section title with one action. Set `title` to add the header; without it the band is the figures alone.'
      },
      source: { code: toSfc(IMPORT, WITH_HEADER_MARKUP) }
    }
  }
}
