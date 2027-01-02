import '../reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import FunctionTestRun from '../../../blocks/edit/edit-function/variants/test-run.vue'
import ProjectSettings from '../../../blocks/edit/edit-resource/edit-resource.vue'
import { sampleProject } from '../../../blocks/edit/edit-resource/sample'
import DataStream from '../../../blocks/edit/edit-resource/variants/data-stream.vue'
import DeployableSettings from '../../../blocks/edit/edit-resource/variants/deployable-settings.vue'
import { useToastRegion } from '../toast-region'

useToastRegion()

beforeEach(() => page.viewport(1280, 900))
afterEach(async () => {
  cleanup()
  await page.viewport(414, 896)
})

const box = (el: Element) => el.getBoundingClientRect()

const headerStep = (root: HTMLElement) => {
  const header = root.querySelector('[data-slot="page-header"]')!
  const group = root.querySelector('[data-slot="settings-group"]')!
  return Math.round(box(group).top - box(header).bottom)
}

describe('edit blocks layout', () => {
  it('draws the document switch as tall as Run test in the editor toolbar', async () => {
    const view = render(FunctionTestRun)
    const run = await waitFor(() => view.getByRole('button', { name: /Run test/ }))
    const toolbarSwitch = view.getByText('Arguments').closest('[data-slot="toggle-group"]')!
    expect(Math.abs(box(toolbarSwitch).height - box(run).height)).toBeLessThanOrEqual(0.5)
  })

  it('starts the first group of every settings page on the same step', () => {
    const project = render(ProjectSettings, { props: { resource: sampleProject } })
    const step = headerStep(project.container as HTMLElement)
    project.unmount()
    expect(step).toBeGreaterThan(0)
    expect(headerStep(render(DeployableSettings).container as HTMLElement)).toBe(step)
  })

  it('sets the sampling warning one group step above its card', () => {
    const view = render(DataStream)
    const alert = view.getByText(/Saving a stream with sampling/).closest('[data-slot="alert"]')!
    const card = alert.closest('[data-slot="settings-group"]')!.querySelector('[data-slot="card"]')!
    const step = Number.parseFloat(getComputedStyle(card.parentElement!).rowGap)
    expect(step).toBeGreaterThan(0)
    expect(Math.abs(box(card).top - box(alert).bottom - step)).toBeLessThanOrEqual(1)
  })
})
