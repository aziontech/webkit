import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

export const webpSize = (file: string) => {
  const bytes = readFileSync(file)
  assert.equal(bytes.subarray(0, 4).toString('latin1'), 'RIFF', `${file} is not a webp file`)
  assert.equal(bytes.subarray(8, 12).toString('latin1'), 'WEBP', `${file} is not a webp file`)
  const chunk = bytes.subarray(12, 16).toString('latin1')
  if (chunk === 'VP8 ') {
    return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 }
}
