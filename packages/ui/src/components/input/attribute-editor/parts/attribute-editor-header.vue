<script setup lang="ts">
  import { inject } from 'vue'

  import { AttributeEditorInjectionKey } from '../injection-key'

  defineOptions({ name: 'AttributeEditorHeader', inheritAttrs: false })

  defineProps<{ actionCount: number }>()

  const ctx = inject(AttributeEditorInjectionKey)
  if (!ctx) throw new Error('AttributeEditorHeader must be used inside AttributeEditor.')
  const { testId, props } = ctx

  const HEADER_CLASS =
    'hidden min-w-0 grid-cols-[repeat(var(--attribute-editor-columns),minmax(0,1fr))_auto] gap-(--spacing-sm) text-label-sm text-(--text-default) ' +
    'group-data-[fit=md]:@md/attribute-editor:grid group-data-[fit=xl]:@xl/attribute-editor:grid group-data-[fit=3xl]:@3xl/attribute-editor:grid'
</script>

<template>
  <div
    aria-hidden="true"
    :class="HEADER_CLASS"
    :data-testid="`${testId}__header`"
  >
    <span
      v-for="column in props.definition"
      :key="column.key"
      class="min-w-0 truncate"
      >{{ column.label
      }}<span
        v-if="column.required"
        :data-testid="`${testId}__header-required`"
        class="ms-(--spacing-2xs) text-label-sm text-(--text-default)"
        >*</span
      ></span
    >
    <span class="flex justify-end gap-(--spacing-2xs)">
      <span
        v-for="slot in actionCount"
        :key="slot"
        class="group-data-[size=small]/attribute-editor:w-7 group-data-[size=medium]/attribute-editor:w-8 group-data-[size=large]/attribute-editor:w-10"
      />
    </span>
  </div>
</template>
