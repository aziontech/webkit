<script setup lang="ts">
  import { inject } from 'vue'

  import { AttributeEditorInjectionKey } from '../injection-key'

  defineOptions({ name: 'AttributeEditorHeader', inheritAttrs: false })

  defineProps<{ actionCount: number; grouped: boolean; reorderShown: boolean }>()

  const ctx = inject(AttributeEditorInjectionKey)
  if (!ctx) throw new Error('AttributeEditorHeader must be used inside AttributeEditor.')
  const { testId, props } = ctx

  const HEADER_CLASS =
    'hidden min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-(--spacing-xs) text-label-sm text-(--text-default) ' +
    'group-data-[disabled]/attribute-editor:text-(--text-muted) data-[lead]:grid-cols-[auto_minmax(0,1fr)_auto] ' +
    'group-data-[fit=md]:@md/attribute-editor:grid group-data-[fit=xl]:@xl/attribute-editor:grid group-data-[fit=3xl]:@3xl/attribute-editor:grid'

  const SIZE_WIDTH_CLASS =
    'group-data-[size=small]/attribute-editor:w-7 group-data-[size=medium]/attribute-editor:w-8 group-data-[size=large]/attribute-editor:w-10'
</script>

<template>
  <div
    aria-hidden="true"
    :class="HEADER_CLASS"
    :data-lead="grouped || reorderShown || null"
    :data-testid="`${testId}__header`"
  >
    <span
      v-if="grouped || reorderShown"
      class="flex gap-(--spacing-2xs)"
    >
      <span
        v-if="grouped"
        class="w-12"
      />
      <span
        v-if="reorderShown"
        :class="SIZE_WIDTH_CLASS"
      />
    </span>
    <span class="grid min-w-0 grid-cols-[repeat(var(--attribute-editor-columns),minmax(0,1fr))]">
      <span
        v-for="column in props.definition"
        :key="column.key"
        class="min-w-0 truncate"
        >{{ column.label
        }}<span
          v-if="column.required"
          :data-testid="`${testId}__header-required`"
          class="ms-(--spacing-2xs) text-label-sm"
          >*</span
        ></span
      >
    </span>
    <span class="flex justify-end gap-(--spacing-2xs)">
      <span
        v-for="slot in actionCount"
        :key="slot"
        :class="SIZE_WIDTH_CLASS"
      />
    </span>
  </div>
</template>
