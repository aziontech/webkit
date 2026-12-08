import ConnectorsBand from '@aziontech/webkit/connectors-band'

import { toSfc } from '../../../../_shared/story-source'
import { SITE_SECTION } from '../../../../templates/marketing/_sections/connectors-band'

const IMPORTS = [
  "import ConnectorsBand from '@aziontech/webkit/connectors-band'",
  "import awsColor from '@aziontech/webkit/assets/aws-extended-color.svg'",
  "import awsReversed from '@aziontech/webkit/assets/aws-extended-reversed.svg'",
  "import azureColor from '@aziontech/webkit/assets/azure-symbol-color.svg'",
  "import gcpColor from '@aziontech/webkit/assets/gcp-symbol-color.svg'",
  "import magaluColor from '@aziontech/webkit/assets/magalu-extended-color.svg'"
]

/** @type {import('@storybook/vue3').Meta<typeof ConnectorsBand>} */
const meta = {
  title: 'Components/Marketing/Sections/ConnectorsBand',
  component: ConnectorsBand,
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
          "The \"where we connect\" band of a marketing page: a centered statement with an optional button, framed in the middle of the band, with partner marks set on tiles to either side and a connector routed from each tile into the statement. It is a page section — the site places it from a `{ _id: 'connectors-band', props }` entry and binds `props` straight onto it — and it composes `section-module`, `section-title`, `frame-box` and `button`. The connectors are measured from the rendered layout, so they follow the tiles at every width; on narrow screens the tiles wrap in a row under the statement and the connectors rise into it."
      },
      canvas: { sourceState: 'shown' }
    }
  },
  argTypes: {
    marks: {
      control: 'object',
      description:
        'The marks set on tiles, in order, the first half on the left and the rest on the right; each item is `{ key, src, alt, darkSrc?, width? }`.',
      table: {
        category: 'props',
        type: { summary: 'ConnectorsBandMark[]' },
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
      description: 'Overline above the statement.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    title: {
      control: 'text',
      description:
        'The statement the connectors dock into, rendered by the section title as its `h2`.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    description: {
      control: 'text',
      description: 'Supporting sentence under the statement.',
      table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } }
    },
    primaryAction: {
      control: 'object',
      description:
        'Button under the statement; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent.',
      table: {
        category: 'props',
        type: { summary: 'ConnectorsBandAction' },
        defaultValue: { summary: 'undefined' }
      }
    }
  },
  args: SITE_SECTION.props
}

export default meta

const Template = (args) => ({
  components: { ConnectorsBand },
  setup() {
    return { args }
  },
  template: '<ConnectorsBand v-bind="args" />'
})

const DEFAULT_MARKUP = `<ConnectorsBand
  anchor="cloud-marketplaces"
  eyebrow="Azion on cloud marketplaces"
  title="Azion where your customers already buy cloud"
  description="Your customers can buy the Azion Platform through Microsoft Marketplace with the Azure budget they already approved, and run it in front of applications hosted on any cloud to cut latency and block attacks."
  :primary-action="{ label: 'Become a partner', href: '#apply', trailing: true }"
  :marks="[
    { key: 'azure', alt: 'Microsoft Azure', src: azureColor, width: '46%' },
    { key: 'aws', alt: 'Amazon Web Services', src: awsColor, darkSrc: awsReversed, width: '58%' },
    { key: 'gcp', alt: 'Google Cloud', src: gcpColor, width: '52%' },
    { key: 'magalu', alt: 'Magalu Cloud', src: magaluColor, width: '70%' }
  ]"
/>`

/** @type {import('@storybook/vue3').StoryObj<typeof ConnectorsBand>} */
export const Default = {
  render: Template,
  parameters: {
    docs: {
      description: {
        story:
          'The band as the Partners page places it: four cloud marketplaces on tiles, each routed into the statement, with one action under it. The AWS mark swaps to its reversed artwork on the dark theme through `darkSrc`. A band with no marks renders nothing at all.'
      },
      source: { code: toSfc(IMPORTS, DEFAULT_MARKUP) }
    }
  }
}
