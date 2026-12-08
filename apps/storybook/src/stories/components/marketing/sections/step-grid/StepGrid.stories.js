import StepGrid from '@aziontech/webkit/step-grid'

import { toSfc } from '../../../../_shared/story-source'
import { SITE_SECTION } from '../../../../templates/marketing/_sections/step-grid'

const IMPORT = "import StepGrid from '@aziontech/webkit/step-grid'"

/** @type {import('@storybook/vue3').Meta<typeof StepGrid>} */
const meta = {
  title: 'Components/Marketing/Sections/StepGrid',
  component: StepGrid,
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
          "The \"how it works\" band of a marketing page: a section title with an optional button beside it, over a framed row of numbered steps, each with a short overline title and one sentence. It is a page section — the site places it from a `{ _id: 'step-grid', props }` entry and binds `props` straight onto it — and it composes `section-module`, `section-title`, `frame-box`, `card-grid` and `button`. Each step is numbered by its position, and on wide screens a rule joins the numbers and fills in step by step when the band scrolls into view."
      },
      canvas: { sourceState: 'shown' }
    }
  },
  argTypes: {
    items: {
      control: 'object',
      description:
        'The steps, in order, each numbered by its position; each item is `{ title, description }`.',
      table: {
        category: 'props',
        type: { summary: 'StepGridItem[]' },
        defaultValue: { summary: '[]' }
      }
    },
    anchor: {
      control: 'text',
      description: "In-page id set on the band's root, so a hash link can target it.",
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    eyebrow: {
      control: 'text',
      description: 'Overline above the section title.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    title: {
      control: 'text',
      description: 'Headline of the band, rendered by the section title as its `h2`.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    description: {
      control: 'text',
      description: 'Supporting sentence under the headline.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    primaryAction: {
      control: 'object',
      description:
        'Button beside the headline; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent.',
      table: {
        category: 'props',
        type: { summary: 'StepGridAction' },
        defaultValue: { summary: 'undefined' }
      }
    }
  },
  args: SITE_SECTION.props
}

export default meta

const Template = (args) => ({
  components: { StepGrid },
  setup() {
    return { args }
  },
  template: '<StepGrid v-bind="args" />'
})

const DEFAULT_MARKUP = `<StepGrid
  anchor="how-to-publish"
  title="How to publish on Azion Marketplace"
  description="Fill out one form and Azion's partner team guides you from the integration to your first customer."
  :primary-action="{ label: 'Become a partner', href: '#apply', trailing: true }"
  :items="[
    {
      title: 'Apply',
      description: 'Fill out the partner form with your company and your software, and a partner specialist contacts you.'
    },
    {
      title: 'Integrate',
      description: 'Build or adapt your template or function for the Azion Platform with help from Azion\\'s technical team.'
    },
    {
      title: 'Create your offer',
      description: 'Choose how you charge, from free to consumption based, and set up private offers for the customers who need them.'
    },
    {
      title: 'Launch and sell',
      description: 'Your listing goes live in Azion Console, and Azion works with you on joint marketing and co-selling.'
    }
  ]"
/>`

/** @type {import('@storybook/vue3').StoryObj<typeof StepGrid>} */
export const Default = {
  render: Template,
  parameters: {
    docs: {
      description: {
        story:
          'The four Marketplace publishing steps with the action beside the title. Edit the items in the Controls panel — a band with no items renders nothing at all, header included.'
      },
      source: { code: toSfc(IMPORT, DEFAULT_MARKUP) }
    }
  }
}
