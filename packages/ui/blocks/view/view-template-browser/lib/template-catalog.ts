import type {
  TemplateBrowserCategory,
  TemplateBrowserFramework
} from '../view-template-browser.vue'

export const CATEGORIES: { id: TemplateBrowserCategory; label: string }[] = [
  { label: 'Frameworks', id: 'frameworks' },
  { label: 'Starters', id: 'starters' },
  { label: 'Functions', id: 'functions' }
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

export const categoryLabel = (id: string): string =>
  CATEGORIES.find((category) => category.id === id)?.label ?? id
