<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'
  import SsoConnectionCard from './account-sso-settings-sso-connection-card.vue'
  import SsoConnectionDrawer from './account-sso-settings-sso-connection-drawer.vue'
  import SsoDomainCard from './account-sso-settings-sso-domain-card.vue'
  import SsoPageState from './account-sso-settings-sso-page-state.vue'
  import SsoPolicyCard from './account-sso-settings-sso-policy-card.vue'
  import SsoRecoveryCard from './account-sso-settings-sso-recovery-card.vue'

  /** How the identity provider talks to the account. */
  export type SsoSettingsProtocol = 'saml' | 'oidc'

  /** The identity provider saved for the account. */
  export interface SsoSettingsConnection {
    /** The provider name people see on the sign-in page. */
    name: string
    /** SAML 2.0 or OpenID Connect. */
    protocol: SsoSettingsProtocol
    /** The saved values: entityId, signInUrl and certificate for SAML; clientId, authorizationUrl, tokenUrl, userInfoUrl and scopes for OIDC. */
    details: Record<string, string>
    /** Whether a client secret is saved; the secret itself never reaches the page. */
    secretSaved?: boolean
    /** When the SAML certificate expires. */
    certificateExpiresAt?: Date | null
  }

  /** The last test sign-in with the saved details. */
  export interface SsoSettingsTest {
    /** pending (not run since the last save), running, success or error. */
    status: 'pending' | 'running' | 'success' | 'error'
    /** When it finished. */
    at?: Date | null
    /** Why it failed and what to fix. */
    message?: string
  }

  /** The email domain and the DNS record that proves it. */
  export interface SsoSettingsDomain {
    /** The domain, such as example.com. */
    name: string
    /** pending, running (a check is in flight), success (verified) or error (record not found). */
    status: 'pending' | 'running' | 'success' | 'error'
    /** The name of the TXT record. */
    recordName: string
    /** The value of the TXT record. */
    recordValue: string
  }

  /** An account owner, who can always sign in without SSO. */
  export interface SsoSettingsOwner {
    /** Stable key. */
    id: string
    /** Display name. */
    name: string
    /** Sign-in email. */
    email: string
    /** Whether the owner has MFA; only an owner with it counts as a recovery path. */
    mfaEnabled: boolean
  }

  /** The values of the account the reader copies to the identity provider. */
  export interface SsoSettingsServiceProvider {
    /** SAML: where the provider posts its answer. */
    acsUrl: string
    /** SAML: the audience the provider signs for. */
    entityId: string
    /** OIDC: where the provider sends people back. */
    redirectUri: string
  }

  /** What Save details sends. */
  export interface SsoSettingsSaveValue {
    /** The provider name. */
    name: string
    /** The email domain; a new one needs verification again. */
    domain: string
    /** SAML 2.0 or OpenID Connect. */
    protocol: SsoSettingsProtocol
    /** The values of that protocol, keyed as in `SsoSettingsConnection`. */
    details: Record<string, string>
    /** The client secret as typed; empty keeps the saved one. */
    clientSecret: string
  }

  /** The page's own copy; any key replaces the English default. */
  export type SsoSettingsLabels = Partial<SsoSettingsCopy>

  export interface SsoSettingsProps {
    /** The saved identity provider. Left out, the page says SSO is not set up. */
    connection?: SsoSettingsConnection | null
    /** The last test sign-in; a save sets it back to pending. */
    test?: SsoSettingsTest
    /** The email domain and its DNS record. */
    domain?: SsoSettingsDomain | null
    /** The account owners; SSO can be required only while one of them has MFA. */
    owners?: SsoSettingsOwner[]
    /** How many people the requirement changes, owners left out. */
    peopleCount?: number
    /** The values to copy to the identity provider. */
    serviceProvider?: SsoSettingsServiceProvider | null
    /** The sign-in page that takes an owner's password while SSO is required. */
    recoveryUrl?: string
    /** Whether the plan includes SSO; false shows how to ask for it. */
    available?: boolean
    /** The first load is in flight. */
    loading?: boolean
    /** Why the settings did not load, as a message or a `ResourceError`: 403 shows the permission state, others an alert with Try again. */
    error?: ResourceErrorInput
    /** The details are being saved: the drawer locks and Save spins; it closes when this ends with no `saveError`. */
    saving?: boolean
    /** Why the save failed, shown in the drawer. */
    saveError?: string
    /** The disconnect request is in flight: the dialog stays open and Disconnect spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the disconnect was refused, shown in the dialog, which stays open for another try. */
    deleteError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SsoSettingsLabels
  }

  const props = withDefaults(defineProps<SsoSettingsProps>(), {
    connection: null,
    test: () => ({ status: 'pending' }),
    domain: null,
    owners: () => [],
    peopleCount: 0,
    serviceProvider: null,
    recoveryUrl: '',
    available: true,
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event, value: SsoSettingsSaveValue]
    test: [event: MouseEvent]
    'verify-domain': [event: MouseEvent]
    disconnect: [event: MouseEvent]
    'request-access': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  /** Whether everyone but the owners must sign in through the identity provider. */
  const required = defineModel<boolean>('required', { default: false })
  /** Whether the details drawer is open. */
  const editing = defineModel<boolean>('editing', { default: false })

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))

  const ready = computed(
    () => props.available && !props.loading && !props.error && Boolean(props.connection)
  )

  const pendingSave = ref<{ event: Event; value: SsoSettingsSaveValue } | null>(null)
  const saveRequiredOpen = ref(false)
  const onSave = (event: Event, value: SsoSettingsSaveValue) => {
    if (!required.value) {
      emit('save', event, value)
      return
    }
    pendingSave.value = { event, value }
    saveRequiredOpen.value = true
  }
  const confirmSave = () => {
    const held = pendingSave.value
    saveRequiredOpen.value = false
    pendingSave.value = null
    if (!held) return
    required.value = false
    emit('save', held.event, held.value)
  }

  watch(
    () => props.saving,
    (now, before) => {
      if (before && !now && !props.saveError) editing.value = false
    }
  )

  const disconnectOpen = ref(false)
  const disconnectFailure = ref('')
  const disconnectName = ref('')
  const askDisconnect = () => {
    disconnectName.value = props.connection?.name ?? ''
    disconnectFailure.value = ''
    disconnectOpen.value = true
  }
  const confirmDisconnect = (event: MouseEvent) => {
    if (!props.deleting) emit('disconnect', event)
  }
  watch([() => props.deleting, () => props.deleteError], ([busy, message], [wasBusy]) => {
    disconnectFailure.value = busy || !disconnectOpen.value ? '' : message
    if (wasBusy && !busy && !message) disconnectOpen.value = false
  })
  watch(
    () => props.connection,
    (connection) => {
      if (!connection) disconnectOpen.value = false
    }
  )
</script>

<template>
  <div
    data-block="account/account-sso-settings"
    class="flex flex-1 flex-col"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
        size="small"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/sso"
            target="_blank"
          />
        </template>
      </PageHeader>

      <SsoPageState
        v-if="!ready"
        :available="available"
        :loading="loading"
        :error="error"
        :labels="labels"
        @set-up="editing = true"
        @request-access="emit('request-access', $event)"
        @retry="emit('retry', $event)"
      />

      <div
        v-else-if="connection"
        class="layout-section-start flex min-w-0 flex-col"
      >
        <SsoConnectionCard
          :connection="connection"
          :test="test"
          :required="required"
          :labels="labels"
          @edit="editing = true"
          @test="emit('test', $event)"
        />
        <SsoDomainCard
          v-if="domain"
          :domain="domain"
          :labels="labels"
          @verify="emit('verify-domain', $event)"
        />
        <SsoPolicyCard
          v-model:required="required"
          :provider="connection.name"
          :tested="test.status === 'success'"
          :verified="domain?.status === 'success'"
          :owners="owners"
          :people-count="peopleCount"
          :labels="labels"
        />
        <SsoRecoveryCard
          :owners="owners"
          :recovery-url="recoveryUrl"
          :labels="labels"
        />
        <SettingsGroup :label="copy.disconnectLabel">
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.disconnectTitle"
                  :description="required ? copy.disconnectBlocked : copy.disconnectDescription"
                  variant="compact"
                  stackable
                >
                  <Button
                    :label="copy.disconnect"
                    variant="outline"
                    size="medium"
                    :disabled="required"
                    :disabled-reason="copy.disconnectBlocked"
                    @click="askDisconnect"
                  />
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>
      </div>
    </div>

    <SsoConnectionDrawer
      v-model:open="editing"
      :connection="connection"
      :domain="domain?.name ?? ''"
      :service-provider="serviceProvider"
      :saving="saving"
      :error="saveError"
      :labels="labels"
      @submit="onSave"
    />

    <ConfirmDialog
      v-model:open="saveRequiredOpen"
      variant="primary"
      size="small"
      :title="copy.saveRequiredTitle"
      :description="copy.saveRequiredDescription"
      :confirm-label="copy.saveRequiredConfirm"
      @confirm="confirmSave"
    />
    <ConfirmDialog
      v-model:open="disconnectOpen"
      size="small"
      :title="copy.disconnectDialogTitle(disconnectName)"
      :description="copy.disconnectDialogDescription"
      :confirm-label="copy.disconnect"
      :confirmation-phrase="disconnectName"
      :loading="deleting"
      @confirm="confirmDisconnect"
    >
      <template
        v-if="disconnectFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="disconnectFailure"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
