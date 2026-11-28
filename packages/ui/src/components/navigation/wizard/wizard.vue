<script setup lang="ts">
  import { computed, onMounted, provide, ref, useAttrs, watch } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import Stepper from '../stepper/stepper.vue'
  import StepperStep from '../stepper/stepper-step/stepper-step.vue'
  import type { WizardStepHandle, WizardStepMeta, WizardStepRecord } from './injection-key'
  import { WizardInjectionKey } from './injection-key'

  defineOptions({
    name: 'Wizard',
    inheritAttrs: false
  })

  export interface WizardProps {
    /** Label of the primary action on the last step, where Next becomes the submit action. Empty uses the locale catalog (`Create`). */
    submitLabel?: string
    /** Submit in progress: the primary action shows its loading state, and Cancel, Previous and every rail step are disabled. */
    loading?: boolean
    /** Accessible name for the wizard region. Name the task, for example Create application. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<WizardProps>(), {
    submitLabel: '',
    loading: false,
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** Next was activated on any step but the last, before the wizard advances. Cancelable with preventDefault. */
    next: [event: MouseEvent, step: number]
    /** The primary action was activated on the last step. */
    submit: [event: MouseEvent]
    /** Cancel was activated. */
    cancel: [event: MouseEvent]
  }>()

  /** Zero-based index of the active step. */
  const modelValue = defineModel<number | undefined>()

  defineSlots<{
    /** The Wizard.Step children, in the order they are numbered and navigated. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ wizard: en.wizard })

  const ids = ref<symbol[]>([])
  const metas = new Map<symbol, WizardStepMeta>()
  const elements = new Map<symbol, globalThis.HTMLElement>()

  const ordered = computed<symbol[]>(() =>
    [...ids.value].sort((a, b) => {
      const left = elements.get(a)
      const right = elements.get(b)
      if (!left || !right) return 0
      const relation = left.compareDocumentPosition(right)
      if (relation & Node.DOCUMENT_POSITION_FOLLOWING) return -1
      if (relation & Node.DOCUMENT_POSITION_PRECEDING) return 1
      return 0
    })
  )

  const steps = computed<WizardStepRecord[]>(() =>
    ordered.value.map((id) => {
      const meta = metas.get(id)
      return {
        id,
        title: meta?.title() ?? '',
        optional: meta?.optional() ?? false,
        invalid: meta?.invalid() ?? false
      }
    })
  )

  const total = computed<number>(() => ordered.value.length)

  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
  })

  const requested = computed<number>(() => {
    const value = modelValue.value
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(Math.trunc(value), 0) : 0
  })

  const current = computed<number>(() => {
    if (total.value === 0) return 0
    return Math.min(requested.value, total.value - 1)
  })

  const shown = computed<number>(() => (mounted.value ? current.value : requested.value))

  const furthest = ref<number>(0)
  watch(
    current,
    (now) => {
      if (now > furthest.value) furthest.value = now
    },
    { immediate: true }
  )

  const reached = computed<number>(() =>
    total.value === 0 ? 0 : Math.min(furthest.value, total.value - 1)
  )

  const railState = (step: WizardStepRecord, index: number): 'error' | 'success' | 'pending' => {
    if (step.invalid) return 'error'
    return index < reached.value && index !== current.value ? 'success' : 'pending'
  }

  const isLast = computed<boolean>(() => mounted.value && current.value === total.value - 1)

  const progressText = computed<string>(() =>
    total.value > 0 ? t('wizard.stepOf', { step: current.value + 1, total: total.value }) : ''
  )

  const railValue = computed<string>({
    get: () => String(current.value),
    set: (value) => {
      if (props.loading) return
      modelValue.value = Number(value)
    }
  })

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'wizard')

  const register = (id: symbol, meta: WizardStepMeta): WizardStepHandle => {
    metas.set(id, meta)
    ids.value.push(id)
    const index = computed<number>(() => ordered.value.indexOf(id))
    return {
      index,
      active: computed<boolean>(() => index.value === shown.value)
    }
  }

  const attach = (id: symbol, el: globalThis.HTMLElement | null) => {
    if (el) elements.set(id, el)
    else elements.delete(id)
    ids.value = [...ids.value]
  }

  const unregister = (id: symbol) => {
    metas.delete(id)
    elements.delete(id)
    const at = ids.value.indexOf(id)
    if (at !== -1) ids.value.splice(at, 1)
  }

  provide(WizardInjectionKey, {
    steps,
    activeStep: current,
    total,
    loading: computed<boolean>(() => props.loading),
    register,
    attach,
    unregister
  })

  const onPrimary = (event: MouseEvent) => {
    if (props.loading) return
    if (isLast.value) {
      emit('submit', event)
      return
    }
    const step = current.value
    emit('next', event, step)
    if (event.defaultPrevented) return
    modelValue.value = step + 1
  }

  const onPrevious = () => {
    if (props.loading || current.value === 0) return
    modelValue.value = current.value - 1
  }

  const onCancel = (event: MouseEvent) => {
    if (props.loading) return
    emit('cancel', event)
  }

  const FOOTER_CLASS =
    'sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-(--spacing-xs) py-(--spacing-md) ' +
    'border-t border-(--border-default) bg-[var(--wizard-footer-background,var(--bg-canvas))]'
</script>

<template>
  <section
    v-bind="$attrs"
    :aria-label="ariaLabel || undefined"
    :data-testid="testId"
    :data-loading="loading || null"
    :data-active-step="shown"
    class="@container/wizard flex w-full gap-(--spacing-2xl)"
  >
    <div class="@max-2xl/wizard:hidden @2xl/wizard:w-(--container-3xs) @2xl/wizard:shrink-0">
      <Stepper v-model="railValue">
        <StepperStep
          v-for="(step, index) in steps"
          :key="step.id"
          :value="String(index)"
          :title="step.title"
          :status="railState(step, index)"
          :disabled="loading || index > reached"
          :data-invalid="step.invalid || null"
        >
          <span
            v-if="step.optional"
            class="text-body-xs text-(--text-muted)"
            >{{ t('wizard.optional') }}</span
          >
        </StepperStep>
      </Stepper>
    </div>
    <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl)">
      <div
        class="[&_:is(a,button,input,select,textarea,[tabindex]):not([tabindex='-1'])]:scroll-mb-32"
      >
        <p
          :data-testid="`${testId}__progress`"
          aria-live="polite"
          aria-atomic="true"
          class="hidden text-body-sm text-(--text-muted) @max-2xl/wizard:block @max-2xl/wizard:pb-(--spacing-2xs)"
        >
          {{ progressText }}
        </p>
        <slot />
      </div>
      <div
        :data-testid="`${testId}__footer`"
        :class="FOOTER_CLASS"
      >
        <Button
          variant="ghost"
          :label="t('wizard.cancel')"
          :disabled="loading"
          @click="onCancel"
        />
        <div
          class="ms-auto flex flex-wrap items-center justify-end gap-(--spacing-xs) @max-sm/wizard:contents"
        >
          <Button
            v-if="shown > 0"
            variant="outline"
            :label="t('wizard.previous')"
            :disabled="loading"
            @click="onPrevious"
          />
          <Button
            variant="primary"
            :label="isLast ? submitLabel || t('wizard.submit') : t('wizard.next')"
            :loading="loading"
            class="@max-sm/wizard:w-full"
            @click="onPrimary"
          />
        </div>
      </div>
    </div>
  </section>
</template>
