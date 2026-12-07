<script setup lang="ts">
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator, { type Severity } from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import type { SettingsApiKeySavedKey, SettingsApiKeyStatus } from '../settings-api-key.vue'

  export interface ApiKeyStatusRowProps {
    /** The picked provider's saved key; left out, no key is saved. */
    saved?: SettingsApiKeySavedKey
    /** The test of the saved key. */
    status: SettingsApiKeyStatus
  }

  const props = defineProps<ApiKeyStatusRowProps>()

  const state = computed<{ severity: Severity; label: string; loading: boolean }>(() => {
    if (!props.saved) return { severity: 'neutral', label: 'No key saved', loading: false }
    if (props.status === 'running') return { severity: 'info', label: 'Testing', loading: true }
    if (props.status === 'success')
      return { severity: 'success', label: 'Connected', loading: false }
    if (props.status === 'error')
      return { severity: 'danger', label: 'Connection failed', loading: false }
    return { severity: 'info', label: 'Saved', loading: false }
  })
</script>

<template>
  <SettingsRow
    title="Status"
    description="Whether a key is saved for this provider and if it works."
  >
    <div
      role="status"
      class="flex w-full flex-wrap items-center gap-(--spacing-xs)"
    >
      <StatusIndicator
        :severity="state.severity"
        :loading="state.loading"
        :label="state.label"
      />
      <bdi
        v-if="saved"
        dir="ltr"
        class="text-label-code-sm text-(--text-muted)"
        >{{ saved.masked }}</bdi
      >
    </div>
  </SettingsRow>
</template>
