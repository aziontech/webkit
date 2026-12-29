<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import Item from '@aziontech/ui/item'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'
  import type { SsoSettingsDomain } from './account-sso-settings.vue'

  export interface SsoDomainCardProps {
    /** The email domain and its DNS record. */
    domain: SsoSettingsDomain
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SsoSettingsCopy>
  }

  const props = withDefaults(defineProps<SsoDomainCardProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    verify: [event: MouseEvent]
  }>()

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))
  const checking = computed(() => props.domain.status === 'running')
  const state = computed(
    () =>
      ({
        pending: { severity: 'warning', label: copy.value.domainPending },
        running: { severity: 'neutral', label: copy.value.domainChecking },
        success: { severity: 'success', label: copy.value.domainVerified },
        error: { severity: 'danger', label: copy.value.domainFailed }
      })[props.domain.status] as {
        severity: 'warning' | 'neutral' | 'success' | 'danger'
        label: string
      }
  )
</script>

<template>
  <SettingsGroup
    :label="copy.domainLabel"
    :hint="copy.domainHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="domain.name"
            variant="compact"
            stackable
          >
            <StatusIndicator
              :severity="state.severity"
              :loading="checking"
              :label="state.label"
              role="status"
            />
          </SettingsRow>
          <Item v-if="domain.status !== 'success'">
            <Item.Content>
              <div
                class="flex min-w-0 flex-col items-start gap-(--spacing-md)"
                data-testid="account-sso-settings__record"
              >
                <p class="text-body-sm text-(--text-muted)">
                  {{ copy.domainInstructions(domain.name) }}
                </p>
                <KeyValueList
                  :aria-label="copy.domainLabel"
                  class="w-full"
                >
                  <KeyValueList.Item :label="copy.recordType">{{
                    copy.recordTypeValue
                  }}</KeyValueList.Item>
                  <KeyValueList.Item :label="copy.recordName">
                    <CopyText
                      :value="domain.recordName"
                      :aria-label="copy.copyRecordName"
                      wrap-lines
                    />
                  </KeyValueList.Item>
                  <KeyValueList.Item :label="copy.recordValue">
                    <CopyText
                      :value="domain.recordValue"
                      :aria-label="copy.copyRecordValue"
                      wrap-lines
                    />
                  </KeyValueList.Item>
                </KeyValueList>
                <Button
                  :label="copy.checkAgain"
                  variant="outline"
                  size="medium"
                  icon="az az-refresh"
                  :loading="checking"
                  @click="emit('verify', $event)"
                />
              </div>
            </Item.Content>
          </Item>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
