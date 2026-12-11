import { computed, reactive, ref, shallowRef, watch } from 'vue'

type Catalog = (typeof import('@aziontech/ui/locales/pt-BR'))['ptBR']

export type Theme = 'dark' | 'light' | 'system'
export type ResolvedTheme = 'dark' | 'light'
export type Direction = 'ltr' | 'rtl'

export const LOCALES = [
  { value: 'en', label: 'English' },
  { value: 'pt-BR', label: 'Português (Brasil)' }
]

export const settings = reactive({
  theme: 'system' as Theme,
  locale: 'en',
  dir: 'ltr' as Direction,
  shortcuts: true,
  reduceMotion: Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  agentSetup: true
})

export const catalogs = shallowRef<Record<string, Catalog>>({})

export async function loadCatalog(locale: string) {
  if (locale !== 'pt-BR' || catalogs.value[locale]) return
  const { ptBR } = await import('@aziontech/ui/locales/pt-BR')
  catalogs.value = { ...catalogs.value, [locale]: ptBR }
}

const darkScheme = globalThis.matchMedia?.('(prefers-color-scheme: dark)')
const systemTheme = ref<ResolvedTheme>(darkScheme?.matches ? 'dark' : 'light')
darkScheme?.addEventListener?.('change', (event) => {
  systemTheme.value = event.matches ? 'dark' : 'light'
})

export const resolvedTheme = computed<ResolvedTheme>(() =>
  settings.theme === 'system' ? systemTheme.value : settings.theme
)

const KEY = 'azion-ui-demos:'

function read(name: string): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY + name) ?? null
  } catch {
    return null
  }
}

function write(name: string, value: string) {
  try {
    globalThis.localStorage?.setItem(KEY + name, value)
  } catch {}
}

function apply() {
  const root = globalThis.document?.documentElement
  if (!root) return
  root.dataset.theme = resolvedTheme.value
  root.lang = settings.locale
  if (settings.reduceMotion) root.dataset.motion = 'reduce'
  else delete root.dataset.motion
}

export function restoreSettings() {
  const params = new URLSearchParams(globalThis.location?.search ?? '')
  const theme = params.get('theme') ?? read('theme')
  const locale = params.get('lang') ?? read('locale')
  const dir = params.get('dir') ?? read('dir')
  const shortcuts = params.get('shortcuts') ?? read('shortcuts')
  const motion = params.get('motion') ?? read('motion')
  const agentSetup = read('agent-setup')
  if (theme === 'dark' || theme === 'light' || theme === 'system') settings.theme = theme
  if (locale && LOCALES.some((option) => option.value === locale)) settings.locale = locale
  if (dir === 'ltr' || dir === 'rtl') settings.dir = dir
  if (shortcuts === 'on' || shortcuts === 'off') settings.shortcuts = shortcuts === 'on'
  if (motion === 'reduce' || motion === 'full') settings.reduceMotion = motion === 'reduce'
  if (agentSetup === 'off') settings.agentSetup = false
  apply()
  watch(
    () => ({ ...settings, resolved: resolvedTheme.value }),
    (value) => {
      write('theme', value.theme)
      write('locale', value.locale)
      write('dir', value.dir)
      write('shortcuts', value.shortcuts ? 'on' : 'off')
      write('motion', value.reduceMotion ? 'reduce' : 'full')
      write('agent-setup', value.agentSetup ? 'on' : 'off')
      loadCatalog(value.locale)
      apply()
    }
  )
}
