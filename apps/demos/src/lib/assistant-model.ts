import { chat, toolDefinition } from '@tanstack/ai'
import type { FakeResponse, FakeResponseStep } from '@tanstack/ai/testing'

import { sampleDiagnosis, sampleDiagnosisFields, sampleMetrics } from '../blocks/ai-chat.sample'
import type { AiChatMetrics } from '../blocks/ai-chat-metrics-view.vue'
import { answerFor, asksForDiagnosis, asksForMetrics } from './assistant'
import { viewAskedFor, viewOf } from './assistant-views'
import {
  chatOptionsOf,
  fakeConnection,
  lastQuestion,
  renderUiTool,
  StreamingArgsModel,
  StructuredModel,
  toolNameOf
} from './fake-model'

export const deployWorkload = toolDefinition({
  name: 'deploy_workload',
  description: 'Deploy a build of a workload to an environment',
  needsApproval: true,
  inputSchema: {
    type: 'object',
    properties: {
      workload: { type: 'string' },
      build: { type: 'string' },
      environment: { type: 'string' }
    },
    required: ['workload', 'build', 'environment']
  }
})

const getMetrics = toolDefinition({
  name: 'get_metrics',
  description: 'Read the traffic of an application for the last hour',
  inputSchema: {
    type: 'object',
    properties: {
      application: { type: 'string' },
      domain: { type: 'string' }
    },
    required: ['application', 'domain']
  }
})

const renderUi = renderUiTool({
  description:
    'Answer with a view: a tree of Azion UI catalog components, { component, props, children, key, action }'
})

export const renderUiClient = renderUi.client(() => ({ drawn: true }))

export const purgeCache = toolDefinition({
  name: 'purge_cache',
  description: 'Purge every cached object of a workload',
  needsApproval: true,
  inputSchema: {
    type: 'object',
    properties: { workload: { type: 'string' } },
    required: ['workload']
  }
})

const purgeCacheServer = purgeCache.server(async () => ({ purged: true, objects: 18240 }))

export const getMetricsClient = getMetrics.client(
  () =>
    new Promise<AiChatMetrics>((resolve) => {
      setTimeout(() => resolve(sampleMetrics), 900)
    })
)

const deployWorkloadServer = deployWorkload.server(async () => ({
  status: 'live',
  build: 'b-4821'
}))

const diagnosisKeys = sampleDiagnosisFields.map((field) => field.key)

const diagnosisSchema = {
  type: 'object',
  properties: Object.fromEntries(diagnosisKeys.map((key) => [key, { type: 'string' }])),
  required: diagnosisKeys,
  additionalProperties: false
}

const afterTool = (name: string, content: string, question: string): FakeResponse | null => {
  if (name === 'get_metrics') return { text: answerFor('metrics').content }
  if (name === 'render_ui') return { text: viewOf(viewAskedFor(question) ?? 'cache').reply }
  if (name !== 'purge_cache') return null
  return /denied|cancel/i.test(content)
    ? { text: 'Got it, nothing was purged. The cache of acme-store stays as it is.' }
    : {
        text: 'Purged 18,240 cached objects of acme-store. The next requests go to the origin for a few minutes while the cache fills again.'
      }
}

const purgeAskedFor = (text: string): boolean =>
  /^purge the cache of acme-store$/i.test(text.trim())

const reply: FakeResponseStep = ({ request }): FakeResponse => {
  const last = request.messages[request.messages.length - 1]
  if (last?.role === 'tool') {
    const after = afterTool(
      toolNameOf(request.messages, last.toolCallId),
      JSON.stringify(last.content),
      lastQuestion(request.messages)
    )
    if (after) return after
  }
  if (last?.role === 'tool') {
    return /denied|cancel/i.test(JSON.stringify(last.content))
      ? {
          text: 'Got it, nothing was deployed. Build `b-4821` stays ready if you change your mind.'
        }
      : {
          text: 'storefront is live on production with build `b-4821`. The previous version `b-4790` stays available for rollback.'
        }
  }
  const question = lastQuestion(request.messages)
  if (purgeAskedFor(question)) {
    return {
      text: 'Purging the cache of acme-store needs your approval.',
      toolCalls: [{ name: 'purge_cache', input: { workload: 'acme-store' } }]
    }
  }
  const view = viewAskedFor(question)
  if (view) {
    const script = viewOf(view)
    return {
      thinking: script.thinking,
      text: script.text,
      toolCalls: [{ name: 'render_ui', input: { tree: script.tree } }]
    }
  }
  if (asksForDiagnosis(question)) {
    return { thinking: answerFor(question).reasoning, text: JSON.stringify(sampleDiagnosis) }
  }
  if (asksForMetrics(question)) {
    return {
      thinking: answerFor(question).reasoning,
      text: 'Reading the traffic of shop.example.com for the last hour.',
      toolCalls: [
        {
          name: 'get_metrics',
          input: { application: 'acme-store', domain: 'shop.example.com' }
        }
      ]
    }
  }
  if (/deploy/i.test(question)) {
    return {
      thinking: 'The reader wants to deploy. Build b-4821 of storefront passed its checks.',
      text: 'Build `b-4821` passed its checks 6 minutes ago. Deploying it needs your approval.',
      toolCalls: [
        {
          name: 'deploy_workload',
          input: { workload: 'storefront', build: 'b-4821', environment: 'production' }
        }
      ]
    }
  }
  const answer = answerFor(question)
  return { thinking: answer.reasoning, text: answer.content }
}

const model = new StreamingArgsModel('fake-model', { tokensPerSecond: 120 })

const structuredModel = new StructuredModel('fake-model', { tokensPerSecond: 30 })

export const assistantConnection = fakeConnection((params) => {
  model.setResponses([reply, reply, reply])
  structuredModel.setResponses([reply])
  const options = {
    ...chatOptionsOf(params),
    adapter: model,
    tools: [deployWorkloadServer, getMetrics, renderUi, purgeCacheServer]
  }
  const last = params.messages[params.messages.length - 1]
  if (last?.role === 'user' && asksForDiagnosis(JSON.stringify(last))) {
    return chat({
      ...options,
      adapter: structuredModel,
      outputSchema: diagnosisSchema,
      stream: true
    })
  }
  return chat(options)
})
