<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Timestamp from '@aziontech/ui/timestamp'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { SUMMARY_FIELDS } from './account-sso-settings.sso-form'
  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'
  import type { SsoSettingsConnection, SsoSettingsTest } from './account-sso-settings.vue'

  export interface SsoConnectionCardProps {
    /** The saved identity provider. */
    connection: SsoSettingsConnection
    /** The last test sign-in. */
    test: SsoSettingsTest
    /** Whether SSO is required, so a failed test may lock people out. */
    required: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SsoSettingsCopy>
  }

  const props = withDefaults(defineProps<SsoConnectionCardProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    edit: [event: MouseEvent]
    test: [event: MouseEvent]
  }>()

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))
  const protocolLabel = computed(() =>
    props.connection.protocol === 'saml' ? copy.value.protocolSaml : copy.value.protocolOidc
  )
  const { formatDate } = useLocale()
  const certificateExpiry = computed(() =>
    props.connection.certificateExpiresAt
      ? formatDate(props.connection.certificateExpiresAt, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC'
        })
      : ''
  )
  const testing = computed(() => props.test.status === 'running')
  const state = computed(
    () =>
      ({
        pending: { severity: 'neutral', label: copy.value.stateNotTested },
        running: { severity: 'neutral', label: copy.value.stateTesting },
        success: { severity: 'success', label: copy.value.stateConnected },
        error: { severity: 'danger', label: copy.value.stateFailed }
      })[props.test.status] as { severity: 'neutral' | 'success' | 'danger'; label: string }
  )
</script>

<template>
  <SettingsGroup
    :label="copy.connectionLabel"
    :hint="copy.connectionHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-md)">
      <Alert
        v-if="test.status === 'error'"
        severity="danger"
        :title="required ? copy.requiredFailedTitle : copy.testFailedTitle"
      >
        {{ test.message }}
        <template v-if="required">{{ copy.requiredFailedHelp }}</template>
      </Alert>
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="connection.name"
              :description="protocolLabel"
              variant="compact"
              stackable
            >
              <div class="flex flex-wrap items-center gap-(--spacing-md)">
                <StatusIndicator
                  :severity="state.severity"
                  :loading="testing"
                  :label="state.label"
                  role="status"
                />
                <Button
                  :label="copy.editDetails"
                  variant="outline"
                  size="medium"
                  :disabled="testing"
                  @click="emit('edit', $event)"
                />
              </div>
            </SettingsRow>
            <Item>
              <Item.Content>
                <KeyValueList :aria-label="copy.connectionLabel">
                  <KeyValueList.Item
                    v-for="{ field, labelKey } in SUMMARY_FIELDS[connection.protocol]"
                    :key="field"
                    :label="copy[labelKey]"
                  >
                    <bdi
                      dir="ltr"
                      class="min-w-0 wrap-anywhere"
                      >{{ connection.details[field] }}</bdi
                    >
                  </KeyValueList.Item>
                  <KeyValueList.Item
                    v-if="certificateExpiry"
                    :label="copy.certificateExpires"
                  >
                    {{ certificateExpiry }}
                  </KeyValueList.Item>
                  <KeyValueList.Item
                    key="key-value-list.item-2"
                    v-if="connection.secretSaved"
                    :label="copy.clientSecret"
                    >{{ copy.saved }}</KeyValueList.Item
                  >
                  <KeyValueList.Item
                    key="key-value-list.item-3"
                    v-if="test.status === 'success' && test.at"
                    :label="copy.testedAt"
                  >
                    <Timestamp
                      :value="test.at"
                      format="relative"
                    />
                  </KeyValueList.Item>
                </KeyValueList>
              </Item.Content>
            </Item>
            <SettingsRow
              :title="copy.testTitle"
              :description="copy.testDescription"
              variant="compact"
              stackable
            >
              <Button
                :label="copy.runTest"
                :variant="test.status === 'success' ? 'outline' : 'primary'"
                size="medium"
                :loading="testing"
                @click="emit('test', $event)"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </div>
  </SettingsGroup>
</template>
