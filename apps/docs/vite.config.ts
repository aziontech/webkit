import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

import { bundlerRuntimePlugin, chunkGraphPlugin } from './plugins/chunk-graph.ts'
import { chunkGroups } from './plugins/chunk-groups.ts'
import { writeContentSources } from './plugins/css-sources.ts'
import { demosDevServer } from './plugins/demos.ts'
import { docsPlugin } from './plugins/docs-plugin.ts'
import { fontPreloadPlugin } from './plugins/font-preload.ts'
import { woff2FontsPlugin } from './plugins/woff2-fonts.ts'

writeContentSources()

const split = chunkGroups(fileURLToPath(new URL('./src/main.ts', import.meta.url)))

const ENTRY = 'docs'

const clientOutput = {
  entryFileNames: '[name].js',
  assetFileNames: ({ names }: { names: string[] }) =>
    names.includes(`${ENTRY}.css`) ? `${ENTRY}.css` : '_app/[name]-[hash][extname]',
  codeSplitting: { groups: split.groups }
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    demosDevServer(),
    docsPlugin(),
    bundlerRuntimePlugin(),
    chunkGraphPlugin(),
    split.plugin,
    fontPreloadPlugin(),
    woff2FontsPlugin(),
    vue({ template: { transformAssetUrls: { includeAbsolute: false } } }),
    tailwindcss()
  ],
  define: {
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true'
  },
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
  ssr: {
    noExternal: ['@aziontech/ui', '@aziontech/icons', '@aziontech/theme']
  },
  build: {
    assetsDir: '_app',
    reportCompressedSize: false,
    ...(isSsrBuild
      ? { outDir: '.build/server', minify: false, cssCodeSplit: false, copyPublicDir: false }
      : {}),
    chunkSizeWarningLimit: 2000,
    modulePreload: {
      resolveDependencies: (_file, deps, { hostType }) => (hostType === 'html' ? [] : deps)
    },
    rollupOptions: {
      ...(isSsrBuild
        ? { output: { entryFileNames: '[name].mjs' } }
        : { input: { [ENTRY]: 'index.html' }, output: clientOutput }),
      experimental: {
        chunkOptimization: { mergeCommonChunks: false }
      }
    }
  }
}))
