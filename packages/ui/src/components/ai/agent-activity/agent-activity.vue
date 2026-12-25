<script setup lang="ts">
  import { computed, onMounted, onScopeDispose, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Spinner from '../../feedback/spinner/spinner.vue'

  defineOptions({
    name: 'AgentActivity',
    inheritAttrs: false
  })

  /** Where a step stands, from the shared status set. */
  export type AgentActivityStatus =
    | 'pending'
    | 'running'
    | 'success'
    | 'error'
    | 'canceled'
    | 'skipped'

  /** One step of the agent's work. */
  export interface AgentActivityStep {
    /** Stable identity of the step. */
    key: string
    /** What the step does in the reader's words (`Searching the docs`). */
    title: string
    /** Where the step stands. */
    status: AgentActivityStatus
    /** A detail under the title, such as the file being read. */
    description?: string
  }

  export interface AgentActivityProps {
    /**
     * The steps of the work, in order: each has a `key`, a `title`, a `status` from the shared
     * status set and an optional `description`. The current step is the first running one, else the
     * first failed one, else the last canceled one of a stopped run, else the last one that is not
     * pending.
     */
    steps?: AgentActivityStep[]
    /** Initial open state of the step list when uncontrolled; collapsed shows only the current step. */
    defaultOpen?: boolean
    /** Accessible name of the activity. Empty uses the locale catalog (`Agent activity`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<AgentActivityProps>(), {
    steps: () => [],
    defaultOpen: false,
    ariaLabel: ''
  })

  /** Controlled open state of the step list. Use with `v-model:open`; while unbound it follows `defaultOpen` and toggles locally. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  const attrs = useAttrs()
  const { t } = useTranslate({ agentActivity: en.agentActivity })
  const { announce } = useAnnouncer()
  const uid = useId()
  const listId = `${uid}-steps`

  let timer: ReturnType<typeof setTimeout> | undefined

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'agent-activity'
  )
  const isOpen = computed<boolean>(() => open.value ?? props.defaultOpen)
  const expandable = computed<boolean>(() => props.steps.length > 1)
  const currentIndex = computed<number>(() => {
    const running = props.steps.findIndex((step) => step.status === 'running')
    if (running !== -1) return running
    const failedAt = props.steps.findIndex((step) => step.status === 'error')
    if (failedAt !== -1) return failedAt
    if (props.steps.every((step) => step.status !== 'pending')) {
      const canceledAt = props.steps.findLastIndex((step) => step.status === 'canceled')
      if (canceledAt !== -1) return canceledAt
    }
    const reached = props.steps.findLastIndex((step) => step.status !== 'pending')
    return reached === -1 ? 0 : reached
  })
  const current = computed<AgentActivityStep | undefined>(() => props.steps[currentIndex.value])
  const visibleSteps = computed<{ step: AgentActivityStep; index: number }[]>(() =>
    props.steps
      .map((step, index) => ({ step, index }))
      .filter(({ index }) => isOpen.value || !expandable.value || index === currentIndex.value)
  )
  const failed = computed<AgentActivityStep | undefined>(() =>
    props.steps.find((step) => step.status === 'error')
  )
  const settled = computed<boolean>(
    () =>
      props.steps.length > 0 &&
      !failed.value &&
      props.steps.every((step) => step.status !== 'running' && step.status !== 'pending')
  )
  const stopped = computed<boolean>(
    () => settled.value && props.steps.some((step) => step.status === 'canceled')
  )
  const doneCount = computed<number>(
    () => props.steps.filter((step) => step.status === 'success').length
  )
  const runningKey = computed<string>(() =>
    current.value?.status === 'running' ? `${current.value.key}:${current.value.title}` : ''
  )
  const outcomeKey = computed<string>(
    () =>
      failed.value?.key ??
      (settled.value ? `${stopped.value ? 'stopped' : 'finished'}:${props.steps.length}` : '')
  )

  watch(runningKey, scheduleAnnouncement)
  watch(outcomeKey, announceOutcome)
  onMounted(scheduleAnnouncement)
  onScopeDispose(clearTimer)

  function onClick(): void {
    open.value = !isOpen.value
  }

  function clearTimer(): void {
    if (timer) clearTimeout(timer)
    timer = undefined
  }

  function scheduleAnnouncement(): void {
    clearTimer()
    if (!runningKey.value) return
    const title = current.value?.title ?? ''
    timer = setTimeout(() => announce(title), 1000)
  }

  function announceOutcome(outcome: string): void {
    if (!outcome) return
    announce(
      failed.value
        ? t('agentActivity.failed', { title: failed.value.title })
        : t(stopped.value ? 'agentActivity.stopped' : 'agentActivity.finished', {
            count: doneCount.value
          })
    )
  }

  const TOGGLE_CLASS =
    'inline-flex min-h-(--height-row-md) w-fit items-center gap-(--spacing-xs) rounded-(--shape-control) text-body-xs text-(--text-muted) transition-colors duration-fast-02 ' +
    'ease-productive-entrance ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-ring'

  const STEP_TITLE_CLASS =
    '[text-align:-webkit-match-parent] [text-align:match-parent] text-body-sm text-(--text-default) wrap-anywhere ' +
    'data-[status=canceled]:text-(--text-muted) data-[status=pending]:text-(--text-muted) data-[status=skipped]:text-(--text-muted) data-[status=success]:text-(--text-muted) ' +
    'data-[status=running]:motion-safe:bg-[linear-gradient(90deg,var(--text-muted)_0%,var(--text-muted)_35%,var(--text-default)_50%,var(--text-muted)_65%,var(--text-muted)_100%)] ' +
    'data-[status=running]:motion-safe:bg-[length:200%_100%] data-[status=running]:motion-safe:bg-clip-text data-[status=running]:motion-safe:text-transparent ' +
    'data-[status=running]:motion-safe:animate-shimmer ' +
    'motion-reduce:animate-none'
</script>

<template>
  <div
    v-bind="$attrs"
    role="group"
    :aria-label="ariaLabel || t('agentActivity.label')"
    :data-testid="testId"
    data-slot="agent-activity"
    :data-status="current?.status"
    :data-state="expandable ? (isOpen ? 'open' : 'closed') : undefined"
    class="flex w-full min-w-0 flex-col gap-(--spacing-xs)"
  >
    <button
      v-if="expandable"
      type="button"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="listId"
      :data-testid="`${testId}__toggle`"
      :class="TOGGLE_CLASS"
      @click="onClick"
    >
      <span
        class="flex w-4 shrink-0 justify-center text-body-xs"
        aria-hidden="true"
      >
        <i
          :data-state="isOpen ? 'open' : 'closed'"
          class="az az-chevron-right transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90"
        />
      </span>
      <span>{{ t('agentActivity.steps', { count: steps.length }) }}</span>
    </button>
    <TransitionGroup
      tag="ol"
      :id="listId"
      :data-testid="`${testId}__steps`"
      data-slot="agent-activity-list"
      class="m-0 flex list-none flex-col rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm) empty:hidden"
      enter-active-class="transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="grid-rows-[0fr] opacity-0"
      enter-to-class="grid-rows-[1fr] opacity-100"
      leave-active-class="transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-from-class="grid-rows-[1fr] opacity-100"
      leave-to-class="grid-rows-[0fr] opacity-0"
    >
      <li
        v-for="{ step, index } in visibleSteps"
        :key="step.key"
        :aria-current="index === currentIndex ? 'step' : undefined"
        :data-status="step.status"
        :data-testid="`${testId}__step`"
        data-slot="agent-activity-item"
        class="grid min-w-0"
      >
        <div class="min-h-0 overflow-hidden">
          <div class="flex min-w-0 items-start gap-(--spacing-sm) py-(--spacing-2xs)">
            <span
              data-slot="agent-activity-media"
              class="flex h-lh w-4 shrink-0 items-center justify-center text-body-sm"
              aria-hidden="true"
            >
              <Spinner
                v-if="step.status === 'running'"
                class="size-3 text-(--text-muted)"
              />
              <i
                v-else-if="step.status === 'success'"
                class="az az-circle-check text-(--success-mark)"
              />
              <i
                v-else-if="step.status === 'error'"
                class="az az-circle-x text-(--danger-mark)"
              />
              <i
                v-else-if="step.status === 'canceled'"
                class="az az-circle-stop text-(--text-muted)"
              />
              <i
                v-else-if="step.status === 'skipped'"
                class="az az-circle-minus text-(--text-muted)"
              />
              <span
                v-else
                class="size-3 rounded-full border border-dashed border-(--text-muted)"
              />
            </span>
            <span
              data-slot="agent-activity-content"
              class="flex min-w-0 flex-1 flex-col"
            >
              <span
                dir="auto"
                :data-status="step.status"
                :class="STEP_TITLE_CLASS"
              >
                {{ step.title
                }}<span class="sr-only">, {{ t(`agentActivity.${step.status}`) }}</span>
              </span>
              <span
                v-if="step.description"
                dir="auto"
                class="[text-align:-webkit-match-parent] [text-align:match-parent] text-body-xs text-(--text-muted) wrap-anywhere"
              >
                {{ step.description }}
              </span>
            </span>
          </div>
        </div>
      </li>
    </TransitionGroup>
  </div>
</template>
