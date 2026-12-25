import { renderToString, type SSRContext } from 'vue/server-renderer'

import { createDocsApp } from './create-app'

export async function renderRoute(route: string) {
  const { app, head, router } = createDocsApp(true)
  await router.push(route)
  await router.isReady()
  const context: SSRContext = {}
  const body = await renderToString(app, context)
  return {
    body,
    head,
    teleports: context.teleports?.body ?? ''
  }
}
