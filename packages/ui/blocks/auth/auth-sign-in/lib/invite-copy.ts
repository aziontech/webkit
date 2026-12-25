import en from '../messages/en.json'
import es from '../messages/es.json'
import ptBR from '../messages/pt-BR.json'
import { pickLocaleCopy } from './sign-in-copy'

export type InviteCopy = typeof en.invite

const COPY: Record<string, InviteCopy> = {
  en: en.invite,
  'pt-BR': ptBR.invite,
  es: es.invite
}

export const resolveInviteCopy = (tag: string): InviteCopy => pickLocaleCopy(COPY, tag, en.invite)
