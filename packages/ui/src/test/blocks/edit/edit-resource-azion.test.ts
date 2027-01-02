import { describe, expect, it } from 'vitest'

import {
  type AzionDataStream,
  toAzionDataStream,
  toDataStreamRecord
} from '../../../../blocks/edit/edit-resource/azion-data-stream'
import { sampleDataStream } from '../../../../blocks/edit/edit-resource/sample'

describe('edit/edit-resource azion-data-stream adapter', () => {
  it('splits the flat record into one input, one transform and one discriminated output', () => {
    const stream = toAzionDataStream(sampleDataStream)
    expect(stream.name).toBe('http-to-collector')
    expect(stream.inputs).toEqual([
      { source: 'applications', scope: 'all', workloads: '', sampling: true, samplingRate: 25 }
    ])
    expect(stream.transform).toEqual([
      { template: 'custom', templateName: 'http-compact', dataSet: sampleDataStream.dataSet }
    ])
    expect(stream.outputs).toEqual([
      {
        type: 'standard',
        url: 'https://collector.example.com/ingest',
        payloadFormat: '$dataset',
        lineSeparator: '\\n',
        headers: sampleDataStream.headers
      }
    ])
  })

  it('sends only the fields of the chosen connector, scope and template', () => {
    const stream = toAzionDataStream({
      ...sampleDataStream,
      connector: 'kafka',
      bootstrapServers: 'kafka-1.example.com:9092',
      topic: 'edge-logs',
      scope: 'filtered',
      workloads: 'acme-store',
      template: 'http-requests'
    })
    expect(stream.outputs).toEqual([
      { type: 'kafka', bootstrapServers: 'kafka-1.example.com:9092', topic: 'edge-logs' }
    ])
    expect(stream.inputs[0]).toMatchObject({
      scope: 'filtered',
      workloads: 'acme-store',
      sampling: false
    })
    expect(stream.transform[0]).toEqual({
      template: 'http-requests',
      templateName: '',
      dataSet: ''
    })
  })

  it('reads a stream back into the form record, and keeps the entries the form does not edit', () => {
    const saved: AzionDataStream = {
      ...toAzionDataStream(sampleDataStream),
      outputs: [
        ...toAzionDataStream(sampleDataStream).outputs,
        { type: 'analytics', analyticsUrl: 'https://logs.example.com/api/v2/logs', apiKey: '' }
      ]
    }
    const record = toDataStreamRecord(saved)
    expect(record.connector).toBe('standard')
    expect(record.url).toBe('https://collector.example.com/ingest')
    expect(record.analyticsUrl).toBe('')
    expect(toAzionDataStream(record, saved).outputs.map((output) => output.type)).toEqual([
      'standard',
      'analytics'
    ])
  })

  it('reads a stream with no output as a form with no connector picked', () => {
    const record = toDataStreamRecord({
      name: 'empty',
      active: false,
      inputs: [],
      transform: [],
      outputs: []
    })
    expect(record.connector).toBe('')
    expect(toAzionDataStream(record).outputs).toEqual([])
  })
})
