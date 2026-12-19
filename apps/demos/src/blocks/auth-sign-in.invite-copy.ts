import en from './auth-sign-in.en.json'
import es from './auth-sign-in.es.json'
import ptBR from './auth-sign-in.pt-BR.json'

export type InviteCopy = typeof en.invite

const COPY: Record<string, InviteCopy> = {
  en: en.invite,
  'pt-BR': ptBR.invite,
  es: es.invite
}

export const resolveInviteCopy = (tag: string): InviteCopy =>
  COPY[tag] ?? COPY[tag.split('-')[0] ?? ''] ?? en.invite
