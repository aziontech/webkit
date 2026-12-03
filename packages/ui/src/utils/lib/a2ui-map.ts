import type { A2uiMapping } from './a2ui-types'

export const A2UI_VERSION = '1.0'

export const A2UI_BASIC_CATALOG_ID =
  'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json'

export const A2UI_AZION_CATALOG_ID = 'https://azion.com/ui/a2ui/v1/catalog.json'

const NOT_IN_A_VIEW = 'a generated view shows results and actions; it takes no input'

export const a2uiComponentMap: Record<string, A2uiMapping> = {
  Text: { kind: 'text', targets: ['Text'], headings: ['Heading'] },
  Row: {
    kind: 'layout',
    targets: ['Stack'],
    requiresCatalog: true,
    childSlots: ['children'],
    fixedProps: { orientation: 'horizontal' }
  },
  Column: {
    kind: 'layout',
    targets: ['Stack'],
    requiresCatalog: true,
    childSlots: ['children'],
    fixedProps: { orientation: 'vertical' }
  },
  List: {
    kind: 'layout',
    targets: ['Stack'],
    requiresCatalog: true,
    childSlots: ['children'],
    props: { direction: 'orientation' }
  },
  Card: { kind: 'component', targets: ['Card'], childSlots: ['child'] },
  Button: {
    kind: 'component',
    targets: ['Button'],
    labelSlot: 'child',
    actionable: true,
    props: { variant: 'variant' },
    values: { variant: { primary: 'primary', default: 'secondary', borderless: 'ghost' } }
  },
  Image: {
    kind: 'component',
    targets: ['Image'],
    requiresCatalog: true,
    props: { url: 'src', description: 'alt' },
    links: ['url']
  },
  Divider: {
    kind: 'component',
    targets: ['Separator'],
    props: { axis: 'orientation' },
    values: { axis: { horizontal: 'horizontal', vertical: 'vertical' } }
  },
  Icon: {
    kind: 'unsupported',
    reason: 'A2UI icons are named from another icon set, and an icon alone carries no meaning'
  },
  Video: { kind: 'unsupported', reason: 'a generated view plays no media' },
  AudioPlayer: { kind: 'unsupported', reason: 'a generated view plays no media' },
  Tabs: { kind: 'unsupported', reason: 'a generated view keeps every part on screen' },
  Modal: { kind: 'unsupported', reason: 'a generated view opens no dialog' },
  TextField: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  CheckBox: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  ChoicePicker: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  Slider: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  DateTimeInput: { kind: 'unsupported', reason: NOT_IN_A_VIEW }
}
