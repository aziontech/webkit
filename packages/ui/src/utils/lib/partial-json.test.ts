import { describe, expect, it } from 'vitest'

import { parsePartialJson } from './partial-json'

describe('parsePartialJson', () => {
  it('parses complete JSON like JSON.parse', () => {
    const value = { a: [1, -2.5, 3e2, true, false, null], b: 'x\\n"y"\\u00e9', c: {} }
    expect(parsePartialJson(JSON.stringify(value))).toEqual(value)
    expect(parsePartialJson(' [ ] ')).toEqual([])
  })

  it('keeps what arrived of a value cut short', () => {
    expect(parsePartialJson('{"title":"Cache hi')).toEqual({ title: 'Cache hi' })
    expect(parsePartialJson('{"a":1,"b":[1,2')).toEqual({ a: 1, b: [1, 2] })
    expect(parsePartialJson('{"a":1,')).toEqual({ a: 1 })
    expect(parsePartialJson('[{"a":{"b":"c"}},{')).toEqual([{ a: { b: 'c' } }, {}])
  })

  it('drops a key, literal, number or escape that is not complete yet', () => {
    expect(parsePartialJson('{"a":1,"b"')).toEqual({ a: 1 })
    expect(parsePartialJson('{"a":1,"b":')).toEqual({ a: 1 })
    expect(parsePartialJson('{"a":tr')).toEqual({})
    expect(parsePartialJson('{"a":-')).toEqual({})
    expect(parsePartialJson('{"a":1.')).toEqual({})
    expect(parsePartialJson('{"a":1e')).toEqual({})
    expect(parsePartialJson('{"a":"x\\')).toEqual({ a: 'x' })
    expect(parsePartialJson('{"a":"x\\u00')).toEqual({ a: 'x' })
    expect(parsePartialJson('{"a":12')).toEqual({ a: 12 })
  })

  it('returns undefined for empty or malformed input', () => {
    expect(parsePartialJson('')).toBeUndefined()
    expect(parsePartialJson('  ')).toBeUndefined()
    expect(parsePartialJson('tr')).toBeUndefined()
    expect(parsePartialJson('{a:1}')).toBeUndefined()
    expect(parsePartialJson('{"a" 1}')).toBeUndefined()
    expect(parsePartialJson('[1 2]')).toBeUndefined()
    expect(parsePartialJson('{"a":"\\q"}')).toBeUndefined()
    expect(parsePartialJson('{"a":1} x')).toBeUndefined()
    expect(parsePartialJson('nope')).toBeUndefined()
  })
})
