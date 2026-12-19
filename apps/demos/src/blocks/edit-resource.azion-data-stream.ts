import type { DataStreamRecord } from './edit-resource.use-data-stream'

/** One input of an API v6 data stream: where its records come from. The names inside an entry are not pinned yet; the form's own names stand in. */
export type AzionDataStreamInput = Pick<
  DataStreamRecord,
  'source' | 'scope' | 'workloads' | 'sampling' | 'samplingRate'
>

/** One transform of an API v6 data stream: the template that shapes each record. */
export type AzionDataStreamTransform = Pick<
  DataStreamRecord,
  'template' | 'templateName' | 'dataSet'
>

/** One output of an API v6 data stream, discriminated by its connector type. */
export type AzionDataStreamOutput =
  | ({ type: 'standard' } & Pick<
      DataStreamRecord,
      'url' | 'payloadFormat' | 'lineSeparator' | 'headers'
    >)
  | ({ type: 'kafka' } & Pick<DataStreamRecord, 'bootstrapServers' | 'topic'>)
  | ({ type: 's3' } & Pick<DataStreamRecord, 'bucket' | 'region' | 'accessKey' | 'secretKey'>)
  | ({ type: 'analytics' } & Pick<DataStreamRecord, 'analyticsUrl' | 'apiKey'>)

/** An API v6 data stream: three lists instead of the form's one flat record. */
export interface AzionDataStream {
  /** Stream name. */
  name: string
  /** Whether the stream collects records. */
  active: boolean
  /** Where the records come from. */
  inputs: AzionDataStreamInput[]
  /** How each record is shaped. */
  transform: AzionDataStreamTransform[]
  /** Where the records go. */
  outputs: AzionDataStreamOutput[]
}

const blankRecord = (): DataStreamRecord => ({
  name: '',
  active: false,
  source: '',
  scope: 'all',
  workloads: '',
  sampling: false,
  samplingRate: 0,
  template: '',
  templateName: '',
  dataSet: '',
  connector: '',
  url: '',
  payloadFormat: '',
  lineSeparator: '',
  headers: [],
  bootstrapServers: '',
  topic: '',
  bucket: '',
  region: '',
  accessKey: '',
  secretKey: '',
  analyticsUrl: '',
  apiKey: ''
})

const outputOf = (record: DataStreamRecord): AzionDataStreamOutput | null => {
  switch (record.connector) {
    case 'standard':
      return {
        type: 'standard',
        url: record.url,
        payloadFormat: record.payloadFormat,
        lineSeparator: record.lineSeparator,
        headers: record.headers.map((header) => ({ ...header }))
      }
    case 'kafka':
      return { type: 'kafka', bootstrapServers: record.bootstrapServers, topic: record.topic }
    case 's3':
      return {
        type: 's3',
        bucket: record.bucket,
        region: record.region,
        accessKey: record.accessKey,
        secretKey: record.secretKey
      }
    case 'analytics':
      return { type: 'analytics', analyticsUrl: record.analyticsUrl, apiKey: record.apiKey }
    default:
      return null
  }
}

export const toDataStreamRecord = (stream: AzionDataStream): DataStreamRecord => {
  const [input] = stream.inputs
  const [transform] = stream.transform
  const [output] = stream.outputs
  const { type, ...destination } = output ?? { type: '' }
  return {
    ...blankRecord(),
    name: stream.name,
    active: stream.active,
    ...input,
    ...transform,
    ...destination,
    connector: type
  }
}

export const toAzionDataStream = (
  record: DataStreamRecord,
  saved?: AzionDataStream
): AzionDataStream => {
  const output = outputOf(record)
  return {
    name: record.name,
    active: record.active,
    inputs: [
      {
        source: record.source,
        scope: record.scope,
        workloads: record.scope === 'filtered' ? record.workloads : '',
        sampling: record.scope === 'all' && record.sampling,
        samplingRate: record.samplingRate
      },
      ...(saved?.inputs.slice(1) ?? [])
    ],
    transform: [
      {
        template: record.template,
        templateName: record.template === 'custom' ? record.templateName : '',
        dataSet: record.template === 'custom' ? record.dataSet : ''
      },
      ...(saved?.transform.slice(1) ?? [])
    ],
    outputs: [...(output ? [output] : []), ...(saved?.outputs.slice(1) ?? [])]
  }
}
