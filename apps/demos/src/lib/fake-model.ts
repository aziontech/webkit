import {
  chat,
  chatParamsFromRequestBody,
  type ModelMessage,
  type StreamChunk,
  toolDefinition
} from '@tanstack/ai'
import { FakeTextAdapter } from '@tanstack/ai/testing'
import { stream } from '@tanstack/ai-vue'

type ChatOptions = Parameters<typeof chat>[0]

type ChatParams = Awaited<ReturnType<typeof chatParamsFromRequestBody>>

export const textOf = (message: ModelMessage | undefined): string =>
  typeof message?.content === 'string'
    ? message.content
    : (message?.content ?? []).map((part) => (part.type === 'text' ? part.content : '')).join('')

export const lastQuestion = (messages: ModelMessage[]): string =>
  textOf([...messages].reverse().find((message) => message.role === 'user'))

export const toolNameOf = (messages: ModelMessage[], callId: string | undefined): string =>
  messages.flatMap((message) => message.toolCalls ?? []).find((call) => call.id === callId)
    ?.function.name ?? ''

const ARGS_PIECE = 64

const ARGS_PACE_MS = 50

export class StreamingArgsModel extends FakeTextAdapter<'fake-model'> {
  override async *chatStream(options: Parameters<FakeTextAdapter<'fake-model'>['chatStream']>[0]) {
    for await (const chunk of super.chatStream(options)) {
      if (chunk.type !== 'TOOL_CALL_ARGS' || chunk.delta.length <= ARGS_PIECE * 3) {
        yield chunk
        continue
      }
      for (let at = 0; at < chunk.delta.length; at += ARGS_PIECE) {
        await new Promise((resolve) => setTimeout(resolve, ARGS_PACE_MS))
        yield { ...chunk, delta: chunk.delta.slice(at, at + ARGS_PIECE) }
      }
    }
  }
}

export class StructuredModel extends FakeTextAdapter<'fake-model'> {
  supportsCombinedToolsAndSchema = () => true
}

export interface RenderUiOptions {
  description: string
  title?: boolean
  metadata?: Record<string, unknown>
}

export function renderUiTool({ description, title = false, metadata }: RenderUiOptions) {
  return toolDefinition({
    name: 'render_ui',
    description,
    inputSchema: {
      type: 'object',
      properties: {
        tree: { type: 'array', items: { type: 'object' } },
        ...(title ? { title: { type: 'string' } } : {})
      },
      required: ['tree']
    },
    ...(metadata ? { metadata } : {})
  })
}

export function fakeConnection(run: (params: ChatParams) => AsyncIterable<StreamChunk>) {
  return stream(async function* (_messages, _data, _signal, input) {
    yield* run(await chatParamsFromRequestBody(input))
  })
}

export function chatOptionsOf(params: ChatParams): Pick<
  ChatOptions,
  'messages' | 'threadId' | 'runId' | 'parentRunId'
> & {
  resume?: ChatParams['resume']
} {
  return {
    messages: params.messages,
    threadId: params.threadId,
    runId: params.runId,
    parentRunId: params.parentRunId,
    ...(params.resume ? { resume: params.resume } : {})
  }
}
