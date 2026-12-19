<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useId, watch } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { useWizardContext } from '../composables/use-wizard-context'

  defineOptions({
    name: 'WizardStep',
    inheritAttrs: false
  })

  /** The sort of step: `form` holds fields and Next; `choice` is answered by picking, so it shows only its content and no Next. */
  export type WizardStepType = 'form' | 'choice'

  export interface WizardStepProps {
    /** What this step decides, in the reader's words; shown in the rail and as the step heading. */
    title?: string
    /** One line under the heading saying what the step is for; omitted when empty. */
    description?: string
    /** Marks the step as skippable: shows Optional beside the title in the rail and in the header. */
    optional?: boolean
    /** The step holds an error: the rail shows it in the error state and the step root carries data-invalid. */
    invalid?: boolean
    /**
     * The sort of step: `form` shows its heading and the Next action; `choice` is answered by picking,
     * so its heading is read only by screen readers and the wizard hides the page heading and Next
     * while it is on screen.
     */
    type?: WizardStepType
  }

  const props = withDefaults(defineProps<WizardStepProps>(), {
    title: '',
    description: '',
    optional: false,
    invalid: false,
    type: 'form'
  })

  defineSlots<{
    /** The step's content (fields, review summary). */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ wizard: en.wizard })
  const context = useWizardContext()

  const id = Symbol('WizardStep')
  const { index, active } = context.register(id, {
    title: () => props.title,
    optional: () => props.optional,
    invalid: () => props.invalid,
    type: () => props.type
  })

  const rootEl = ref<globalThis.HTMLElement | null>(null)
  const headingEl = ref<globalThis.HTMLElement | null>(null)
  const headingId = useId()
  const counterId = useId()
  let settled = false

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'wizard-step'
  )

  watch(
    active,
    (now) => {
      if (now && settled) headingEl.value?.focus()
    },
    { flush: 'post' }
  )

  onMounted(() => {
    context.attach(id, rootEl.value)
    void nextTick(() => {
      settled = true
    })
  })

  onBeforeUnmount(() => context.unregister(id))
</script>

<template>
  <div
    ref="rootEl"
    data-slot="wizard-step"
    v-bind="$attrs"
    role="group"
    :aria-labelledby="active ? headingId : undefined"
    :hidden="!active"
    :data-testid="testId"
    :data-active="active || null"
    :data-optional="optional || null"
    :data-invalid="invalid || null"
  >
    <Transition enter-active-class="animate-content-enter motion-reduce:animate-none">
      <div v-if="active">
        <div
          :data-testid="`${testId}__header`"
          class="flex flex-col gap-(--spacing-2xs) data-[type=choice]:sr-only"
          :data-type="type"
        >
          <p
            :id="counterId"
            class="sr-only"
          >
            {{ t('wizard.stepOf', { step: index + 1, total: context.total.value }) }}
          </p>
          <div class="flex items-baseline gap-(--spacing-xs)">
            <h2
              :id="headingId"
              ref="headingEl"
              tabindex="-1"
              :aria-describedby="counterId"
              class="text-title-sm text-(--text-default) outline-none"
            >
              {{ title }}
            </h2>
            <span
              v-if="optional"
              class="text-body-sm text-(--text-muted)"
              >{{ t('wizard.optional') }}</span
            >
          </div>
          <p
            v-if="description"
            class="text-body-sm text-(--text-muted)"
          >
            {{ description }}
          </p>
        </div>
        <div
          class="pt-(--spacing-lg) data-[type=choice]:pt-0"
          :data-type="type"
        >
          <slot />
        </div>
      </div>
    </Transition>
  </div>
</template>
