import { fileURLToPath } from 'node:url'

import azionUi from '@aziontech/ui/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

const KATEX_CSS = /[\\/]katex[\\/]dist[\\/]katex(?:\.min)?\.css$/
const LEGACY_FONT_SOURCE =
  /,\s*url\(\s*["']?[^)"']+\.(?:woff|ttf)["']?\s*\)\s*format\(\s*["'](?:woff|truetype)["']\s*\)/g

const woff2Fonts: Plugin = {
  name: 'demos-woff2-fonts',
  enforce: 'pre',
  transform(code, id) {
    if (!KATEX_CSS.test(id.split('?')[0])) return null
    return { code: code.replace(LEGACY_FONT_SOURCE, ''), map: null }
  }
}

export default defineConfig({
  base: process.env.DEMOS_BASE ?? '/',
  plugins: [
    woff2Fonts,
    azionUi(),
    vue({ template: { transformAssetUrls: { includeAbsolute: false } } }),
    tailwindcss()
  ],
  resolve: {
    alias: [
      {
        find: /^tailwindcss$/,
        replacement: fileURLToPath(new URL('./node_modules/tailwindcss/index.css', import.meta.url))
      }
    ]
  },
  optimizeDeps: {
    include: ['vue', 'vue-router']
  },
  build: {
    chunkSizeWarningLimit: 2000
  }
})
