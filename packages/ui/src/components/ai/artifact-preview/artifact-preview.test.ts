import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import ArtifactPreview from './artifact-preview.vue'

const base = { title: 'cache-rules.json', description: 'Cache settings', meta: '1 KB · JSON' }

describe('ArtifactPreview', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(ArtifactPreview, { props: base }).getByTestId('artifact-preview')).toBeTruthy()
    expect(
      render(ArtifactPreview, { props: base, attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('keeps the title in page direction beside its icon under rtl, isolating only the text', () => {
    const host = document.createElement('div')
    host.dir = 'rtl'
    document.body.appendChild(host)
    const view = render(ArtifactPreview, { container: host, props: base })
    const heading = view.getByRole('heading', { level: 3 })
    expect(heading.hasAttribute('dir')).toBe(false)
    expect(getComputedStyle(heading).direction).toBe('rtl')
    expect(heading.querySelector('bdi')?.textContent).toBe(base.title)
    host.remove()
  })

  it('isolates the description and meta in one bdi, so a size keeps its order and truncates at its end under rtl', () => {
    const host = document.createElement('div')
    host.dir = 'rtl'
    document.body.appendChild(host)
    const view = render(ArtifactPreview, { container: host, props: base })
    const meta = view.getByTestId('artifact-preview__meta')
    const bdi = meta.querySelector('bdi')
    expect(meta.querySelectorAll('bdi')).toHaveLength(1)
    expect(bdi?.textContent).toBe('Cache settings · 1 KB · JSON')
    const description = bdi?.firstElementChild
    expect(description?.textContent).toBe('Cache settings')
    expect(description && getComputedStyle(description).direction).toBe('ltr')
    host.remove()
  })

  it('is an article named by its title, with description and meta', () => {
    const { getByRole } = render(ArtifactPreview, { props: base })
    const article = getByRole('article', { name: 'cache-rules.json' })
    expect(article).toMatchTextContent('Cache settings')
    expect(article).toMatchTextContent('1 KB · JSON')
  })

  it('shows only the actions it is given', () => {
    const { queryByRole } = render(ArtifactPreview, { props: base })
    expect(queryByRole('button')).toBeNull()
    expect(queryByRole('link')).toBeNull()
  })

  it('emits open from Open, named with the title', async () => {
    const { getByRole, emitted } = render(ArtifactPreview, { props: { ...base, openable: true } })
    await userEvent.click(getByRole('button', { name: 'Open cache-rules.json' }))
    expect(emitted('open')).toHaveLength(1)
    expect(emitted<unknown[]>('open')![0]![0]).toBeInstanceOf(MouseEvent)
  })

  it('names Copy and Download with the title', () => {
    const { getByRole } = render(ArtifactPreview, {
      props: { ...base, copyValue: '{}', downloadHref: '/files/cache-rules.json' }
    })
    expect(getByRole('button', { name: 'Copy cache-rules.json' })).toBeTruthy()
    expect(getByRole('link', { name: 'Download cache-rules.json' })).toHaveAttribute(
      'href',
      '/files/cache-rules.json'
    )
  })

  it('renders the preview body only with content', () => {
    expect(
      render(ArtifactPreview, { props: base }).queryByTestId('artifact-preview__content')
    ).toBeNull()
    const withBody = render(ArtifactPreview, {
      props: base,
      slots: { default: () => '{ "ttl": 60 }' }
    })
    expect(withBody.getByTestId('artifact-preview__content')).toMatchTextContent('{ "ttl": 60 }')
  })

  it('has no axe violations', async () => {
    const { container } = render(ArtifactPreview, {
      props: { ...base, copyValue: '{}', openable: true },
      slots: { default: () => '{}' }
    })
    await expectNoA11yViolations(container)
  })
})
