import type { Plugin } from 'vite'

const LEGACY_FONT_SOURCE =
  /,\s*url\(\s*["']?[^)"']+\.(?:woff|ttf)["']?\s*\)\s*format\(\s*["'](?:woff|truetype)["']\s*\)/g

export function woff2Only(css: string): string {
  return css.replace(LEGACY_FONT_SOURCE, '')
}

export function woff2FontsPlugin(
  test: RegExp = /[\\/]katex[\\/]dist[\\/]katex(?:\.min)?\.css$/
): Plugin {
  return {
    name: 'docs-woff2-fonts',
    enforce: 'pre',
    transform(code, id) {
      if (!test.test(id.split('?')[0])) return null
      return { code: woff2Only(code), map: null }
    }
  }
}
