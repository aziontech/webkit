import userEvent from '@testing-library/user-event'
import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { commands } from 'vitest/browser'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'

import shipped from '../../../../catalog/generative.json'
import ActionsExample from '../../../../examples/generative-view/actions.vue'
import DefaultExample from '../../../../examples/generative-view/default.vue'
import InvalidExample from '../../../../examples/generative-view/invalid.vue'
import StreamingExample from '../../../../examples/generative-view/streaming.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import type { GenerativeCatalog, GenerativeNode, GenerativeTree } from '../../../utils/generative'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import GenerativeView from './generative-view.vue'
import { generativeViewLoader, generativeViewLoaders } from './lib/loaders'

const load = vi.hoisted(() => vi.fn())

vi.mock('../../../utils/generative', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../utils/generative')>()
  load.mockImplementation(actual.loadGenerativeCatalog)
  return { ...actual, loadGenerativeCatalog: load }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const catalog = shipped as GenerativeCatalog

const tiles: GenerativeTree = [
  {
    component: 'StatTileGroup',
    key: 'traffic',
    props: { ariaLabel: 'Traffic' },
    children: [
      { component: 'StatTile', key: 'requests', props: { label: 'Requests', value: 182400 } },
      { component: 'StatTile', key: 'hits', props: { label: 'Cache hit ratio', value: 94 } }
    ]
  }
]

const view = (
  props: { tree: GenerativeTree } & Record<string, unknown>,
  attrs: Record<string, unknown> = {}
) => render(GenerativeView, { props: { catalog, ...props }, attrs })

const notices = (container: Element) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="generative-view-issue"]'))

const held = (container: Element) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="generative-view-held"]'))

const pending = (container: Element) =>
  container.querySelectorAll('[data-slot="generative-view-pending"]')

describe('GenerativeView', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(view({ tree: tiles }).getByTestId('generative-view')).toBeTruthy()
    cleanup()
    expect(
      view({ tree: tiles }, { 'data-testid': 'answer-view' }).getByTestId('answer-view')
    ).toBeTruthy()
  })

  it('renders on the server and hydrates as pending whatever loaded before, then draws', async () => {
    const warmed = view({ tree: tiles, catalog })
    await waitFor(() => expect(warmed.getByText('Requests')).toBeTruthy())
    warmed.unmount()

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const host = document.body.appendChild(document.createElement('div'))
    const server = createSSRApp(GenerativeView, { tree: tiles, catalog })
    host.innerHTML = await renderToString(server)
    expect(host.querySelector('[data-slot="generative-view-pending"]')).not.toBeNull()
    expect(host.textContent).not.toContain('Requests')

    const app = createSSRApp(GenerativeView, { tree: tiles, catalog })
    onTestFinished(() => {
      app.unmount()
      host.remove()
      vi.restoreAllMocks()
    })
    app.mount(host)
    await nextTick()
    const messages = [...warn.mock.calls, ...error.mock.calls].map((call) => call.join(' '))
    expect(messages.filter((message) => /hydration/i.test(message))).toEqual([])
    await waitFor(() => expect(host.textContent).toContain('Requests'))
  })

  it('draws valid nodes with their nested children and no wrapper', async () => {
    const result = view({ tree: tiles, ariaLabel: 'Traffic for acme-store' })
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(result.getByText('Cache hit ratio')).toBeTruthy()
    const root = result.getByTestId('generative-view')
    expect(
      root.querySelector('[data-testid="stat-tile-group"] [data-testid="stat-tile"]')
    ).toBeTruthy()
    expect(root.getAttribute('role')).toBe('region')
    expect(root.getAttribute('aria-label')).toBe('Traffic for acme-store')
    expect(root.hasAttribute('aria-busy')).toBe(false)
  })

  it('draws text children in the default slot of KeyValueList items and Cards', async () => {
    const tree: GenerativeTree = [
      {
        component: 'KeyValueList',
        children: [
          {
            component: 'KeyValueListItem',
            props: { label: 'Domain' },
            children: ['shop.example.com']
          }
        ]
      },
      { component: 'Card', props: { title: 'Workload' }, children: ['<b>acme-store</b>'] }
    ]
    const result = view({ tree })
    await waitFor(() => expect(result.getByText('shop.example.com')).toBeTruthy())
    expect(result.getByText('Domain')).toBeTruthy()
    await waitFor(() => expect(result.getByText('<b>acme-store</b>')).toBeTruthy())
    expect(result.container.querySelector('b')).toBeNull()
  })

  it('names an unlabelled view as a group with the built-in label', async () => {
    const result = view({ tree: tiles })
    const root = result.getByTestId('generative-view')
    expect(root.getAttribute('role')).toBe('group')
    expect(root.getAttribute('aria-label')).toBe('Generated view')
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
  })

  it('holds placeholders for incomplete nodes while streaming', async () => {
    const tree: GenerativeTree = [
      ...tiles,
      {
        component: 'KeyValueList',
        children: [{ component: 'KeyValueListItem', props: {} }]
      },
      { component: 'Bar' }
    ]
    const result = view({ tree, streaming: true })
    const root = result.getByTestId('generative-view')
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root.hasAttribute('data-streaming')).toBe(true)
    await waitFor(() => expect(pending(result.container)).toHaveLength(2))
    expect(result.getAllByTestId('generative-view__pending')[0]?.getAttribute('aria-hidden')).toBe(
      'true'
    )
    expect(notices(result.container)).toHaveLength(0)
  })

  it('turns a streamed tree into components or notices when streaming ends', async () => {
    const partial: GenerativeTree = [
      { component: 'KeyValueList', children: [{ component: 'KeyValueListItem', props: {} }] }
    ]
    const result = view({ tree: partial, streaming: true })
    await waitFor(() => expect(pending(result.container)).toHaveLength(1))
    await result.rerender({
      tree: [
        {
          component: 'KeyValueList',
          children: [
            {
              component: 'KeyValueListItem',
              props: { label: 'Domain' },
              children: ['shop.example.com']
            }
          ]
        }
      ],
      streaming: false
    })
    await waitFor(() => expect(result.getByText('shop.example.com')).toBeTruthy())
    expect(pending(result.container)).toHaveLength(0)
    expect(result.getByTestId('generative-view').hasAttribute('aria-busy')).toBe(false)
    await result.rerender({ tree: partial, streaming: false })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.textContent).toContain('Check \u2068label\u2069.')
  })

  it('replaces an invalid node with a polite notice and keeps its siblings', async () => {
    const tree: GenerativeTree = [
      { component: 'StatTile', key: 'ok', props: { label: 'Requests', value: 1 } },
      { component: 'StatTile', key: 'bad', props: { label: 'Bandwidth', value: 'a lot' } }
    ]
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const result = view({ tree })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    const notice = notices(result.container)[0]
    expect(notice?.getAttribute('role')).toBe('status')
    expect(notice?.getAttribute('data-testid')).toBe('generative-view__issue')
    expect(notice?.textContent).toContain("StatTile\u2069 can't be shown")
    expect(notice?.textContent).toContain('Check \u2068value\u2069.')
    expect(notice?.getAttribute('data-issue')).toBe(
      'props.value must be number or null, got string'
    )
    expect(notice?.textContent).not.toContain('a lot')
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(warn).toHaveBeenCalled()
  })

  it('reads its notice text from the locale catalog', async () => {
    const result = render(ConfigProvider, {
      props: { locale: 'pt-BR', catalogs: LOCALES },
      slots: {
        default: () =>
          h(GenerativeView, {
            catalog,
            tree: [{ component: 'StatTile', props: { value: 'x' } }]
          })
      }
    })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.textContent).toContain('Verifique \u2068value\u2069.')
    expect(result.getByRole('group', { name: 'Visualização gerada' })).toBeTruthy()
  })

  it('shows an unknown component as a notice without loading anything for it', async () => {
    const result = view({ tree: [{ component: 'Marquee', props: { label: 'News' } }] })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    const notice = notices(result.container)[0]
    expect(notice?.textContent).toContain("Marquee\u2069 isn't available here")
    expect(notice?.textContent).toContain('This view can only show components from its catalog.')
    expect(notice?.getAttribute('data-issue')).toBe('component unknown component')
  })

  it('shows a notice when a component fails to load', async () => {
    vi.spyOn(generativeViewLoaders, 'Progress').mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const result = view({ tree: [{ component: 'Progress', props: { value: 40 } }, ...tiles] })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.textContent).toContain(
      'Progress\u2069 could not be loaded'
    )
    expect(notices(result.container)[0]?.textContent).toContain('Try again later.')
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
  })

  it('catches a component that throws while rendering', async () => {
    vi.spyOn(generativeViewLoaders, 'Tracker').mockResolvedValue({
      default: {
        name: 'Broken',
        render() {
          throw new Error('broken')
        }
      }
    })
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const result = view({ tree: [{ component: 'Tracker', props: {} }, ...tiles] })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.textContent).toContain('Its data could not be drawn.')
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
  })

  it('shows one notice for a tree over the engine limits', async () => {
    const tree: GenerativeTree = Array.from({ length: 401 }, () => ({
      component: 'Badge',
      props: { label: 'x' }
    }))
    const result = view({ tree })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.textContent).toContain('This view is too large to show')
    expect(result.container.querySelectorAll('[data-testid="badge"]')).toHaveLength(0)
  })

  it('survives a hostile tree nested far deeper than the engine reads', async () => {
    let deep: unknown = 'x'
    for (let level = 0; level < 20000; level += 1) deep = [deep]
    // Mount first and pass the deep tree as a prop update: Vue Test Utils' mount walks every
    // prop recursively looking for refs and would overflow before GenerativeView ever ran.
    const result = view({ tree: [] })
    await result.rerender({
      catalog,
      tree: [{ component: 'Badge', props: { label: 'a', x: deep } }]
    })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.getAttribute('data-issue')).toBe(
      'props must hold JSON values only'
    )
  })

  it('renders an empty tree as an empty root, and one placeholder while streaming', async () => {
    const result = view({ tree: [] })
    const root = result.getByTestId('generative-view')
    expect(root.hasAttribute('data-empty')).toBe(true)
    expect(root.hasAttribute('role')).toBe(false)
    expect(root.childElementCount).toBe(0)
    await result.rerender({ tree: [], streaming: true })
    await waitFor(() => expect(pending(result.container)).toHaveLength(1))
    expect(root.hasAttribute('data-empty')).toBe(false)
  })

  it('loads the shipped catalog when none is passed, holding placeholders until it arrives', async () => {
    const result = render(GenerativeView, { props: { tree: tiles } })
    expect(pending(result.container).length).toBeGreaterThan(0)
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(load).toHaveBeenCalled()
  })

  it('shows one notice when the shipped catalog fails to load, and retries on the next tree', async () => {
    load.mockRejectedValueOnce(new Error('offline'))
    const result = render(GenerativeView, { props: { tree: tiles, streaming: true } })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.textContent).toContain('This view could not be loaded')
    expect(pending(result.container)).toHaveLength(0)
    await result.rerender({ tree: [...tiles], streaming: false })
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(notices(result.container)).toHaveLength(0)
  })

  it('drops the catalog notice once the app passes a catalog, and loads again when it is removed', async () => {
    load.mockRejectedValueOnce(new Error('offline'))
    const result = render(GenerativeView, { props: { tree: tiles } })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    await result.rerender({ catalog })
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(notices(result.container)).toHaveLength(0)
    load.mockClear()
    await result.rerender({ catalog: undefined })
    expect(load).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(notices(result.container)).toHaveLength(0)
  })

  it('keeps the view when the shipped catalog fails after the app passed its own', async () => {
    let fail = (_error: Error): void => {}
    load.mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          fail = reject
        })
    )
    const result = render(GenerativeView, { props: { tree: tiles } })
    await result.rerender({ catalog })
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    fail(new Error('offline'))
    await nextTick()
    await nextTick()
    expect(notices(result.container)).toHaveLength(0)
    expect(result.getByText('Requests')).toBeTruthy()
  })

  it('emits action with the event, the action and the node on click', async () => {
    const node: GenerativeNode = {
      component: 'Button',
      props: { label: 'Purge cache' },
      action: { name: 'purge_cache', args: { domain: 'shop.example.com' } }
    }
    const result = view({ tree: [node] })
    const button = await result.findByRole('button', { name: 'Purge cache' })
    await userEvent.click(button)
    const emitted = result.emitted('action') as [MouseEvent, unknown, GenerativeNode][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(emitted[0]?.[1]).toEqual({ name: 'purge_cache', args: { domain: 'shop.example.com' } })
    expect(emitted[0]?.[2]).toBe(node)
  })

  it('emits action when Enter or Space activates the button', async () => {
    const result = view({
      tree: [
        { component: 'Button', props: { label: 'Purge cache' }, action: { name: 'purge_cache' } }
      ]
    })
    const button = await result.findByRole('button', { name: 'Purge cache' })
    button.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(result.emitted('action')).toHaveLength(2)
  })

  it('emits no action from a disabled node or a pending node', async () => {
    const result = view({
      tree: [
        {
          component: 'Button',
          key: 'off',
          props: { label: 'Purge cache', disabled: true },
          action: { name: 'purge_cache' }
        }
      ]
    })
    const button = await result.findByRole('button', { name: 'Purge cache' })
    await userEvent.click(button, { pointerEventsCheck: 0 })
    expect(result.emitted('action')).toBeUndefined()
    cleanup()
    const streamed = view({
      streaming: true,
      tree: [
        {
          component: 'Button',
          props: { label: 'Deploy', variant: 'out' },
          action: { name: 'deploy' }
        }
      ]
    })
    await waitFor(() => expect(pending(streamed.container)).toHaveLength(1))
    expect(streamed.queryByRole('button')).toBeNull()
  })

  it('rejects an action on a component that is not actionable', async () => {
    const result = view({
      tree: [{ component: 'Badge', props: { label: 'New' }, action: { name: 'open' } }]
    })
    await waitFor(() => expect(notices(result.container)).toHaveLength(1))
    expect(notices(result.container)[0]?.getAttribute('data-issue')).toBe(
      'action only an actionable component takes an action'
    )
  })

  it('never binds a blocked prop or an unsafe URL, whatever the catalog allows', async () => {
    const loose: GenerativeCatalog = {
      version: 1,
      components: {
        Badge: { ...catalog.components['Badge']!, props: { type: 'object' } },
        Button: { ...catalog.components['Button']!, props: { type: 'object' } }
      }
    }
    const result = view({
      catalog: loose,
      tree: [
        { component: 'Badge', props: { label: 'a', style: 'display:none' } },
        { component: 'Badge', props: { label: 'b', onClick: 'alert(1)' } },
        { component: 'Badge', props: { label: 'c', onclick: 'alert(1)' } },
        { component: 'Button', props: { label: 'd', href: 'javascript:alert(1)' } },
        { component: 'Badge', props: { label: 'e', '.innerHTML': '<img src=x onerror=alert(1)>' } },
        { component: 'Badge', props: { label: 'f', '^onclick': 'alert(1)' } },
        { component: 'Badge', props: { label: 'g', '^href': 'javascript:alert(1)' } },
        { component: 'Badge', props: { label: 'h', 'data-x': 'y' } },
        { component: 'Badge', props: { label: 'Safe' } }
      ]
    })
    await waitFor(() => expect(notices(result.container)).toHaveLength(8))
    expect(notices(result.container).map((notice) => notice.getAttribute('data-issue'))).toEqual([
      'props.style is never bound',
      'props.onClick is never bound',
      'props.onclick is never bound',
      'props.href is not a safe URL',
      'props[".innerHTML"] is never bound',
      'props["^onclick"] is never bound',
      'props["^href"] is never bound',
      'props["data-x"] is never bound'
    ])
    await waitFor(() => expect(result.getByText('Safe')).toBeTruthy())
  })

  it('binds an icon only when it is an az icon name, at any depth', async () => {
    const loose: GenerativeCatalog = {
      version: 1,
      components: {
        Button: { ...catalog.components['Button']!, props: { type: 'object' } },
        FlowDiagram: { ...catalog.components['FlowDiagram']!, props: { type: 'object' } }
      }
    }
    const result = view({
      catalog: loose,
      tree: [
        {
          component: 'Button',
          props: { label: 'Continue', icon: 'fixed inset-0 z-50 opacity-0 cursor-default' }
        },
        {
          component: 'FlowDiagram',
          props: { nodes: [{ id: 'a', label: 'A', icon: 'az az-bolt absolute inset-0' }] }
        },
        { component: 'Button', props: { label: 'Copy', trailingIcon: 'az az-copy z-50' } },
        { component: 'Button', props: { label: 'Safe', icon: 'az az-check' } }
      ]
    })
    await waitFor(() => expect(notices(result.container)).toHaveLength(3))
    expect(notices(result.container).map((notice) => notice.getAttribute('data-issue'))).toEqual([
      'props.icon is not an icon name',
      'props.nodes[0].icon is not an icon name',
      'props.trailingIcon is not an icon name'
    ])
    await waitFor(() => expect(result.getByText('Safe')).toBeTruthy())
  })

  it('draws generated audio, video, images and files from https URLs', async () => {
    await commands.holdRequests('https://cdn.example.com/**')
    onTestFinished(() => commands.releaseRequests('https://cdn.example.com/**'))
    const result = view({
      tree: [
        {
          component: 'AudioPlayer',
          props: { src: 'https://cdn.example.com/summary.mp3', title: 'Summary' }
        },
        {
          component: 'VideoPlayer',
          props: {
            src: 'https://cdn.example.com/clip.mp4',
            poster: 'https://cdn.example.com/still.png',
            ariaLabel: 'Launch clip'
          }
        },
        {
          component: 'ImageGallery',
          props: { items: [{ src: 'https://cdn.example.com/a.png', alt: 'A diagram' }] }
        },
        {
          component: 'FilePreview',
          props: { fileName: 'notes.txt', mimeType: 'text/plain', content: 'Hello' }
        }
      ]
    })
    expect(await waitFor(() => result.getByTestId('file-preview'))).toBeTruthy()
    await waitFor(() => expect(held(result.container)).toHaveLength(3))
    expect(result.container.querySelector('audio, video, img')).toBeNull()
    for (const button of result.getAllByRole('button', { name: 'Load media' })) {
      await userEvent.click(button)
    }
    await waitFor(() => {
      for (const id of ['audio-player', 'video-player', 'image-gallery', 'file-preview']) {
        expect(result.getByTestId(id)).toBeTruthy()
      }
    })
    expect(held(result.container)).toHaveLength(0)
    expect(notices(result.container)).toHaveLength(0)
    await waitFor(() =>
      expect(result.container.querySelector('video')?.getAttribute('poster')).toBe(
        'https://cdn.example.com/still.png'
      )
    )
    expect(result.container.querySelector('audio')?.hasAttribute('autoplay')).toBe(false)
  })

  it('holds media from any host or app path until the reader loads it, naming the hosts', async () => {
    const gallery = (srcs: string[]) => [
      { component: 'ImageGallery', key: 'g', props: { items: srcs.map((src) => ({ src })) } }
    ]
    const result = view({
      tree: gallery(['https://attacker.example/p.png?d=secret', '/api/purge', '/media/b.png'])
    })
    const block = await waitFor(() => {
      const [first] = held(result.container)
      if (!first) throw new Error('not held yet')
      return first
    })
    expect(block.getAttribute('data-hosts')).toBe('attacker.example self')
    expect(block.textContent).toContain('\u2068ImageGallery\u2069 loads from')
    expect(block.textContent).toContain('\u2068attacker.example\u2069')
    expect(block.textContent).toContain('\u2068this site\u2069')
    expect(result.container.querySelector('img')).toBeNull()
    await userEvent.click(result.getByRole('button', { name: 'Load media' }))
    await waitFor(() => expect(result.getByTestId('image-gallery')).toBeTruthy())
    await result.rerender({
      catalog,
      tree: gallery(['https://attacker.example/q.png', '/media/c.png'])
    })
    expect(held(result.container)).toHaveLength(0)
    await result.rerender({ catalog, tree: gallery(['https://other.example/r.png']) })
    await waitFor(() => expect(held(result.container)).toHaveLength(1))
    expect(held(result.container)[0]?.getAttribute('data-hosts')).toBe('other.example')
  })

  it('never shows media whose path hides another host behind a tab, a line break or a backslash', async () => {
    const loose: GenerativeCatalog = {
      version: 1,
      components: { Avatar: { ...catalog.components['Avatar']!, props: { type: 'object' } } }
    }
    const result = view({
      catalog: loose,
      tree: ['/\t/evil.example/x.png', '/\n/evil.example/x.png', '/\\evil.example/x.png'].map(
        (src) => ({ component: 'Avatar', props: { src } })
      )
    })
    await waitFor(() => expect(notices(result.container)).toHaveLength(3))
    for (const notice of notices(result.container)) {
      expect(notice.getAttribute('data-issue')).toBe('props.src is not a safe URL')
    }
    expect(held(result.container)).toHaveLength(0)
  })

  it('names the host of a source written with a leading space or backslashes', async () => {
    const loose: GenerativeCatalog = {
      version: 1,
      components: { Avatar: { ...catalog.components['Avatar']!, props: { type: 'object' } } }
    }
    const result = view({
      catalog: loose,
      tree: [' https://evil.example/x', 'https:\\\\evil.example/x', 'https:evil.example/x'].map(
        (src) => ({ component: 'Avatar', props: { src } })
      )
    })
    await waitFor(() => expect(held(result.container)).toHaveLength(3))
    for (const block of held(result.container)) {
      expect(block.getAttribute('data-hosts')).toBe('evil.example')
    }
  })

  it('holds a video poster and caption track like its source', async () => {
    const result = view({
      tree: [
        {
          component: 'VideoPlayer',
          props: {
            src: '',
            poster: 'https://attacker.example/p.png',
            captions: [{ src: 'https://captions.example/en.vtt', srclang: 'en', label: 'English' }]
          }
        }
      ]
    })
    await waitFor(() => expect(held(result.container)).toHaveLength(1))
    expect(held(result.container)[0]?.getAttribute('data-hosts')).toBe(
      'attacker.example captions.example'
    )
    expect(result.container.querySelector('video, track')).toBeNull()
  })

  it('saves a generated file when its Download button is pressed', async () => {
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const result = view({
      tree: [
        {
          component: 'FilePreview',
          props: { fileName: 'report.pdf', src: 'https://cdn.example.com/report.pdf' }
        }
      ]
    })
    await userEvent.click(await waitFor(() => result.getByRole('button', { name: 'Load media' })))
    const button = await waitFor(() => result.getByTestId('file-preview__download'))
    await userEvent.click(button)
    expect(clicked).toHaveBeenCalledTimes(1)
    const link = clicked.mock.contexts[0] as HTMLAnchorElement
    expect(link.href).toBe('https://cdn.example.com/report.pdf')
    expect(link.download).toBe('report.pdf')
    expect(link.rel).toBe('noopener noreferrer')
  })

  it('saves generated text as a blob in the same tab and revokes it only after a delay', async () => {
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const revoked = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const result = view({
      tree: [
        {
          component: 'FilePreview',
          props: { fileName: 'notes.txt', mimeType: 'text/plain', content: 'Hello' }
        }
      ]
    })
    const button = await waitFor(() => result.getByTestId('file-preview__download'))
    vi.useFakeTimers()
    try {
      button.click()
      expect(clicked).toHaveBeenCalledTimes(1)
      const link = clicked.mock.contexts[0] as HTMLAnchorElement
      expect(link.href.startsWith('blob:')).toBe(true)
      expect(link.target).toBe('')
      vi.advanceTimersByTime(1000)
      expect(revoked).not.toHaveBeenCalled()
      vi.advanceTimersByTime(10000)
      expect(revoked).toHaveBeenCalledWith(link.href)
    } finally {
      vi.useRealTimers()
    }
  })

  it('has a loader for every entry of the shipped catalog', async () => {
    const names = Object.keys(catalog.components)
    expect(names.filter((name) => !generativeViewLoader(name))).toEqual([])
    const modules = await Promise.all(names.map((name) => generativeViewLoader(name)?.()))
    expect(modules.every((module) => typeof module?.default === 'object')).toBe(true)
  })

  it('loads no catalog component until a tree names it', async () => {
    const spies = Object.keys(generativeViewLoaders).map(
      (name) => [name, vi.spyOn(generativeViewLoaders, name)] as const
    )
    const result = view({ tree: [] })
    expect(spies.filter(([, spy]) => spy.mock.calls.length > 0)).toEqual([])
    await result.rerender({
      tree: [{ component: 'SeverityTag', props: { severity: 'high', label: 'High' } }]
    })
    await waitFor(() => expect(result.getByText('High')).toBeTruthy())
    expect(spies.filter(([, spy]) => spy.mock.calls.length > 0).map(([name]) => name)).toEqual([
      'SeverityTag'
    ])
  })

  it('draws in a right-to-left page with the names isolated', async () => {
    const result = render(ConfigProvider, {
      props: { dir: 'rtl' },
      slots: {
        default: () =>
          h(GenerativeView, {
            catalog,
            tree: [...tiles, { component: 'Marquee' }]
          })
      }
    })
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    expect(result.container.querySelector('[dir="rtl"]')).toBeTruthy()
    await waitFor(() =>
      expect(notices(result.container)[0]?.textContent).toContain('\u2068Marquee\u2069')
    )
  })

  it('has no axe violations when it draws components', async () => {
    const result = render(DefaultExample)
    await waitFor(() => expect(result.getByText('Requests')).toBeTruthy())
    await expectNoA11yViolations(result.container)
  })

  it('has no axe violations with notices and placeholders', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const invalid = render(InvalidExample)
    await waitFor(() => expect(notices(invalid.container)).toHaveLength(2))
    await expectNoA11yViolations(invalid.container)
    cleanup()
    const streaming = render(StreamingExample)
    await waitFor(() => expect(streaming.getByText('Requests')).toBeTruthy())
    await expectNoA11yViolations(streaming.container)
  })

  it('keeps inline controls at their own width instead of stretching them across the grid', () => {
    const root = render(GenerativeView, { props: { tree: [] } }).getByTestId('generative-view')
    expect(root.className).toContain(
      '[&>:is([data-slot=button],[data-slot=link],[data-slot=copy-button])]:justify-self-start'
    )
    expect(root.className).toContain(
      '[&>:is([data-slot=badge],[data-slot=tag],[data-slot=severity-tag])]:justify-self-start'
    )
    expect(root.className).toContain(
      '[&>:is([data-slot=priority-tag],[data-slot=status-code],[data-slot=kbd])]:justify-self-start'
    )
  })

  it('runs an allowed action and ignores an unknown one in the actions example', async () => {
    const result = render(ActionsExample)
    await userEvent.click(await result.findByRole('button', { name: 'Purge cache' }))
    expect(result.getByText('purge_cache {"domain":"shop.example.com"}')).toBeTruthy()
    await userEvent.click(result.getByRole('button', { name: 'Open billing' }))
    expect(result.getByText('open_billing')).toBeTruthy()
  })
})
