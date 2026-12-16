import en from './auth-sign-in.en.json'
import es from './auth-sign-in.es.json'
import ptBR from './auth-sign-in.pt-BR.json'

export type SignInCopy = typeof en.signIn

const COPY: Record<string, SignInCopy> = {
  en: en.signIn,
  'pt-BR': ptBR.signIn,
  es: es.signIn
}

export const resolveSignInCopy = (tag: string): SignInCopy =>
  COPY[tag] ?? COPY[tag.split('-')[0] ?? ''] ?? en.signIn

export const fillCopy = (template: string, values: object) =>
  Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, () => String(value)),
    template
  )
