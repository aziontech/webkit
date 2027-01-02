import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import { es } from '../../locales/es'
import { ptBR } from '../../locales/pt-BR'
import { createMessageHelpers, intlLocale, useTranslate } from '../use-translate'
import {
  BUILT_IN_CATALOGS,
  directionOf,
  en,
  mergeMessages,
  type MessageKey,
  pickCatalog,
  provideLocale,
  useLocale
} from './index'

const ALL = { ...BUILT_IN_CATALOGS, 'pt-BR': ptBR, es }

function probe(setupParent?: () => void) {
  let helpers: ReturnType<typeof useLocale> | null = null
  const Child = defineComponent({
    setup() {
      helpers = useLocale(en)
      return () => h('span')
    }
  })
  const Parent = defineComponent({
    setup() {
      setupParent?.()
      return () => h(Child)
    }
  })
  render(Parent)
  return helpers as unknown as ReturnType<typeof useLocale>
}

const useDevice = (languages: string[]) => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(languages[0] ?? '')
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useLocale', () => {
  describe('device locale', () => {
    it('renders en-US until mount, then formats for the device', async () => {
      useDevice(['pt-BR'])
      const seen: string[] = []
      let helpers: ReturnType<typeof useLocale> | null = null
      const view = render(
        defineComponent({
          setup() {
            helpers = useLocale(en)
            seen.push(helpers.locale.value)
            return () => h('p', helpers!.formatNumber(1200))
          }
        })
      )
      await nextTick()
      const l = helpers as unknown as ReturnType<typeof useLocale>
      expect(seen).toEqual(['en-US'])
      expect(l.locale.value).toBe('pt-BR')
      expect(view.container.textContent).toBe('1.200')
      expect(l.formatDate(new Date(2026, 10, 15), { dateStyle: 'short' })).toBe('15/11/2026')
      expect(l.t('pagination.next')).toBe('Next page')
      expect(l.dir.value).toBe('ltr')
    })

    it('reads the device again when a component mounts', async () => {
      useDevice(['en-US'])
      const l = probe()
      expect(l.formatNumber(1200.5)).toBe('1,200.5')
      useDevice(['de-DE'])
      probe()
      await nextTick()
      expect(l.locale.value).toBe('de-DE')
      expect(l.formatNumber(1200.5)).toBe('1.200,5')
    })

    it('falls back to en-US for a missing or invalid device tag', () => {
      useDevice(['not a tag'])
      expect(probe().locale.value).toBe('en-US')
      useDevice([])
      expect(probe().locale.value).toBe('en-US')
    })

    it('an explicit provider locale wins over the device', () => {
      useDevice(['pt-BR'])
      const l = probe(() => provideLocale({ locale: 'es', catalogs: ALL }))
      expect(l.locale.value).toBe('es')
    })

    it('a provider with no locale follows the device and picks its registered catalog', async () => {
      useDevice(['pt-BR'])
      const l = probe(() => provideLocale({ locale: '', catalogs: ALL }))
      await nextTick()
      expect(l.locale.value).toBe('pt-BR')
      expect(l.t('pagination.next')).toBe('Próxima página')
    })

    it('keeps English text left to right on a right-to-left device with no catalog for it', async () => {
      useDevice(['ar-EG'])
      const l = probe(() => provideLocale({ locale: '', catalogs: ALL }))
      await nextTick()
      expect(l.locale.value).toBe('ar-EG')
      expect(l.dir.value).toBe('ltr')
    })
  })

  describe('without a provider', () => {
    it('follows the device locale (pinned to en-US in this suite) with English text, left to right', () => {
      const l = probe()
      expect(l.locale.value).toBe('en-US')
      expect(l.dir.value).toBe('ltr')
      expect(l.t('pagination.next')).toBe('Next page')
      expect(l.t('dialog.close')).toBe('Close')
    })

    it('fills {name} placeholders and formats numeric params', () => {
      const l = probe()
      expect(l.t('pagination.info', { start: 1, end: 10, total: 1200 })).toBe(
        'Showing 1 to 10 of 1,200 entries'
      )
      expect(l.t('chip.removeNamed', { label: 'prod' })).toBe('Remove prod')
    })

    it('picks a plural form by count', () => {
      const l = probe()
      expect(l.t('logViewer.lines', { count: 1 })).toBe('1 line')
      expect(l.t('logViewer.lines', { count: 4 })).toBe('4 lines')
      expect(l.plural(0, { zero: 'none', one: 'one', other: 'many' })).toBe('none')
    })

    it('reads only the fallback it is given', () => {
      let bare: ReturnType<typeof useLocale> | null = null
      render(
        defineComponent({
          setup() {
            bare = useLocale({ dialog: en.dialog })
            return () => h('span')
          }
        })
      )
      const l = bare as unknown as ReturnType<typeof useLocale>
      expect(l.t('dialog.close')).toBe('Close')
      expect(l.t('pagination.next')).toBe('pagination.next')
    })

    it('returns the key itself for an unknown key', () => {
      const l = probe()
      expect(l.t('nope.missing' as MessageKey)).toBe('nope.missing')
    })

    it('formats with Intl in English', () => {
      const l = probe()
      expect(l.formatNumber(1234.5)).toBe('1,234.5')
      expect(l.formatList(['a', 'b'])).toBe('a and b')
      expect(l.formatRelativeTime(2, 'hour')).toBe('in 2 hours')
      expect(l.formatRelativeTime(new Date(Date.now() - 3 * 86_400_000))).toBe('3 days ago')
      expect(l.formatFileSize(0)).toBe('0 B')
      expect(l.formatFileSize(389)).toBe('389 B')
      expect(l.formatFileSize(1536)).toBe('1.5 kB')
      expect(l.formatFileSize(5 * 1024 * 1024)).toBe('5 MB')
      expect(l.formatDate(new Date(2026, 5, 1), { month: 'short', day: 'numeric' })).toBe('Jun 1')
    })
  })

  describe('under provideLocale', () => {
    it('reads the provided catalog and direction', () => {
      const l = probe(() =>
        provideLocale({ locale: 'ar', catalogs: BUILT_IN_CATALOGS, dir: 'auto' })
      )
      expect(l.dir.value).toBe('rtl')
      expect(l.t('dialog.close')).toBe('Close')
    })

    it('counts relative times from the provided now, and from the real clock without one', () => {
      const NOW = Date.UTC(2026, 10, 10, 12)
      const fixed = probe(() => provideLocale({ locale: 'en', catalogs: ALL, now: NOW }))
      expect(fixed.formatRelativeTime(new Date(NOW - 3 * 86_400_000))).toBe('3 days ago')
      const iso = probe(() =>
        provideLocale({ locale: 'en', catalogs: ALL, now: new Date(NOW).toISOString() })
      )
      expect(iso.formatRelativeTime(new Date(NOW + 2 * 3_600_000))).toBe('in 2 hours')
      const unparseable = probe(() => provideLocale({ locale: 'en', catalogs: ALL, now: 'soon' }))
      expect(unparseable.formatRelativeTime(new Date(Date.now() - 3 * 86_400_000))).toBe(
        '3 days ago'
      )
    })

    it.each([
      [-59.7 * 1000, '1 minute ago'],
      [-59.7 * 60_000, '1 hour ago'],
      [59.7 * 60_000, 'in 1 hour'],
      [-23.2 * 3_600_000, '23 hours ago'],
      [-23.7 * 3_600_000, 'yesterday'],
      [23.7 * 3_600_000, 'tomorrow'],
      [-6.7 * 86_400_000, 'last week'],
      [-30.8 * 86_400_000, 'last month']
    ])('rounds %d ms to the next unit instead of a full count of the smaller', (offset, text) => {
      const NOW = Date.UTC(2026, 10, 10, 12)
      const l = probe(() => provideLocale({ locale: 'en', catalogs: ALL, now: NOW }))
      expect(l.formatRelativeTime(new Date(NOW + offset))).toBe(text)
    })

    it('reads Portuguese for pt-BR', () => {
      const l = probe(() => provideLocale({ locale: 'pt-BR', catalogs: ALL }))
      expect(l.t('dialog.close')).toBe('Fechar')
      expect(l.t('wizard.stepOf', { step: 2, total: 4 })).toBe('Etapa 2 de 4')
      const range = { start: 1, end: 10, total: 48 }
      expect(l.t('pagination.info', range)).toBe('Mostrando 1 a 10 de 48 registros')
    })

    it('ships only English built in: an unregistered es falls back to English with one dev warning', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        expect(Object.keys(BUILT_IN_CATALOGS)).toEqual(['en'])
        const l = probe(() => provideLocale({ locale: 'es-AR', catalogs: BUILT_IN_CATALOGS }))
        expect(l.t('dialog.close')).toBe('Close')
        probe(() => provideLocale({ locale: 'es-AR', catalogs: BUILT_IN_CATALOGS }))
        expect(warn).toHaveBeenCalledTimes(1)
        expect(String(warn.mock.calls[0]?.[0])).toContain('@aziontech/ui/locales/es')
      } finally {
        warn.mockRestore()
      }
    })

    it('does not warn for a locale Azion UI ships no catalog for', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const l = probe(() => provideLocale({ locale: 'ja', catalogs: BUILT_IN_CATALOGS }))
        expect(l.t('dialog.close')).toBe('Close')
        expect(warn).not.toHaveBeenCalled()
      } finally {
        warn.mockRestore()
      }
    })
  })

  describe('helpers', () => {
    it('directionOf: ar, he, fa, ur are right to left', () => {
      expect(directionOf('ar-EG')).toBe('rtl')
      expect(directionOf('he')).toBe('rtl')
      expect(directionOf('fa-IR')).toBe('rtl')
      expect(directionOf('ur')).toBe('rtl')
      expect(directionOf('pt-BR')).toBe('ltr')
      expect(directionOf('en')).toBe('ltr')
    })

    it('pickCatalog: exact tag, then language, then English', () => {
      expect(pickCatalog('pt-BR', ALL)).toBe(ptBR)
      expect(pickCatalog('pt-pt', ALL)).toBe(ptBR)
      expect(pickCatalog('en-GB', ALL)).toBe(en)
      const enGB = { ...en }
      expect(pickCatalog('en-GB', { 'en-CA': ptBR, ...ALL, 'en-GB': enGB })).toBe(enGB)
      expect(pickCatalog('en-AU', { 'en-GB': enGB, ...ALL })).toBe(en)
      expect(pickCatalog('de', ALL)).toBe(en)
    })

    it('mergeMessages deep-merges one group without mutating the base', () => {
      const merged = mergeMessages(ptBR, { pagination: { next: 'Seguinte' } })
      expect(merged.pagination.next).toBe('Seguinte')
      expect(merged.pagination.previous).toBe('Página anterior')
      expect(ptBR.pagination.next).toBe('Próxima página')
    })
  })

  describe('useTranslate', () => {
    function lean(setupParent?: () => void) {
      let helpers: ReturnType<typeof useTranslate> | null = null
      let full: ReturnType<typeof useLocale> | null = null
      const Child = defineComponent({
        setup() {
          helpers = useTranslate(en)
          full = useLocale(en)
          return () => h('span')
        }
      })
      render(
        defineComponent({
          setup() {
            setupParent?.()
            return () => h(Child)
          }
        })
      )
      return {
        l: helpers as unknown as ReturnType<typeof useTranslate>,
        full: full as unknown as ReturnType<typeof useLocale>
      }
    }

    it('reads, fills, formats and pluralizes like useLocale', () => {
      const { l, full } = lean()
      expect(l.locale.value).toBe('en-US')
      expect(l.dir.value).toBe('ltr')
      const cases: [MessageKey, Record<string, string | number>?][] = [
        ['pagination.next'],
        ['pagination.info', { start: 1, end: 10, total: 1200 }],
        ['chip.removeNamed', { label: 'prod' }],
        ['logViewer.lines', { count: 1 }],
        ['logViewer.lines', { count: 4 }],
        ['nope.missing' as MessageKey]
      ]
      for (const [key, params] of cases) expect(l.t(key, params)).toBe(full.t(key, params))
      expect(l.t('pagination.info', { start: 1, end: 10, total: 1200 })).toBe(
        'Showing 1 to 10 of 1,200 entries'
      )
    })

    it('follows the provider', () => {
      const { l } = lean(() => provideLocale({ locale: 'pt-BR', catalogs: ALL }))
      expect(l.locale.value).toBe('pt-BR')
      expect(l.t('wizard.stepOf', { step: 2, total: 4 })).toBe('Etapa 2 de 4')
    })
  })
})

describe('intlLocale — the same digits on the server and in every engine', () => {
  it('pins Latin digits unless the tag picks a numbering system', () => {
    expect(intlLocale('ar')).toBe('ar-u-nu-latn')
    expect(intlLocale('pt-BR')).toBe('pt-BR-u-nu-latn')
    expect(intlLocale('ar-u-ca-islamic')).toBe('ar-u-nu-latn-ca-islamic')
    expect(intlLocale('ar-u-nu-arab')).toBe('ar-u-nu-arab')
    expect(intlLocale('ar-u-ca-islamic-nu-arab')).toBe('ar-u-ca-islamic-nu-arab')
  })

  it('formats an Arabic page with Latin digits, as Node renders it', () => {
    const { formatNumber } = createMessageHelpers(
      () => 'ar',
      () => ({})
    )
    expect(formatNumber(48)).toBe('48')
    expect(new Intl.NumberFormat(intlLocale('ar-u-nu-arab')).format(48)).toBe('٤٨')
  })
})
