<script setup lang="ts">
  import { computed, nextTick, ref, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import StatusIndicator from '../../feedback/status-indicator/status-indicator.vue'
  import Field from '../../input/field/field.vue'
  import FieldError from '../../input/field/field-error/field-error.vue'
  import Input from '../../input/input/input.vue'
  import AgentQuestionChoices from './parts/agent-question-choices.vue'
  import AgentQuestionHeading from './parts/agent-question-heading.vue'

  defineOptions({
    name: 'AgentQuestion',
    inheritAttrs: false
  })

  export type AgentQuestionType = 'choice' | 'text' | 'confirm'
  export type AgentQuestionStatus =
    'pending' | 'running' | 'success' | 'error' | 'canceled' | 'skipped'

  export interface AgentQuestionOption {
    /** Answer written to the model when the option is picked. */
    value: string
    /** Text of the option. */
    label: string
    /** One-line explanation under the label, only when the label alone does not say what happens. */
    description?: string
    /** Disables this option only. */
    disabled?: boolean
  }

  export interface AgentQuestionProps {
    /** The question the agent asks, ending with a question mark. Backticks render as code. */
    title: string
    /** One or two sentences on why the agent asks or what it does with the answer; backticks render as code. */
    description?: string
    /** The answer control: `choice` lists `options` as radios, `text` shows a one-line field, `confirm` shows No and Yes buttons. */
    type?: AgentQuestionType
    /** The answers of a `choice` question: `{ value, label, description?, disabled? }`, lettered A, B, C. Ignored by the other types. */
    options?: AgentQuestionOption[]
    /** A `choice` question takes more than one answer: checkboxes instead of radios, and the model is the list of picked values. */
    multiple?: boolean
    /** Position of this question in a run of questions, shown as `Question 2 of 3`; 0 shows no counter. */
    questionNumber?: number
    /** How many questions the run holds; the counter shows only when it is above 1. */
    questionCount?: number
    /** Short example shown in the empty field of a `text` question. */
    placeholder?: string
    /** `pending` asks; `running` sends the answer; `success`, `skipped` and `canceled` replace the controls with the outcome; `error` asks again. */
    status?: AgentQuestionStatus
    /** Why the last answer was not accepted, shown under the controls. Empty with `status="error"` uses the locale catalog. */
    error?: string
    /** Offers Skip, for a question the agent can go on without. */
    skippable?: boolean
    /** Text of the submit button (Yes on a `confirm` question). Empty uses the locale catalog (`Submit`, `Yes`). */
    submitLabel?: string
    /** Text of the No button of a `confirm` question. Empty uses the locale catalog (`No`). */
    declineLabel?: string
    /** Text of the Skip button. Empty uses the locale catalog (`Skip`). */
    skipLabel?: string
  }

  const props = withDefaults(defineProps<AgentQuestionProps>(), {
    description: '',
    type: 'choice',
    options: () => [],
    multiple: false,
    questionNumber: 0,
    questionCount: 0,
    placeholder: '',
    status: 'pending',
    error: '',
    skippable: false,
    submitLabel: '',
    declineLabel: '',
    skipLabel: ''
  })

  const emit = defineEmits<{
    /** The reader answered; `value` is the picked option's value (the picked values when `multiple`), the typed text, or `yes` / `no`. */
    submit: [event: Event, value: string | string[]]
    /** The reader skipped the question; the agent goes on without an answer. */
    skip: [event: MouseEvent]
    /** The reader went back to the previous question of the run; shown from question 2 on. */
    previous: [event: MouseEvent]
  }>()

  /** The answer: the picked option's value (the picked values when `multiple`), the typed text, or `yes` / `no` on a `confirm` question. */
  const model = defineModel<string | string[]>({ default: '' })

  const slots = defineSlots<{
    /** Context the reader needs to answer, between the question and the control: a `CodeBlock`, a `KeyValueList`. */
    default?(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ agentQuestion: en.agentQuestion })
  const { announce } = useAnnouncer()
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const errorId = `${uid}-error`
  const formId = `${uid}-form`

  const rootEl = ref<HTMLElement | null>(null)
  const submitted = ref<boolean>(false)
  const headingEl = ref<InstanceType<typeof AgentQuestionHeading> | null>(null)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'agent-question'
  )
  const asking = computed<boolean>(
    () => props.status === 'pending' || props.status === 'running' || props.status === 'error'
  )
  const running = computed<boolean>(() => props.status === 'running')
  const filled = computed<boolean>(() =>
    Array.isArray(model.value) ? model.value.length > 0 : model.value.trim() !== ''
  )
  const text = computed<string>({
    get: () => (Array.isArray(model.value) ? '' : model.value),
    set: (value) => {
      model.value = value
    }
  })
  const counter = computed<string>(() =>
    props.questionNumber > 0 && props.questionCount > 1
      ? t('agentQuestion.progress', { index: props.questionNumber, count: props.questionCount })
      : ''
  )
  const yesLabel = computed<string>(() => props.submitLabel || t('agentQuestion.yes'))
  const noLabel = computed<string>(() => props.declineLabel || t('agentQuestion.no'))
  const errorText = computed<string>(() =>
    props.status === 'error' ? props.error || t('agentQuestion.error') : ''
  )
  const requiredText = computed<string>(() => {
    if (!submitted.value || filled.value || !asking.value || props.type === 'confirm') return ''
    return t(props.type === 'text' ? 'agentQuestion.enterAnswer' : 'agentQuestion.pickAnswer')
  })
  const fieldError = computed<string>(() => requiredText.value || errorText.value)
  const groupDescribedBy = computed<string | undefined>(() => {
    const ids: string[] = []
    if (props.description) ids.push(descriptionId)
    if (props.type === 'confirm' && errorText.value) ids.push(errorId)
    return ids.length ? ids.join(' ') : undefined
  })
  const answerText = computed<string>(() => {
    if (props.type === 'confirm') {
      if (model.value === 'yes') return yesLabel.value
      if (model.value === 'no') return noLabel.value
    }
    if (props.type === 'choice') {
      const picked = Array.isArray(model.value) ? model.value : [model.value]
      const labels = props.options
        .filter((item) => picked.includes(item.value))
        .map((item) => item.label)
      if (labels.length) return labels.join(', ')
    }
    return Array.isArray(model.value) ? model.value.join(', ') : model.value
  })
  const outcomeLabel = computed<string>(() => {
    if (props.status === 'success') {
      return answerText.value.trim()
        ? t('agentQuestion.answered', { answer: `\u2068${answerText.value}\u2069` })
        : t('agentQuestion.answeredWithoutValue')
    }
    if (props.status === 'skipped') return t('agentQuestion.skipped')
    if (props.status === 'canceled') return t('agentQuestion.canceled')
    return ''
  })
  const outcomeSeverity = computed(() =>
    props.status === 'success' ? ('success' as const) : ('neutral' as const)
  )

  watch(outcomeLabel, (text) => announce(text))

  watch(
    () => props.status,
    () => {
      submitted.value = false
    }
  )

  watch(
    () => props.status,
    async () => {
      if (typeof document === 'undefined') return
      const root = rootEl.value ?? undefined
      const held = root?.contains(document.activeElement) ?? false
      if (!held) return
      await nextTick()
      const active = document.activeElement as HTMLButtonElement | HTMLInputElement | null
      if (!active || active === document.body || !root?.contains(active) || active.disabled) {
        focus()
      }
    },
    { flush: 'pre' }
  )

  async function onSubmit(event: Event): Promise<void> {
    if (running.value || !asking.value) return
    if (!filled.value) {
      submitted.value = true
      await nextTick()
      rootEl.value?.querySelector<HTMLElement>('input:not([disabled])')?.focus()
      return
    }
    emit('submit', event, model.value)
  }

  function onKeydown(event: KeyboardEvent): void {
    const type = (event.target as HTMLInputElement | null)?.type
    if (event.key !== 'Enter' || (type !== 'radio' && type !== 'checkbox')) return
    event.preventDefault()
    onSubmit(event)
  }

  function onConfirm(event: MouseEvent, value: 'yes' | 'no'): void {
    if (running.value || !asking.value) return
    model.value = value
    emit('submit', event, value)
  }

  function onPrevious(event: MouseEvent): void {
    if (running.value) return
    emit('previous', event)
  }

  function onSkip(event: MouseEvent): void {
    if (running.value || !asking.value) return
    emit('skip', event)
  }

  function focus(): void {
    headingEl.value?.focus()
  }

  defineExpose({
    /** Moves focus to the question heading. */
    focus
  })
</script>

<template>
  <section
    ref="rootEl"
    v-bind="$attrs"
    role="group"
    :aria-labelledby="titleId"
    :aria-describedby="groupDescribedBy"
    :aria-busy="running || undefined"
    :data-testid="testId"
    data-slot="agent-question"
    :data-status="status"
    :data-type="type"
    class="flex w-full flex-col overflow-clip rounded-(--shape-card) border border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface)"
  >
    <div
      :data-testid="`${testId}__content`"
      class="flex min-w-0 flex-col gap-(--spacing-sm) p-(--spacing-md)"
    >
      <header
        :data-testid="`${testId}__header`"
        class="flex min-w-0 items-start gap-(--spacing-sm)"
      >
        <AgentQuestionHeading
          ref="headingEl"
          class="flex-1"
          :title-id="titleId"
          :description-id="descriptionId"
          :title="title"
          :description="description"
          :test-id="testId"
        />
        <span
          v-if="counter"
          :data-testid="`${testId}__counter`"
          class="flex h-lh shrink-0 items-center text-body-sm whitespace-nowrap text-(--text-muted) tabular-nums"
          >{{ counter }}</span
        >
      </header>
      <div
        v-if="slots.default"
        :data-testid="`${testId}__details`"
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
      >
        <slot />
      </div>
      <form
        v-if="asking && type !== 'confirm'"
        :id="formId"
        novalidate
        class="flex flex-col gap-(--spacing-xs)"
        @submit.prevent="onSubmit"
        @keydown="onKeydown"
      >
        <Field
          :invalid="Boolean(fieldError)"
          :data-testid="`${testId}__field`"
        >
          <AgentQuestionChoices
            v-if="type === 'choice'"
            v-model="model"
            :test-id="testId"
            :name="`${uid}-answer`"
            :options="options"
            :multiple="multiple"
            :disabled="running"
            :invalid="Boolean(fieldError)"
            :labelled-by="titleId"
            :described-by="fieldError ? errorId : ''"
          />
          <Input
            v-else
            v-model="text"
            :placeholder="placeholder"
            :disabled="running"
            autocomplete="off"
            :aria-labelledby="titleId"
          />
          <FieldError
            v-if="fieldError"
            :id="errorId"
            :data-testid="`${testId}__error`"
          >
            {{ fieldError }}
          </FieldError>
        </Field>
      </form>
      <FieldError
        v-if="asking && type === 'confirm' && errorText"
        :id="errorId"
        :data-testid="`${testId}__error`"
      >
        {{ errorText }}
      </FieldError>
    </div>
    <footer
      :data-testid="`${testId}__footer`"
      class="flex min-h-12 shrink-0 items-center border-t border-(--border-default) px-(--spacing-md) py-(--spacing-xs)"
    >
      <div
        v-if="asking"
        class="flex w-full flex-wrap items-center justify-end gap-(--spacing-xs)"
      >
        <Button
          v-if="questionNumber > 1"
          key="previous"
          type="button"
          :label="t('agentQuestion.previous')"
          variant="outline"
          size="medium"
          :disabled="running"
          :data-testid="`${testId}__previous`"
          class="me-auto"
          @click="onPrevious"
        />
        <Button
          v-if="skippable"
          key="skip"
          type="button"
          :label="skipLabel || t('agentQuestion.skip')"
          variant="ghost"
          size="medium"
          :disabled="running"
          :data-testid="`${testId}__skip`"
          @click="onSkip"
        />
        <template v-if="type === 'confirm'">
          <Button
            type="button"
            :label="noLabel"
            variant="outline"
            size="medium"
            :disabled="running && model !== 'no'"
            :loading="running && model === 'no'"
            :data-testid="`${testId}__decline`"
            @click="onConfirm($event, 'no')"
          />
          <Button
            key="yes"
            type="button"
            :label="yesLabel"
            variant="primary"
            size="medium"
            :disabled="running && model !== 'yes'"
            :loading="running && model === 'yes'"
            :data-testid="`${testId}__submit`"
            @click="onConfirm($event, 'yes')"
          />
        </template>
        <Button
          v-else
          key="submit"
          type="submit"
          :form="formId"
          :label="submitLabel || t('agentQuestion.submit')"
          variant="primary"
          size="medium"
          :loading="running"
          :data-testid="`${testId}__submit`"
        />
      </div>
      <StatusIndicator
        v-else
        :severity="outcomeSeverity"
        :label="outcomeLabel"
        :data-testid="`${testId}__outcome`"
        class="me-auto"
      />
    </footer>
  </section>
</template>
