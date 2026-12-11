<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './settings-api-key.api-key-copy'

  export interface ApiKeyActionsProps {
    /** A key is saved for the picked provider: Remove key and Test connection show, and submit reads Replace key. */
    saved: boolean
    /** The save is in flight: the submit button spins and the other actions lock. */
    saving: boolean
    /** The test is in flight: Test connection spins and Remove key locks. */
    testing: boolean
    /** Nothing is typed in the key field, so Replace key is not the main action yet. */
    draftEmpty: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ApiKeyCopy>
  }

  const props = withDefaults(defineProps<ApiKeyActionsProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    remove: [event: MouseEvent]
    test: [event: MouseEvent]
  }>()

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))
</script>

<template>
  <div
    class="flex w-full flex-col-reverse items-stretch gap-(--spacing-sm) sm:flex-row sm:flex-wrap sm:items-center sm:justify-end"
  >
    <template v-if="saved">
      <Button
        type="button"
        class="sm:me-auto"
        :label="copy.removeKey"
        variant="outline"
        size="medium"
        :disabled="saving || testing"
        @click="emit('remove', $event)"
      />
      <Button
        type="button"
        :label="copy.testConnection"
        variant="outline"
        size="medium"
        :loading="testing"
        :disabled="saving"
        @click="emit('test', $event)"
      />
    </template>
    <Button
      type="submit"
      :label="saved ? copy.replaceKey : copy.saveKey"
      :variant="saved && draftEmpty ? 'outline' : 'primary'"
      size="medium"
      :loading="saving"
    />
  </div>
</template>
