<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { MFA_SETTINGS_COPY, type MfaSettingsCopy } from './account-mfa-settings.mfa-settings-copy'
  import MfaMembersPanel from './account-mfa-settings-mfa-members-panel.vue'

  /** One person of the account and their second factor. */
  export interface MfaSettingsMember {
    /** Stable key. */
    id: string
    /** Display name. */
    name: string
    /** Sign-in email, shown under the name. */
    email: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
    /** The second factor in use, such as Authenticator app; empty when none. */
    method: string
    /** Whether the person signs in with a second factor. */
    enabled: boolean
    /** When the second factor was set up, or null when it is not. */
    since: Date | null
  }

  /** The page's own copy; any key replaces the English default. */
  export type MfaSettingsLabels = Partial<MfaSettingsCopy>

  export interface MfaSettingsProps {
    /** The people to list; filtered, sorted and paged in the browser. Left out, the list is empty. */
    members?: MfaSettingsMember[]
    /** A request is in flight: with no people it is the first load, with people a refresh. */
    loading?: boolean
    /** Why the MFA status could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    error?: ResourceErrorInput
    /** The reset request is in flight: the dialog stays open and Reset MFA spins; when it ends with no `resetError`, the dialog closes. */
    resetting?: boolean
    /** Why the reset was refused, shown in the dialog, which stays open for another try. */
    resetError?: string
    /** Whether the account requires MFA; the Switch shows it, so it changes only when your data does. */
    required?: boolean
    /** The request that requires MFA is in flight: the dialog stays open and Require MFA spins; when it ends with no `requireError`, the dialog closes. */
    requiring?: boolean
    /** Why the account still does not require MFA, shown in the dialog, which stays open for another try. */
    requireError?: string
    /** The request that stops requiring MFA is in flight: the dialog stays open and Stop requiring MFA spins; when it ends with no `relaxError`, the dialog closes. */
    relaxing?: boolean
    /** Why the account still requires MFA, shown in the dialog, which stays open for another try. */
    relaxError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: MfaSettingsLabels
  }

  const props = withDefaults(defineProps<MfaSettingsProps>(), {
    members: () => [],
    loading: false,
    error: '',
    resetting: false,
    resetError: '',
    required: false,
    requiring: false,
    requireError: '',
    relaxing: false,
    relaxError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    remind: [event: Event, member: MfaSettingsMember]
    reset: [event: MouseEvent, member: MfaSettingsMember]
    /** Require MFA was confirmed; `required` stays off until your page changes it. */
    require: [event: MouseEvent]
    /** Stop requiring MFA was confirmed; `required` stays on until your page changes it. */
    relax: [event: MouseEvent]
  }>()

  const copy = computed<MfaSettingsCopy>(() => ({ ...MFA_SETTINGS_COPY, ...props.labels }))

  const items = computed<MfaSettingsMember[]>(() => props.members)

  const loadFailed = computed(() => Boolean(props.error))

  const withoutMfa = computed(() => items.value.filter((member) => !member.enabled))

  const relaxDescription = computed(() => {
    const count = withoutMfa.value.length
    const after = copy.value.relaxAfter
    if (!count) return `${copy.value.relaxEveryoneKeeps} ${after}`
    return `${copy.value.relaxWithout(count)} ${after}`
  })

  const requireDescription = computed(() => {
    const count = withoutMfa.value.length
    if (!count) return copy.value.requireEveryoneUses
    const names = withoutMfa.value.map((member) => member.name).join(', ')
    return copy.value.requireWithout(count, names)
  })

  const refreshing = computed(() => props.loading && items.value.length > 0)

  const requireOpen = ref(false)
  const relaxOpen = ref(false)
  const onRequire = (value: boolean) => {
    if (value) requireOpen.value = true
    else relaxOpen.value = true
  }

  const pending = ref<MfaSettingsMember | null>(null)
  const resetOpen = ref(false)
  const pendingSettled = computed(
    () =>
      pending.value !== null &&
      !items.value.some((item) => item.id === pending.value?.id && item.enabled)
  )
  watch(pendingSettled, (settled) => {
    if (settled) resetOpen.value = false
  })
  watch(
    () => props.required,
    (isRequired) => {
      if (isRequired) requireOpen.value = false
      else relaxOpen.value = false
    }
  )

  const onReset = (_event: Event, id: string) => {
    const member = items.value.find((item) => item.id === id)
    if (!member) return
    pending.value = member
    resetOpen.value = true
  }
  const onRemind = (event: Event, id: string) => {
    const member = items.value.find((item) => item.id === id)
    if (member) emit('remind', event, member)
  }
  const reset = (event: MouseEvent) => {
    if (pending.value) emit('reset', event, pending.value)
  }
</script>

<template>
  <div
    data-block="account/account-mfa-settings"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/mfa"
            target="_blank"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.requireTitle"
                variant="compact"
                :description="copy.requireRowDescription"
              >
                <Switch
                  :model-value="required"
                  :aria-label="copy.requireSwitchAriaLabel"
                  :disabled="loading || loadFailed || requiring || relaxing"
                  @update:model-value="onRequire"
                />
              </SettingsRow>
            </Item.List>
          </template>
        </Card>

        <Alert
          v-if="!required && !loading && !loadFailed && withoutMfa.length"
          severity="warning"
        >
          {{ copy.passwordOnlyWarning(withoutMfa.length, items.length) }}
        </Alert>

        <MfaMembersPanel
          :items="items"
          :loading="loading"
          :error="error"
          :refreshing="refreshing"
          :labels="labels"
          @refresh="emit('refresh', $event)"
          @retry="emit('retry', $event)"
          @remind="onRemind"
          @reset="onReset"
        />
      </section>
    </div>

    <ConfirmDialog
      v-model:open="requireOpen"
      variant="primary"
      :title="copy.requireDialogTitle"
      :description="requireDescription"
      :confirm-label="copy.requireConfirm"
      :loading="requiring"
      :error="requireError"
      @confirm="(event: MouseEvent) => emit('require', event)"
    />

    <ConfirmDialog
      v-model:open="relaxOpen"
      :title="copy.relaxDialogTitle"
      :description="relaxDescription"
      :confirm-label="copy.relaxConfirm"
      :loading="relaxing"
      :error="relaxError"
      @confirm="(event: MouseEvent) => emit('relax', event)"
    />

    <ConfirmDialog
      v-model:open="resetOpen"
      :title="copy.resetDialogTitle"
      :description="copy.resetDescription(pending?.name ?? '')"
      :confirm-label="copy.resetConfirm"
      :loading="resetting"
      :error="resetError"
      @confirm="reset"
    />
  </div>
</template>
