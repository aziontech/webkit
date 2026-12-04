<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import type { AssistantDiagnosis } from '../lib/assistant-model'

  const props = defineProps<{ data: unknown; streaming: boolean }>()

  const diagnosis = computed(
    () =>
      (props.data && typeof props.data === 'object'
        ? props.data
        : {}) as Partial<AssistantDiagnosis>
  )

  const FIELDS: { key: keyof AssistantDiagnosis; label: string }[] = [
    { key: 'workload', label: 'Workload' },
    { key: 'domain', label: 'Domain' },
    { key: 'status', label: 'Status' },
    { key: 'cause', label: 'Cause' },
    { key: 'nextStep', label: 'Next step' }
  ]
</script>

<template>
  <div :aria-busy="streaming ? 'true' : undefined">
    <KeyValueList aria-label="acme-store diagnosis">
      <KeyValueList.Item
        v-for="field in FIELDS"
        :key="field.key"
        :label="field.label"
      >
        <Skeleton
          v-if="streaming && !diagnosis[field.key]"
          width="8rem"
        />
        <StatusIndicator
          v-else-if="field.key === 'status' && diagnosis.status"
          severity="success"
          :label="diagnosis.status"
        />
        <template v-else>{{ diagnosis[field.key] }}</template>
      </KeyValueList.Item>
    </KeyValueList>
  </div>
</template>
