import { describe, expect, it } from 'vitest'

import { chatThread, savedAnswer } from '../../../../../apps/demos/src/lib/copilot-chats'
import { runSql } from '../../../../../apps/demos/src/lib/sql-engine'

const query = (sql: string) => {
  const result = runSql(sql)
  if (result.type !== 'rows') throw new Error(JSON.stringify(result))
  return result
}

const JOIN = 'FROM orders JOIN customers ON orders.customer_id = customers.id'

describe('demos: SQL editor', () => {
  it('keeps both ids of a join', () => {
    const plain = query('SELECT id, customer_id FROM orders ORDER BY id')
    const all = query(`SELECT * ${JOIN} ORDER BY orders.id`)
    expect(new Set(all.columns).size).toBe(all.columns.length)
    expect(all.columns).toEqual(expect.arrayContaining(['orders.id', 'customers.id']))
    expect(all.rows.map((row) => [row['orders.id'], row['customers.id']])).toEqual(
      plain.rows.map((row) => [row.id, row.customer_id])
    )
    const picked = query(`SELECT orders.id, customers.id ${JOIN} ORDER BY id`)
    expect(picked.columns).toEqual(['orders.id', 'customers.id'])
    expect(picked.rows).toEqual(
      all.rows.map((row) => ({
        'orders.id': row['orders.id'],
        'customers.id': row['customers.id'],
        __k: row.__k
      }))
    )
  })

  it('names an aggregate of a qualified column in full', () => {
    const { columns } = query(
      `SELECT customers.name, COUNT(orders.id) ${JOIN} GROUP BY customers.name`
    )
    expect(columns).toEqual(['name', 'COUNT(orders.id)'])
  })

  it('numbers a repeated column or alias', () => {
    expect(query('SELECT id, id, total AS id FROM orders').columns).toEqual(['id', 'id_2', 'id_3'])
  })

  it('answers NULL for an aggregate over no rows', () => {
    const result = query('SELECT MAX(total), COUNT(*), id FROM orders WHERE id = 0')
    expect(result.rows).toEqual([{ 'MAX(total)': null, 'COUNT(*)': 0, id: null, __k: 1 }])
    expect(query('SELECT NULL').rows).toEqual([{ NULL: null, __k: 1 }])
    expect(runSql('SELECT MAX(total), nope FROM orders WHERE id = 0').type).toBe('error')
  })
})

describe('demos: saved Agent chats', () => {
  it.each(['h4', 'h5', 'h10'])('cites no purge source under chat %s', (id) => {
    const answer = chatThread(id).at(-1)
    expect(savedAnswer(answer?.id ?? '')).toEqual({ sources: [], followUps: [] })
  })

  it('keeps the sources of the long chat and leaves a live answer to the assistant', () => {
    const last = chatThread('h1').at(-1)
    expect(savedAnswer(last?.id ?? '')?.sources).toEqual(last?.metadata?.sources)
    expect(savedAnswer('live-message')).toBeUndefined()
  })
})
