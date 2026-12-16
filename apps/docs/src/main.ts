import { createDocsApp } from './create-app'
import { loadDocsShell } from './lib/docs-shell-loader'

export function mount() {
  if (!window.location.pathname.startsWith('/frame/')) {
    setTimeout(() => void loadDocsShell())
    setTimeout(() => void import('@aziontech/ui/utils/cn').then(({ cn }) => cn('p-0', 'p-1')))
  }

  const container = document.getElementById('app') as HTMLElement
  const { app, router } = createDocsApp(container.hasAttribute('data-server-rendered'))

  void router.isReady().then(() => app.mount(container))
}
