import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import { resolveScene } from '../../scene-registry'
import RecognitionSealScene from './recognition-seal-scene.vue'

const SEAL = { src: '/recognitions/g2-leader.png', alt: 'G2 Leader badge, Spring 2026' }

describe('RecognitionSealScene', () => {
  it('draws the seal named by its alternative text', () => {
    const { getByRole } = render(RecognitionSealScene, { props: SEAL })

    expect(getByRole('img', { name: SEAL.alt })).toHaveAttribute('src', SEAL.src)
  })

  it('keeps a seal without alternative text decorative', () => {
    const { container } = render(RecognitionSealScene, {
      props: { src: SEAL.src }
    })

    expect(container.querySelector('img')).toHaveAttribute('alt', '')
  })

  it('renders nothing without a picture', () => {
    const { container } = render(RecognitionSealScene)

    expect(container.querySelector('[data-slot="recognition-seal-scene"]')).toBeNull()
  })

  it('carries the recognition-seal-scene testid, and a consumer testid wins', () => {
    const { getByTestId, unmount } = render(RecognitionSealScene, { props: SEAL })

    expect(getByTestId('recognition-seal-scene')).toBeInTheDocument()
    unmount()
    const custom = render(RecognitionSealScene, {
      props: SEAL,
      attrs: { 'data-testid': 'waf-seal' }
    })
    expect(custom.getByTestId('waf-seal')).toBeInTheDocument()
  })

  it('is registered for page data as RecognitionSealScene', () => {
    expect(resolveScene('RecognitionSealScene')).not.toBeNull()
  })

  it('has no a11y violations', async () => {
    const { container } = render(RecognitionSealScene, { props: SEAL })

    await expectNoA11yViolations(container)
  })
})
