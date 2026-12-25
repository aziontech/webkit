import type { consoleMockup, consoleMockupShell } from '../locales/console-mockup/en'
import type { en } from '../locales/en'

/** One message per CLDR plural category; `other` is required, the rest are optional. */
export interface PluralMessage {
  zero?: string
  one?: string
  two?: string
  few?: string
  many?: string
  other: string
}

type PluralCategory = keyof PluralMessage

type IsPlural<T> = T extends { other: string }
  ? Exclude<keyof T, PluralCategory> extends never
    ? true
    : false
  : false

type Widen<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : IsPlural<T[K]> extends true
      ? string | PluralMessage
      : Widen<T[K]>
}

/** Catalog groups a page registers per locale beside the built-in catalog; their English is built into the components that read them. */
export interface OptInMessages {
  /** `ConsoleMockupShell` frame copy, from `@aziontech/ui/locales/<locale>/console-mockup`. */
  consoleMockupShell?: Widen<typeof consoleMockupShell>
  /** Console mockup widget copy, from `@aziontech/ui/locales/<locale>/console-mockup`. */
  consoleMockup?: Widen<typeof consoleMockup>
}

/** The shape every locale catalog implements: the keys of the English catalog, plus the opt-in groups it registers. */
export type Messages = Widen<typeof en> & OptInMessages

/** A partial catalog, deep-merged over a built-in locale by `ConfigProvider`. */
export type PartialMessages = {
  [G in keyof Messages]?: Partial<Messages[G]>
}

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : string extends T[K]
      ? `${P}${K}`
      : Leaves<T[K], `${P}${K}.`>
}[keyof T & string]

/** A dotted catalog key, e.g. `pagination.previous`. */
export type MessageKey = Leaves<Required<Messages>>

/** Values substituted into `{name}` placeholders; numbers are formatted for the locale. */
export type MessageParams = Record<string, string | number>

/** Text direction of the provider's subtree. */
export type Direction = 'ltr' | 'rtl'
