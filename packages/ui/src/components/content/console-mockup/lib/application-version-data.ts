import type { UseTranslateReturn } from '../../../../composables/use-translate'
import { formatSampleDate } from './sample-time'

export interface ApplicationVersionColumn {
  key: string
  label: string
  width: string
}

export interface ApplicationVersionRow {
  key: string
  group?: boolean
  status?: boolean
  cells: Record<string, string>
}

export const APPLICATION_VERSION_EDITOR = 'user-956415@example.com'

type Translate = UseTranslateReturn['t']

export const APPLICATION_VERSION_CREATED_AT = Date.UTC(2026, 8, 24)

const MODIFIED_AT = {
  first: Date.UTC(2026, 8, 24, 1, 18, 38),
  second: Date.UTC(2026, 8, 24, 1, 19, 21),
  rules: Date.UTC(2026, 8, 24, 2, 33, 43)
}

export const applicationVersionTabs = (t: Translate) => [
  { value: 'main-settings', label: t('consoleMockup.mainSettings') },
  { value: 'cache-settings', label: t('consoleMockup.cacheSettings') },
  { value: 'device-groups', label: t('consoleMockup.deviceGroups') },
  { value: 'functions', label: t('consoleMockup.functions') },
  { value: 'rules-engine', label: t('consoleMockup.rulesEngine') }
]

export const applicationVersionModules = (t: Translate) => [
  {
    key: 'accelerator',
    label: t('consoleMockup.applicationAccelerator'),
    description: t('consoleMockup.acceleratorModuleDescription'),
    locked: ''
  },
  {
    key: 'cache',
    label: t('consoleMockup.cache'),
    description: t('consoleMockup.cacheModuleDescription'),
    locked: t('consoleMockup.automaticallyEnabledSentence')
  },
  {
    key: 'functions',
    label: t('consoleMockup.functions'),
    description: t('consoleMockup.functionsModuleDescription'),
    locked: ''
  },
  {
    key: 'image-processor',
    label: t('consoleMockup.imageProcessor'),
    description: t('consoleMockup.imageProcessorModuleDescription'),
    locked: ''
  }
]

const RULE_NAMES = [
  'qa-p-main',
  'qa-p-fn',
  'qa-p-dg',
  'qa-p-deny',
  'qa-p-nc',
  'qa-p-301',
  'qa-p-302',
  'qa-p-sto',
  'qa-p-https',
  'qa-p-cookies'
]

type ApplicationVersionTable = {
  columns: ApplicationVersionColumn[]
  rows: ApplicationVersionRow[]
}

const cacheSettingsTable = (t: Translate): ApplicationVersionTable => {
  const override = t('consoleMockup.overrideCacheSettings')
  return {
    columns: [
      { key: 'name', label: t('consoleMockup.name'), width: '300px' },
      { key: 'browser', label: t('consoleMockup.browserCache'), width: '463px' },
      { key: 'cache', label: t('consoleMockup.cache'), width: '1fr' }
    ],
    rows: [
      {
        key: 'qa-p-cache',
        cells: { name: 'qa-p-cache', browser: override, cache: override }
      },
      {
        key: 'qa-p-cache2',
        cells: {
          name: 'qa-p-cache2',
          browser: t('consoleMockup.honorOriginCacheHeaders'),
          cache: override
        }
      }
    ]
  }
}

const deviceGroupsTable = (t: Translate): ApplicationVersionTable => ({
  columns: [
    { key: 'name', label: t('consoleMockup.name'), width: '300px' },
    { key: 'id', label: t('consoleMockup.id'), width: '344px' },
    { key: 'userAgent', label: t('consoleMockup.userAgent'), width: '1fr' }
  ],
  rows: [
    {
      key: 'qaMobile',
      cells: { name: 'qaMobile', id: '8793', userAgent: '(?i)(Mobile|Android)' }
    }
  ]
})

const functionsTable = (t: Translate, stamp: (at: number) => string): ApplicationVersionTable => ({
  columns: [
    { key: 'name', label: t('consoleMockup.name'), width: '412px' },
    { key: 'fn', label: t('consoleMockup.function'), width: '341px' },
    { key: 'editor', label: t('consoleMockup.lastEditor'), width: '210px' },
    { key: 'modified', label: t('consoleMockup.lastModified'), width: '1fr' }
  ],
  rows: [
    {
      key: 'qa-p-fi',
      cells: {
        name: 'qa-p-fi',
        fn: 'qa-p-fn',
        editor: APPLICATION_VERSION_EDITOR,
        modified: stamp(MODIFIED_AT.first)
      }
    },
    {
      key: 'qa-p-fi2',
      cells: {
        name: 'qa-p-fi2',
        fn: 'qa-p-fn',
        editor: APPLICATION_VERSION_EDITOR,
        modified: stamp(MODIFIED_AT.second)
      }
    }
  ]
})

const rulesEngineTable = (
  t: Translate,
  stamp: (at: number) => string
): ApplicationVersionTable => ({
  columns: [
    { key: 'name', label: t('consoleMockup.name'), width: '234px' },
    { key: 'status', label: t('consoleMockup.status'), width: '144px' },
    { key: 'description', label: t('consoleMockup.description'), width: '193px' },
    { key: 'editor', label: t('consoleMockup.lastEditor'), width: '390px' },
    { key: 'modified', label: t('consoleMockup.lastModified'), width: '1fr' }
  ],
  rows: [
    { key: 'request', group: true, cells: { name: t('consoleMockup.request') } },
    ...RULE_NAMES.map((name) => ({
      key: name,
      status: true,
      cells: {
        name,
        status: t('consoleMockup.active'),
        description: '-',
        editor: APPLICATION_VERSION_EDITOR,
        modified: stamp(MODIFIED_AT.rules)
      }
    }))
  ]
})

export function applicationVersionTables(
  t: Translate,
  locale: string
): Record<string, ApplicationVersionTable> {
  const stamp = (at: number) => formatSampleDate(locale, at, 'stamp')
  return {
    'cache-settings': cacheSettingsTable(t),
    'device-groups': deviceGroupsTable(t),
    functions: functionsTable(t, stamp),
    'rules-engine': rulesEngineTable(t, stamp)
  }
}
