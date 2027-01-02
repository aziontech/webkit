<script setup lang="ts">
  import { computed, onMounted, provide, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useItemRegistry } from '../../../composables/use-item-registry'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import ScrollArea from '../../layout/scroll-area/scroll-area.vue'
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
    /** Submit in progress: the primary action shows its loading state, and Previous and every rail step are disabled. */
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
  }>()

  /** Zero-based index of the active step. */
  const modelValue = defineModel<number | undefined>()

  defineSlots<{
    /** The Wizard.Step children, in the order they are numbered and navigated. */
    default(): unknown
    /** The page heading above the steps, in the content column beside the rail. */
    header(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ wizard: en.wizard })

  const registry = useItemRegistry<WizardStepMeta>()

  const steps = computed<WizardStepRecord[]>(() =>
    registry.items.value.map(({ id, data }) => ({
      id,
      title: data?.title() ?? '',
      optional: data?.optional() ?? false,
      invalid: data?.invalid() ?? false,
      type: data?.type() ?? 'form'
    }))
  )

  const total = computed<number>(() => registry.items.value.length)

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

  const choosing = computed<boolean>(
    () => mounted.value && steps.value[shown.value]?.type === 'choice'
  )

  const isLast = computed<boolean>(() => mounted.value && current.value === total.value - 1)

  const progressText = computed<string>(() =>
    total.value > 0 ? t('wizard.stepOf', { step: current.value + 1, total: total.value }) : ''
  )

  const progressEl = ref<HTMLElement | null>(null)
  const { announce } = useAnnouncer()
  watch(
    progressText,
    (text) => {
      const el = progressEl.value
      if (el && globalThis.getComputedStyle(el).display !== 'none') announce(text)
    },
    { flush: 'post' }
  )

  const railValue = computed<string>({
    get: () => String(current.value),
    set: (value) => {
      if (props.loading) return
      modelValue.value = Number(value)
    }
  })

  const testId = computed<string>(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'wizard'
  )

  const register = (id: symbol, meta: WizardStepMeta): WizardStepHandle => {
    const handle = registry.register(id, meta)
    const index = computed<number>(() => handle.index.value - 1)
    return {
      index,
      active: computed<boolean>(() => index.value === shown.value)
    }
  }

  provide(WizardInjectionKey, {
    steps,
    activeStep: current,
    total,
    loading: computed<boolean>(() => props.loading),
    register,
    attach: registry.attach,
    unregister: registry.unregister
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

  const scrollEl = ref<InstanceType<typeof ScrollArea> | null>(null)
  watch(
    current,
    () => {
      if (!mounted.value) return
      const viewport: unknown = scrollEl.value?.$el
      if (viewport instanceof HTMLElement) viewport.scrollTo?.({ top: 0 })
    },
    { flush: 'post' }
  )
</script>

<template>
  <section
    data-slot="wizard"
    v-bind="$attrs"
    :aria-label="ariaLabel || undefined"
    :data-testid="testId"
    :data-loading="loading || null"
    :data-active-step="shown"
    class="@container/wizard flex h-full min-h-0 w-full flex-1"
  >
    <div
      class="@max-2xl/wizard:hidden w-(--container-3xs) shrink-0 overflow-y-auto border-e-(length:--border-width-default) border-(--border-default) px-(--spacing-md) py-(--layout-section-gap)"
    >
      <Stepper v-model="railValue">
        <StepperStep
          v-for="(step, index) in steps"
          :key="step.id"
          :value="String(index)"
          :title="step.title"
          :description="step.optional ? t('wizard.optional') : ''"
          :status="railState(step, index)"
          :disabled="loading || index > reached"
          :data-invalid="step.invalid || null"
        />
      </Stepper>
    </div>
    <div class="flex min-w-0 flex-1 flex-col">
      <ScrollArea
        ref="scrollEl"
        fade
        :data-testid="`${testId}__content`"
        class="flex-1"
      >
        <div
          class="layout-column-form layout-boundary-inline flex min-h-full flex-col py-(--layout-section-gap)"
        >
          <div
            v-if="$slots['header'] && !choosing"
            class="pb-(--layout-section-gap)"
          >
            <slot name="header" />
          </div>
          <p
            ref="progressEl"
            :data-testid="`${testId}__progress`"
            :data-type="choosing ? 'choice' : null"
            class="hidden text-body-sm text-(--text-muted) data-[type=choice]:text-center @max-2xl/wizard:block @max-2xl/wizard:pb-(--spacing-2xs) @max-2xl/wizard:data-[type=choice]:pb-(--spacing-md)"
          >
            <bdi>{{ progressText }}</bdi>
          </p>
          <slot />
        </div>
      </ScrollArea>
      <div
        v-if="shown > 0 || !choosing"
        :data-testid="`${testId}__bar`"
        class="shrink-0 border-t-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas)"
      >
        <div class="layout-column-form layout-boundary-inline py-(--spacing-md)">
          <div
            :data-testid="`${testId}__footer`"
            class="flex flex-wrap items-center justify-between gap-(--spacing-xs)"
          >
            <Button
              v-if="shown > 0"
              key="previous"
              variant="outline"
              size="medium"
              :label="t('wizard.previous')"
              :disabled="loading"
              @click="onPrevious"
            />
            <Button
              v-if="!choosing"
              key="primary"
              variant="primary"
              size="medium"
              :label="isLast ? submitLabel || t('wizard.submit') : t('wizard.next')"
              :loading="loading"
              class="ms-auto"
              @click="onPrimary"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
