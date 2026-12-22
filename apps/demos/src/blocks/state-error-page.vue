<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusCode from '@aziontech/ui/status-code'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import { ERROR_PAGE_COPY, type ErrorPageCopy } from './state-error-page.error-page-copy'

  /** Copy that replaces the English defaults, key by key. */
  export type StateErrorPageLabels = Partial<ErrorPageCopy>

  export interface StateErrorPageProps {
    /** HTTP status code the page answers with. */
    code?: number
    /** Machine-readable error code shown in the reference line (NOT_FOUND). */
    errorCode?: string
    /** What happened, in the user's words. */
    title?: string
    /** Why it may have happened and what to do next, in one sentence. */
    description?: string
    /** The ID of the failed request, to quote to support. */
    requestId?: string
    /** When the request failed, as an ISO string. */
    time?: string
    /** Where Go to home goes. */
    homeHref?: string
    /** Where Docs goes; it opens in a new tab. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: StateErrorPageLabels
  }

  const props = withDefaults(defineProps<StateErrorPageProps>(), {
    code: 404,
    errorCode: 'NOT_FOUND',
    title: '',
    description: '',
    requestId: '',
    time: '',
    homeHref: '/',
    docsHref: '',
    labels: () => ({})
  })

  const hasReference = computed(() => Boolean(props.errorCode || props.requestId || props.time))

  const emit = defineEmits<{
    home: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Replaces Go to home and Docs; two buttons at most. */
    actions(): unknown
  }>()

  const copy = computed<ErrorPageCopy>(() => ({ ...ERROR_PAGE_COPY, ...props.labels }))
</script>

<template>
  <div
    data-block="state/state-error-page"
    class="flex w-full flex-1 flex-col items-center justify-center px-(--spacing-md) py-(--spacing-xl)"
  >
    <h1 class="sr-only">{{ copy.heading(code) }}</h1>
    <div class="w-full max-w-(--container-md)">
      <EmptyState
        :title="title || copy.title"
        :description="description || copy.description"
      >
        <template #icon>
          <StatusCode :code="code" />
        </template>
        <template #actions>
          <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
            <slot name="actions">
              <Button
                :label="copy.goHome"
                variant="secondary"
                size="medium"
                icon="az az-home"
                :href="homeHref"
                @click="(event: MouseEvent) => emit('home', event)"
              />
              <Button
                v-if="docsHref"
                :label="copy.docs"
                :aria-label="copy.docsNewTab"
                variant="outline"
                icon="az az-book"
                size="medium"
                :href="docsHref"
                target="_blank"
              />
            </slot>
          </div>
          <div
            v-if="hasReference"
            class="flex flex-col items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-md) text-body-xs text-(--text-muted)"
          >
            <p
              v-if="errorCode || requestId"
              class="m-0 flex flex-col items-center justify-center gap-(--spacing-2xs)"
              data-testid="state-error-page__reference"
            >
              <span v-if="errorCode">
                {{ copy.code }}
                <bdi class="text-label-code-sm text-(--text-default)">{{ errorCode }}</bdi>
              </span>
              <span
                v-if="requestId"
                class="inline-flex max-w-full flex-wrap items-center justify-center gap-(--spacing-2xs)"
              >
                {{ copy.requestId }}
                <bdi class="text-label-code-sm whitespace-nowrap text-(--text-default)">{{
                  requestId
                }}</bdi>
                <CopyButton
                  :value="requestId"
                  :aria-label="copy.copyRequestId"
                  :copied-label="copy.requestIdCopied"
                  size="small"
                />
              </span>
            </p>
            <Timestamp
              v-if="time"
              :value="time"
              format="utc"
            />
          </div>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
