import userEvent from '@testing-library/user-event'
import { render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import { UNSAFE_MARKDOWN_HREFS } from '../../../test/unsafe-urls'
import { toast } from '../../feedback/toast/composables/use-toast-store'
import ArticleBodySection from './article-body-section.vue'

const TESTID = 'article-body-section'

const article = {
  title: 'Magalu Ensures High Availability at Scale with Azion',
  description: 'Explore how Magalu enhances cybersecurity with Azion.',
  date: 'FEB 4, 2022',
  readTime: '5 min read',
  href: 'https://www.azion.com/en/success-case/magalu/'
}

const body = [
  '## Challenge',
  '',
  'Magalu is the most innovative retail company in LATAM, which includes:',
  '',
  '- Magalu’s e-commerce platform;',
  '- App Magalu.',
  '',
  '## Results and Impact',
  '',
  '### In numbers',
  '',
  'Millions of threats blocked per year.'
].join('\n')

const share = {
  title: 'Share this article',
  copyLink: 'Copy link',
  shareX: 'Share on X',
  shareLinkedIn: 'Share on LinkedIn'
}

const community = {
  title: 'Community',
  links: [
    { label: 'Join us on Discord', href: 'https://discord.com/invite/x', icon: 'az az-discord' },
    { label: 'Read our blog posts', href: '/blog', icon: 'az az-comment' }
  ]
}

const copyPage = {
  label: 'Copy page',
  menu: [
    { value: 'link', label: 'Get page link', icon: 'az az-link' },
    { value: 'markdown', label: 'View page as markdown', icon: 'az az-eye' }
  ]
}

const trail = [
  { label: 'Success cases', href: '/success-cases' },
  { label: article.title, active: true }
]

const band = (props: Record<string, unknown> = {}) =>
  render(ArticleBodySection, {
    props: {
      eyebrow: 'Blog',
      article,
      trail,
      body,
      banner: '/media/blog/banner.svg',
      share,
      community,
      copyPage,
      ...props
    }
  })

const stubClipboard = () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.spyOn(globalThis.navigator, 'clipboard', 'get').mockReturnValue({
    writeText
  } as unknown as Clipboard)
  return writeText
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ArticleBodySection', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('sets the anchor as the band id', () => {
    const { getByTestId } = render(ArticleBodySection, { props: { article, anchor: 'band' } })
    expect(getByTestId(TESTID)).toHaveAttribute('id', 'band')
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(ArticleBodySection, {
      props: { article },
      attrs: { 'data-testid': 'post' }
    })

    expect(getByTestId('post')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the headline as the page h1 with its eyebrow, lead and byline', () => {
    const { getByRole, getByText } = band()

    expect(getByRole('heading', { level: 1, name: article.title })).toBeInTheDocument()
    expect(getByText('Blog')).toBeInTheDocument()
    expect(getByText(article.description)).toBeInTheDocument()
    expect(getByText('FEB 4, 2022 • 5 min read')).toBeInTheDocument()
  })

  it('renders the breadcrumb trail', () => {
    const { getByTestId } = band()

    expect(
      within(getByTestId('breadcrumb'))
        .getByRole('link', { name: 'Success cases' })
        .getAttribute('href')
    ).toBe('/success-cases')
  })

  it('swaps the trail for a back link to the parent crumb on phones', () => {
    const { getByTestId } = band({
      trail: [
        { label: 'Success cases', href: '/success-cases' },
        { label: 'Retail', href: '/success-cases?industry=Retail' },
        { label: article.title, active: true }
      ]
    })

    const back = getByTestId('article-body-section__back')
    expect(back.textContent?.trim()).toBe('Retail')
    expect(back.getAttribute('href')).toBe('/success-cases?industry=Retail')
    expect(back.classList.contains('sm:hidden')).toBe(true)
    expect(getByTestId('breadcrumb').classList.contains('max-sm:hidden')).toBe(true)
  })

  it('keeps the full trail on phones when no crumb links back', () => {
    const { getByTestId, queryByTestId } = band({ trail: [{ label: article.title, active: true }] })

    expect(queryByTestId('article-body-section__back')).toBeNull()
    expect(getByTestId('breadcrumb').classList.contains('max-sm:hidden')).toBe(false)
  })

  it('marks the active breadcrumb entry with aria-current', () => {
    const { container } = band()

    const current = container.querySelector('[aria-current="page"]')
    expect(current?.textContent).toContain(article.title)
  })

  it('renders the markdown body as headings with slug ids, lists and paragraphs', () => {
    const { getByRole } = band()

    const prose = getByRole('article')
    expect(prose.querySelector('h2#challenge')?.textContent?.trim()).toBe('Challenge')
    expect(prose.querySelector('h2#results-and-impact')).not.toBeNull()
    expect(prose.querySelector('h3#in-numbers')).not.toBeNull()
    expect(Array.from(prose.querySelectorAll('li')).map((li) => li.textContent?.trim())).toEqual([
      'Magalu’s e-commerce platform;',
      'App Magalu.'
    ])
    expect(prose.querySelectorAll('p')).toHaveLength(2)
  })

  it('gives repeated and non-Latin headings ids of their own', () => {
    const { getByRole } = band({
      body: '## Results\n\nOne.\n\n## Results\n\nTwo.\n\n## 結果\n\nThree.\n\n## 🚀\n\nFour.\n\n## Configuração\n\nFive.'
    })

    const ids = Array.from(getByRole('article').querySelectorAll('h2')).map((h) => h.id)
    expect(ids).toEqual(['results', 'results-2', '結果', 'section-4', 'configuracao'])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('feeds the outline from the headings, the first one active', () => {
    const { getAllByRole } = band()

    const outline = getAllByRole('navigation', { name: 'On this page' }).at(-1) as HTMLElement
    expect(outline.closest('aside')).not.toBeNull()
    const links = Array.from(outline.querySelectorAll('a'))
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#challenge',
      '#results-and-impact',
      '#in-numbers'
    ])
  })

  it('folds the outline into a closed disclosure above the body on small screens', async () => {
    const { getByTestId } = band()

    const disclosure = getByTestId('article-body-section').querySelector('[data-slot="outline"]')
    expect(disclosure?.tagName).toBe('DETAILS')
    expect(disclosure?.hasAttribute('open')).toBe(false)
    expect(disclosure?.classList.contains('lg:hidden')).toBe(true)
    const summary = disclosure?.querySelector('summary') as HTMLElement
    expect(summary.textContent?.trim()).toBe('On this page')
    await userEvent.click(summary)
    const links = Array.from(disclosure?.querySelectorAll('nav a') ?? [])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#challenge',
      '#results-and-impact',
      '#in-numbers'
    ])
  })

  it('omits the outline when the body has no heading', () => {
    const { queryByRole } = band({ body: 'Just a paragraph.' })

    expect(queryByRole('navigation', { name: 'On this page' })).toBeNull()
  })

  it('builds the share links from the article URL', () => {
    const { getByRole } = band()

    expect(
      getByRole('link', { name: `${share.shareX} (opens in a new tab)` }).getAttribute('href')
    ).toBe(`https://x.com/intent/tweet?url=${encodeURIComponent(article.href)}&via=aziontech`)
    expect(
      getByRole('link', { name: `${share.shareLinkedIn} (opens in a new tab)` }).getAttribute(
        'href'
      )
    ).toBe(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(article.href)}`
    )
  })

  it('encodes an article URL with its own query and hash in the X share link', () => {
    const href = 'https://www.azion.com/en/blog/post?utm_source=a&lang=pt#part'
    const { getByRole } = band({ article: { ...article, href } })

    const shareX = new URL(
      getByRole('link', { name: `${share.shareX} (opens in a new tab)` }).getAttribute('href')!
    )
    expect(shareX.searchParams.get('url')).toBe(href)
    expect(shareX.searchParams.get('via')).toBe('aziontech')
  })

  it('copies the article URL from the copy-link button', async () => {
    const writeText = stubClipboard()
    const { getByRole } = band()

    await userEvent.click(getByRole('button', { name: share.copyLink }))

    expect(writeText).toHaveBeenCalledWith(window.location.href)
  })

  it('copies the page as markdown from the copy-page button', async () => {
    const writeText = stubClipboard()
    const success = vi.spyOn(toast, 'success')
    const { getByRole } = band({ share: { ...share, copiedPage: 'Copied!' } })

    await userEvent.click(getByRole('button', { name: 'Copy page' }))

    expect(writeText).toHaveBeenCalledWith(
      `# ${article.title}\n\n${article.description}\n\n${body}`
    )
    expect(success).toHaveBeenCalledWith('Copied!')
  })

  it('confirms a copied link with the locale toast by default', async () => {
    stubClipboard()
    const success = vi.spyOn(toast, 'success')
    const { getByRole } = band()

    await userEvent.click(getByRole('button', { name: share.copyLink }))

    expect(success).toHaveBeenCalledWith('Link copied')
  })

  it('raises an error toast when the clipboard refuses', async () => {
    vi.spyOn(globalThis.navigator, 'clipboard', 'get').mockReturnValue({
      writeText: vi.fn().mockRejectedValue(new Error('denied'))
    } as unknown as Clipboard)
    vi.spyOn(document, 'execCommand').mockReturnValue(false)
    const error = vi.spyOn(toast, 'error')
    const { getByRole } = band()

    await userEvent.click(getByRole('button', { name: share.copyLink }))

    expect(error).toHaveBeenCalledWith('Could not copy', {
      description: 'Your browser blocked clipboard access.'
    })
  })

  it('copies the feed URL from the copy-feed button only when both are set', async () => {
    const writeText = stubClipboard()
    const first = band()
    expect(first.queryByRole('button', { name: 'Copy RSS feed' })).toBeNull()
    first.unmount()

    const { getByRole } = band({
      share: { ...share, copyFeed: 'Copy RSS feed', feed: 'https://example.com/feed.xml' }
    })
    await userEvent.click(getByRole('button', { name: 'Copy RSS feed' }))

    expect(writeText).toHaveBeenCalledWith('https://example.com/feed.xml')
  })

  it('opens an assistant from the copy-page menu with the encoded prompt', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    const { getByRole, findByRole } = band({
      copyPage: {
        label: 'Copy page',
        menu: [
          ...copyPage.menu,
          { value: 'claude', label: 'Open in Claude', icon: 'az az-sparkles' }
        ]
      },
      assistants: { claude: 'https://claude.example.com/new?q={prompt}' }
    })

    await userEvent.click(getByRole('button', { name: /more|options|menu/i }))
    await userEvent.click(await findByRole('menuitem', { name: 'Open in Claude' }))

    const prompt = encodeURIComponent(`Read ${article.href} so I can ask questions about it.`)
    expect(open).toHaveBeenCalledWith(
      `https://claude.example.com/new?q=${prompt}`,
      '_blank',
      'noopener'
    )
  })

  it('does not open an assistant whose template is not a safe link', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    const { getByRole, findByRole } = band({
      copyPage: {
        label: 'Copy page',
        menu: [...copyPage.menu, { value: 'bad', label: 'Open in Bad', icon: 'az az-sparkles' }]
      },
      assistants: { bad: 'javascript:alert({prompt})' }
    })

    await userEvent.click(getByRole('button', { name: /more|options|menu/i }))
    await userEvent.click(await findByRole('menuitem', { name: 'Open in Bad' }))

    expect(open).not.toHaveBeenCalled()
    open.mockRestore()
  })

  it.each(UNSAFE_MARKDOWN_HREFS)('renders a body link to %j as plain text', (href) => {
    const { getByText, queryByRole } = band({ body: `Open the [trap](${href}) now.` })
    expect(queryByRole('link', { name: 'trap' })).toBeNull()
    expect(getByText(/trap/).closest('a')).toBeNull()
  })

  it('renders code blocks, numbered lists and inline runs', () => {
    const { container, getByRole } = band({
      body: [
        'Read the [guide](https://example.com/docs) with **care**, *slowly*, and run `deploy`.',
        '',
        '```bash',
        'npm run build',
        '',
        'npm run deploy',
        '```',
        '',
        '1. First step',
        '2. Second step'
      ].join('\n')
    })

    const link = getByRole('link', { name: /^guide ?\(opens in a new tab\)$/ })
    expect(link.getAttribute('href')).toBe('https://example.com/docs')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    expect(container.querySelector('article strong')?.textContent).toBe('care')
    expect(container.querySelector('article em')?.textContent).toBe('slowly')
    expect(container.querySelector('article p code')?.textContent).toBe('deploy')
    expect(container.querySelector('article pre code')?.textContent).toBe(
      'npm run build\n\nnpm run deploy'
    )
    expect(
      Array.from(container.querySelectorAll('article ol li')).map((li) => li.textContent?.trim())
    ).toEqual(['First step', 'Second step'])
  })

  it.each([
    ['c++', 'c++'],
    ['objective-c', 'objective-c'],
    ['ts title="a.ts"', 'ts'],
    ['', undefined]
  ])('closes a code fence opened with the info string %j', (info, lang) => {
    const { container, getByRole } = band({
      body: `Intro\n\n\`\`\`${info}\nint a;\n\`\`\`\n\n## After\n\nText`
    })

    const code = container.querySelector('article pre code')
    expect(code?.textContent).toBe('int a;')
    expect(code?.getAttribute('data-lang') ?? undefined).toBe(lang)
    expect(getByRole('heading', { level: 2, name: 'After' })).toBeInTheDocument()
  })

  it('keeps an unclosed fence as code to the end of the body', () => {
    const { container } = band({ body: 'Intro\n\n```c++\nint a;\nint b;' })

    expect(container.querySelector('article pre code')?.textContent).toBe('int a;\nint b;')
  })

  it('keeps blank-line separated items in one numbered list', () => {
    const { container } = band({ body: '1. one\n\n2. two\n\n3. three\n\nAfter' })

    const lists = container.querySelectorAll('article ol')
    expect(lists).toHaveLength(1)
    expect(lists[0]?.querySelectorAll('li')).toHaveLength(3)
    expect(lists[0]?.hasAttribute('start')).toBe(false)
    expect(container.querySelector('article p')?.textContent?.trim()).toBe('After')
  })

  it('continues the numbering of a list split by a code block', () => {
    const { container } = band({ body: '1. Install\n\n```bash\nnpm i\n```\n\n2. Deploy\n\n- note' })

    const lists = Array.from(container.querySelectorAll<HTMLOListElement>('article ol'))
    expect(lists.map((list) => list.start)).toEqual([1, 2])
    expect(container.querySelector('article ul')?.hasAttribute('start')).toBe(false)
  })

  it('keeps literal asterisks beside a space as text', () => {
    const text = 'Use *.example.com and *.example.org, or 5 * 3 * 2, or 2 ** 3 ** 4.'
    const { container } = band({ body: text })

    expect(container.querySelector('article p')?.textContent?.trim()).toBe(text)
    expect(container.querySelector('article p :is(em, strong)')).toBeNull()
  })

  it('opens the page as UTF-8 plain text from the copy-page menu', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null)
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:page')
    const { getByRole, findByRole } = band()

    await userEvent.click(getByRole('button', { name: /more|options|menu/i }))
    await userEvent.click(await findByRole('menuitem', { name: 'View page as markdown' }))

    expect((create.mock.calls[0]?.[0] as Blob).type).toBe('text/plain;charset=utf-8')
  })

  it('leads the byline with the writers and their photos', () => {
    const { getByText, getByAltText } = band({
      article: {
        ...article,
        author: 'Jane Doe and John Smith',
        authors: [{ name: 'Jane Doe', avatar: '/people/jane.png' }, { name: 'John Smith' }]
      }
    })

    expect(getByText('Jane Doe and John Smith')).toBeInTheDocument()
    expect(getByAltText('Jane Doe').getAttribute('src')).toBe('/people/jane.png')
  })

  it('scrolls and moves focus to a heading from the outline and writes its hash', async () => {
    const before = window.location.href
    const state = window.history.state
    window.history.replaceState({ position: 3 }, '')
    try {
      const { getAllByRole } = band()
      const entry = getAllByRole('link').find(
        (link) => link.getAttribute('href') === '#results-and-impact'
      )!

      // A plain DOM click runs the outline handler at once; user-event's simulated pointer
      // sequence left the hash empty now and then on a busy host, and this test is about the
      // scroll and the hash, not the pointer.
      entry.click()

      await expect.poll(() => window.location.hash).toBe('#results-and-impact')
      expect(window.history.state).toEqual({ position: 3 })
      expect(document.activeElement?.id).toBe('results-and-impact')
    } finally {
      window.history.replaceState(state, '', before)
    }
  })

  it('opens external community links in a new tab', () => {
    const { getByRole } = band()

    expect(
      getByRole('link', { name: /^Join us on Discord ?\(opens in a new tab\)$/ }).getAttribute(
        'target'
      )
    ).toBe('_blank')
    expect(
      getByRole('link', { name: /^Join us on Discord ?\(opens in a new tab\)$/ }).getAttribute(
        'rel'
      )
    ).toBe('noopener noreferrer')
    expect(getByRole('link', { name: 'Read our blog posts' }).hasAttribute('target')).toBe(false)
  })

  it('keeps hash and mailto community links in the tab', () => {
    const { getByRole } = band({
      community: {
        title: 'Community',
        links: [
          { label: 'Jump to comments', href: '#comments', icon: 'az az-comment' },
          { label: 'Write to us', href: 'mailto:jane.doe@example.com', icon: 'az az-mail' }
        ]
      }
    })

    for (const name of ['Jump to comments', 'Write to us']) {
      const link = getByRole('link', { name })
      expect(link.hasAttribute('target')).toBe(false)
      expect(link.hasAttribute('rel')).toBe(false)
    }
  })

  it('names the left rail and its groups', () => {
    const { getByRole } = band()

    expect(getByRole('complementary', { name: share.title })).toBeInTheDocument()
    expect(getByRole('region', { name: community.title })).toBeInTheDocument()
  })

  it('keeps the share rail in the page on small screens, after the body', () => {
    const { getByRole } = band()

    const rail = getByRole('complementary', { name: share.title })
    expect(rail.classList.contains('hidden')).toBe(false)
    expect(rail.previousElementSibling?.tagName).toBe('ARTICLE')
  })

  it('omits the left rail when no group is set', () => {
    const { queryByRole } = band({ share: undefined, community: undefined, copyPage: undefined })

    expect(queryByRole('complementary', { name: share.title })).toBeNull()
    expect(queryByRole('button', { name: 'Copy page' })).toBeNull()
  })

  it('omits the banner when none is set', () => {
    const { container } = band({ banner: '' })

    expect(container.querySelector('img[src="/media/blog/banner.svg"]')).toBeNull()
  })

  it('has no a11y violations without the copy-page split button', async () => {
    const { container } = band({ copyPage: undefined })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with the copy-page split button', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('renders the eyebrow as plain text, with no // prefix', () => {
    const { getByTestId } = band()
    const eyebrow = getByTestId(TESTID).querySelector('[data-testid$="eyebrow"]') as HTMLElement

    expect(eyebrow.textContent?.trim()).toBe('Blog')
    expect(eyebrow.textContent).not.toContain('//')
  })

  describe('maths', () => {
    it('renders inline and display maths from the page JSON body with KaTeX', async () => {
      const { container } = render(ArticleBodySection, {
        props: {
          article,
          body: '## Cost\n\nThe hit ratio is $h = \\frac{hits}{requests}$.\n\n$$\nh \\geq 0.9\n$$'
        }
      })
      await expect
        .poll(() => container.querySelectorAll('[data-slot="math"][data-drawn] .katex').length, {
          timeout: 5000
        })
        .toBe(2)
      const display = container.querySelector('[data-slot="math"][data-display]')
      expect(display?.querySelector('.katex-display')).toBeTruthy()
      expect(container.querySelector('[data-slot="math"]')).toHaveAttribute('dir', 'ltr')
    })
  })
})
