<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'
  import type { SsoSettingsOwner } from './account-sso-settings.vue'

  export interface SsoRecoveryCardProps {
    /** The account owners. */
    owners: SsoSettingsOwner[]
    /** The sign-in page that takes an owner's password. */
    recoveryUrl: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SsoSettingsCopy>
  }

  const props = withDefaults(defineProps<SsoRecoveryCardProps>(), { labels: () => ({}) })

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.recoveryLabel"
    :hint="copy.recoveryHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-md)">
      <p class="text-body-sm text-(--text-muted)">{{ copy.recoveryDescription }}</p>
      <Card :padded="false">
        <template #default>
          <Item.List :aria-label="copy.ownersAriaLabel">
            <SettingsRow
              v-for="owner in owners"
              :key="owner.id"
              :title="owner.name"
              :description="owner.email"
              variant="compact"
            >
              <StatusIndicator
                :severity="owner.mfaEnabled ? 'success' : 'warning'"
                :label="owner.mfaEnabled ? copy.ownerReady : copy.ownerNoMfa"
              />
            </SettingsRow>
            <SettingsRow
              v-if="recoveryUrl"
              :title="copy.recoveryLink"
              variant="stacked"
            >
              <CopyText
                :value="recoveryUrl"
                :aria-label="copy.copyRecoveryLink"
                class="w-full"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </div>
  </SettingsGroup>
</template>
