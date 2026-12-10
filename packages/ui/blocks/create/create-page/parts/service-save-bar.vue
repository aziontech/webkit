<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { computed } from 'vue'

  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'

  export interface ServiceSaveBarProps {
    /** The request is in flight: Cancel is disabled. */
    submitting: boolean
    /** The submit binding from useCreateForm. */
    submitButton: { type: 'submit'; loading: boolean; 'aria-keyshortcuts': string | undefined }
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  const props = withDefaults(defineProps<ServiceSaveBarProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    leave: [event: MouseEvent]
    submit: [event: MouseEvent]
  }>()

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
</script>

<template>
  <SaveBar variant="centered">
    <template #actions>
      <Button
        type="button"
        :label="copy.cancel"
        variant="outline"
        size="medium"
        :disabled="submitting"
        @click="(event: MouseEvent) => emit('leave', event)"
      />
      <Button
        variant="primary"
        size="medium"
        v-bind="submitButton"
        type="button"
        @click="(event: MouseEvent) => emit('submit', event)"
      >
        {{ copy.save }}
        <Kbd
          meta
          key-name="enter"
          size="small"
          aria-hidden="true"
        />
      </Button>
    </template>
  </SaveBar>
</template>
