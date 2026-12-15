<script setup lang="ts">
  import { computed, inject, provide, useAttrs, useId } from 'vue'

  import { useDropdownMenuContext } from '../composables/use-dropdown-menu-context'
  import { DropdownMenuGroupInjectionKey } from '../injection-key'

  defineOptions({
    name: 'DropdownMenuGroup',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
    header(): unknown
    footer(): unknown
  }>()

  export interface DropdownMenuGroupProps {
    /** Section label rendered above the options. Omit for an unlabeled group. */
    label?: string
  }

  const props = withDefaults(defineProps<DropdownMenuGroupProps>(), {
    label: ''
  })

  const attrs = useAttrs()
  const ctx = useDropdownMenuContext()

  const uid = useId()
  const labelId = `${uid}-label`

  const parentRendered = inject(DropdownMenuGroupInjectionKey, null)
  const inPanel = parentRendered !== null
  const rendered = () => (parentRendered ? parentRendered() : Boolean(ctx.panelBodyEl.value))

  provide(DropdownMenuGroupInjectionKey, rendered)

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'dropdown-menu-group'
  )

  const hasLabel = computed(() => props.label.length > 0)
</script>

<template>
  <Teleport
    v-if="rendered()"
    :to="ctx.panelBodyEl.value ?? 'body'"
    :disabled="inPanel"
  >
    <div
      v-bind="attrs"
      role="group"
      :aria-labelledby="hasLabel ? labelId : undefined"
      :data-testid="testId"
      data-slot="dropdown-menu-group"
      class="flex flex-col [&:not(:first-child)]:mt-(--spacing-sm) [&:not(:first-child)]:border-t [&:not(:first-child)]:border-(--border-default) [&:not(:first-child)]:pt-(--spacing-xs)"
    >
      <div class="flex flex-col px-(--spacing-2xs)">
        <div
          v-if="hasLabel"
          :id="labelId"
          :data-testid="`${testId}__label`"
          class="truncate px-(--spacing-sm) py-(--spacing-2xs) text-label-sm text-(--text-muted)"
        >
          {{ label }}
        </div>

        <div
          v-if="$slots['header']"
          :data-testid="`${testId}__header`"
          class="px-(--spacing-sm) py-(--spacing-2xs)"
        >
          <slot name="header" />
        </div>

        <slot />

        <div
          v-if="$slots['footer']"
          :data-testid="`${testId}__footer`"
          class="px-(--spacing-sm) py-(--spacing-2xs)"
        >
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
  <div
    v-else
    hidden
  >
    <slot />
  </div>
</template>
