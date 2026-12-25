import type { Highlighted } from './types'

const PAGES = '../../../demos/src/pages/'

const loaders = import.meta.glob<string>('../../../demos/src/pages/**/*.vue', {
  query: '?raw',
  import: 'default'
})

export async function loadDemoSources(files: string[]): Promise<Record<string, Highlighted>> {
  const loaded = await Promise.all(
    files.map(async (file) => {
      const code = await loaders[`${PAGES}${file}`]?.()
      return code ? [[file, { code }] as const] : []
    })
  )
  return Object.fromEntries(loaded.flat())
}
