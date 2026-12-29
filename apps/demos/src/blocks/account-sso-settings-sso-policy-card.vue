<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, useId } from 'vue'

  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'
  import type { SsoSettingsOwner } from './account-sso-settings.vue'

  export interface SsoPolicyCardProps {
    /** The identity provider name. */
    provider: string
    /** Whether the last test sign-in worked. */
    tested: boolean
    /** Whether the email domain is verified. */
    verified: boolean
    /** The account owners, who keep their password. */
    owners: SsoSettingsOwner[]
    /** How many people the requirement changes. */
    peopleCount: number
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SsoSettingsCopy>
  }

  const props = withDefaults(defineProps<SsoPolicyCardProps>(), { labels: () => ({}) })

  const required = defineModel<boolean>('required', { required: true })

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))
  const { locale } = useLocale()
  const reasonId = useId()

  const recoverers = computed(() => props.owners.filter((owner) => owner.mfaEnabled))
  const recovererNames = computed(() =>
    new Intl.ListFormat(locale.value, { type: 'conjunction' }).format(
      recoverers.value.map((owner) => owner.name)
    )
  )
  const blocker = computed(() => {
    if (required.value) return ''
    if (!props.verified) return copy.value.requireNeedsDomain
    if (!props.tested) return copy.value.requireNeedsTest
    return recoverers.value.length ? '' : copy.value.requireNeedsOwner
  })

  const requireOpen = ref(false)
  const relaxOpen = ref(false)
  const onSwitch = (next: boolean) => {
    if (next) requireOpen.value = true
    else relaxOpen.value = true
  }
  const confirmRequire = () => {
    requireOpen.value = false
    if (!blocker.value) required.value = true
  }
  const confirmRelax = () => {
    relaxOpen.value = false
    required.value = false
  }
</script>

<template>
  <SettingsGroup
    :label="copy.policyLabel"
    :hint="copy.policyHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.requireTitle"
            variant="compact"
          >
            <template #description>
              {{ copy.requireDescription }}
              <span
                v-if="blocker"
                :id="reasonId"
                class="block text-(--text-default)"
                >{{ blocker }}</span
              >
            </template>
            <Switch
              :model-value="required"
              :aria-label="copy.requireTitle"
              :aria-describedby="blocker ? reasonId : undefined"
              :disabled="Boolean(blocker)"
              @update:model-value="onSwitch"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>

    <ConfirmDialog
      v-model:open="requireOpen"
      variant="primary"
      size="small"
      :title="copy.requireDialogTitle"
      :description="copy.requireDialogDescription(peopleCount, provider)"
      :confirm-label="copy.requireConfirm"
      @confirm="confirmRequire"
    >
      <Alert :severity="recoverers.length > 1 ? 'info' : 'warning'">
        {{ copy.requireRecovery(recovererNames, recoverers.length) }}
        <template v-if="recoverers.length === 1">{{ copy.requireOneOwner }}</template>
      </Alert>
    </ConfirmDialog>
    <ConfirmDialog
      v-model:open="relaxOpen"
      variant="danger"
      size="small"
      :title="copy.relaxDialogTitle"
      :description="copy.relaxDialogDescription"
      :confirm-label="copy.relaxConfirm"
      @confirm="confirmRelax"
    />
  </SettingsGroup>
</template>
