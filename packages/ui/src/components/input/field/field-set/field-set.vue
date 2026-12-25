<script setup lang="ts">
  import { computed, provide, ref, useAttrs, useId } from 'vue'

  import { FieldSetInjectionKey, type FieldSetPartType } from '../injection-key'

  defineOptions({
    name: 'FieldSet',
    inheritAttrs: false
  })

  export interface FieldSetProps {
    /** Folds the FieldGroup of the set behind a disclosure button in its FieldLegend; a FieldDescription stays visible as the summary of the values in effect. */
    collapsible?: boolean
    /** Initial open state of a collapsible set when `v-model:open` is unbound. */
    defaultOpen?: boolean
  }

  const props = withDefaults(defineProps<FieldSetProps>(), {
    collapsible: false,
    defaultOpen: false
  })

  /** Controlled open state of a collapsible set. Use with `v-model:open`; while unbound it follows `defaultOpen` and toggles locally. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  defineSlots<{
    /** FieldLegend, an optional FieldDescription and the FieldGroup of fields (the part a collapsible set folds). */
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-set'
  })

  const isOpen = computed<boolean>(() => !props.collapsible || (open.value ?? props.defaultOpen))
  const dataState = computed(() => {
    if (props.collapsible) return isOpen.value ? 'open' : 'closed'
    return typeof attrs['data-state'] === 'string' ? attrs['data-state'] : undefined
  })
  const panelId = `field-set-panel-${useId()}`
  let panelClaimed = false

  const parts = ref<{ kind: FieldSetPartType; id: string }[]>([])
  const idsOf = (...kinds: FieldSetPartType[]) =>
    parts.value
      .filter((part) => kinds.includes(part.kind))
      .map((part) => part.id)
      .join(' ') || undefined

  const labelledBy = computed(() => idsOf('legend'))
  const ariaLabelledBy = computed(() =>
    typeof attrs['aria-labelledby'] === 'string' ? attrs['aria-labelledby'] : labelledBy.value
  )

  provide(FieldSetInjectionKey, {
    labelledBy,
    describedBy: computed(() => idsOf('description', 'error')),
    register: (kind, id) => {
      parts.value = [...parts.value, { kind, id }]
      return () => {
        parts.value = parts.value.filter((part) => part.id !== id)
      }
    },
    collapsible: computed(() => props.collapsible),
    open: isOpen,
    toggle: () => {
      open.value = !isOpen.value
    },
    panelId,
    claimPanel: () => {
      if (panelClaimed) return false
      panelClaimed = true
      return true
    }
  })

  const ROOT_CLASS =
    'm-0 flex min-w-0 flex-col gap-(--field-set-gap) border-0 p-0 [--field-set-gap:var(--spacing-md)] ' +
    'has-[>[data-slot=field-legend]+[data-slot=field-description]]:[--field-set-gap:var(--spacing-sm)]'
</script>

<template>
  <fieldset
    v-bind="$attrs"
    :aria-labelledby="ariaLabelledBy"
    data-slot="field-set"
    :data-testid="testId"
    :data-collapsible="collapsible || null"
    :data-state="dataState"
    :class="ROOT_CLASS"
  >
    <slot />
  </fieldset>
</template>
