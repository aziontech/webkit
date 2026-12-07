import { describe, expect, it, vi } from 'vitest'

import { downloadCsv, splitCsvLine, toCsv } from './csv'

describe('utils/csv', () => {
  it('splits a CSV line, keeping quoted commas and escaped quotes', () => {
    expect(splitCsvLine('1, "kim, j@example.com" ,"say ""hi""",')).toEqual([
      '1',
      'kim, j@example.com',
      'say "hi"',
      ''
    ])
  })

  it('reads back the fields toCsv writes', () => {
    const csv = toCsv({
      columns: [
        { id: 'name', header: 'Name' },
        { id: 'note', header: 'Note' }
      ],
      rows: [{ name: 'Acme, Inc.', note: 'a "quote"' }]
    })
    expect(splitCsvLine(csv.split('\r\n')[1])).toEqual(['Acme, Inc.', 'a "quote"'])
  })

  it('neutralises a text field a spreadsheet would run as a formula, and keeps numbers', () => {
    const csv = toCsv({
      columns: [{ id: 'value', header: 'Value' }],
      rows: [
        { value: '=HYPERLINK("https://evil.example","x")' },
        { value: '+SUM(A1)' },
        { value: '-2+3' },
        { value: '@SUM(A1)' },
        { value: '\tcmd' },
        { value: -12.5 },
        { value: '-12.5' },
        { value: 'plain' }
      ]
    })
    expect(csv.split('\r\n').slice(1)).toEqual([
      '"\'=HYPERLINK(""https://evil.example"",""x"")"',
      '"\'+SUM(A1)"',
      '"\'-2+3"',
      '"\'@SUM(A1)"',
      '"\'\tcmd"',
      '-12.5',
      '-12.5',
      'plain'
    ])
  })

  it('writes a UTF-8 byte order mark before the content', async () => {
    let blob: Blob | null = null
    const create = vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => {
      blob = value as Blob
      return 'blob:test'
    })
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    downloadCsv('names.csv', 'Name\r\nJosé')
    const bytes = new Uint8Array(await (blob as unknown as Blob).arrayBuffer())
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])
    create.mockRestore()
    revoke.mockRestore()
    click.mockRestore()
  })
})
