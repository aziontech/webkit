<script setup lang="ts">
  import CodeEditor from '@aziontech/ui/code-editor'
  import FieldError from '@aziontech/ui/field-error'

  import { loadMonaco } from './edit-function.function-editor'

  export interface FunctionArgumentsProps {
    /** The save is in flight: the editor is read-only. */
    saving: boolean
    /** Why the arguments are not valid JSON, shown under the editor. */
    error: string
  }

  defineProps<FunctionArgumentsProps>()

  const text = defineModel<string>('text', { required: true })
  const emit = defineEmits<{
    edit: []
  }>()
</script>

<template>
  <div class="flex min-h-0 w-full flex-1 flex-col">
    <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <CodeEditor
        id="service-arguments"
        v-model="text"
        :readonly="saving"
        language="json"
        path="args.json"
        fill
        :bordered="false"
        pad-line-numbers
        :loader="loadMonaco"
        :invalid="!!error"
        aria-label="Default arguments, as JSON"
        @update:model-value="emit('edit')"
      />
    </div>
    <div
      v-if="error"
      class="px-(--spacing-sm) py-(--spacing-xs)"
    >
      <FieldError id="service-arguments-error">{{ error }}</FieldError>
    </div>
  </div>
</template>
