import type { InvocationsCopy } from './detail-invocations.invocations-copy'
import type { InvocationsFunction, InvocationsInvocation } from './detail-invocations.vue'
import type { InvocationPathNode } from './detail-invocations-invocation-request-path.vue'

type PathState = Pick<InvocationPathNode, 'label' | 'severity' | 'spanId'>

const functionState = (copy: InvocationsCopy, run: InvocationsInvocation): PathState => {
  if (run.status === 'Failed')
    return { label: copy.stateFailed, severity: 'danger', spanId: 'root' }
  if (run.status === 'Running')
    return { label: copy.stateRunning, severity: 'warning', spanId: 'root' }
  return { label: copy.stateActive, severity: 'success', spanId: 'root' }
}

const originState = (copy: InvocationsCopy, run: InvocationsInvocation): PathState => {
  const span = run.spans.find((entry) => entry.id === 'origin')
  if (!span) return { label: copy.notReached, severity: 'neutral', spanId: '' }
  if (span.status === 'error')
    return { label: copy.stateTimedOut, severity: 'danger', spanId: 'origin' }
  if (span.status === 'running')
    return { label: copy.stateWaiting, severity: 'warning', spanId: 'origin' }
  return { label: copy.stateAnswered, severity: 'success', spanId: 'origin' }
}

const routeNodes = (
  copy: InvocationsCopy,
  fn: InvocationsFunction,
  run: InvocationsInvocation
): InvocationPathNode[] => [
  {
    key: 'service',
    eyebrow: copy.nodeService,
    icon: 'az az-globe',
    title: fn.service,
    label: copy.stateLive,
    severity: 'success',
    spanId: '',
    fields: [
      { label: copy.fieldAddress, value: fn.serviceAddress },
      { label: copy.fieldLocation, value: run.location }
    ]
  },
  {
    key: 'resource',
    eyebrow: copy.nodeResource,
    icon: 'az az-box',
    title: fn.resource,
    label: copy.stateActive,
    severity: 'success',
    spanId: '',
    fields: [
      { label: copy.fieldMatchedRule, value: fn.rule },
      { label: copy.fieldPhase, value: fn.phase }
    ]
  }
]

export const invocationPath = (
  copy: InvocationsCopy,
  fn: InvocationsFunction,
  run: InvocationsInvocation,
  formatDuration: (ms: number) => string
): InvocationPathNode[] => {
  const spanTime = (id: string) => {
    const span = run.spans.find((entry) => entry.id === id)
    return span ? formatDuration(span.duration) : copy.notReached
  }
  return [
    ...routeNodes(copy, fn, run),
    {
      key: 'function',
      eyebrow: copy.nodeFunction,
      icon: 'az az-functions',
      title: fn.name,
      ...functionState(copy, run),
      fields: [
        { label: copy.fieldRuntime, value: fn.runtime },
        { label: copy.fieldTimeInFunction, value: spanTime('root') }
      ]
    },
    {
      key: 'origin',
      eyebrow: copy.nodeOrigin,
      icon: 'az az-server',
      title: fn.origin,
      ...originState(copy, run),
      fields: [
        { label: copy.fieldHost, value: fn.originHost },
        { label: copy.fieldTimeAtOrigin, value: spanTime('origin') }
      ]
    }
  ]
}
