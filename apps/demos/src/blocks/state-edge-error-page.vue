<script setup lang="ts">
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import type {
    FlowDiagramEdgeData,
    FlowDiagramNodeData,
    FlowDiagramSeverity
  } from '@aziontech/ui/flow-diagram-root'
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusCode from '@aziontech/ui/status-code'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed, useId } from 'vue'

  import { EDGE_ERROR_PAGE_COPY, type EdgeErrorPageCopy } from './state-edge-error-page.edge-error-page-copy'

  /** Copy that replaces the English defaults, key by key. */
  export type StateEdgeErrorPageLabels = Partial<EdgeErrorPageCopy>

  /** The way back the primary button offers: reload the address, or open the site's home page. */
  export type StateEdgeErrorPageRecovery = 'retry' | 'home'

  /** The state of one hop of the request path. */
  export interface StateEdgeErrorPageHopState {
    /** The status label, in a word or two (Working, Error, Blocked). */
    status: string
    /** The colour of the status dot. */
    severity: FlowDiagramSeverity
  }

  /** The state of the three hops a request crosses: the visitor, Azion's infrastructure and the site's application. */
  export interface StateEdgeErrorPagePath {
    /** The visitor's browser. */
    visitor: StateEdgeErrorPageHopState
    /** The Azion data center that answered. */
    azion: StateEdgeErrorPageHopState
    /** The site's application, on Azion's infrastructure or on the site's own servers. */
    application: StateEdgeErrorPageHopState
  }

  export interface StateEdgeErrorPageProps {
    /** HTTP status code of the response. */
    code?: number
    /** The status reason phrase shown beside the code (Bad gateway). */
    reason?: string
    /** What happened, in the visitor's words. */
    title?: string
    /** The answer to What happened. */
    cause?: string
    /** The answer to What can I do; never an account action, the visitor has no account. */
    advice?: string
    /** The host the visitor asked for; empty hides it, and Go to home page opens the root of the address the page is on. */
    host?: string
    /** The ID of the request, to quote to the site owner; empty hides it. */
    requestId?: string
    /** When the request was answered, as an ISO string; empty hides it. */
    time?: string
    /** The Azion data center that answered: its place, then its code (Ashburn, US (IAD)); empty hides it. */
    location?: string
    /** The state of each hop of the request path. */
    path?: StateEdgeErrorPagePath
    /** The primary way back: Try again reloads the address, Go to home page opens the site's root. */
    recovery?: StateEdgeErrorPageRecovery
    /** Copy that replaces the English defaults, key by key. */
    labels?: StateEdgeErrorPageLabels
  }

  const props = withDefaults(defineProps<StateEdgeErrorPageProps>(), {
    code: 502,
    reason: '',
    title: '',
    cause: '',
    advice: '',
    host: '',
    requestId: '',
    time: '',
    location: '',
    path: undefined,
    recovery: 'retry',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    back: [event: MouseEvent]
  }>()

  const pathId = useId()

  const copy = computed<EdgeErrorPageCopy>(() => ({ ...EDGE_ERROR_PAGE_COPY, ...props.labels }))

  const path = computed<StateEdgeErrorPagePath>(
    () =>
      props.path ?? {
        visitor: { status: copy.value.working, severity: 'success' },
        azion: { status: copy.value.working, severity: 'success' },
        application: { status: copy.value.error, severity: 'danger' }
      }
  )

  const hops = computed(() => [
    {
      key: 'visitor',
      type: copy.value.visitorType,
      icon: 'az az-user',
      name: copy.value.visitorName,
      message: copy.value.visitorMessage,
      ...path.value.visitor
    },
    {
      key: 'azion',
      type: copy.value.azionType,
      icon: 'az az-azion',
      name: props.location || copy.value.azionName,
      message: copy.value.azionMessage,
      ...path.value.azion
    },
    {
      key: 'application',
      type: copy.value.applicationType,
      icon: 'az az-applications',
      name: props.host || copy.value.applicationName,
      message: copy.value.applicationMessage,
      ...path.value.application
    }
  ])

  const nodes = computed<FlowDiagramNodeData[]>(() =>
    hops.value.map(({ key, type, name, ...hop }) => ({
      id: key,
      eyebrow: type,
      title: name,
      ...hop
    }))
  )

  const edges: FlowDiagramEdgeData[] = [
    { from: 'visitor', to: 'azion' },
    { from: 'azion', to: 'application' }
  ]

  const homeHref = computed(() => (props.host ? `https://${props.host}/` : '/'))
  const hasDetails = computed(() =>
    Boolean(props.requestId || props.time || props.location || props.host)
  )

  const onRetry = (event: MouseEvent) => {
    emit('retry', event)
    if (!event.defaultPrevented) globalThis.location.reload()
  }

  const onBack = (event: MouseEvent) => {
    emit('back', event)
    if (!event.defaultPrevented) globalThis.history.back()
  }
</script>

<template>
  <div
    data-block="state/state-edge-error-page"
    class="flex min-h-dvh w-full flex-col bg-(--bg-canvas) text-(--text-default)"
  >
    <main
      class="animate-page-enter motion-reduce:animate-none mx-auto flex w-full max-w-(--container-4xl) flex-1 flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-2xl) md:px-(--spacing-xl)"
    >
      <header class="flex flex-col items-start gap-(--spacing-sm)">
        <p class="m-0 flex flex-wrap items-center gap-(--spacing-xs)">
          <StatusCode :code="code" />
          <span class="text-label-md text-(--text-muted)">{{ reason || copy.reason }}</span>
        </p>
        <h1 class="m-0 text-heading-lg text-(--text-default)">{{ title || copy.title }}</h1>
      </header>

      <div class="flex flex-col gap-(--spacing-sm)">
        <h2
          :id="pathId"
          class="m-0 text-label-md text-(--text-muted)"
        >
          {{ copy.requestPath }}
        </h2>
        <div class="-mx-(--spacing-md)">
          <FlowDiagram
            :nodes="nodes"
            :edges="edges"
            orientation="responsive"
            uniform
            :show-ports="false"
            :aria-labelledby="pathId"
            data-testid="state-edge-error-page__path"
          />
        </div>
      </div>

      <div class="grid gap-(--spacing-lg) md:grid-cols-2">
        <section class="flex flex-col gap-(--spacing-xs)">
          <h2 class="m-0 text-heading-2xs text-(--text-default)">{{ copy.whatHappened }}</h2>
          <p class="m-0 text-body-sm text-(--text-muted)">{{ cause || copy.cause }}</p>
        </section>
        <section class="flex flex-col gap-(--spacing-xs)">
          <h2 class="m-0 text-heading-2xs text-(--text-default)">{{ copy.whatCanIDo }}</h2>
          <p class="m-0 text-body-sm text-(--text-muted)">{{ advice || copy.advice }}</p>
        </section>
      </div>

      <div class="flex flex-wrap items-center gap-(--spacing-xs)">
        <Button
          key="retry"
          v-if="recovery === 'retry'"
          :label="copy.tryAgain"
          variant="secondary"
          size="medium"
          icon="az az-refresh"
          @click="onRetry"
        />
        <Button
          key="home"
          v-else
          :label="copy.goHomePage"
          variant="secondary"
          size="medium"
          icon="az az-home"
          :href="homeHref"
        />
        <Button
          :label="copy.goBack"
          variant="outline"
          size="medium"
          icon="az az-arrow-left"
          @click="onBack"
        />
      </div>

      <div
        v-if="hasDetails"
        class="border-t border-(--border-default) pt-(--spacing-lg)"
      >
        <KeyValueList
          :columns="2"
          :aria-label="copy.requestDetails"
        >
          <KeyValueList.Item
            v-if="requestId"
            :label="copy.requestId"
          >
            <bdi class="text-label-code-sm text-(--text-default)">{{ requestId }}</bdi>
            <CopyButton
              :value="requestId"
              :aria-label="copy.copyRequestId"
              :copied-label="copy.requestIdCopied"
              size="small"
            />
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-2"
            v-if="time"
            :label="copy.time"
          >
            <Timestamp
              :value="time"
              format="utc"
            />
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-3"
            v-if="location"
            :label="copy.dataCenter"
          >
            <bdi>{{ location }}</bdi>
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-4"
            v-if="host"
            :label="copy.host"
          >
            <bdi>{{ host }}</bdi>
          </KeyValueList.Item>
        </KeyValueList>
      </div>
    </main>
    <footer
      class="flex items-center justify-center gap-(--spacing-xs) border-t border-(--border-default) px-(--spacing-md) bar-md text-body-xs text-(--text-muted)"
    >
      {{ copy.servedBy }}
      <Brand size="small" />
    </footer>
  </div>
</template>
