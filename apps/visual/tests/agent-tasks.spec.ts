import { readFileSync } from 'node:fs'

import { expect, test } from '@playwright/test'

import {
  formatPageResult,
  parseStep,
  runSteps,
  snapshotPage
} from '../../../packages/ui/src/cli/page.js'
import { DEMOS, prepare } from './lib'

type AgentTask = { id: string; flow: string; path: string; steps: string[] }

const TASKS: AgentTask[] = JSON.parse(
  readFileSync(new URL('../../demos/agent-tasks.json', import.meta.url), 'utf8')
).tasks

const USES_THE_PAGE = new Set(['click', 'type', 'press', 'select', 'open', 'close'])

test('every agent task uses the page and ends on what the person sees', () => {
  const ids = new Set<string>()
  for (const task of TASKS) {
    expect(ids.has(task.id), `duplicate task ${task.id}`).toBe(false)
    ids.add(task.id)
    const steps = task.steps.map((step) => parseStep(step))
    expect(
      steps.some((step) => USES_THE_PAGE.has(step.action)),
      task.id
    ).toBe(true)
    expect(steps.at(-1)?.action, task.id).toBe('expect')
  }
})

test.describe('agent tasks on the demos', () => {
  for (const task of TASKS) {
    test(`agent task ${task.id}: ${task.flow}`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await prepare(page, { theme: 'dark', width: 1280 })
      const url = `${DEMOS}${task.path}`
      await page.goto(url, { waitUntil: 'networkidle' })
      const steps = await runSteps(page, task.steps, { timeout: 15_000, baseUrl: url })
      const passed = steps.length === task.steps.length && steps.every((step) => step.ok)
      const report = passed
        ? ''
        : formatPageResult({
            ok: passed,
            url: page.url(),
            title: await page.title(),
            steps,
            errors,
            snapshot: await snapshotPage(page).catch(() => '')
          })
      expect(passed, report).toBe(true)
      expect(errors).toEqual([])
    })
  }
})
