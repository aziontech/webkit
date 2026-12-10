interface DerNode {
  tag: number
  start: number
  end: number
}

export interface ParsedCertificate {
  invalid?: undefined
  subject: string
  issuer: string
  notBefore: Date
  notAfter: Date
  chain: number
}

export interface InvalidCertificate {
  invalid: true
  subject?: undefined
  notAfter?: undefined
}

const byteAt = (bytes: Uint8Array, index: number) => {
  const value = bytes[index]
  if (value === undefined) throw new Error('malformed')
  return value
}
const nodeAt = (list: DerNode[], index: number) => {
  const node = list[index]
  if (!node) throw new Error('malformed')
  return node
}
const readTlv = (bytes: Uint8Array, offset: number): DerNode => {
  let length = byteAt(bytes, offset + 1)
  let head = 2
  if (length & 0x80) {
    const size = length & 0x7f
    length = 0
    for (let i = 0; i < size; i += 1) length = length * 256 + byteAt(bytes, offset + 2 + i)
    head += size
  }
  return { tag: byteAt(bytes, offset), start: offset + head, end: offset + head + length }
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
const commonName = (bytes: Uint8Array, name: DerNode) => {
  for (const set of childrenOf(bytes, name)) {
    for (const pair of childrenOf(bytes, set)) {
      const parts = childrenOf(bytes, pair)
      const oid = nodeAt(parts, 0)
      const id = Array.from(bytes.slice(oid.start, oid.end)).join('.')
      if (id === '85.4.3') return text(bytes, nodeAt(parts, 1))
    }
  }
  return ''
}
const time = (bytes: Uint8Array, node: DerNode) => {
  const raw = text(bytes, node)
  const full = node.tag === 0x17 ? `${Number(raw.slice(0, 2)) < 50 ? '20' : '19'}${raw}` : raw
  const [y = 0, mo = 0, d = 0, h = 0, mi = 0, s = 0] = [0, 4, 6, 8, 10, 12].map((at, i) =>
    Number(full.slice(at, i === 0 ? 4 : at + 2))
  )
  return new Date(Date.UTC(y, mo - 1, d, h, mi, s))
}
const PEM_BLOCK = /-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/g
export const parseCertificates = (pem: string): ParsedCertificate | InvalidCertificate | null => {
  const blocks = [...pem.matchAll(PEM_BLOCK)]
  const first = blocks[0]
  if (!first) return null
  try {
    const binary = atob((first[1] ?? '').replace(/\s+/g, ''))
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    const tbs = nodeAt(childrenOf(bytes, readTlv(bytes, 0)), 0)
    const fields = childrenOf(bytes, tbs)
    const at = nodeAt(fields, 0).tag === 0xa0 ? 1 : 0
    const issuer = nodeAt(fields, at + 2)
    const validity = childrenOf(bytes, nodeAt(fields, at + 3))
    const notBefore = nodeAt(validity, 0)
    const notAfter = nodeAt(validity, 1)
    const subject = nodeAt(fields, at + 4)
    return {
      subject: commonName(bytes, subject),
      issuer: commonName(bytes, issuer),
      notBefore: time(bytes, notBefore),
      notAfter: time(bytes, notAfter),
      chain: blocks.length
    }
  } catch {
    return { invalid: true }
  }
}
