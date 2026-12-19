import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

import { planSources, writeSources } from '../../ui/src/cli/css-sources.js'
import { catalogOnly, readGenerativeCatalog, singleFile } from './lib/build-plugins.mjs'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const uiDir = here('../node_modules/@aziontech/ui')
const catalog = readGenerativeCatalog(`${uiDir}/catalog/generative.json`)
const entries = Object.values(catalog.components)

writeSources(
  planSources(here('.'), {
    file: 'azion-ui.sources.css',
    azionUiDir: uiDir,
    subpaths: [...new Set(['skeleton', ...entries.map((entry) => entry.name)])]
  })
)

export default defineConfig({
  root: here('.'),
  base: './',
  logLevel: 'warn',
  plugins: [
    catalogOnly(Object.keys(catalog.components)),
    vue({ template: { transformAssetUrls: { includeAbsolute: false } } }),
    tailwindcss(),
    singleFile('generative-view.html')
  ],
  resolve: {
    alias: [
      {
        find: /^tailwindcss$/,
        replacement: here('../node_modules/tailwindcss/index.css')
      }
    ]
  },
  build: {
    outDir: here('../dist'),
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    modulePreload: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      output: { codeSplitting: false }
    }
  }
})
