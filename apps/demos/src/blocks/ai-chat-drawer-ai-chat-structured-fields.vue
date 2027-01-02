<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  export interface AiChatStructuredField {
    /** The key of the value in the structured data. */
    key: string
    /** The label shown beside the value. */
    label: string
    /** How the value draws: plain text, or a status indicator. */
    type?: 'text' | 'status'
  }

  const props = withDefaults(
    defineProps<{
      /** The structured data, partial while it streams. */
      data: unknown
      /** The fields to show, in order. */
      fields: AiChatStructuredField[]
      /** The data is still arriving. */
      streaming?: boolean
      /** Accessible name of the list. */
      ariaLabel?: string
    }>(),
    { streaming: false, ariaLabel: '' }
  )

  function fieldValue(key: string): string {
    if (!props.data || typeof props.data !== 'object') return ''
    const value: unknown = Reflect.get(props.data, key)
    return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  }
</script>

<template>
  <div :aria-busy="streaming ? 'true' : undefined">
    <KeyValueList :aria-label="ariaLabel || undefined">
      <KeyValueList.Item
        v-for="field in fields"
        :key="field.key"
        :label="field.label"
      >
        <Skeleton
          v-if="streaming && !fieldValue(field.key)"
          width="8rem"
        />
        <StatusIndicator
          v-else-if="field.type === 'status' && fieldValue(field.key)"
          severity="success"
          :label="fieldValue(field.key)"
        />
        <template v-else>{{ fieldValue(field.key) }}</template>
      </KeyValueList.Item>
    </KeyValueList>
  </div>
</template>
