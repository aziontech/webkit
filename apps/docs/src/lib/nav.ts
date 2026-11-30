import index from 'virtual:docs-nav'

import {
  AREA_PAGES,
  type AreaId,
  AREAS,
  isWebsiteCategory,
  PAGE_FRAME_COMPONENTS,
  WEBSITE_BLOCKS,
  WEBSITE_INDEX_CATEGORIES,
  WEBSITE_INDEX_LABEL,
  WEBSITE_INDEXES,
  type WebsiteIndex
} from './areas'
import { FOUNDATIONS } from './foundations'
import { PATTERN_GROUPS, patternHref, PRODUCT_PATTERNS } from './patterns'
import { groupLabel, titleCase } from './words'

export { groupLabel, titleCase, tokenGroupTitle } from './words'

export type NavItem = { label: string; to: string; preview?: boolean }
export type NavGroup = { id?: string; label: string; items: NavItem[] }

const CATEGORY_ORDER = [
  'action',
  'input',
  'data',
  'feedback',
  'navigation',
  'overlay',
  'layout',
  'content',
  'chart',
  'code',
  'ai',
  'docs',
  'marketing',
  'section'
]

export const CATEGORY_LEADS: Record<string, string> = {
  action:
    'Buttons and triggers: the controls that start a task, confirm a choice or fire a command.',
  input: 'Fields and controls: how people enter, pick and toggle values in a form.',
  data: 'Tables and display: structured records and the surfaces that present them.',
  feedback: 'Messages and progress: how the interface reports what happened and what is happening.',
  navigation: 'Wayfinding and menus: breadcrumbs, tabs and menus that move people around.',
  overlay:
    'Layered, floating surfaces: dialogs, drawers, popovers, tooltips and menus above the page.',
  layout:
    'Structure, shells and app-root configuration: app frames, ConfigProvider (locale, direction, clock and time zone), the marketing page frame (container, module, spacer), dividers, scroll areas and panes.',
  content: 'Status and identity: tags, badges, avatars, cards and the pieces that describe things.',
  chart: 'Charts and figures: series, totals and trends drawn from the chart palette.',
  code: 'Source and log surfaces: code blocks and log views for monospaced content.',
  ai: 'Conversation pieces: messages, prompts, reasoning, sources and tool calls.',
  docs: 'Documentation site pieces: page chrome, callouts, steps, cards and the table of contents.',
  marketing:
    'Marketing site pieces you compose by hand: heroes, quotes, stats, media and the page renderer.',
  section: 'Ready marketing page sections, each named by the id a page writes in its sections.',
  scenes: 'Illustrated scenes for the marketing site.'
}

const CATEGORY_LABELS: Record<string, string> = {
  action: 'Actions',
  ai: 'AI',
  chart: 'Charts',
  docs: 'Docs',
  input: 'Inputs',
  section: 'Page sections'
}

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? titleCase(category)
}

type ComponentScope = 'all' | 'product-ui' | 'website'

export function componentGroups(scope: ComponentScope = 'all'): NavGroup[] {
  const groups = new Map<string, NavGroup['items']>()
  for (const item of index.components) {
    if (scope !== 'all' && isWebsiteCategory(item.category) !== (scope === 'website')) continue
    const list = groups.get(item.category) ?? []
    list.push(componentItem(item))
    groups.set(item.category, list)
  }
  const rank = (category: string) => {
    const at = CATEGORY_ORDER.indexOf(category)
    return at === -1 ? CATEGORY_ORDER.length : at
  }
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([category, items]) => ({
      id: category,
      label: categoryLabel(category),
      items: items.sort(byLabel)
    }))
}

function componentItem(item: (typeof index.components)[number]): NavItem {
  return {
    label: item.title,
    to: `/components/${item.name}`,
    ...(item.stability === 'preview' ? { preview: true } : {})
  }
}

function blockItem(id: string): NavItem[] {
  const block = index.blocks.find((item) => item.id === id)
  return block ? [{ label: block.title, to: `/blocks/${block.id}` }] : []
}

const byLabel = (a: NavItem, b: NavItem) => a.label.localeCompare(b.label)

export function websiteComponents(view: WebsiteIndex): NavItem[] {
  const categories = WEBSITE_INDEX_CATEGORIES[view]
  return index.components
    .filter((item) =>
      view === 'frame'
        ? PAGE_FRAME_COMPONENTS.includes(item.name)
        : categories.includes(item.category)
    )
    .map(componentItem)
    .sort(byLabel)
}

export function websiteBlocks(view: WebsiteIndex): NavItem[] {
  return view === 'frame' || view === 'docs' ? blockItem(WEBSITE_BLOCKS[view]) : []
}

type AreaLabels = Record<
  | 'areaBrand'
  | 'areaContent'
  | 'areaProductUi'
  | 'areaWebsite'
  | 'foundations'
  | 'start'
  | 'homeNav'
  | 'getStarted'
  | 'forAi'
  | 'logo'
  | 'illustration'
  | 'productNames'
  | 'icons'
  | 'components'
  | 'blocks'
  | 'patterns'
  | 'overview'
  | 'pageSections'
  | 'pageElements'
  | 'pageFrame'
  | 'docsPieces',
  string
>

export function productUiGroup(t: AreaLabels): NavGroup {
  return {
    label: t.areaProductUi,
    items: [
      { label: t.getStarted, to: '/product-ui' },
      { label: t.components, to: '/components' },
      { label: t.blocks, to: '/blocks' },
      { label: t.patterns, to: '/patterns' }
    ]
  }
}

export function websiteGroups(t: AreaLabels): NavGroup[] {
  const rules = AREA_PAGES.find((page) => page.path === '/website/rules')
  return [
    {
      label: t.areaWebsite,
      items: [
        { label: t.overview, to: '/website' },
        { label: rules?.title ?? '', to: '/website/rules' },
        ...WEBSITE_INDEXES.map((view) => ({
          label: t[WEBSITE_INDEX_LABEL[view]],
          to: `/website/${view}`
        }))
      ]
    },
    ...WEBSITE_INDEXES.map((view) => ({
      id: `website-${view}`,
      label: t[WEBSITE_INDEX_LABEL[view]],
      items: [...websiteComponents(view), ...websiteBlocks(view)]
    }))
  ]
}

export function brandGroups(t: AreaLabels): NavGroup[] {
  return [
    {
      label: t.areaBrand,
      items: [
        { label: t.logo, to: '/brand/logo' },
        { label: t.illustration, to: '/brand/illustration' }
      ]
    }
  ]
}

export function contentGroups(t: AreaLabels): NavGroup[] {
  return [
    {
      label: t.areaContent,
      items: [
        ...AREA_PAGES.filter((page) => page.area === 'content').map((page) => ({
          label: page.title,
          to: page.path
        })),
        { label: t.productNames, to: '/content/names' }
      ]
    }
  ]
}

const AREA_NAV_LABEL: Partial<Record<AreaId, keyof AreaLabels>> = {
  brand: 'areaBrand',
  content: 'areaContent',
  foundations: 'foundations',
  'product-ui': 'areaProductUi',
  website: 'areaWebsite',
  ai: 'forAi'
}

export function startGroups(t: AreaLabels): NavGroup[] {
  return [
    {
      label: t.start,
      items: [
        { label: t.homeNav, to: '/' },
        ...AREAS.flatMap((area) => {
          const key = AREA_NAV_LABEL[area.id]
          return key ? [{ label: t[key], to: area.to }] : []
        })
      ]
    }
  ]
}

export function blockGroups(): NavGroup[] {
  const groups = new Map<string, NavGroup['items']>()
  for (const block of index.blocks) {
    const list = groups.get(block.group) ?? []
    list.push({
      label: block.title,
      to: `/blocks/${block.id}`,
      ...(block.stability === 'preview' ? { preview: true } : {})
    })
    groups.set(block.group, list)
  }
  return [...groups.entries()].map(([group, items]) => ({
    label: groupLabel(group),
    items: items.sort(byLabel)
  }))
}

export function foundationGroups(t: AreaLabels): NavGroup[] {
  const pages = FOUNDATIONS.map((page) => ({
    label: page.title,
    to: `/foundations/${page.slug}`
  }))
  const at = FOUNDATIONS.findIndex((page) => page.slug === 'z-index') + 1
  return [
    {
      label: t.foundations,
      items: [
        ...pages.slice(0, at),
        { label: t.icons, to: '/foundations/icons' },
        ...pages.slice(at)
      ]
    }
  ]
}

export function patternGroups(labels: Record<string, string>): NavGroup[] {
  return PATTERN_GROUPS.map((group) => ({
    label: labels[group] ?? titleCase(group),
    items: PRODUCT_PATTERNS.filter((page) => page.group === group).map((page) => ({
      label: page.title,
      to: patternHref(page.slug)
    }))
  }))
}
