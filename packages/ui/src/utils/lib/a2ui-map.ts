import type { A2uiMapping } from './a2ui-types'

export const A2UI_VERSION = '1.0'

export const A2UI_OPEN_URL_ACTION = 'openUrl'

export const A2UI_BASIC_CATALOG_ID =
  'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json'

export const A2UI_AZION_CATALOG_ID = 'https://azion.com/ui/a2ui/v1/catalog.json'

const NOT_IN_A_VIEW = 'a generated view shows results and actions; it takes no input'

export const a2uiComponentMap: Record<string, A2uiMapping> = {
  Text: { kind: 'text' },
  Row: { kind: 'layout', childSlots: ['children'], grid: true },
  Column: { kind: 'layout', childSlots: ['children'] },
  List: { kind: 'layout', childSlots: ['children'] },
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
    targets: ['ImageGallery'],
    props: { url: 'src', description: 'alt' },
    itemOf: 'items'
  },
  Divider: {
    kind: 'unsupported',
    reason: 'the generative catalog has no divider; each part keeps its own spacing'
  },
  Icon: {
    kind: 'unsupported',
    reason: 'A2UI icons are named from another icon set, and an icon alone carries no meaning'
  },
  Video: { kind: 'component', targets: ['VideoPlayer'], props: { url: 'src' } },
  AudioPlayer: {
    kind: 'component',
    targets: ['AudioPlayer'],
    props: { url: 'src', description: 'title' }
  },
  Tabs: { kind: 'unsupported', reason: 'a generated view keeps every part on screen' },
  Modal: { kind: 'unsupported', reason: 'a generated view opens no dialog' },
  TextField: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  CheckBox: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  ChoicePicker: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  Slider: { kind: 'unsupported', reason: NOT_IN_A_VIEW },
  DateTimeInput: { kind: 'unsupported', reason: NOT_IN_A_VIEW }
}
