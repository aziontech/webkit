import type { ConfigProviderProps } from '@aziontech/ui/config-provider'
import { shallowReactive } from 'vue'

type Catalog = NonNullable<ConfigProviderProps['catalogs']>[string]

const LOADERS: Record<string, () => Promise<Catalog>> = {
  'pt-BR': () =>
    Promise.all([
      import('@aziontech/ui/locales/pt-BR'),
      import('@aziontech/ui/locales/pt-BR/console-mockup')
    ]).then(([base, consoleMockup]) => ({ ...base.ptBR, ...consoleMockup.consoleMockupPtBR })),
  es: () =>
    Promise.all([
      import('@aziontech/ui/locales/es'),
      import('@aziontech/ui/locales/es/console-mockup')
    ]).then(([base, consoleMockup]) => ({ ...base.es, ...consoleMockup.consoleMockupEs }))
}

export const azionUiCatalogs = shallowReactive<Record<string, Catalog>>({})

export async function loadAzionUiCatalog(locale: string): Promise<void> {
  const load = LOADERS[locale]
  if (!load || azionUiCatalogs[locale]) return
  azionUiCatalogs[locale] = await load()
}
