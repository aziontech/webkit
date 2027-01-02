import { describe, expect, it } from 'vitest'

import { derToPem, parsePemCertificate, parsePemRevocationList } from './pem'

const CRL = `-----BEGIN X509 CRL-----
MIIBHzCBxgIBATAKBggqhkjOPQQDAjAbMRkwFwYDVQQDDBBBY21lIFBhcnRuZXJz
IENBFw0yNjExMDgxMjAwMDBaFw0yNjEyMDgxMjAwMDBaMGkwIQICEAAXDTI2MTAx
NDA5MzAwMFowDDAKBgNVHRUEAwoBATAhAgIQARcNMjYxMDIxMTUxNTAwWjAMMAoG
A1UdFQQDCgEEMCECAhACFw0yNjExMDMwODAwMDBaMAwwCgYDVR0VBAMKAQWgDzAN
MAsGA1UdFAQEAgIQATAKBggqhkjOPQQDAgNIADBFAiEA/vkwshAFy5d3PA0g4faW
dlGE2TaMaUhKXWbW/vHouNsCIFKhhct+hPC8ydMkodlwmed0MkXK/WWu0kGhsTYK
sGD2
-----END X509 CRL-----`

const CERTIFICATE = `-----BEGIN CERTIFICATE-----
MIIBWDCB/6ADAgECAhRtlwluOZns7QggzsYXHTriWjTAfzAKBggqhkjOPQQDAjAb
MRkwFwYDVQQDDBBBY21lIFBhcnRuZXJzIENBMB4XDTI2MTIxMDA2MTEzMloXDTM2
MTIwNzA2MTEzMlowGzEZMBcGA1UEAwwQQWNtZSBQYXJ0bmVycyBDQTBZMBMGByqG
SM49AgEGCCqGSM49AwEHA0IABNGSBz6sooAN7d9RflaQpwVt+rtZ3JoRIy6aG2Ps
xuhUtEN7NNHkdXhldTXeT1YHPkGsz6WHtETy8PCozJqeEFmjITAfMB0GA1UdDgQW
BBTmOewCXme7yFy5Cg+zd3reuvbzdjAKBggqhkjOPQQDAgNIADBFAiEAjA+2P9T9
aMLaKFEN8xzLcL8zMvCFTTBl7paoDASAs2gCIDgvNWbkNSz8IXPXAcE/Po6vPEcv
zqIy72z7U+7gmC8t
-----END CERTIFICATE-----`

const bytesOf = (pem: string) =>
  Uint8Array.from(atob(pem.split('\n').slice(1, -1).join('')), (char) => char.charCodeAt(0))

describe('parsePemRevocationList', () => {
  it('reads the issuer, the dates, the CRL number and every revoked certificate', () => {
    const list = parsePemRevocationList(CRL)
    if (!list || list.invalid) throw new Error('expected a list')
    expect(list.issuer).toBe('Acme Partners CA')
    expect(list.lastUpdate.toISOString()).toBe('2026-11-08T12:00:00.000Z')
    expect(list.nextUpdate?.toISOString()).toBe('2026-12-08T12:00:00.000Z')
    expect(list.number).toBe('1001')
    expect(list.revoked).toEqual([
      { serialNumber: '1000', revokedAt: new Date(Date.UTC(2026, 9, 14, 9, 30)), reason: 1 },
      { serialNumber: '1001', revokedAt: new Date(Date.UTC(2026, 9, 21, 15, 15)), reason: 4 },
      { serialNumber: '1002', revokedAt: new Date(Date.UTC(2026, 10, 3, 8)), reason: 5 }
    ])
  })

  it('returns null with no CRL block and flags a block it cannot read', () => {
    expect(parsePemRevocationList('not a list')).toBeNull()
    expect(parsePemRevocationList(CERTIFICATE)).toBeNull()
    expect(
      parsePemRevocationList('-----BEGIN X509 CRL-----\nAAAA\n-----END X509 CRL-----')
    ).toEqual({ invalid: true })
  })
})

describe('parsePemCertificate', () => {
  it('reads the subject, the issuer, the validity and the chain length', () => {
    const certificate = parsePemCertificate(`${CERTIFICATE}\n${CERTIFICATE}`)
    if (!certificate || certificate.invalid) throw new Error('expected a certificate')
    expect(certificate.subject).toBe('Acme Partners CA')
    expect(certificate.issuer).toBe('Acme Partners CA')
    expect(certificate.notAfter.toISOString()).toBe('2036-12-07T06:11:32.000Z')
    expect(certificate.chain).toBe(2)
  })
})

describe('derToPem', () => {
  it('wraps DER bytes in a PEM block that parses back', () => {
    const pem = derToPem(bytesOf(CRL), 'X509 CRL')
    expect(pem.startsWith('-----BEGIN X509 CRL-----\n')).toBe(true)
    const list = parsePemRevocationList(pem)
    expect(list && !list.invalid && list.revoked.length).toBe(3)
  })
})
