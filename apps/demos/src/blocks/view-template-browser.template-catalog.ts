import type { TemplateBrowserCopy } from './view-template-browser.template-browser-copy'
import type {
  TemplateBrowserCategory,
  TemplateBrowserFramework
} from './view-template-browser.vue'

export const categoriesOf = (
  copy: TemplateBrowserCopy
): { id: TemplateBrowserCategory; label: string }[] => [
  { label: copy.categoryFrameworks, id: 'frameworks' },
  { label: copy.categoryStarters, id: 'starters' },
  { label: copy.categoryFunctions, id: 'functions' }
]

export const FRAMEWORKS: Record<TemplateBrowserFramework, string> = {
  next: 'Next.js',
  astro: 'Astro',
  nuxt: 'Nuxt',
  angular: 'Angular',
  hugo: 'Hugo',
  vite: 'Vite',
  hono: 'Hono',
  javascript: 'JavaScript'
}

export const MARKS: Partial<Record<TemplateBrowserFramework, string>> = {
  next: '[[data-theme=dark]_&]:invert'
}

export const categoryLabel = (copy: TemplateBrowserCopy, id: string): string =>
  categoriesOf(copy).find((category) => category.id === id)?.label ?? id
