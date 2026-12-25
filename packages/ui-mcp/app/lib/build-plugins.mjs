import { readFileSync } from 'node:fs'

const SCENE_MODULES = /[\\/]src[\\/]assets[\\/](scene-registry|content-scenes)\.ts$/
const ENTRY = /(\n\s+)([A-Za-z]\w*):\s*(\(\)\s*=>\s*import\([^)]*\)|contentScene\('\w+'\))/g
const UNAVAILABLE =
  "const unavailable = () => Promise.reject(new Error('Not in the generative catalog.'))\n"

export function readGenerativeCatalog(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function catalogOnly(names) {
  const keep = new Set(names)
  return {
    name: 'azion-ui-mcp-app:catalog-only',
    enforce: 'pre',
    transform(code, id) {
      if (!SCENE_MODULES.test(id)) return null
      let dropped = 0
      const next = code.replace(ENTRY, (match, space, key) => {
        if (keep.has(key)) return match
        dropped++
        return `${space}${key}: unavailable`
      })
      if (!dropped) return null
      return { code: `${UNAVAILABLE}${next}`, map: null }
    }
  }
}

const escapeScript = (code) => code.replace(/<\/(script)/gi, '<\\/$1')
const escapeStyle = (code) => code.replace(/<\/(style)/gi, '<\\/$1')

export function singleFile(fileName) {
  return {
    name: 'azion-ui-mcp-app:single-file',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const html = Object.values(bundle).find(
        (item) => item.type === 'asset' && item.fileName.endsWith('.html')
      )
      if (!html) throw new Error('The MCP App build produced no HTML.')
      let page = String(html.source)
      for (const item of Object.values(bundle)) {
        if (item.type === 'chunk') {
          const tag = new RegExp(`<script[^>]*src="[^"]*${item.fileName}"[^>]*></script>`)
          if (!tag.test(page)) throw new Error(`${item.fileName} is not referenced by the page.`)
          page = page.replace(
            tag,
            () => `<script type="module">${escapeScript(item.code)}</script>`
          )
          delete bundle[item.fileName]
        } else if (item.fileName.endsWith('.css')) {
          const tag = new RegExp(`<link[^>]*href="[^"]*${item.fileName}"[^>]*>`)
          if (!tag.test(page)) throw new Error(`${item.fileName} is not referenced by the page.`)
          page = page.replace(tag, () => `<style>${escapeStyle(String(item.source))}</style>`)
          delete bundle[item.fileName]
        }
      }
      const left = Object.keys(bundle).filter((name) => name !== html.fileName)
      if (left.length)
        throw new Error(`The MCP App must be one file; also emitted: ${left.join(', ')}`)
      html.source = page
      html.fileName = fileName
    }
  }
}
