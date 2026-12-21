export type StageItem = {
  id: string
  title: string
  text: string
  src: string
  files: string[]
  address?: string
  blocks?: { href: string; title: string }[]
}

export type StageTheme = 'light' | 'dark'

export type StageWidth = 'full' | '1280' | '768' | '375'

export const stageSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
