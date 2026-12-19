import { describe, expect, it } from 'vitest'

import {
  A2UI_AZION_CATALOG_ID,
  A2UI_BASIC_CATALOG_ID,
  A2UI_OPEN_URL_ACTION,
  a2uiComponentMap,
  type A2uiMessage,
  fromA2ui,
  toA2uiCatalog
} from './a2ui'
import { loadGenerativeCatalog, validateGenerativeTree } from './generative'

const catalog = await loadGenerativeCatalog()

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function propertiesOf(name: string): Record<string, unknown> {
  const properties = catalog.components[name]?.props['properties']
  return isRecord(properties) ? properties : {}
}

function enumOf(schema: unknown): unknown[] {
  return isRecord(schema) && Array.isArray(schema['enum']) ? schema['enum'] : []
}

const statsCard: A2uiMessage[] = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'acme_stats',
      catalogId: A2UI_BASIC_CATALOG_ID,
      sendDataModel: true
    }
  },
  {
    version: '1.0',
    updateComponents: {
      surfaceId: 'acme_stats',
      components: [
        { id: 'root', component: 'Card', child: 'main_column' },
        { id: 'main_column', component: 'Column', children: ['header', 'value', 'trend_text'] },
        { id: 'header', component: 'Row', children: ['metric_icon', 'metric_name'] },
        { id: 'metric_icon', component: 'Icon', name: { '@path': '/icon' } },
        {
          id: 'metric_name',
          component: 'Text',
          text: { '@path': '/metricName' },
          variant: 'caption'
        },
        {
          id: 'value',
          component: 'Text',
          text: {
            '@call': 'formatCurrency',
            args: { value: { '@path': '/value' }, currency: 'USD' }
          }
        },
        {
          id: 'trend_text',
          component: 'Text',
          text: { '@call': 'formatString', args: { value: '+${/trendPercent}% from last month' } }
        }
      ]
    }
  },
  {
    version: '1.0',
    updateDataModel: {
      surfaceId: 'acme_stats',
      value: { icon: 'payment', metricName: 'Monthly requests', value: 48294, trendPercent: 12.5 }
    }
  }
]

const childListTemplate: A2uiMessage[] = [
  { version: '1.0', createSurface: { surfaceId: 'acme_list', catalogId: A2UI_BASIC_CATALOG_ID } },
  {
    version: '1.0',
    updateComponents: {
      surfaceId: 'acme_list',
      components: [
        { id: 'root', component: 'Card', child: 'main_column' },
        { id: 'main_column', component: 'Column', children: ['title_text', 'item_list'] },
        { id: 'title_text', component: 'Text', text: '### Acme applications' },
        {
          id: 'item_list',
          component: 'List',
          children: { componentId: 'item_row', path: '/items' }
        },
        { id: 'item_row', component: 'Row', children: ['item_name', 'item_owner'] },
        { id: 'item_name', component: 'Text', text: { '@path': 'name' } },
        {
          id: 'item_owner',
          component: 'Text',
          text: { '@call': 'formatString', args: { value: 'Owner: ${owner} at ${/company}' } }
        }
      ]
    }
  },
  {
    version: '1.0',
    updateDataModel: {
      surfaceId: 'acme_list',
      value: {
        company: 'Acme Inc.',
        items: [
          { name: 'production', owner: 'Jane Doe' },
          { name: 'staging', owner: 'John Smith' }
        ]
      }
    }
  }
]

const buttonTemplate: A2uiMessage[] = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'acme_purge',
      catalogId: A2UI_BASIC_CATALOG_ID,
      dataModel: { apps: [{ id: 'acme-store' }, { id: 'docs-site' }] },
      components: [
        { id: 'root', component: 'Card', child: 'buttons' },
        { id: 'buttons', component: 'List', children: { componentId: 'purge', path: '/apps' } },
        {
          id: 'purge',
          component: 'Button',
          child: 'purge_label',
          variant: 'default',
          action: { event: { name: 'purge_cache', context: { applicationId: { '@path': 'id' } } } }
        },
        {
          id: 'purge_label',
          component: 'Text',
          text: { '@call': 'formatString', args: { value: 'Purge ${id}' } }
        }
      ]
    }
  }
]

const interactiveButton: A2uiMessage[] = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'acme_button',
      catalogId: A2UI_BASIC_CATALOG_ID,
      dataModel: { app: { id: 'acme-store' } },
      components: [
        { id: 'root', component: 'Column', children: ['title', 'action_button', 'docs_button'] },
        { id: 'title', component: 'Text', text: 'Purge the cache of **acme-store**?' },
        {
          id: 'action_button',
          component: 'Button',
          child: 'button_label',
          variant: 'primary',
          action: {
            event: {
              name: 'purge_cache',
              userMessage: 'Purged the cache',
              context: { applicationId: { '@path': '/app/id' }, wildcard: true }
            }
          }
        },
        { id: 'button_label', component: 'Text', text: 'Purge cache' },
        {
          id: 'docs_button',
          component: 'Button',
          child: 'docs_label',
          variant: 'borderless',
          action: {
            functionCall: { '@call': 'openUrl', args: { url: 'https://example.com/docs' } }
          }
        },
        { id: 'docs_label', component: 'Text', text: 'Read the docs' }
      ]
    }
  }
]

const contactForm = [
  '{"version": "1.0", "createSurface": {"surfaceId": "contact_form_1", "catalogId": "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json"}}',
  '{"version": "1.0", "updateComponents": {"surfaceId": "contact_form_1", "components": [{"id": "root", "component": "Card", "child": "form_container"}, {"id": "form_container", "component": "Column", "children": ["header_text", "email_field", "divider_1", "newsletter_checkbox", "submit_button"]}, {"id": "header_text", "component": "Text", "text": "# Contact us"}, {"id": "email_field", "component": "TextField", "label": "Email", "value": {"@path": "/contact/email"}}, {"id": "divider_1", "component": "Divider", "axis": "horizontal"}, {"id": "newsletter_checkbox", "component": "CheckBox", "label": "Subscribe", "value": {"@path": "/contact/subscribe"}}, {"id": "submit_button_label", "component": "Text", "text": "Send message"}, {"id": "submit_button", "component": "Button", "child": "submit_button_label", "variant": "primary", "action": {"event": {"name": "submitContactForm", "context": {"email": {"@path": "/contact/email"}}}}}]}}',
  '{"version": "1.0", "updateDataModel": {"surfaceId": "contact_form_1", "path": "/contact", "value": {"email": "jane.doe@example.com", "subscribe": true}}}'
].join('\n')

function surface(components: Record<string, unknown>[], dataModel?: Record<string, unknown>) {
  return { components: components as { id: string; component: string }[], dataModel }
}

describe('fromA2ui', () => {
  it('nests the adjacency list, flattens layout and reads bindings', () => {
    const { tree, issues } = fromA2ui(statsCard)
    expect(tree).toEqual([
      {
        component: 'Card',
        key: 'root',
        children: ['Monthly requests', '+12.5% from last month']
      }
    ])
    expect(issues.map((issue) => issue.path)).toEqual([
      'components.metric_icon',
      'components.value.text'
    ])
    expect(issues[1].message).toContain('formatCurrency')
  })

  it('keeps text only where the catalog parent takes text', () => {
    const { tree, issues } = fromA2ui(statsCard, { catalog })
    expect(tree).toEqual([
      {
        component: 'Card',
        key: 'root',
        children: ['Monthly requests', '+12.5% from last month']
      }
    ])
    expect(issues).toHaveLength(2)
  })

  it('expands a child list template with relative paths and strips Markdown', () => {
    const { tree, issues } = fromA2ui(childListTemplate, { catalog })
    expect(issues).toEqual([])
    expect(tree[0].children).toEqual([
      'Acme applications',
      'production',
      'Owner: Jane Doe at Acme Inc.',
      'staging',
      'Owner: John Smith at Acme Inc.'
    ])
  })

  it('keys template instances by their index and resolves their actions per item', () => {
    const { tree, issues } = fromA2ui(buttonTemplate, { catalog })
    expect(issues).toEqual([])
    expect(tree[0].children).toEqual([
      {
        component: 'Button',
        key: 'purge/0',
        props: { variant: 'secondary', label: 'Purge acme-store' },
        action: { name: 'purge_cache', args: { applicationId: 'acme-store' } }
      },
      {
        component: 'Button',
        key: 'purge/1',
        props: { variant: 'secondary', label: 'Purge docs-site' },
        action: { name: 'purge_cache', args: { applicationId: 'docs-site' } }
      }
    ])
  })

  it('maps a Button event to an action and openUrl to an openUrl action with a safe link', () => {
    const { tree, issues } = fromA2ui(interactiveButton, { catalog })
    expect(tree).toEqual([
      {
        component: 'Button',
        key: 'action_button',
        props: { variant: 'primary', label: 'Purge cache' },
        action: { name: 'purge_cache', args: { applicationId: 'acme-store', wildcard: true } }
      },
      {
        component: 'Button',
        key: 'docs_button',
        props: { variant: 'ghost', label: 'Read the docs' },
        action: { name: A2UI_OPEN_URL_ACTION, args: { url: 'https://example.com/docs' } }
      }
    ])
    expect(issues).toEqual([
      { path: 'components.root', message: 'Text has no place in the view; it is left out.' }
    ])
  })

  it('leaves out a button whose link is not safe or whose function is local', () => {
    const { tree, issues } = fromA2ui(
      surface([
        { id: 'root', component: 'Column', children: ['bad', 'local', 'none'] },
        {
          id: 'bad',
          component: 'Button',
          child: 'label',
          action: { functionCall: { '@call': 'openUrl', args: { url: 'javascript:alert(1)' } } }
        },
        {
          id: 'local',
          component: 'Button',
          child: 'label',
          action: { functionCall: { '@call': 'formatDate', args: {} } }
        },
        { id: 'none', component: 'Button', child: 'label' },
        { id: 'label', component: 'Text', text: 'Go' }
      ])
    )
    expect(tree).toEqual([])
    expect(issues.map((issue) => issue.path)).toEqual([
      'components.bad.action',
      'components.local.action',
      'components.none.action'
    ])
  })

  it('reads JSON Lines and reports the parts a generated view does not draw', () => {
    const { tree, issues } = fromA2ui(contactForm, { catalog })
    expect(tree).toEqual([
      {
        component: 'Card',
        key: 'root',
        children: [
          'Contact us',
          {
            component: 'Button',
            key: 'submit_button',
            props: { variant: 'primary', label: 'Send message' },
            action: { name: 'submitContactForm', args: { email: 'jane.doe@example.com' } }
          }
        ]
      }
    ])
    expect(issues.map((issue) => issue.path)).toEqual([
      'components.email_field',
      'components.divider_1',
      'components.newsletter_checkbox'
    ])
    expect(issues[0].message).toContain('not drawn in a generated view')
  })

  it('reports unknown components, missing ids, cycles and loose text without throwing', () => {
    const { tree, issues } = fromA2ui(
      surface([
        { id: 'root', component: 'Column', children: ['loop', 'ghost', 'mystery', 'hello'] },
        { id: 'loop', component: 'Card', child: 'loop_column' },
        { id: 'loop_column', component: 'Column', children: ['loop'] },
        { id: 'mystery', component: 'Carousel' },
        { id: 'hello', component: 'Text', text: 'Hello from Acme' }
      ])
    )
    expect(tree).toEqual([{ component: 'Card', key: 'loop' }])
    expect(issues.map((issue) => issue.path)).toEqual([
      'components.loop',
      'components.ghost',
      'components.mystery',
      'components.root'
    ])
  })

  it('caps the depth and the number of nodes', () => {
    const chain = Array.from({ length: 20 }, (_, index) => ({
      id: index ? `card_${index}` : 'root',
      component: 'Card',
      child: `card_${index + 1}`
    }))
    const deep = fromA2ui(surface(chain), { maxDepth: 5 })
    expect(deep.issues.at(-1)?.message).toContain('Deeper than 5')
    const wide = fromA2ui(
      surface([
        { id: 'root', component: 'Card', child: 'column' },
        { id: 'column', component: 'Column', children: ['a', 'b', 'c', 'd'] },
        { id: 'a', component: 'Text', text: 'One' },
        { id: 'b', component: 'Text', text: 'Two' },
        { id: 'c', component: 'Text', text: 'Three' },
        { id: 'd', component: 'Text', text: 'Four' }
      ]),
      { maxNodes: 3 }
    )
    expect(wide.tree).toEqual([{ component: 'Card', key: 'root', children: ['One'] }])
    expect(wide.issues).toHaveLength(1)
  })

  it('lays a Row of drawn parts side by side in a BentoGrid, a Column filling one cell', () => {
    const card = (id: string, title: string) => [
      { id, component: 'Card', child: `${id}_text` },
      { id: `${id}_text`, component: 'Text', text: title }
    ]
    const { tree, issues } = fromA2ui(
      surface([
        { id: 'root', component: 'Row', children: ['left', 'right'] },
        ...card('left', 'Requests'),
        { id: 'right', component: 'Column', children: ['right_card', 'go'] },
        ...card('right_card', 'Errors'),
        { id: 'go_label', component: 'Text', text: 'Open logs' },
        {
          id: 'go',
          component: 'Button',
          child: 'go_label',
          action: { event: { name: 'open_logs' } }
        }
      ]),
      { catalog }
    )
    expect(issues).toEqual([])
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
    expect(tree).toHaveLength(1)
    expect(tree[0]).toMatchObject({
      component: 'BentoGrid',
      key: 'root',
      props: { columns: 2, mobileColumns: 1 }
    })
    expect(tree[0].children?.map((cell) => typeof cell !== 'string' && cell.component)).toEqual([
      'BentoGridCell',
      'BentoGridCell'
    ])
    const right = tree[0].children?.[1]
    expect(
      typeof right !== 'string' &&
        right?.children?.map((piece) => typeof piece !== 'string' && piece.component)
    ).toEqual(['Card', 'Button'])
  })

  it('lays five or more drawn parts in a framed CardGrid and keeps a Row of text as text', () => {
    const cards = ['a', 'b', 'c', 'd', 'e'].flatMap((id) => [
      { id, component: 'Card', child: `${id}_text` },
      { id: `${id}_text`, component: 'Text', text: id.toUpperCase() }
    ])
    const wide = fromA2ui(
      surface([{ id: 'root', component: 'Row', children: ['a', 'b', 'c', 'd', 'e'] }, ...cards]),
      { catalog }
    )
    expect(validateGenerativeTree(wide.tree, catalog)).toEqual([])
    expect(wide.tree[0]).toMatchObject({
      component: 'CardGrid',
      props: { variant: 'frame', columns: 5, mobileColumns: 1 }
    })
    expect(wide.tree[0].children).toHaveLength(5)
    const line = fromA2ui(
      surface([
        { id: 'root', component: 'Card', child: 'row' },
        { id: 'row', component: 'Row', children: ['one', 'two'] },
        { id: 'one', component: 'Text', text: 'Name' },
        { id: 'two', component: 'Text', text: 'Owner' }
      ]),
      { catalog }
    )
    expect(line.tree).toEqual([{ component: 'Card', key: 'root', children: ['Name', 'Owner'] }])
  })

  it('waits for root and for bindings while the stream is still arriving', () => {
    expect(fromA2ui(statsCard.slice(0, 1)).issues[0].path).toBe('components.root')
    const early = fromA2ui(statsCard.slice(0, 2), { catalog })
    expect(early.tree).toEqual([
      { component: 'Card', key: 'root', children: ['+% from last month'] }
    ])
    expect(early.issues.some((issue) => issue.message === 'No value at /metricName yet.')).toBe(
      true
    )
  })

  it('applies data model updates by path, removes keys on null and ignores unsafe keys', () => {
    const messages: A2uiMessage[] = [
      {
        createSurface: {
          surfaceId: 'main',
          dataModel: { user: { name: 'Jane Doe', team: 'Edge' } },
          components: [
            { id: 'root', component: 'Card', child: 'column' },
            { id: 'column', component: 'Column', children: ['name', 'team'] },
            { id: 'name', component: 'Text', text: { '@path': '/user/name' } },
            { id: 'team', component: 'Text', text: { '@path': '/user/team' } }
          ]
        }
      },
      { updateDataModel: { surfaceId: 'main', path: '/user/name', value: 'Alex Morgan' } },
      { updateDataModel: { surfaceId: 'main', path: '/user/team', value: null } },
      { updateDataModel: { surfaceId: 'main', path: '/__proto__/polluted', value: true } }
    ]
    const { tree, issues } = fromA2ui(messages, { catalog })
    expect(tree).toEqual([{ component: 'Card', key: 'root', children: ['Alex Morgan'] }])
    expect(issues.map((issue) => issue.path)).toEqual([
      'messages[3].updateDataModel.path',
      'components.team.text'
    ])
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined()
    expect(messages[0].createSurface?.dataModel).toEqual({
      user: { name: 'Jane Doe', team: 'Edge' }
    })
  })

  it('picks a surface, skips deleted ones and other protocol versions', () => {
    const card = (text: string) => [
      { id: 'root', component: 'Card', child: 'text' },
      { id: 'text', component: 'Text', text }
    ]
    const messages: A2uiMessage[] = [
      { version: '0.9', createSurface: { surfaceId: 'old' } },
      { createSurface: { surfaceId: 'first', components: card('First') } },
      { createSurface: { surfaceId: 'second', components: card('Second') } },
      { deleteSurface: { surfaceId: 'first' } }
    ]
    expect(fromA2ui(messages).tree).toEqual([
      { component: 'Card', key: 'root', children: ['Second'] }
    ])
    expect(fromA2ui(messages).issues[0].path).toBe('messages[0]')
    expect(fromA2ui(messages, { surfaceId: 'first' }).issues.at(-1)?.message).toBe(
      'No surface first.'
    )
  })

  it('draws an image, a video and an audio clip with the media components', () => {
    const { tree, issues } = fromA2ui(
      surface([
        { id: 'root', component: 'Column', children: ['logo', 'clip', 'voice', 'line'] },
        {
          id: 'logo',
          component: 'Image',
          url: 'https://example.com/logo.png',
          description: 'Acme logo'
        },
        { id: 'clip', component: 'Video', url: 'https://example.com/clip.mp4' },
        {
          id: 'voice',
          component: 'AudioPlayer',
          url: 'https://example.com/voice.mp3',
          description: 'Summary'
        },
        { id: 'line', component: 'Divider' }
      ]),
      { catalog }
    )
    expect(tree).toEqual([
      {
        component: 'ImageGallery',
        key: 'logo',
        props: { items: [{ src: 'https://example.com/logo.png', alt: 'Acme logo' }] }
      },
      { component: 'VideoPlayer', key: 'clip', props: { src: 'https://example.com/clip.mp4' } },
      {
        component: 'AudioPlayer',
        key: 'voice',
        props: { src: 'https://example.com/voice.mp3', title: 'Summary' }
      }
    ])
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
    expect(issues.map((issue) => issue.message)).toEqual([
      'Divider is not drawn in a generated view: the generative catalog has no divider; each part keeps its own spacing.'
    ])
  })

  it('draws Azion UI components directly when the surface targets the Azion UI catalog', () => {
    const { tree, issues } = fromA2ui(
      [
        {
          version: '1.0',
          createSurface: {
            surfaceId: 'azion',
            catalogId: A2UI_AZION_CATALOG_ID,
            dataModel: { requests: 1200000 },
            components: [
              {
                id: 'root',
                component: 'Card',
                title: 'Traffic',
                text: 'Last 24 hours',
                children: ['tile', 'retry', 'x']
              },
              {
                id: 'tile',
                component: 'StatTile',
                label: 'Requests',
                value: { '@path': '/requests' }
              },
              {
                id: 'retry',
                component: 'Button',
                label: 'Refresh',
                action: { event: { name: 'refresh_metrics' } }
              },
              { id: 'x', component: 'Carousel' }
            ]
          }
        }
      ],
      { catalog }
    )
    expect(tree).toEqual([
      {
        component: 'Card',
        key: 'root',
        props: { title: 'Traffic' },
        children: [
          'Last 24 hours',
          { component: 'StatTile', key: 'tile', props: { label: 'Requests', value: 1200000 } },
          {
            component: 'Button',
            key: 'retry',
            props: { label: 'Refresh' },
            action: { name: 'refresh_metrics' }
          }
        ]
      }
    ])
    expect(issues).toEqual([
      { path: 'components.x', message: 'Carousel is not in the generative catalog.' }
    ])
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
  })

  it('reports an unknown catalog once and reads its components by basic names', () => {
    const other = 'https://example.com/catalog'
    const { tree, issues } = fromA2ui(
      surface([
        { id: 'root', component: 'Card', child: 'a', '@catalogId': other },
        { id: 'a', component: 'Text', text: 'Hi', '@catalogId': other }
      ])
    )
    expect(tree).toEqual([{ component: 'Card', key: 'root', children: ['Hi'] }])
    expect(issues).toHaveLength(1)
  })

  it('draws trees the shipped catalog accepts for every A2UI sample', () => {
    const samples = { statsCard, childListTemplate, buttonTemplate, interactiveButton, contactForm }
    for (const [name, sample] of Object.entries(samples)) {
      const { tree } = fromA2ui(sample, { catalog })
      expect(tree.length, name).toBeGreaterThan(0)
      expect(validateGenerativeTree(tree, catalog), name).toEqual([])
    }
  })
})

describe('a2uiComponentMap', () => {
  it('keeps every basic catalog component in the mapping table', () => {
    expect(Object.keys(a2uiComponentMap).sort()).toEqual(
      [
        'AudioPlayer',
        'Button',
        'Card',
        'CheckBox',
        'ChoicePicker',
        'Column',
        'DateTimeInput',
        'Divider',
        'Icon',
        'Image',
        'List',
        'Modal',
        'Row',
        'Slider',
        'Tabs',
        'Text',
        'TextField',
        'Video'
      ].sort()
    )
  })

  it('targets only components and props the shipped catalog holds', () => {
    for (const [source, mapping] of Object.entries(a2uiComponentMap)) {
      if (mapping.grid) {
        for (const grid of ['BentoGrid', 'BentoGridCell', 'CardGrid', 'CardGridCell']) {
          expect(catalog.components[grid], `${source} → ${grid}`).toBeDefined()
        }
      }
      if (mapping.kind !== 'component') {
        expect(mapping.targets, source).toBeUndefined()
        continue
      }
      expect(mapping.targets?.length, source).toBeGreaterThan(0)
      for (const target of mapping.targets ?? []) {
        const entry = catalog.components[target]
        expect(entry, `${source} → ${target}`).toBeDefined()
        const own = propertiesOf(target)
        const list = mapping.itemOf ? (own[mapping.itemOf] as { items?: unknown }) : undefined
        const properties = mapping.itemOf
          ? ((list?.items as { properties?: Record<string, unknown> })?.properties ?? {})
          : own
        const set = Object.values(mapping.props ?? {})
        if (mapping.labelSlot) set.push('label')
        for (const prop of set) expect(properties[prop], `${target}.${prop}`).toBeDefined()
        for (const [from, values] of Object.entries(mapping.values ?? {})) {
          const allowed = enumOf(properties[mapping.props?.[from] ?? from])
          for (const value of Object.values(values)) {
            expect(allowed, `${target}.${from}=${value}`).toContain(value)
          }
        }
        if (mapping.actionable) expect(entry?.actionable, target).toBe(true)
        if (mapping.childSlots) expect(entry?.children, target).not.toBe('none')
      }
    }
  })
})

describe('toA2uiCatalog', () => {
  it('declares the generative catalog as an A2UI 1.0 catalog', () => {
    const definition = toA2uiCatalog(catalog)
    expect(definition.catalogId).toBe(A2UI_AZION_CATALOG_ID)
    expect(definition.$id).toBe(definition.catalogId)
    expect(definition.protocolVersion).toBe('1.0')
    expect(Object.keys(definition.components)).toEqual(Object.keys(catalog.components))
    const button = definition.components.Button
    expect(button.required).toEqual(['component', 'label'])
    expect(button.properties).toMatchObject({
      component: { const: 'Button' },
      label: { anyOf: [{ type: 'string' }, { $ref: 'common_types.json#/$defs/DataBinding' }] },
      action: { $ref: 'common_types.json#/$defs/Action' }
    })
    expect(definition.components.Card.properties).toMatchObject({
      text: { $ref: 'common_types.json#/$defs/DynamicString' },
      children: { $ref: 'common_types.json#/$defs/ChildList' }
    })
    expect(definition.components.Card.allowedChildren).not.toContain('text')
    expect(definition.components.Card.allowedChildren).toContain('StatTile')
    expect(definition.components.AccordionTrigger.properties).toMatchObject({
      text: { $ref: 'common_types.json#/$defs/DynamicString' }
    })
    expect(definition.components.AccordionTrigger.properties).not.toHaveProperty('children')
    expect(definition.$defs.anyComponent).toMatchObject({
      discriminator: { propertyName: 'component' }
    })
  })

  it('round-trips: a surface written against the declared catalog converts back', () => {
    const definition = toA2uiCatalog(catalog, { catalogId: 'https://example.com/acme-ui' })
    const { tree, issues } = fromA2ui(
      {
        surfaceId: 'acme',
        catalogId: definition.catalogId,
        components: [{ id: 'root', component: 'Card', title: 'Status', text: 'Ready' }]
      },
      { catalog, catalogId: definition.catalogId }
    )
    expect(issues).toEqual([])
    expect(tree).toEqual([
      { component: 'Card', key: 'root', props: { title: 'Status' }, children: ['Ready'] }
    ])
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
  })
})
