import type { AsyncRunMessage, AsyncRunOptions } from '@aziontech/ui/use-async-run'
import { type MaybeRefOrGetter, toValue } from 'vue'

import { ASYNC_SUBMIT_COPY, type AsyncSubmitCopy } from './state-async-submit.async-submit-copy'

/** The service a run deploys and the page names. */
export interface AsyncSubmitService {
  /** The service name the heading and the toasts show. */
  name: string
  /** The owner the source path starts with; left out, the path is the name. */
  scope?: string
}

/** The service's name and source path as the copy reads them, and the text of a sentence that may open with the name. */
export interface AsyncSubmitNaming {
  name: string
  path: string
  sentence: (text: string) => string
}

/** What the toasts of one deploy say beyond the service's name. */
export interface AsyncSubmitRunMessagesOptions {
  /** The address the service answers on once it is live. */
  domain: string
  /** One line for the failure toast; left empty, the toast says the deploy failed. */
  errorSummary?: MaybeRefOrGetter<string>
  /** Copy that replaces the English defaults, key by key. */
  labels?: MaybeRefOrGetter<Partial<AsyncSubmitCopy>>
}

export function asyncSubmitNaming(
  service: AsyncSubmitService | undefined,
  text: AsyncSubmitCopy
): AsyncSubmitNaming {
  if (!service)
    return {
      name: text.unnamedService,
      path: text.unnamedService,
      sentence: (line) =>
        line.startsWith(text.unnamedService) ? line.charAt(0).toUpperCase() + line.slice(1) : line
    }
  return {
    name: service.name,
    path: service.scope ? `${service.scope}/${service.name}` : service.name,
    sentence: (line) => line
  }
}

export const asyncSubmitRunningMessage = (
  text: AsyncSubmitCopy,
  naming: AsyncSubmitNaming
): AsyncRunMessage => ({
  title: naming.sentence(text.toastRunning(naming.name)),
  description: naming.sentence(text.toastRunningDescription(naming.path))
})

export const asyncSubmitFailureMessage = (
  text: AsyncSubmitCopy,
  naming: AsyncSubmitNaming,
  reason: string
): AsyncRunMessage => ({
  title: naming.sentence(text.toastFailed(naming.name)),
  description: reason
})

export const asyncSubmitSuccessMessage = (
  text: AsyncSubmitCopy,
  naming: AsyncSubmitNaming,
  domain: string
): AsyncRunMessage => ({
  title: naming.sentence(text.toastLive(naming.name)),
  description: text.toastLiveDescription(domain)
})

export function asyncSubmitRunMessages(
  service: AsyncSubmitService,
  { domain, errorSummary, labels }: AsyncSubmitRunMessagesOptions
): Pick<AsyncRunOptions, 'running' | 'success' | 'failure'> {
  const copy = (): AsyncSubmitCopy => ({ ...ASYNC_SUBMIT_COPY, ...toValue(labels) })
  const naming = () => asyncSubmitNaming(service, copy())
  return {
    running: asyncSubmitRunningMessage(copy(), naming()),
    success: () => asyncSubmitSuccessMessage(copy(), naming(), domain),
    failure: () => {
      const text = copy()
      const reason = toValue(errorSummary) || text.toastFailedDescription(text.theDeploy)
      return asyncSubmitFailureMessage(text, naming(), reason)
    }
  }
}
