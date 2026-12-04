import { describe, expect, it } from 'vitest'

import type { SidebarMenuGroupNode } from '../injection-key'
import { describeSidebarMenuShapeProblem, sidebarMenuShapeProblems } from './menu-shape'

const row = (id: string, href: string) => ({ id, label: id, href })

describe('menuShape', () => {
  it('finds a group that lists the children of a row in another group', () => {
    const groups: SidebarMenuGroupNode[] = [
      {
        label: 'Product UI',
        items: [row('Get started', '/product-ui'), row('Components', '/components')]
      },
      {
        label: 'Actions',
        items: [row('Button', '/components/button'), row('Icon button', '/components/icon-button')]
      }
    ]
    const problems = sidebarMenuShapeProblems(groups)
    expect(problems).toEqual([
      {
        kind: 'misplaced-children',
        group: 'Actions',
        parent: 'Components',
        parentHref: '/components'
      }
    ])
    expect(describeSidebarMenuShapeProblem(problems[0]!)).toContain('drill level')
  })

  it('reads hrefs without origin, query, hash or trailing slash', () => {
    const groups: SidebarMenuGroupNode[] = [
      { label: 'Docs', items: [row('Components', 'https://example.com/components/?tab=1')] },
      { label: 'Inputs', items: [row('Input', '/components/input#props')] }
    ]
    expect(sidebarMenuShapeProblems(groups)).toHaveLength(1)
  })

  it('accepts the children inside the row’s drill level', () => {
    const groups: SidebarMenuGroupNode[] = [
      {
        label: 'Product UI',
        items: [
          row('Get started', '/product-ui'),
          {
            id: 'components',
            label: 'Components',
            href: '/components',
            type: 'drill',
            groups: [
              { items: [row('Overview', '/components')] },
              { label: 'Actions', items: [row('Button', '/components/button')] },
              { label: 'Inputs', items: [row('Input', '/components/input')] }
            ]
          }
        ]
      }
    ]
    expect(sidebarMenuShapeProblems(groups)).toEqual([])
  })

  it('accepts sibling groups that share no parent row, and a home row', () => {
    const groups: SidebarMenuGroupNode[] = [
      { label: 'Start', items: [row('Home', '/'), row('Brand', '/brand')] },
      { label: 'Edge DNS', items: [row('Zones', '/dns/zones')] },
      { label: 'Security', items: [row('Policies', '/policies'), { id: 'x', label: 'No href' }] }
    ]
    expect(sidebarMenuShapeProblems(groups)).toEqual([])
  })

  it('accepts a section root whose own group already holds pages under it', () => {
    const groups: SidebarMenuGroupNode[] = [
      {
        label: 'Get started',
        items: [
          row('Overview', '/docs'),
          { id: 'start', label: 'Get started', children: [row('First deploy', '/docs/deploy')] }
        ]
      },
      { label: 'Functions', items: [row('Functions', '/docs/functions')] }
    ]
    expect(sidebarMenuShapeProblems(groups)).toEqual([])
  })

  it('finds a third level, through a drill or an inline row', () => {
    const groups: SidebarMenuGroupNode[] = [
      {
        items: [
          {
            id: 'settings',
            label: 'Settings',
            type: 'drill',
            groups: [
              {
                items: [
                  {
                    id: 'team',
                    label: 'Team',
                    children: [row('Members', '/team/members')]
                  }
                ]
              }
            ]
          },
          {
            id: 'docs',
            label: 'Docs',
            children: [{ id: 'guides', label: 'Guides', children: [row('Install', '/install')] }]
          }
        ]
      }
    ]
    expect(sidebarMenuShapeProblems(groups)).toEqual([
      { kind: 'too-deep', row: 'Team', level: 2 },
      { kind: 'too-deep', row: 'Guides', level: 2 }
    ])
    expect(describeSidebarMenuShapeProblem({ kind: 'too-deep', row: 'Team', level: 2 })).toContain(
      'third level'
    )
  })

  it('leaves the groups of the last level alone, where a drill would make a third level', () => {
    const groups: SidebarMenuGroupNode[] = [
      {
        items: [
          { id: 'docs', label: 'Docs', children: [row('Install', '/install')] },
          {
            id: 'products',
            label: 'Products',
            type: 'drill',
            groups: [
              { label: 'Platform', items: [row('All products', '/products')] },
              {
                label: 'Compute',
                items: [row('Functions', '/products/functions'), row('Cache', '/products/cache')]
              }
            ]
          }
        ]
      }
    ]
    expect(sidebarMenuShapeProblems(groups)).toEqual([])
    expect(sidebarMenuShapeProblems(groups, 3)).toEqual([
      {
        kind: 'misplaced-children',
        group: 'Compute',
        parent: 'All products',
        parentHref: '/products'
      }
    ])
  })
})
