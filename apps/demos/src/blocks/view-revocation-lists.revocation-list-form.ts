import { derToPem, type PemInvalid, type PemRevocationList } from '@aziontech/ui/utils/pem'

import type { RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
import { daysUntil } from './view-revocation-lists.revocation-status'
import type { RevocationList } from './view-revocation-lists.vue'

export type RevocationListFormErrors = Partial<Record<'name' | 'pem', string>>

export interface RevocationListFormInput {
  name: string
  pem: string
  parsed: PemRevocationList | PemInvalid | null
  replacing: RevocationList | null
  takenNames: string[]
  now: number
  formatDate: (date: Date) => string
  copy: RevocationListsCopy
}

const nameError = ({ name, replacing, takenNames, copy }: RevocationListFormInput) => {
  if (replacing) return ''
  const trimmed = name.trim()
  if (!trimmed) return copy.nameRequired
  const taken = takenNames.some((other) => other.toLowerCase() === trimmed.toLowerCase())
  return taken ? copy.nameTaken : ''
}

const pemError = (input: RevocationListFormInput) => {
  const { pem, parsed, replacing, now, formatDate, copy } = input
  if (!pem.trim()) return copy.pemRequired
  if (!parsed || parsed.invalid) return copy.pemInvalid
  if (parsed.nextUpdate && daysUntil(parsed.nextUpdate, now) < 0)
    return copy.pemExpired(
      formatDate(parsed.nextUpdate),
      parsed.issuer || copy.theCertificateAuthority
    )
  if (!replacing) return ''
  if (parsed.issuer !== replacing.issuer)
    return copy.pemOtherIssuer(parsed.issuer || copy.anUnnamedAuthority, replacing.issuer)
  if (parsed.lastUpdate.getTime() < replacing.lastUpdate.getTime())
    return copy.pemOlder(formatDate(replacing.lastUpdate), replacing.issuer)
  return ''
}

export const revocationListErrors = (input: RevocationListFormInput): RevocationListFormErrors => {
  const errors: RevocationListFormErrors = {}
  const name = nameError(input)
  const pem = pemError(input)
  if (name) errors.name = name
  if (pem) errors.pem = pem
  return errors
}

export const readRevocationListFile = async (file: File) => {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const text = new TextDecoder().decode(bytes)
  return text.includes('-----BEGIN') ? text : derToPem(bytes, 'X509 CRL')
}
