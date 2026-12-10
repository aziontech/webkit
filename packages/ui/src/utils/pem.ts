interface DerNode {
  tag: number
  start: number
  end: number
}

/** What a PEM certificate says about itself, read in the browser. */
export interface PemCertificate {
  invalid?: undefined
  /** The common name of the subject. */
  subject: string
  /** The common name of the issuer. */
  issuer: string
  /** Start of the validity period. */
  notBefore: Date
  /** End of the validity period. */
  notAfter: Date
  /** How many certificates the pasted chain holds. */
  chain: number
}

/** One certificate a revocation list revokes. */
export interface PemRevokedCertificate {
  /** The serial number in uppercase hexadecimal, without separators. */
  serialNumber: string
  /** When the issuer revoked it. */
  revokedAt: Date
  /** The RFC 5280 reason code, or null when the entry gives none. */
  reason: number | null
}

/** What a PEM certificate revocation list says about itself, read in the browser. */
export interface PemRevocationList {
  invalid?: undefined
  /** The common name of the issuing certificate authority. */
  issuer: string
  /** When the issuer published this list. */
  lastUpdate: Date
  /** When the issuer publishes the next list, or null when the list names no date. */
  nextUpdate: Date | null
  /** The CRL number in hexadecimal, or an empty string when the list has none. */
  number: string
  /** The certificates the list revokes. */
  revoked: PemRevokedCertificate[]
}

/** A PEM block that is present but cannot be read. */
export interface PemInvalid {
  invalid: true
}

const TIME_TAGS = new Set([0x17, 0x18])
const OID_COMMON_NAME = '85.4.3'
const OID_REASON_CODE = '85.29.21'
const OID_CRL_NUMBER = '85.29.20'

const readTlv = (bytes: Uint8Array, offset: number): DerNode => {
  let length = bytes[offset + 1]
  let head = 2
  if (length & 0x80) {
    const size = length & 0x7f
    length = 0
    for (let i = 0; i < size; i += 1) length = length * 256 + bytes[offset + 2 + i]
    head += size
  }
  const node = { tag: bytes[offset], start: offset + head, end: offset + head + length }
  if (node.end > bytes.length) throw new Error('malformed')
  return node
}

const childrenOf = (bytes: Uint8Array, node: DerNode) => {
  const list: DerNode[] = []
  for (let offset = node.start; offset < node.end;) {
    const child = readTlv(bytes, offset)
    if (child.end > node.end || child.end <= offset) throw new Error('malformed')
    list.push(child)
    offset = child.end
  }
  return list
}

const text = (bytes: Uint8Array, node: DerNode) =>
  new TextDecoder().decode(bytes.slice(node.start, node.end))

const oidOf = (bytes: Uint8Array, node: DerNode) =>
  Array.from(bytes.slice(node.start, node.end)).join('.')

const hexOf = (bytes: Uint8Array, node: DerNode) => {
  const raw = Array.from(bytes.slice(node.start, node.end))
  const trimmed = raw.length > 1 && raw[0] === 0 ? raw.slice(1) : raw
  return trimmed.map((byte) => byte.toString(16).padStart(2, '0').toUpperCase()).join('')
}

const commonName = (bytes: Uint8Array, name: DerNode) => {
  for (const set of childrenOf(bytes, name)) {
    for (const pair of childrenOf(bytes, set)) {
      const [oid, value] = childrenOf(bytes, pair)
      if (oidOf(bytes, oid) === OID_COMMON_NAME) return text(bytes, value)
    }
  }
  return ''
}

const time = (bytes: Uint8Array, node: DerNode) => {
  const raw = text(bytes, node)
  const full = node.tag === 0x17 ? `${Number(raw.slice(0, 2)) < 50 ? '20' : '19'}${raw}` : raw
  const [y, mo, d, h, mi, s] = [0, 4, 6, 8, 10, 12].map((at, i) =>
    Number(full.slice(at, i === 0 ? 4 : at + 2))
  )
  return new Date(Date.UTC(y, mo - 1, d, h, mi, s))
}

const extensionValue = (bytes: Uint8Array, extensions: DerNode, oid: string) => {
  for (const extension of childrenOf(bytes, extensions)) {
    const parts = childrenOf(bytes, extension)
    if (oidOf(bytes, parts[0]) !== oid) continue
    const holder = parts[parts.length - 1]
    return readTlv(bytes, holder.start)
  }
  return null
}

const pemBlocks = (pem: string, label: string) => [
  ...pem.matchAll(new RegExp(`-----BEGIN ${label}-----([\\s\\S]*?)-----END ${label}-----`, 'g'))
]

const bytesOf = (base64: string) =>
  Uint8Array.from(atob(base64.replace(/\s+/g, '')), (char) => char.charCodeAt(0))

export const derToPem = (der: Uint8Array, label: string): string => {
  let binary = ''
  der.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  const lines = btoa(binary).match(/.{1,64}/g) ?? []
  return [`-----BEGIN ${label}-----`, ...lines, `-----END ${label}-----`].join('\n')
}

export const parsePemCertificate = (pem: string): PemCertificate | PemInvalid | null => {
  const blocks = pemBlocks(pem, 'CERTIFICATE')
  if (!blocks.length) return null
  try {
    const bytes = bytesOf(blocks[0][1])
    const [tbs] = childrenOf(bytes, readTlv(bytes, 0))
    const fields = childrenOf(bytes, tbs)
    const at = fields[0].tag === 0xa0 ? 1 : 0
    const [notBefore, notAfter] = childrenOf(bytes, fields[at + 3])
    return {
      subject: commonName(bytes, fields[at + 4]),
      issuer: commonName(bytes, fields[at + 2]),
      notBefore: time(bytes, notBefore),
      notAfter: time(bytes, notAfter),
      chain: blocks.length
    }
  } catch {
    return { invalid: true }
  }
}

const revokedEntry = (bytes: Uint8Array, entry: DerNode): PemRevokedCertificate => {
  const [serial, revokedAt, extensions] = childrenOf(bytes, entry)
  const reason = extensions ? extensionValue(bytes, extensions, OID_REASON_CODE) : null
  return {
    serialNumber: hexOf(bytes, serial),
    revokedAt: time(bytes, revokedAt),
    reason: reason ? bytes[reason.start] : null
  }
}

const revocationListOf = (bytes: Uint8Array): PemRevocationList => {
  const [tbs] = childrenOf(bytes, readTlv(bytes, 0))
  const fields = childrenOf(bytes, tbs)
  let at = fields[0].tag === 0x02 ? 2 : 1
  const issuer = commonName(bytes, fields[at])
  const lastUpdate = time(bytes, fields[at + 1])
  at += 2
  const nextUpdate = fields[at] && TIME_TAGS.has(fields[at].tag) ? time(bytes, fields[at++]) : null
  const entries = fields[at]?.tag === 0x30 ? childrenOf(bytes, fields[at++]) : []
  const wrapper = fields[at]?.tag === 0xa0 ? childrenOf(bytes, fields[at])[0] : null
  const number = wrapper ? extensionValue(bytes, wrapper, OID_CRL_NUMBER) : null
  return {
    issuer,
    lastUpdate,
    nextUpdate,
    number: number ? hexOf(bytes, number) : '',
    revoked: entries.map((entry) => revokedEntry(bytes, entry))
  }
}

export const parsePemRevocationList = (pem: string): PemRevocationList | PemInvalid | null => {
  const blocks = pemBlocks(pem, 'X509 CRL')
  if (!blocks.length) return null
  try {
    return revocationListOf(bytesOf(blocks[0][1]))
  } catch {
    return { invalid: true }
  }
}
