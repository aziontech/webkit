import { type ColorMode, useColorMode } from '@aziontech/ui/use-color-mode'
import { reactive, shallowRef, watch } from 'vue'

type Catalog = (typeof import('@aziontech/ui/locales/pt-BR'))['ptBR']

export type Theme = ColorMode
export type Direction = 'ltr' | 'rtl'

export const LOCALES = [
  { value: 'en', label: 'English' },
  { value: 'pt-BR', label: 'Português (Brasil)' }
]

const colorMode = useColorMode()

export const resolvedTheme = colorMode.resolved

export const settings = reactive({
  get theme(): Theme {
    return colorMode.mode.value
  },
  set theme(value: Theme) {
    colorMode.setMode(value)
  },
  locale: 'en',
  dir: 'ltr' as Direction,
  shortcuts: true,
  agentSetup: true,
  reduceMotion: Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
})

export const catalogs = shallowRef<Record<string, Catalog>>({})

export async function loadCatalog(locale: string) {
  if (locale !== 'pt-BR' || catalogs.value[locale]) return
  const { ptBR } = await import('@aziontech/ui/locales/pt-BR')
  catalogs.value = { ...catalogs.value, [locale]: ptBR }
}

const KEY = 'azion-ui-demos:'

export function readSetting(name: string): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY + name) ?? null
  } catch {
    return null
  }
}

export function writeSetting(name: string, value: string) {
  try {
    globalThis.localStorage?.setItem(KEY + name, value)
  } catch {}
}

function apply() {
  const root = globalThis.document?.documentElement
  if (!root) return
  root.lang = settings.locale
  if (settings.reduceMotion) root.dataset.motion = 'reduce'
  else delete root.dataset.motion
}

export function restoreSettings() {
  const params = new URLSearchParams(globalThis.location?.search ?? '')
  const theme = params.get('theme')
  const locale = params.get('lang') ?? readSetting('locale')
  const dir = params.get('dir') ?? readSetting('dir')
  const shortcuts = params.get('shortcuts') ?? readSetting('shortcuts')
  const motion = params.get('motion') ?? readSetting('motion')
  const agentSetup = readSetting('agent-setup')
  if (theme === 'dark' || theme === 'light' || theme === 'system') colorMode.setMode(theme)
  if (locale && LOCALES.some((option) => option.value === locale)) settings.locale = locale
  if (dir === 'ltr' || dir === 'rtl') settings.dir = dir
  if (shortcuts === 'on' || shortcuts === 'off') settings.shortcuts = shortcuts === 'on'
  if (motion === 'reduce' || motion === 'full') settings.reduceMotion = motion === 'reduce'
  if (agentSetup === 'off') settings.agentSetup = false
  apply()
  watch(
    () => ({
      locale: settings.locale,
      dir: settings.dir,
      shortcuts: settings.shortcuts,
      agentSetup: settings.agentSetup,
      reduceMotion: settings.reduceMotion
    }),
    (value) => {
      writeSetting('locale', value.locale)
      writeSetting('dir', value.dir)
      writeSetting('shortcuts', value.shortcuts ? 'on' : 'off')
      writeSetting('motion', value.reduceMotion ? 'reduce' : 'full')
      writeSetting('agent-setup', value.agentSetup ? 'on' : 'off')
      loadCatalog(value.locale)
      apply()
    }
  )
}
