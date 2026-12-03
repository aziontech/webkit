import { chat, chatParamsFromRequestBody, type ModelMessage, toolDefinition } from '@tanstack/ai'
import { type FakeResponse, type FakeResponseStep, fakeText } from '@tanstack/ai/testing'
import { stream } from '@tanstack/ai-vue'

import { answerFor, asksForMetrics } from './assistant'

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

export const getMetrics = toolDefinition({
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

export interface AssistantMetrics {
  requests: number
  requestsTrend: number[]
  cacheHitRatio: number
  cacheHitRatioTrend: number[]
  errorRate: number
  errorRateTrend: number[]
  latency: number
  latencyTrend: number[]
}

export const sampleMetrics: AssistantMetrics = {
  requests: 182400,
  requestsTrend: [2810, 2960, 3020, 2940, 3110, 3240, 3180, 3050],
  cacheHitRatio: 94.2,
  cacheHitRatioTrend: [93.1, 93.4, 93.8, 93.6, 94.0, 94.1, 94.3, 94.2],
  errorRate: 0.3,
  errorRateTrend: [0.4, 0.3, 0.3, 0.4, 0.3, 0.2, 0.3, 0.3],
  latency: 38,
  latencyTrend: [41, 40, 39, 42, 38, 37, 39, 38]
}

export const getMetricsClient = getMetrics.client(
  () =>
    new Promise<AssistantMetrics>((resolve) => {
      setTimeout(() => resolve(sampleMetrics), 900)
    })
)

const deployWorkloadServer = deployWorkload.server(async () => ({
  status: 'live',
  build: 'b-4821'
}))

const textOf = (message: ModelMessage | undefined): string =>
  typeof message?.content === 'string'
    ? message.content
    : (message?.content ?? []).map((part) => (part.type === 'text' ? part.content : '')).join('')

const toolNameOf = (messages: ModelMessage[], callId: string | undefined): string =>
  messages.flatMap((message) => message.toolCalls ?? []).find((call) => call.id === callId)
    ?.function.name ?? ''

const reply: FakeResponseStep = ({ request }): FakeResponse => {
  const last = request.messages[request.messages.length - 1]
  if (last?.role === 'tool' && toolNameOf(request.messages, last.toolCallId) === 'get_metrics') {
    return { text: answerFor('metrics').content }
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
  const question = textOf(
    [...request.messages].reverse().find((message) => message.role === 'user')
  )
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

const model = fakeText({ tokensPerSecond: 120 })

export const assistantConnection = stream(async function* (_messages, _data, _signal, input) {
  model.setResponses([reply, reply, reply])
  const params = await chatParamsFromRequestBody(input)
  yield* chat({
    adapter: model,
    messages: params.messages,
    threadId: params.threadId,
    runId: params.runId,
    parentRunId: params.parentRunId,
    ...(params.resume ? { resume: params.resume } : {}),
    tools: [deployWorkloadServer, getMetrics]
  })
})

export const assistantTools = {
  get_metrics: {
    title: 'Reading the traffic of shop.example.com'
  },
  deploy_workload: {
    title: 'Deploying storefront to production',
    question: 'Allow `deploy_workload` on production?',
    description:
      'Deploys build `b-4821` of storefront to production. The current version stays available for rollback.',
    approveLabel: 'Deploy'
  }
}
