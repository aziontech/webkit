import index from 'virtual:docs-nav'

import { createNav } from './nav-build.ts'

export * from './nav-build.ts'

export const nav = createNav(index)

export const { componentGroups, websiteComponents, websiteBlocks, blockGroups } = nav
