import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { expect, it } from 'vitest'

import shipped from '../../catalog/generative.json'
import GenerativeView from '../components/ai/generative-view/generative-view.vue'
import type { GenerativeCatalog } from '../utils/generative'

it('keeps a ChartCard of a generated view in its one column, not the span it takes in a ChartGrid', async () => {
  const { getByTestId } = render(GenerativeView, {
    props: {
      catalog: shipped as GenerativeCatalog,
      tree: [
        {
          component: 'ChartCard',
          key: 'card',
          props: { ariaLabel: 'Requests by country' },
          children: [
            {
              component: 'MapChart',
              key: 'map',
              props: { ariaLabel: 'Requests by country', regions: [{ id: 'BR', value: 38.4 }] }
            }
          ]
        },
        {
          component: 'StatTile',
          key: 'requests',
          props: { label: 'Requests', value: 182400 }
        }
      ]
    }
  })
  await waitFor(() => expect(getByTestId('chart-card')).toBeTruthy())
  const root = getByTestId('generative-view')
  expect(getComputedStyle(root).gridTemplateColumns.trim().split(/\s+/)).toHaveLength(1)
})
