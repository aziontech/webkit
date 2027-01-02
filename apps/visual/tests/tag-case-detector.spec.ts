import { expect, test } from '@playwright/test'

import { findLowercaseTags } from './tag-case'

const tag = (label: string) => `<span data-slot="tag">${label}</span>`

const cases: { name: string; body: string; found: string[] }[] = [
  {
    name: 'every word starts with a capital',
    body: ['Production', 'Read-only', 'Last Used', 'Shared by 3 Services'].map(tag).join(''),
    found: []
  },
  {
    name: 'a lowercase word',
    body: ['app', 'Last used', '3 changes'].map(tag).join(''),
    found: ['app', 'Last used', '3 changes']
  },
  {
    name: 'a count, a version, a host and a unit',
    body: ['+4', 'v2', 'cdn.example.com', 'Under 30 ms'].map(tag).join(''),
    found: []
  },
  {
    name: 'text only a screen reader gets',
    body: tag('+1.8%<span class="sr-only">better</span>'),
    found: []
  },
  {
    name: 'a permission keeps the case of its label',
    body: `<div data-copy="permission">${tag('View logs')}</div>${tag('View logs')}`,
    found: ['View logs']
  }
]

for (const { name, body, found } of cases) {
  test(`tag case detector: ${name}`, async ({ page }) => {
    await page.setContent(body)
    expect(await page.evaluate(findLowercaseTags)).toEqual(found)
  })
}
