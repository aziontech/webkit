import { derToPem, type PemInvalid, type PemRevocationList } from '@aziontech/ui/utils/pem'

import type { RevocationList } from '../view-revocation-lists.vue'
import { daysUntil } from './revocation-status'

export type RevocationListFormErrors = Partial<Record<'name' | 'pem', string>>

export interface RevocationListFormInput {
  name: string
  pem: string
  parsed: PemRevocationList | PemInvalid | null
  replacing: RevocationList | null
  takenNames: string[]
  now: number
  formatDate: (date: Date) => string
}

const PEM_HINT =
  'This is not a certificate revocation list. A PEM list starts with -----BEGIN X509 CRL----- and ends with -----END X509 CRL-----.'

const nameError = ({ name, replacing, takenNames }: RevocationListFormInput) => {
  if (replacing) return ''
  const trimmed = name.trim()
  if (!trimmed) return 'Name is required.'
  const taken = takenNames.some((other) => other.toLowerCase() === trimmed.toLowerCase())
  return taken ? 'A revocation list with this name already exists.' : ''
}

const pemError = (input: RevocationListFormInput) => {
  const { pem, parsed, replacing, now, formatDate } = input
  if (!pem.trim()) return 'Paste or upload the revocation list.'
  if (!parsed || parsed.invalid) return PEM_HINT
  if (parsed.nextUpdate && daysUntil(parsed.nextUpdate, now) < 0)
    return `This list expired on ${formatDate(parsed.nextUpdate)}. Download the latest list from ${parsed.issuer || 'the certificate authority'} and upload it.`
  if (!replacing) return ''
  if (parsed.issuer !== replacing.issuer)
    return `This list is issued by ${parsed.issuer || 'an unnamed authority'}, not ${replacing.issuer}. Upload a list from ${replacing.issuer}, or create a new revocation list.`
  if (parsed.lastUpdate.getTime() < replacing.lastUpdate.getTime())
    return `This list is older than the one in use, published on ${formatDate(replacing.lastUpdate)}. Upload the latest list from ${replacing.issuer}.`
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
