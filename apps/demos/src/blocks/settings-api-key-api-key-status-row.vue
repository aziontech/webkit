<script setup lang="ts">
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator, { type Severity } from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './settings-api-key.api-key-copy'
  import type { SettingsApiKeySavedKey, SettingsApiKeyStatus } from './settings-api-key.vue'

  export interface ApiKeyStatusRowProps {
    /** The picked provider's saved key; left out, no key is saved. */
    saved?: SettingsApiKeySavedKey
    /** The test of the saved key. */
    status: SettingsApiKeyStatus
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ApiKeyCopy>
  }

  const props = withDefaults(defineProps<ApiKeyStatusRowProps>(), {
    saved: undefined,
    labels: () => ({})
  })

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

  const state = computed<{ severity: Severity; label: string; loading: boolean }>(() => {
    if (!props.saved) return { severity: 'neutral', label: copy.value.statusNoKey, loading: false }
    if (props.status === 'running')
      return { severity: 'info', label: copy.value.statusTesting, loading: true }
    if (props.status === 'success')
      return { severity: 'success', label: copy.value.statusConnected, loading: false }
    if (props.status === 'error')
      return { severity: 'danger', label: copy.value.statusFailed, loading: false }
    return { severity: 'info', label: copy.value.statusSaved, loading: false }
  })
</script>

<template>
  <SettingsRow
    :title="copy.statusTitle"
    :description="copy.statusDescription"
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
