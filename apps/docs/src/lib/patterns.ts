import data from '../../../../skills/patterns.json' with { type: 'json' }

export type PatternGroup =
  | 'screens'
  | 'forms'
  | 'data'
  | 'feedback'
  | 'navigation'
  | 'content'
  | 'ai'
  | 'azion'

export type PatternReference = {
  slug: string
  title: string
  summary: string
  markdown: string
}

export type PatternPage = {
  slug: string
  title: string
  summary: string
  group: PatternGroup
  markdown: string
  references: PatternReference[]
}

type ReferenceSource = { slug: string; file: string; title: string; summary: string }

export const PATTERN_GROUPS = data.groups as PatternGroup[]

export const PATTERNS: PatternPage[] = data.patterns.map((page) => ({
  slug: page.slug,
  title: page.title,
  summary: page.summary,
  group: page.group as PatternGroup,
  markdown: `skills/${page.skill}/SKILL.md`,
  references: ((page as { references?: ReferenceSource[] }).references ?? []).map((reference) => ({
    slug: reference.slug,
    title: reference.title,
    summary: reference.summary,
    markdown: `skills/${page.skill}/${reference.file}`
  }))
}))

export const PATTERN_HOMES: Record<string, string> = {
  'site-pages': '/marketing/website',
  microcopy: '/brand/interface-text'
}

export const patternHref = (slug: string) => PATTERN_HOMES[slug] ?? `/patterns/${slug}`

export const referenceHref = (slug: string, reference: string) => `/patterns/${slug}/${reference}`

export const PATTERN_REFERENCES = PATTERNS.flatMap((page) =>
  page.references.map((reference) => ({
    ...reference,
    pattern: page,
    path: referenceHref(page.slug, reference.slug)
  }))
)

export const findPattern = (slug: unknown, reference?: unknown) => {
  const page = PATTERNS.find((item) => item.slug === slug)
  if (!page || !reference) return { page, reference: undefined }
  const found = page.references.find((item) => item.slug === reference)
  return found ? { page, reference: found } : { page: undefined, reference: undefined }
}

export const PRODUCT_PATTERNS = PATTERNS.filter((page) => page.slug !== 'site-pages')

export const PATTERN_SLUGS = PATTERNS.filter((page) => !(page.slug in PATTERN_HOMES)).map(
  (page) => page.slug
)

export const MOVED_FROM_FOUNDATIONS = ['azion-api', 'query-explorer', 'in-product-help', 'api-data']
