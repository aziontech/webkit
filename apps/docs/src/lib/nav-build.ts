import {
  AREA_LABEL,
  AREA_MENUS,
  AREA_PAGES,
  AREA_SECTIONS,
  areaHome,
  type AreaId,
  type AreaPage,
  AREAS,
  ASSET_KIND_COPY,
  ASSET_KINDS,
  type AssetKind,
  assetKindPath,
  demoCardPath,
  demoPagePath,
  DEMOS_PATH,
  FOUNDATIONS_CONTENT,
  isWebsiteCategory,
  type MenuArea,
  PAGE_FRAME_COMPONENTS,
  PLANNED_PAGES,
  RELEASES_PATH,
  SITE_PATHS,
  VISUAL_CATEGORIES,
  visualCategoryPath,
  WEBSITE_BLOCKS,
  WEBSITE_INDEX_CATEGORIES,
  WEBSITE_INDEX_LABEL,
  WEBSITE_INDEX_LEAD,
  WEBSITE_INDEXES,
  type WebsiteIndex,
  websiteIndexPath
} from './areas.ts'
import { FOUNDATIONS } from './foundations.ts'
import type { Messages } from './i18n.ts'
import {
  PATTERN_GROUPS,
  PATTERN_HOMES,
  patternHref,
  PRODUCT_PATTERNS,
  referenceHref
} from './patterns.ts'
import type { NavIndex } from './types.ts'
import { groupLabel, titleCase } from './words.ts'

export { groupLabel, titleCase, tokenGroupTitle } from './words.ts'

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
  section: 'Website sections'
}

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? titleCase(category)
}

type ComponentScope = 'all' | 'product-ui' | 'website'

function componentGroups(index: NavIndex, scope: ComponentScope = 'all'): NavGroup[] {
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

function componentItem(item: NavIndex['components'][number]): NavItem {
  return {
    label: item.title,
    to: `/components/${item.name}`,
    ...(item.stability === 'preview' ? { preview: true } : {})
  }
}

function blockItem(index: NavIndex, id: string): NavItem[] {
  const block = index.blocks.find((item) => item.id === id)
  return block ? [{ label: block.title, to: `/blocks/${block.id}` }] : []
}

const byLabel = (a: NavItem, b: NavItem) => a.label.localeCompare(b.label)

function websiteComponents(index: NavIndex, view: WebsiteIndex): NavItem[] {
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

function websiteBlocks(index: NavIndex, view: WebsiteIndex): NavItem[] {
  return view === 'frame' || view === 'docs' ? blockItem(index, WEBSITE_BLOCKS[view]) : []
}

type AreaLabels = Messages

export type AreaCard = { title: string; to: string; text: string }

const FIXED_CARDS: Record<string, (t: AreaLabels) => Omit<AreaCard, 'to'>> = {
  '/brand': (t) => ({
    title: t.planned.brandOverview.title,
    text: t.planned.brandOverview.summary
  }),
  '/brand/logo': (t) => ({ title: t.logo, text: t.brandLead }),
  ...Object.fromEntries(
    ASSET_KINDS.map((kind) => [
      assetKindPath(kind),
      () => ({ title: ASSET_KIND_COPY[kind].title, text: ASSET_KIND_COPY[kind].summary })
    ])
  ),
  ...Object.fromEntries(
    VISUAL_CATEGORIES.map(({ id, title, summary }) => [
      visualCategoryPath(id),
      () => ({ title, text: summary })
    ])
  ),
  '/brand/voice-and-tone': (t) => ({
    title: t.planned.contentVoice.title,
    text: t.planned.contentVoice.summary
  }),
  '/product-ui': (t) => ({ title: t.getStarted, text: t.productUiIntro }),
  [DEMOS_PATH]: (t) => ({
    title: t.planned.productUiDemos.title,
    text: t.planned.productUiDemos.summary
  }),
  [RELEASES_PATH]: (t) => ({
    title: t.planned.releases.title,
    text: t.planned.releases.summary
  }),
  '/components': (t) => ({ title: t.components, text: '' }),
  '/blocks': (t) => ({ title: t.blocks, text: '' }),
  '/patterns': (t) => ({ title: t.patterns, text: t.patternsLead }),
  '/marketing/website': (t) => ({ title: t.buildingWebsite, text: t.websiteIntro }),
  '/ai': (t) => ({ title: t.overview, text: t.aiPageSummary })
}

export type Crumb = { label: string; href?: string }

const WEBSITE_HOME = '/marketing/website'

const marketingCrumbs = (t: AreaLabels): Crumb[] => [
  { label: t.areaMarketing, href: areaHome('marketing') }
]

const assetsCrumb = (t: AreaLabels): Crumb => ({
  label: t.assets,
  href: assetKindPath(ASSET_KINDS[0])
})

export function componentCrumbs(t: AreaLabels, category: string, title = ''): Crumb[] {
  if (category === 'scenes')
    return [
      ...marketingCrumbs(t),
      assetsCrumb(t),
      { label: ASSET_KIND_COPY.scenes.title, href: assetKindPath('scenes') },
      ...(title ? [{ label: title }] : [])
    ]
  return [{ label: t.components, href: '/components' }, { label: categoryLabel(category) }]
}

export const websiteIndexCrumbs = (t: AreaLabels, title: string): Crumb[] => [
  ...marketingCrumbs(t),
  { label: t.marketingWebsite, href: WEBSITE_HOME },
  { label: title }
]

const withoutSelf = (trail: Crumb[], path: string): Crumb[] =>
  trail.filter((crumb, at) => at === trail.length - 1 || crumb.href !== path)

export function assetCrumbs(t: AreaLabels, kind: AssetKind | null, category = ''): Crumb[] {
  const trail = [...marketingCrumbs(t), assetsCrumb(t)]
  if (!kind) return trail
  const kindTitle = ASSET_KIND_COPY[kind].title
  if (!category) return withoutSelf([...trail, { label: kindTitle }], assetKindPath(kind))
  return [...trail, { label: kindTitle, href: assetKindPath(kind) }, { label: category }]
}

export function areaPageCrumbs(t: AreaLabels, page: AreaPage, title: string): Crumb[] {
  const area = { label: t[AREA_LABEL[page.area]], href: areaHome(page.area) }
  const website = page.path.startsWith(`${WEBSITE_HOME}/`)
    ? [{ label: t.marketingWebsite, href: WEBSITE_HOME }]
    : []
  const trail = withoutSelf([area, ...website, { label: title }], page.path)
  return trail.length > 1 ? trail : []
}

function areaCard(t: AreaLabels, to: string): AreaCard {
  const fixed = FIXED_CARDS[to]
  if (fixed) {
    const { title, text } = fixed(t)
    return { title, to, text }
  }
  const planned = PLANNED_PAGES.find((page) => page.path === to)
  if (planned)
    return { title: t.planned[planned.key].title, to, text: t.planned[planned.key].summary }
  const view = WEBSITE_INDEXES.find((name) => websiteIndexPath(name) === to)
  if (view) return { title: t[WEBSITE_INDEX_LABEL[view]], to, text: t[WEBSITE_INDEX_LEAD[view]] }
  const page = AREA_PAGES.find((item) => item.path === to)
  if (page?.copy)
    return { title: t.planned[page.copy].title, to, text: t.planned[page.copy].summary }
  return { title: page?.title ?? to, to, text: page?.summary ?? '' }
}

export const areaCards = (t: AreaLabels, area: MenuArea): AreaCard[] =>
  AREA_MENUS[area].map((to) => areaCard(t, to))

export const siteCards = (t: AreaLabels): AreaCard[] => SITE_PATHS.map((to) => areaCard(t, to))

const UNLISTED_IN_SEARCH = new Set([
  ...PLANNED_PAGES.map((page) => page.path),
  ...AREA_PAGES.filter((page) => page.team).map((page) => page.path)
])

export const searchableCards = (t: AreaLabels, area: MenuArea): AreaCard[] =>
  [
    ...AREA_MENUS[area],
    ...(area === 'marketing' ? VISUAL_CATEGORIES.map(({ id }) => visualCategoryPath(id)) : [])
  ]
    .filter((path) => !UNLISTED_IN_SEARCH.has(path))
    .map((path) => areaCard(t, path))

export const searchableDemos = (t: AreaLabels, nav: Nav): AreaCard[] =>
  nav.demoGroups(t).flatMap((group) =>
    group.items.map((item) => ({
      title: item.label,
      to: item.to,
      text: `${t.planned.productUiDemos.title}: ${group.label}`
    }))
  )

export function areaGroups(t: AreaLabels, area: MenuArea): NavGroup[] {
  return AREA_SECTIONS[area].map((section) => ({
    label: t[section.label ?? AREA_LABEL[area]],
    items: section.paths.map((to) => ({ label: areaCard(t, to).title, to }))
  }))
}

const AREA_NAV_LABEL: Record<
  AreaId,
  'areaBrand' | 'foundations' | 'areaProductUi' | 'areaMarketing' | 'forAi'
> = {
  brand: 'areaBrand',
  foundations: 'foundations',
  'product-ui': 'areaProductUi',
  marketing: 'areaMarketing',
  ai: 'forAi'
}

export function startGroups(t: AreaLabels): NavGroup[] {
  return [
    {
      label: t.start,
      items: [
        { label: t.homeNav, to: '/' },
        ...AREAS.map((area) => ({ label: t[AREA_NAV_LABEL[area.id]], to: area.to })),
        ...siteCards(t).map(({ title, to }) => ({ label: title, to }))
      ]
    }
  ]
}

function blockGroups(index: NavIndex): NavGroup[] {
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

const DEMO_GROUPS = [
  { surface: 'app', label: 'demosConsole' },
  { surface: 'site', label: 'demosSite' },
  { surface: 'docs', label: 'demosDocs' }
] as const

function demoGroups(index: NavIndex, t: AreaLabels): NavGroup[] {
  return DEMO_GROUPS.map(({ surface, label }) => ({
    label: t[label],
    items: index.demos
      .filter((flow) => flow.surface === surface)
      .map((flow) => ({
        label: flow.title,
        to: flow.guide ? demoPagePath(flow.name) : demoCardPath(flow.name)
      }))
  })).filter((group) => group.items.length > 0)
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
        ...pages.slice(at),
        ...FOUNDATIONS_CONTENT.map((to) => ({ label: areaCard(t, to).title, to }))
      ]
    }
  ]
}

export function patternGroups(labels: Record<string, string>): NavGroup[] {
  const groups = PATTERN_GROUPS.map((group) => ({
    label: labels[group] ?? titleCase(group),
    items: PRODUCT_PATTERNS.filter((page) => page.group === group).flatMap((page) => [
      ...(page.slug in PATTERN_HOMES ? [] : [{ label: page.title, to: patternHref(page.slug) }]),
      ...page.references.map((reference) => ({
        label: reference.title,
        to: referenceHref(page.slug, reference.slug)
      }))
    ])
  }))
  return groups.filter((group) => group.items.length > 0)
}

export type Nav = {
  componentGroups: (scope?: ComponentScope) => NavGroup[]
  websiteComponents: (view: WebsiteIndex) => NavItem[]
  websiteBlocks: (view: WebsiteIndex) => NavItem[]
  blockGroups: () => NavGroup[]
  demoGroups: (t: AreaLabels) => NavGroup[]
}

export const createNav = (index: NavIndex): Nav => ({
  componentGroups: (scope) => componentGroups(index, scope),
  websiteComponents: (view) => websiteComponents(index, view),
  websiteBlocks: (view) => websiteBlocks(index, view),
  blockGroups: () => blockGroups(index),
  demoGroups: (t) => demoGroups(index, t)
})
