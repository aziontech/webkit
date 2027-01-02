import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'

import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { safeHref } from '../../../utils/safe-href'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import {
  type MarkdownParse,
  parseInline,
  parseMarkdown,
  parseMarkdownIncremental
} from '../lib/parse-markdown'
import StreamingResponse from './streaming-response.vue'

const rich = [
  '## Purge',
  'Use **Real-Time Purge** with *URL* and `ttl` [1].',
  '',
  '- one',
  '- two',
  '',
  '3. third',
  '4. fourth',
  '',
  '| Type | When |',
  '| --- | --- |',
  '| URL | One object |',
  '',
  '> A quote',
  '',
  '---',
  '',
  '```bash',
  'azion purge',
  '```'
].join('\n')

describe('StreamingResponse', () => {
  describe('parseMarkdown', () => {
    it('parses blocks in order', () => {
      expect(parseMarkdown(rich).map((block) => block.type)).toEqual([
        'heading',
        'paragraph',
        'list',
        'list',
        'table',
        'quote',
        'rule',
        'code'
      ])
    })

    it('tolerates incomplete markdown while streaming', () => {
      expect(parseInline('a **bol')).toEqual([
        { type: 'text', value: 'a ' },
        { type: 'strong', children: [{ type: 'text', value: 'bol' }] }
      ])
      expect(parseInline('see [the do')).toEqual([{ type: 'text', value: 'see the do' }])
      const open = parseMarkdown('```js\nconst a = 1')
      expect(open[0]).toMatchObject({ type: 'code', closed: false, value: 'const a = 1' })
    })

    it('nests an indented list under its item', () => {
      const [list] = parseMarkdown(
        ['1. Install', '   - macOS', '   - Linux', '     - Debian', '2. Run'].join('\n')
      )
      expect(list).toMatchObject({ type: 'list', ordered: true, start: 1 })
      if (list?.type !== 'list') throw new Error('expected a list')
      expect(list.items).toHaveLength(2)
      expect(list.items[0]?.list).toMatchObject({ ordered: false })
      expect(list.items[0]?.list?.items).toHaveLength(2)
      expect(list.items[0]?.list?.items[1]?.list?.items).toHaveLength(1)
      expect(list.items[1]?.list).toBeUndefined()
    })

    it('keeps an indented plain line as part of the item text', () => {
      const [list] = parseMarkdown('- item\n  continued')
      if (list?.type !== 'list') throw new Error('expected a list')
      expect(list.items).toHaveLength(1)
      expect(list.items[0]?.list).toBeUndefined()
    })

    it('keeps a lone asterisk literal', () => {
      expect(parseInline('5 * 3 and snake_case')).toEqual([
        { type: 'text', value: '5 * 3 and snake_case' }
      ])
    })

    it('parses an appended stream to the same blocks as a full parse at every step', () => {
      const source = [
        rich,
        '',
        'Then | not a table',
        '| A | B |',
        '|---|---|',
        '| 1 | 2 |',
        'para',
        '- item',
        '  continued',
        '1. Install:',
        '   ```bash title="cli"',
        '   azion build',
        '',
        '   - flag',
        '   ```',
        '   Then:',
        '2. ```js',
        '   const b = 1',
        '   ```',
        '   - nested',
        '     ````md',
        '     ```',
        '     ````',
        '',
        '```inline```',
        '~~~ts',
        'const a = 1',
        '',
        '~~~',
        '# Done\r\nlast'
      ].join('\n')
      let state: MarkdownParse | undefined
      for (let end = 1; end <= source.length; end += 1) {
        state = parseMarkdownIncremental(source.slice(0, end), state)
        expect(state.blocks, `after ${end} chars`).toEqual(parseMarkdown(source.slice(0, end)))
      }
    })

    it('keeps a fence inside its list item, without the indent of the fence', () => {
      expect(
        parseMarkdown(
          '1. Install the CLI:\n   ```bash\n   npm i -g azion\n\n     - a flag\n   ```\n   Then check it.\n2. Log in'
        )
      ).toEqual([
        {
          type: 'list',
          ordered: true,
          start: 1,
          items: [
            {
              children: [{ type: 'text', value: 'Install the CLI:' }],
              blocks: [
                {
                  type: 'code',
                  language: 'bash',
                  value: 'npm i -g azion\n\n  - a flag',
                  closed: true
                },
                { type: 'paragraph', children: [{ type: 'text', value: 'Then check it.' }] }
              ]
            },
            { children: [{ type: 'text', value: 'Log in' }] }
          ]
        }
      ])
    })

    it('reads a fence in a nested item, on the marker line and after a nested list', () => {
      const [list] = parseMarkdown(
        '- Build\n  - Run:\n    ```sh\n    azion build\n    ```\n  ```sh\n  azion deploy\n  ```\n- ```js\n  const a = 1\n  ```\n- Done'
      )
      if (list?.type !== 'list') throw new Error('expected a list')
      expect(list.items).toHaveLength(3)
      expect(list.items[0]?.list?.items[0]?.blocks).toMatchObject([
        { type: 'code', value: 'azion build', closed: true }
      ])
      expect(list.items[0]?.blocks).toMatchObject([{ type: 'code', value: 'azion deploy' }])
      expect(list.items[1]).toEqual({
        children: [],
        blocks: [{ type: 'code', language: 'js', value: 'const a = 1', closed: true }]
      })
    })

    it('strips the indent of a fence set off from its item by a blank line', () => {
      const blocks = parseMarkdown(
        '1. Install:\n\n    ```bash\n    azion build\n    ```\n\n2. Log in'
      )
      expect(blocks.map((block) => block.type)).toEqual(['list', 'code', 'list'])
      expect(blocks[1]).toMatchObject({ language: 'bash', value: 'azion build', closed: true })
      expect(blocks[2]).toMatchObject({ start: 2 })
    })

    it('opens a fence with an info string and closes it only with a bare marker as long', () => {
      expect(parseMarkdown('```js title="a.js"\nconst a = 1\n```\nDone')).toEqual([
        { type: 'code', language: 'js', value: 'const a = 1', closed: true },
        { type: 'paragraph', children: [{ type: 'text', value: 'Done' }] }
      ])
      expect(parseMarkdown('````md\n```js\nconst a = 1\n```\n````')).toEqual([
        { type: 'code', language: 'md', value: '```js\nconst a = 1\n```', closed: true }
      ])
      expect(parseMarkdown('```azion build```').map((block) => block.type)).toEqual(['paragraph'])
    })

    it('keeps settled blocks as the same objects while text is appended', () => {
      const first = parseMarkdownIncremental('```js\nconst a = 1\n```\n\nSome')
      const next = parseMarkdownIncremental('```js\nconst a = 1\n```\n\nSome more', first)
      expect(next.blocks[0]).toBe(first.blocks[0])
      expect(next.blocks[1]).not.toBe(first.blocks[1])
    })

    it('ends a link destination at its balanced closing parenthesis', () => {
      const refused = parseInline('a [harmless looking link](javascript:alert(1)).')
      expect(refused.every((node) => node.type === 'text')).toBe(true)
      expect(refused.map((node) => ('value' in node ? node.value : '')).join('')).toBe(
        'a harmless looking link.'
      )
      expect(parseInline('[wiki](https://example.com/a_(b)) next')).toEqual([
        {
          type: 'link',
          href: 'https://example.com/a_(b)',
          children: [{ type: 'text', value: 'wiki' }]
        },
        { type: 'text', value: ' next' }
      ])
    })

    it('allows only safe link protocols', () => {
      expect(safeHref('https://a.b')).toBe('https://a.b')
      expect(safeHref('/docs')).toBe('/docs')
      expect(safeHref('#s-1')).toBe('#s-1')
      expect(safeHref('mailto:a@b.c')).toBe('mailto:a@b.c')
      expect(safeHref('javascript:alert(1)')).toBeNull()
      expect(safeHref('JaVaScRiPt:alert(1)')).toBeNull()
      expect(safeHref('data:text/html,x')).toBeNull()
      expect(safeHref('//evil.example')).toBeNull()
    })
  })

  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(StreamingResponse).getByTestId('streaming-response')).toBeTruthy()
    expect(
      render(StreamingResponse, { attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('renders markdown as elements inside DocProse, headings starting at h3', async () => {
    const { container, getByRole, findAllByRole, getByTestId } = render(StreamingResponse, {
      props: { content: rich }
    })
    expect(getByTestId('streaming-response__prose')).toHaveAttribute('data-slot', 'doc-prose')
    expect(getByRole('heading', { level: 4, name: 'Purge' })).toBeTruthy()
    expect(container.querySelector('strong')).toMatchTextContent('Real-Time Purge')
    expect(container.querySelector('em')).toMatchTextContent('URL')
    expect(container.querySelector('p code')).toMatchTextContent('ttl')
    expect(container.querySelector('ul')?.children).toHaveLength(2)
    expect(container.querySelector('ol')).toHaveAttribute('start', '3')
    expect((await findAllByRole('columnheader')).map((th) => th.textContent?.trim())).toEqual([
      'Type',
      'When'
    ])
    expect(container.querySelector('blockquote')).toMatchTextContent('A quote')
    expect(container.querySelector('[role="separator"]')).toBeTruthy()
    expect(container.querySelector('[data-testid="code-block"], pre')).toBeTruthy()
  })

  it('marks only external links as opening a new tab', () => {
    const content = '[docs](https://www.example.com/docs) and [below](#purge)'
    const { getByRole } = render(StreamingResponse, { props: { content } })
    expect(getByRole('link', { name: 'docs (opens in a new tab)' })).toHaveAttribute(
      'target',
      '_blank'
    )
    const local = getByRole('link', { name: 'below' })
    expect(local).not.toHaveAttribute('target')
    expect(local.querySelector('.az-external-link')).toBeNull()
  })

  it('renders a nested list inside its parent item', () => {
    const { container } = render(StreamingResponse, {
      props: { content: '- Cache\n  - Purge\n  - Rules\n- Firewall' }
    })
    const outer = container.querySelector('ul:not([data-nested])')!
    expect(outer.children).toHaveLength(2)
    const nested = outer.querySelector('li > ul[data-nested]')!
    expect(nested.children).toHaveLength(2)
    expect(nested).toMatchTextContent('PurgeRules')
  })

  it('leaves the headings to DocProse: plain elements, # the largest', () => {
    const { getByRole } = render(StreamingResponse, {
      props: { content: 'Intro\n\n# Title\n\n### Step' }
    })
    const title = getByRole('heading', { level: 3, name: 'Title' })
    expect(title).toHaveAttribute('data-level', '3')
    expect(title.getAttribute('class') ?? '').toBe('')
    expect(title.closest('[data-slot="doc-prose"]')).toBeTruthy()
    expect(getByRole('heading', { level: 5, name: 'Step' })).toHaveAttribute('data-level', '5')
  })

  it('draws a Markdown table as a DataTable, kept out of the prose table styles', async () => {
    const { findByTestId } = render(StreamingResponse, { props: { content: rich } })
    const table = await findByTestId('streaming-response__table')
    expect(table).toHaveAttribute('data-slot', 'data-table')
    expect(table).toHaveAttribute('data-doc-chrome')
    expect(table).not.toHaveAttribute('data-header-only')
  })

  it.each([true, false])(
    'draws only the header of a table with no rows yet (streaming: %s)',
    async (streaming) => {
      const { findByTestId, getByTestId } = render(StreamingResponse, {
        props: { content: '| Region | Hits |\n| --- | --', streaming }
      })
      const table = await findByTestId('streaming-response__table')
      expect(table).toMatchTextContent('Region')
      expect(table).toHaveAttribute('data-header-only')
      const empty = getByTestId('streaming-response__table__empty')
      expect(empty.childElementCount).toBe(0)
      expect(empty.offsetHeight).toBe(0)
      expect(getComputedStyle(table.querySelector('tr')!).borderBottomWidth).toBe('0px')
      expect(table.querySelector('table')!.getBoundingClientRect().height).toBeGreaterThan(0)
    }
  )

  it('draws a closed fence as the standard bordered CodeBlock with the language and copy in its header', async () => {
    const { findByTestId, getByTestId } = render(StreamingResponse, {
      props: { content: '```bash\nazion deploy\n```' }
    })
    const block = await findByTestId('code-block')
    expect(block).toHaveAttribute('data-bordered')
    expect(block).toHaveAttribute('data-size', 'medium')
    expect(block).toHaveAttribute('data-doc-chrome')
    expect(getByTestId('code-block__label-text')).toMatchTextContent('Shell')
    expect(getByTestId('code-block__label').querySelector('button')).toBeTruthy()
  })

  it('never injects model HTML and drops unsafe links', () => {
    const content =
      'Hi <script>window.pwnedFlag = true</script> <img src=x onerror="window.pwnedFlag = true"> [click](javascript:window.pwnedFlag=true) [ok](https://a.b)'
    const { container, getByRole, queryByRole } = render(StreamingResponse, { props: { content } })
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container).toMatchTextContent('<script>window.pwnedFlag = true</script>')
    expect(queryByRole('link', { name: 'click' })).toBeNull()
    const ok = getByRole('link', { name: 'ok (opens in a new tab)' })
    expect(ok).toHaveAttribute('href', 'https://a.b')
    expect(ok).toHaveAttribute('rel', 'noopener noreferrer')
    expect(ok.querySelector('.az-external-link')).toHaveAttribute('aria-hidden', 'true')
    expect((window as unknown as { pwnedFlag?: boolean }).pwnedFlag).toBeUndefined()
  })

  it('marks the region busy and shows a caret only while streaming', async () => {
    const { getByTestId, queryByTestId, rerender } = render(StreamingResponse, {
      props: { content: 'Partial text', streaming: true }
    })
    const root = getByTestId('streaming-response')
    expect(root).toHaveAttribute('aria-busy', 'true')
    const caret = getByTestId('streaming-response__caret')
    expect(caret).toHaveAttribute('aria-hidden', 'true')
    expect(caret.className).toContain('motion-reduce:animate-none')
    await rerender({ content: 'Partial text, complete.', streaming: false })
    expect(root).not.toHaveAttribute('aria-busy')
    expect(queryByTestId('streaming-response__caret')).toBeNull()
  })

  it('fades in each new word of the streaming block and leaves settled text plain', async () => {
    const { getByTestId, rerender } = render(StreamingResponse, {
      props: { content: 'First block settled.\n\nPurge the', streaming: true }
    })
    const root = getByTestId('streaming-response')
    const [settled, live] = Array.from(root.querySelectorAll('p'))
    expect(settled!.querySelector('.animate-fade-in')).toBeNull()
    const words = () => Array.from(live!.querySelectorAll<HTMLElement>('span.animate-fade-in'))
    expect(words().map((word) => word.textContent)).toEqual(['Purge', 'the'])
    expect(words()[0]!.className).toContain('motion-reduce:animate-none')
    const first = words()[0]
    await rerender({ content: 'First block settled.\n\nPurge the cache', streaming: true })
    expect(words().map((word) => word.textContent)).toEqual(['Purge', 'the', 'cache'])
    expect(words()[0]).toBe(first)
    expect(live!.textContent).toContain('Purge the cache')
    await rerender({ content: 'First block settled.\n\nPurge the cache.', streaming: false })
    expect(root.querySelector('.animate-fade-in')).toBeNull()
    expect(root.querySelectorAll('p')[1]!.textContent).toBe('Purge the cache.')
  })

  it.each([
    ['en-US', 'Text'],
    ['pt-BR', 'Texto'],
    ['es', 'Texto']
  ])('names an unclosed plain fence in the reader language (%s)', (locale, name) => {
    const { getByTestId } = render(() =>
      h(
        ConfigProvider,
        { locale, catalogs: LOCALES },
        { default: () => h(StreamingResponse, { content: '```\nplain words', streaming: true }) }
      )
    )
    const header = getByTestId('streaming-response__pending-code').querySelector('.truncate')
    expect(header?.textContent?.trim()).toBe(name)
  })

  it('keeps an unclosed fence plain while streaming, then hands it to CodeBlock', async () => {
    const { getByTestId, queryByTestId, rerender } = render(StreamingResponse, {
      props: { content: '```bash\nazion purge', streaming: true }
    })
    expect(getByTestId('streaming-response__pending-code')).toMatchTextContent('azion purge')
    expect(getByTestId('streaming-response__pending-code')).toHaveAttribute('dir', 'ltr')
    expect(getByTestId('streaming-response__pending-code')).toMatchTextContent('Shell')
    const scroller = getByTestId('streaming-response__pending-code').querySelector('pre')
    expect(scroller).toHaveAttribute('tabindex', '0')
    expect(scroller?.classList.contains('focus-ring-inset')).toBe(true)
    await rerender({ content: '```bash\nazion purge\n```', streaming: false })
    expect(queryByTestId('streaming-response__pending-code')).toBeNull()
  })

  it('draws the fence of a list item as a CodeBlock inside the item, pending while it streams', async () => {
    const open = '1. Install the CLI:\n   ```bash\n   npm i -g azion'
    const { container, findByTestId, getByTestId, rerender } = render(StreamingResponse, {
      props: { content: open, streaming: true }
    })
    const pending = getByTestId('streaming-response__pending-code')
    expect(pending.closest('li')).toBe(container.querySelector('ol > li'))
    expect(pending).toMatchTextContent('npm i -g azion')
    await rerender({ content: `${open}\n   \`\`\`\n2. Log in`, streaming: true })
    const block = await findByTestId('code-block')
    expect(block.closest('li')).toBe(container.querySelector('ol > li'))
    expect(block).toHaveAttribute('data-doc-chrome')
    expect(block.querySelector('button')).toBeTruthy()
    const items = container.querySelectorAll('ol > li')
    expect(items).toHaveLength(2)
    expect(items[1]).toMatchTextContent('Log in')
    expect(block.getBoundingClientRect().top).toBeGreaterThan(
      items[0]!.getBoundingClientRect().top + 16
    )
  })

  it('sets a third-level heading apart from the list before it', () => {
    const { container, getByRole } = render(StreamingResponse, {
      props: { content: '- one\n- two\n\n### Check it with curl\n\nRun it from outside.' }
    })
    const heading = getComputedStyle(getByRole('heading', { name: 'Check it with curl' }))
    expect(parseFloat(heading.paddingTop)).toBeGreaterThanOrEqual(24)
    expect(getComputedStyle(container.querySelector('h5 + p')!).paddingTop).toBe('8px')
  })

  it('hides a half-typed closing fence while the code streams', () => {
    const { getByTestId } = render(StreamingResponse, {
      props: { content: '```bash\nazion purge\n``', streaming: true }
    })
    const code = getByTestId('streaming-response__pending-code')
    expect(code).toHaveAttribute('data-doc-chrome')
    expect(code.querySelector('pre')?.textContent).not.toContain('`')
    expect(code.querySelectorAll('pre > span')).toHaveLength(1)
  })

  it('does not re-render a closed code block while later tokens stream in', async () => {
    let codeBlockUpdates = 0
    const { rerender } = render(StreamingResponse, {
      props: { content: '```js\nconst a = 1\n```\n\nThe rule', streaming: true },
      global: {
        mixins: [
          {
            updated(this: { $options: { name?: string } }) {
              if (this.$options.name === 'CodeBlock') codeBlockUpdates += 1
            }
          }
        ]
      }
    })
    for (const token of [' above', ' sets', ' the', ' cache']) {
      await rerender({
        content: `\`\`\`js\nconst a = 1\n\`\`\`\n\nThe rule${token}`,
        streaming: true
      })
      await nextTick()
    }
    expect(codeBlockUpdates).toBe(0)
  })

  it('renders a citation as a chip named after its source', () => {
    const { getByRole } = render(StreamingResponse, {
      props: { content: 'Fast [1].', sources: [{ title: 'Real-Time Purge' }] }
    })
    expect(getByRole('button', { name: 'Source 1: Real-Time Purge' })).toMatchTextContent(
      'Real-Time Purge'
    )
  })

  it('shows the site of a web source in its citation chip', () => {
    const { getByRole } = render(StreamingResponse, {
      props: {
        content: 'Cached [1].',
        sources: [{ title: 'Cache settings', href: 'https://www.azion.com/en/documentation/' }]
      }
    })
    expect(getByRole('button', { name: 'Source 1, azion.com: Cache settings' })).toMatchTextContent(
      'azion.com'
    )
  })

  it('folds adjacent and comma-separated markers into one chip with a count', () => {
    const { getAllByRole } = render(StreamingResponse, {
      props: {
        content: 'Cached [1][2] and purged [1, 2].',
        sources: [
          { title: 'Cache settings', href: 'https://www.azion.com/docs', site: 'Azion' },
          { title: 'aziontech/azion', href: 'https://github.com/aziontech/azion' }
        ]
      }
    })
    const chips = getAllByRole('button', { name: 'Azion +1, sources 1, 2' })
    expect(chips).toHaveLength(2)
    expect(chips[0]).toMatchTextContent('Azion +1')
  })

  it('parses citation markers into one node per run of numbers', () => {
    expect(parseInline('a [1][2] [3] b [4, 5]')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'citation', indexes: [1, 2, 3] },
      { type: 'text', value: ' b ' },
      { type: 'citation', indexes: [4, 5] }
    ])
  })

  it('puts a citation chip one no-break space after the word and right before punctuation', () => {
    const sources = [
      { title: 'Cache settings', href: 'https://www.azion.com/docs' },
      { title: 'Purge', href: 'https://example.com/purge' }
    ]
    const { container } = render(StreamingResponse, {
      props: {
        content: 'Served by azion[1] . Then (see [2] ), more [1][2]; and [1] : done [2]next',
        sources
      }
    })
    const paragraph = container.querySelector('p')!.cloneNode(true) as HTMLElement
    paragraph.querySelectorAll('[data-testid="sources-mark"]').forEach((mark) => mark.remove())
    const text = paragraph.textContent
    expect(text).toBe(
      'Served by azion\u00A0azion.com. Then (see\u00A0example.com), more\u00A0azion.com +1; and\u00A0azion.com: done\u00A0example.com next'
    )
  })

  it('marks its root as the answer text', () => {
    const { getByTestId } = render(StreamingResponse, { props: { content: 'Hi' } })
    expect(getByTestId('streaming-response')).toHaveAttribute('data-slot', 'streaming-response')
  })

  it('has no axe violations', async () => {
    const { container } = render(StreamingResponse, {
      props: { content: rich, sources: [{ title: 'Docs' }] }
    })
    await expectNoA11yViolations(container)
  })

  it('merges the consumer class so it wins over the default typography', () => {
    const { getByTestId } = render(StreamingResponse, {
      props: { content: 'Plain text' },
      attrs: { class: 'text-body-xs', 'data-testid': 'answer' }
    })
    const root = getByTestId('answer')
    expect(root).toHaveClass('text-body-xs')
    expect(root).not.toHaveClass('text-body-lg')
  })

  describe('maths', () => {
    it('parses $…$ and \\(…\\) inline, $$…$$ and \\[…\\] as display, and leaves prices alone', () => {
      expect(parseInline('Energy $E = mc^2$ and \\(a^2\\).')).toEqual([
        { type: 'text', value: 'Energy ' },
        { type: 'math', value: 'E = mc^2', display: false },
        { type: 'text', value: ' and ' },
        { type: 'math', value: 'a^2', display: false },
        { type: 'text', value: '.' }
      ])
      expect(parseInline('It costs $5 and $10 per month, or \\$7.')).toEqual([
        { type: 'text', value: 'It costs $5 and $10 per month, or $7.' }
      ])
      expect(parseInline('Use $PATH and $HOME here.')).toEqual([
        { type: 'text', value: 'Use $PATH and $HOME here.' }
      ])
      expect(parseMarkdown('$$\n\\int_0^1 x\\,dx\n$$\n\n\\[ a + b \\]')).toEqual([
        { type: 'math', value: '\\int_0^1 x\\,dx', closed: true },
        { type: 'math', value: 'a + b', closed: true }
      ])
      expect(parseMarkdown('$$x$$ is not a block here')[0]?.type).toBe('paragraph')
      expect(parseMarkdown('$$\nx + 1')).toEqual([{ type: 'math', value: 'x + 1', closed: false }])
    })

    it('renders inline and display maths with KaTeX, keeping MathML for screen readers', async () => {
      const { container } = render(StreamingResponse, {
        props: { content: 'Mass $E = mc^2$ holds.\n\n$$\n\\frac{a}{b}\n$$' }
      })
      await expect
        .poll(() => container.querySelectorAll('[data-slot="math"][data-drawn] .katex').length, {
          timeout: 5000
        })
        .toBe(2)
      const [inline, display] = container.querySelectorAll<HTMLElement>('[data-slot="math"]')
      expect(inline?.tagName).toBe('SPAN')
      expect(inline).toHaveAttribute('dir', 'ltr')
      expect(inline?.querySelector('.katex-mathml math')).toBeTruthy()
      expect(inline?.querySelector('.katex-html')).toHaveAttribute('aria-hidden', 'true')
      expect(display).toHaveAttribute('data-display')
      expect(display?.querySelector('.katex-display')).toBeTruthy()
      const mathml = inline?.querySelector<HTMLElement>('.katex-mathml')
      await expect.poll(() => mathml && getComputedStyle(mathml).position).toBe('absolute')
      expect(getComputedStyle(mathml!).clipPath).toBe('inset(50%)')
      expect(getComputedStyle(mathml!).width).toBe('1px')
      await expectNoA11yViolations(container)
    })

    it('clips an inline formula to its own box, so it cannot draw over the UI around it', async () => {
      const { container } = render(StreamingResponse, {
        props: { content: 'Ok $x\\kern{-20em}\\text{Approved}$ end.' }
      })
      await expect
        .poll(() => container.querySelector('[data-slot="math"][data-drawn] .katex'), {
          timeout: 5000
        })
        .toBeTruthy()
      const inline = container.querySelector<HTMLElement>('[data-slot="math"]')
      expect(inline && getComputedStyle(inline).contain).toContain('paint')
    })

    it('shows an open $$ block as its source while streaming, then draws it once it closes', async () => {
      const { getByTestId, queryByTestId, container, rerender } = render(StreamingResponse, {
        props: { content: 'Here:\n\n$$\n\\sqrt{2', streaming: true }
      })
      expect(getByTestId('streaming-response__pending-math')).toMatchTextContent('\\sqrt{2')
      expect(container.querySelector('[data-slot="math"]')).toBeNull()
      await rerender({ content: 'Here:\n\n$$\n\\sqrt{2}\n$$', streaming: true })
      expect(queryByTestId('streaming-response__pending-math')).toBeNull()
      await expect
        .poll(() => container.querySelector('[data-slot="math"][data-drawn] .katex-display'), {
          timeout: 5000
        })
        .toBeTruthy()
    })

    it('draws a formula it cannot parse as its source in the danger colour, without throwing', async () => {
      const { container } = render(StreamingResponse, {
        props: { content: 'Bad $\\frac{a$ here.' }
      })
      await expect
        .poll(() => container.querySelector('[data-slot="math"][data-drawn] .katex-error'), {
          timeout: 5000
        })
        .toBeTruthy()
    })
  })
})
