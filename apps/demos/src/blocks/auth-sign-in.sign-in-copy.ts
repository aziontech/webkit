import en from './auth-sign-in.en.json'
import es from './auth-sign-in.es.json'
import ptBR from './auth-sign-in.pt-BR.json'

export type SignInCopy = typeof en.signIn

const COPY: Record<string, SignInCopy> = {
  en: en.signIn,
  'pt-BR': ptBR.signIn,
  es: es.signIn
}

const languageOf = (tag: string) => tag.toLowerCase().split(/[-_]/)[0]

export const pickLocaleCopy = <T>(copies: Record<string, T>, tag: string, fallback: T): T => {
  const keys = Object.keys(copies)
  const key =
    keys.find((name) => name.toLowerCase() === tag.toLowerCase()) ??
    keys.find((name) => languageOf(name) === languageOf(tag))
  return (key === undefined ? undefined : copies[key]) ?? fallback
}

export const resolveSignInCopy = (tag: string): SignInCopy => pickLocaleCopy(COPY, tag, en.signIn)

export const fillCopy = (template: string, values: object) =>
  Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, () => String(value)),
    template
  )
