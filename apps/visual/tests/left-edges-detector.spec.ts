import { expect, test } from '@playwright/test'

import { findStrayEdges } from './left-edges'

const page = (body: string, dir = 'ltr') => `<!doctype html><html dir="${dir}"><style>
  body { margin: 0; background: #fff }
  main { padding: 16px }
  .card { height: 80px; margin-top: 16px; border: 1px solid #ccc }
  .tabs { display: flex; position: relative }
  .tab { width: 80px; height: 32px; border: 0; background: none }
  .picked { background: #eee }
</style><main>${body}</main></html>`

const CARDS = '<section class="card">One</section><section class="card">Two</section>'

const cases: { name: string; body: string; dir?: string; found: number }[] = [
  {
    name: 'a picked tab pulled 8px out of the column',
    body: `<div class="tabs" style="margin-inline-start: -8px"><button class="tab picked">Overview</button><button class="tab">Settings</button></div>${CARDS}`,
    found: 1
  },
  {
    name: 'the same tab in right to left',
    body: `<div class="tabs" style="margin-inline-start: -8px"><button class="tab picked">Overview</button><button class="tab">Settings</button></div>${CARDS}`,
    dir: 'rtl',
    found: 1
  },
  {
    name: 'a tab on the line of the cards',
    body: `<div class="tabs"><button class="tab picked">Overview</button><button class="tab">Settings</button></div>${CARDS}`,
    found: 0
  },
  {
    name: 'a ghost button whose label is on the line',
    body: `<div class="tabs" style="margin-inline-start: -8px"><button class="tab">Back</button></div>${CARDS}`,
    found: 0
  },
  {
    name: 'a second button in a row',
    body: `<div class="tabs"><i style="width: 10px"></i><button class="tab picked" style="margin-inline-start: 40px">Next</button></div>${CARDS}`,
    found: 0
  },
  {
    name: 'a card inset 8px more than the others',
    body: `${CARDS}<section class="card" style="margin-inline: 8px">Three</section>`,
    found: 1
  }
]

for (const { name, body, dir, found } of cases) {
  test(`one start line: ${name} (${found})`, async ({ page: tab }) => {
    await tab.setViewportSize({ width: 390, height: 844 })
    await tab.setContent(page(body, dir))
    expect(await tab.evaluate(findStrayEdges)).toHaveLength(found)
  })
}
