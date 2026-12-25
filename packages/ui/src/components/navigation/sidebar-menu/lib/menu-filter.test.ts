import { describe, expect, it } from 'vitest'

import type { SidebarMenuGroupNode } from '../injection-key'
import { searchSidebarMenuTree } from './menu-filter'

const row = (label: string) => ({ id: label, label, href: `/${label}` })

const tree: SidebarMenuGroupNode[] = [
  {
    items: [
      {
        id: 'product-ui',
        label: 'Product UI',
        type: 'drill',
        groups: [
          {
            items: [
              {
                id: 'components',
                label: 'Components',
                type: 'drill',
                groups: [
                  { label: 'Actions', items: [row('Button'), row('Icon Button')] },
                  { label: 'Data', items: [row('Table')] }
                ]
              },
              {
                id: 'patterns',
                label: 'Patterns',
                type: 'drill',
                children: [row('Tables'), row('Forms')]
              }
            ]
          }
        ]
      },
      {
        id: 'brand',
        label: 'Brand',
        children: [row('Logo'), row('Brand Buttons')]
      },
      row('Bútton guide')
    ]
  }
]

describe('menuFilter', () => {
  describe('searchSidebarMenuTree', () => {
    it('finds leaf rows at every depth, grouped by the path to them', () => {
      expect(searchSidebarMenuTree(tree, 'button')).toEqual([
        { label: 'Product UI / Components / Actions', items: [row('Button'), row('Icon Button')] },
        { items: [row('Brand Buttons'), row('Bútton guide')] }
      ])
    })

    it('titles a drill level without groups by its own path', () => {
      expect(searchSidebarMenuTree(tree, 'tab')).toEqual([
        { label: 'Product UI / Components / Data', items: [row('Table')] },
        { label: 'Product UI / Patterns', items: [row('Tables')] }
      ])
    })

    it('never returns a level and returns nothing for an empty query', () => {
      expect(searchSidebarMenuTree(tree, 'components')).toEqual([])
      expect(searchSidebarMenuTree(tree, '  ')).toEqual([])
    })
  })
})
