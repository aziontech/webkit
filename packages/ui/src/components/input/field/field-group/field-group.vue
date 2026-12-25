<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { DISCLOSURE_FOLD } from '../../../content/lib/disclosure-fold'
  import { FieldSetInjectionKey } from '../injection-key'

  defineOptions({
    name: 'FieldGroup',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-group'
  })

  const fieldSet = inject(FieldSetInjectionKey, null)
  const isPanel = fieldSet?.claimPanel() ?? false
  const folds = computed(() => isPanel && (fieldSet?.collapsible.value ?? false))
  const open = computed(() => fieldSet?.open.value ?? true)
</script>

<template>
  <Transition
    v-if="folds"
    v-bind="DISCLOSURE_FOLD"
  >
    <div
      v-show="open"
      :id="fieldSet?.panelId"
      data-slot="field-set-panel"
      :data-testid="`${testId}__panel`"
      class="-mt-(--field-set-gap) -mb-(--spacing-2xs) grid"
    >
      <div class="-mx-(--spacing-2xs) min-h-0 overflow-hidden px-(--spacing-2xs)">
        <div class="pt-(--field-set-gap) pb-(--spacing-2xs)">
          <div
            v-bind="$attrs"
            data-slot="field-group"
            :data-testid="testId"
            class="@container/field-group flex w-full flex-col gap-(--spacing-lg) [&>[data-slot=field-group]]:gap-(--spacing-sm) pointer-coarse:[&>[data-slot=field-group]]:gap-6"
          >
            <slot />
          </div>
        </div>
      </div>
    </div>
  </Transition>
  <div
    v-else
    v-bind="$attrs"
    data-slot="field-group"
    :data-testid="testId"
    class="@container/field-group flex w-full flex-col gap-(--spacing-lg) [&>[data-slot=field-group]]:gap-(--spacing-sm) pointer-coarse:[&>[data-slot=field-group]]:gap-6"
  >
    <slot />
  </div>
</template>
