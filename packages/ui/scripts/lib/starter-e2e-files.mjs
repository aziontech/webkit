import { ROUTED_VIEWS } from './starter-e2e.mjs'

const pascal = (kebab) => kebab.replace(/(^|-)([a-z])/g, (_, __, ch) => ch.toUpperCase())

const route = (view, from) =>
  `    { path: '/${view}', name: '${view}', component: () => import('${from}/${view}.vue') }`

export function viteRouter(from, historyBase = '') {
  return `import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(${historyBase}),
  routes: [
    { path: '/', redirect: '/${ROUTED_VIEWS[0]}' },
${ROUTED_VIEWS.map((view) => route(view, from)).join(',\n')}
  ]
})

export default router
`
}

export const VITE_APP_VUE = `<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { RouterView } from 'vue-router'
</script>

<template>
  <ConfigProvider>
    <RouterView />
  </ConfigProvider>
</template>
`

export function viteMain(routerImport) {
  return `import '@aziontech/icons'
import './azion-ui.css'

import { createApp } from 'vue'
import { ToastPlugin } from '@aziontech/ui/toast'
import App from './App.vue'
import router from '${routerImport}'

createApp(App).use(router).use(ToastPlugin).mount('#app')
`
}

export const NUXT_APP_VUE = `<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
</script>

<template>
  <ConfigProvider>
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </ConfigProvider>
</template>
`

export const NUXT_PLUGIN = `import '@aziontech/icons'
import { ToastPlugin } from '@aziontech/ui/toast'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(ToastPlugin)
})
`

export function nuxtPages(srcDir) {
  return Object.fromEntries(
    ROUTED_VIEWS.map((view) => [
      `${srcDir}/pages/${view}.vue`,
      `<script setup lang="ts">
  import ${pascal(view)} from '../views/${view}.vue'
</script>

<template>
  <${pascal(view)} />
</template>
`
    ])
  )
}

export const CREATE_VUE_ESLINT_CONFIG = `import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import azionUiPlugin from '@aziontech/ui/eslint-plugin'
import a11y from 'eslint-plugin-vuejs-accessibility'

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**']),

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  ...azionUiPlugin.configs.strict,
  {
    files: ['*.config.{js,cjs,mjs,ts,cts,mts}'],
    rules: { 'azion-ui/require-authoring-standards': 'off' }
  },
  {
    files: ['**/*.vue'],
    plugins: { 'vuejs-accessibility': a11y },
    rules: {
      'vuejs-accessibility/alt-text': 'error',
      'vuejs-accessibility/aria-props': 'error',
      'vuejs-accessibility/aria-role': 'error',
      'vuejs-accessibility/click-events-have-key-events': 'error',
      'vuejs-accessibility/no-autofocus': 'error'
    }
  },

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),
)
`
