import { describe, expect, it } from 'vitest'

import {
  GENERATIVE_LIMITS,
  type GenerativeCatalog,
  generativeNodeState,
  type GenerativeTree,
  generativeTreeOf,
  loadGenerativeCatalog,
  validateGenerativeTree
} from './generative'

const catalog = await loadGenerativeCatalog()

const paths = (tree: unknown, partial = false) =>
  validateGenerativeTree(tree, catalog, { partial }).map((issue) => issue.path)

const tile = (props: Record<string, unknown>, key = 'tile') => ({
  component: 'StatTile',
  key,
  props
})

describe('loadGenerativeCatalog', () => {
  it('loads the generative catalog once', async () => {
    expect(await loadGenerativeCatalog()).toBe(catalog)
    expect(catalog.version).toBe(1)
    expect(catalog.components.Button?.actionable).toBe(true)
  })
})

describe('validateGenerativeTree', () => {
  it('accepts a valid tree of nested components, text and an action', () => {
    const tree: GenerativeTree = [
      {
        component: 'Card',
        key: 'card',
        props: { title: 'Traffic' },
        children: [
          'Requests went up overnight.',
          {
            component: 'StatTileGroup',
            key: 'group',
            children: [tile({ label: 'Requests', value: 1200, trend: [1, 2, null, 4] })]
          },
          {
            component: 'Button',
            key: 'purge',
            props: { label: 'Purge cache' },
            action: { name: 'purge_cache', args: { domain: 'app.example.com' } }
          }
        ]
      },
      {
        component: 'KeyValueList',
        children: [
          {
            component: 'KeyValueListItem',
            props: { label: 'Status' },
            children: [{ component: 'StatusIndicator', props: { severity: 'success' } }]
          },
          { component: 'KeyValueListItem', props: { label: 'Region' }, children: ['US East'] }
        ]
      }
    ]
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
  })

  it('reports a tree that is not an array and a text node at the top', () => {
    expect(paths({ component: 'StatTile' })).toEqual([''])
    expect(paths(['hello'])).toEqual(['[0]'])
  })

  it('reports an unknown component, an unknown node field and a missing component', () => {
    expect(paths([{ component: 'Marquee' }])).toEqual(['[0].component'])
    expect(paths([{ component: 'Tag', onClick: 'x' }])).toEqual(['[0].onClick'])
    expect(paths([{ props: {} }])).toEqual(['[0].component'])
  })

  it('reports a prop that is not in the schema, a wrong type and a value outside its enum', () => {
    const issues = validateGenerativeTree(
      [{ component: 'Tag', props: { label: 4, severity: 'error', html: '<b>' } }],
      catalog
    )
    expect(issues.map((issue) => issue.path).sort()).toEqual([
      '[0].props.html',
      '[0].props.label',
      '[0].props.severity'
    ])
    expect(issues.find((issue) => issue.path === '[0].props.severity')?.message).toMatch(
      /one of "neutral"/
    )
  })

  it('reports a prop named after an Object.prototype member as not in the schema', () => {
    const props = JSON.parse('{"label":"Ok","constructor":"x","toString":"y","__proto__":{"a":1}}')
    expect(paths([{ component: 'Badge', props }]).sort()).toEqual([
      '[0].props.__proto__',
      '[0].props.constructor',
      '[0].props.toString'
    ])
  })

  it('reports a required prop the value only inherits', () => {
    const props = Object.create({ title: 'Inherited' }) as Record<string, unknown>
    expect(paths([{ component: 'EmptyState', props }])).toEqual(['[0].props.title'])
  })

  it('reports nested shapes in arrays of objects', () => {
    expect(
      paths([{ component: 'BarList', props: { items: [{ name: 'a', value: 'x' }, { value: 2 }] } }])
    ).toEqual(['[0].props.items[0].value', '[0].props.items[1].name'])
  })

  it('reports a missing required prop', () => {
    expect(paths([{ component: 'EmptyState' }])).toEqual(['[0].props.title'])
    expect(paths([{ component: 'ChartAxis', props: {} }])).toEqual(['[0].props.type'])
  })

  it('takes an icon only as an az icon name, since it is bound as a class', () => {
    const button = (icon: string) => [{ component: 'Button', props: { label: 'Go', icon } }]
    expect(paths(button('az az-check'))).toEqual([])
    expect(paths(button(''))).toEqual([])
    for (const icon of ['fixed inset-0 z-50 opacity-0', 'az az-check absolute', 'az az-X']) {
      expect(paths(button(icon))).toEqual(['[0].props.icon'])
    }
  })

  it('caps lists, text and numbers', () => {
    const many = Array.from({ length: 400 }, (_, index) => index)
    expect(paths([tile({ trend: many })])).toEqual(['[0].props.trend'])
    expect(paths([tile({ label: 'x'.repeat(600) })])).toEqual(['[0].props.label'])
    expect(paths([{ component: 'Chart', props: { height: 5000 } }])).toEqual(['[0].props.height'])
  })

  it('takes media only from an https URL or a path on the app', () => {
    const audio = (src: string) => [{ component: 'AudioPlayer', props: { src } }]
    for (const src of ['https://cdn.example.com/a.mp3', '/media/a.mp3']) {
      expect(paths(audio(src))).toEqual([])
    }
    for (const src of [
      'http://cdn.example.com/a.mp3',
      '//cdn.example.com/a.mp3',
      'javascript:alert(1)',
      'data:audio/mpeg;base64,AAAA',
      'blob:https://example.com/1',
      'media/a.mp3'
    ]) {
      expect(paths(audio(src))).toEqual(['[0].props.src'])
    }
    expect(
      paths([
        {
          component: 'VideoPlayer',
          props: {
            src: 'https://cdn.example.com/clip.mp4',
            poster: 'http://cdn.example.com/still.png',
            captions: [{ src: 'data:text/vtt,WEBVTT', srclang: 'en', label: 'English' }]
          }
        },
        { component: 'ImageGallery', props: { items: [{ src: 'ftp://example.com/a.png' }] } }
      ])
    ).toEqual(['[0].props.poster', '[0].props.captions[0].src', '[1].props.items[0].src'])
    expect(paths(audio('htt'), true)).toEqual([])
  })

  it('rejects values JSON cannot carry', () => {
    expect(paths([tile({ value: Number.NaN })])).toEqual(['[0].props'])
    expect(paths([tile({ value: () => 1 })])).toEqual(['[0].props'])
  })

  it('reports children of the wrong kind', () => {
    expect(paths([{ component: 'Tag', children: ['x'] }])).toEqual(['[0].children[0]'])
    expect(paths([{ component: 'StatTileGroup', children: [{ component: 'Tag' }] }])).toEqual([
      '[0].children[0]'
    ])
    expect(paths([{ component: 'AccordionTrigger', children: [{ component: 'Tag' }] }])).toEqual([
      '[0].children[0]'
    ])
    expect(paths([{ component: 'StatTileGroup', children: 'x' }])).toEqual(['[0].children'])
  })

  it('reports repeated sibling keys', () => {
    expect(
      paths([{ component: 'StatTileGroup', children: [tile({}, 'a'), tile({}, 'a')] }])
    ).toEqual(['[0].children[1].key'])
  })

  it('takes an action only on an actionable component, with a name and JSON args', () => {
    expect(paths([{ component: 'Tag', action: { name: 'go' } }])).toEqual(['[0].action'])
    expect(paths([{ component: 'Button', props: { label: 'Go' }, action: { args: {} } }])).toEqual([
      '[0].action.name'
    ])
    expect(
      paths([{ component: 'Button', props: { label: 'Go' }, action: { name: 'go', run: 'x' } }])
    ).toEqual(['[0].action.run'])
    expect(
      paths([{ component: 'Button', props: { label: 'Go' }, action: { name: 'go', args: [] } }])
    ).toEqual(['[0].action.args'])
  })

  it('caps the depth and the node count', () => {
    let deep: Record<string, unknown> = tile({})
    for (let level = 0; level < GENERATIVE_LIMITS.depth; level++) {
      deep = { component: 'Card', children: [deep] }
    }
    const issues = validateGenerativeTree([deep], catalog)
    expect(issues.filter((issue) => /levels/.test(issue.message))).toHaveLength(1)
    const crowd = Array.from({ length: GENERATIVE_LIMITS.nodes + 5 }, (_, index) =>
      tile({}, `t${index}`)
    )
    expect(paths(crowd)).toEqual([`[${GENERATIVE_LIMITS.nodes}]`])
  })

  it('tolerates a streaming tree with missing required props and truncated values', () => {
    const streaming = [
      { component: 'EmptyState' },
      { component: 'Tag', props: { severity: 'warn' } },
      { component: 'StatTi' },
      { component: 'BarList', props: { items: [{ name: 'a' }] } }
    ]
    expect(paths(streaming, true)).toEqual([])
    expect(paths(streaming)).toEqual([
      '[0].props.title',
      '[1].props.severity',
      '[2].component',
      '[3].props.items[0].value'
    ])
    expect(paths([{ component: 'Tag', props: { severity: 'bogus' } }], true)).toEqual([
      '[0].props.severity'
    ])
  })

  it('reports a catalog that did not load', () => {
    expect(validateGenerativeTree([], {} as GenerativeCatalog)).toHaveLength(1)
  })
})

describe('generativeNodeState', () => {
  it('is valid for a complete node, and checks only the node itself', () => {
    expect(
      generativeNodeState(
        {
          component: 'StatTileGroup',
          children: [{ component: 'StatTile', props: { value: 'x' } }]
        },
        catalog
      )
    ).toEqual({ state: 'valid', issues: [] })
  })

  it('is pending while a streamed node still misses required props', () => {
    const result = generativeNodeState({ component: 'EmptyState' }, catalog, true)
    expect(result.state).toBe('pending')
    expect(result.issues.map((issue) => issue.path)).toEqual(['props.title'])
    expect(generativeNodeState({ component: 'EmptyState' }, catalog).state).toBe('invalid')
  })

  it('is invalid for a wrong node even while streaming', () => {
    const result = generativeNodeState({ component: 'Tag', props: { size: 9 } }, catalog, true)
    expect(result).toEqual({
      state: 'invalid',
      issues: [{ path: 'props.size', message: expect.stringMatching(/string/) }]
    })
    expect(generativeNodeState('text', catalog, true).state).toBe('invalid')
  })
})

describe('generativeTreeOf', () => {
  const tree = [tile({ label: 'Requests', value: 182400 })]

  it('reads the tree of a complete input first', () => {
    expect(generativeTreeOf({ tree }, '{"tree":[]}')).toEqual(tree)
  })

  it('reads a partial tree from the raw arguments while they stream', () => {
    const raw = JSON.stringify({ tree })
    expect(generativeTreeOf(undefined, raw)).toEqual(tree)
    expect(generativeTreeOf(undefined, raw.slice(0, raw.indexOf('182400')))).toEqual([
      { component: 'StatTile', key: 'tile', props: { label: 'Requests' } }
    ])
    expect(generativeTreeOf(undefined, '{"tree":[{"component":"Stat')).toEqual([
      { component: 'Stat' }
    ])
    expect(generativeTreeOf(null, '{"tr')).toEqual([])
  })

  it('returns an empty tree for anything that is not a tree', () => {
    expect(generativeTreeOf(undefined)).toEqual([])
    expect(generativeTreeOf(undefined, 'not json')).toEqual([])
    expect(generativeTreeOf({ tree: 'nope' })).toEqual([])
    expect(generativeTreeOf(undefined, '{"tree":[1]} trailing')).toEqual([])
  })
})
