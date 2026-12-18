<script setup lang="ts">
  import { computed, useAttrs, useId } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import type { StatusIndicatorSeverity } from '../../feedback/status-indicator/status-indicator.vue'
  import StatusIndicator from '../../feedback/status-indicator/status-indicator.vue'
  import ToolCallHeading from './parts/tool-call-heading.vue'

  export type ToolCallStatus =
    | 'pending'
    | 'streaming'
    | 'running'
    | 'success'
    | 'error'
    | 'canceled'
    | 'denied'

  defineOptions({
    name: 'ToolCall',
    inheritAttrs: false
  })

  export interface ToolCallProps {
    /** The tool or command identifier, shown in code font (`list_workloads`). */
    name: string
    /** What the call does in the reader's words (`Listing your workloads`). Empty shows only the name. */
    title?: string
    /**
     * `pending` waits for authorization, `streaming` receives its arguments, `running` is in
     * flight, then `success`, `error`, `canceled` (stopped before it finished) or `denied` (the
     * reader refused it).
     */
    status?: ToolCallStatus
    /** Initial open state when uncontrolled; details start collapsed. */
    defaultOpen?: boolean
  }

  const props = withDefaults(defineProps<ToolCallProps>(), {
    title: '',
    status: 'running',
    defaultOpen: false
  })

  /** Controlled open state. Use with `v-model:open`; while unbound it follows `defaultOpen` and toggles locally. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  const slots = defineSlots<{
    /** The parameters the tool is called with, usually a `CodeBlock` or `KeyValueList`. */
    input?(): unknown
    /** What the tool returned, or the error it failed with. */
    output?(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ toolCall: en.toolCall })
  const uid = useId()
  const panelId = `${uid}-panel`

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'tool-call')
  const isOpen = computed<boolean>(() => open.value ?? props.defaultOpen)
  const expandable = () => Boolean(slots.input || slots.output)

  const severity = computed<StatusIndicatorSeverity>(() => {
    if (props.status === 'success') return 'success'
    if (props.status === 'error') return 'danger'
    if (props.status === 'denied') return 'warning'
    if (props.status === 'running') return 'info'
    return 'neutral'
  })

  function toggle(): void {
    open.value = !isOpen.value
  }

  const TRIGGER_CLASS =
    'flex min-h-10 min-w-0 flex-1 basis-48 items-center gap-(--spacing-xs) rounded-(--shape-control) text-start text-body-sm text-(--text-muted) pointer-coarse:min-h-11 ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none hover:text-(--text-default) ' +
    'focus-ring'

  const ICON_BOX_CLASS =
    'flex size-6 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) ' +
    'text-body-xs text-(--text-muted)'

  const CHEVRON_CLASS =
    'az az-chevron-right text-body-xs transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90'
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="tool-call"
    :data-status="status"
    :data-state="expandable() ? (isOpen ? 'open' : 'closed') : undefined"
    class="flex w-full flex-col"
  >
    <div class="flex min-h-10 flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs)">
      <button
        v-if="expandable()"
        type="button"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-controls="panelId"
        :data-testid="`${testId}__trigger`"
        :class="TRIGGER_CLASS"
        @click="toggle"
      >
        <span
          :data-testid="`${testId}__icon`"
          :class="ICON_BOX_CLASS"
          aria-hidden="true"
        >
          <i class="az az-wrench" />
        </span>
        <ToolCallHeading
          :title="title"
          :name="name"
        />
        <span
          class="flex size-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <i
            :data-state="isOpen ? 'open' : 'closed'"
            :class="CHEVRON_CLASS"
          />
        </span>
      </button>
      <div
        v-else
        class="flex min-w-0 flex-1 basis-48 items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)"
      >
        <span
          :data-testid="`${testId}__icon`"
          :class="ICON_BOX_CLASS"
          aria-hidden="true"
        >
          <i class="az az-wrench" />
        </span>
        <ToolCallHeading
          :title="title"
          :name="name"
        />
      </div>
      <span
        role="status"
        class="ms-auto flex shrink-0"
      >
        <StatusIndicator
          :severity="severity"
          :loading="status === 'running' || status === 'streaming'"
          :label="t(`toolCall.${status}`)"
          :data-testid="`${testId}__status`"
        />
      </span>
    </div>
    <Transition
      enter-active-class="
        transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none *:transition-opacity *:duration-fast-02
        *:ease-productive-entrance *:motion-reduce:transition-none
      "
      enter-from-class="grid-rows-[0fr] *:opacity-0"
      enter-to-class="grid-rows-[1fr] *:opacity-100"
      leave-active-class="
        transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none *:transition-opacity *:duration-fast-02
        *:ease-productive-exit *:motion-reduce:transition-none
      "
      leave-from-class="grid-rows-[1fr] *:opacity-100"
      leave-to-class="grid-rows-[0fr] *:opacity-0"
    >
      <div
        v-if="expandable()"
        v-show="isOpen"
        :id="panelId"
        :data-testid="`${testId}__details`"
        class="grid"
      >
        <div class="min-h-0 overflow-hidden">
          <div
            class="mt-(--spacing-2xs) flex flex-col gap-(--spacing-sm) ms-(--spacing-sm) border-s border-(--border-default) ps-(--spacing-md) pb-(--spacing-xs)"
          >
            <section
              v-if="slots.input"
              :aria-labelledby="`${uid}-input`"
              class="flex flex-col gap-(--spacing-xs)"
            >
              <h4
                :id="`${uid}-input`"
                class="m-0 text-label-sm text-(--text-muted)"
              >
                {{ t('toolCall.input') }}
              </h4>
              <slot name="input" />
            </section>
            <section
              v-if="slots.output"
              :aria-labelledby="`${uid}-output`"
              class="flex flex-col gap-(--spacing-xs)"
            >
              <h4
                :id="`${uid}-output`"
                class="m-0 text-label-sm text-(--text-muted)"
              >
                {{ t('toolCall.output') }}
              </h4>
              <slot name="output" />
            </section>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
