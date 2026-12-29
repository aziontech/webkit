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
    /** Copy that replaces the English defaults, key by key. */
    labels?: MfaSettingsLabels
  }

  const props = withDefaults(defineProps<MfaSettingsProps>(), {
    members: () => [],
    loading: false,
    error: '',
    resetting: false,
    resetError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    remind: [event: Event, member: MfaSettingsMember]
    reset: [event: MouseEvent, member: MfaSettingsMember]
  }>()

  const required = defineModel<boolean>('required', { default: false })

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
  const confirmRelax = () => {
    required.value = false
    relaxOpen.value = false
  }
  const confirmRequire = () => {
    required.value = true
    requireOpen.value = false
  }

  const pending = ref<MfaSettingsMember | null>(null)
  const resetOpen = ref(false)
  const resetFailure = ref('')
  const pendingSettled = computed(
    () =>
      pending.value !== null &&
      !items.value.some((item) => item.id === pending.value?.id && item.enabled)
  )

  watch(resetOpen, (isOpen) => {
    if (isOpen) resetFailure.value = ''
  })
  watch([() => props.resetting, () => props.resetError], ([busy, message], [wasBusy]) => {
    resetFailure.value = busy || !resetOpen.value ? '' : message
    if (wasBusy && !busy && !message) resetOpen.value = false
  })
  watch(pendingSettled, (settled) => {
    if (settled) resetOpen.value = false
  })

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
    const member = pending.value
    if (!member || props.resetting) return
    emit('reset', event, member)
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
                  :disabled="loading || loadFailed"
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
      size="small"
      @confirm="confirmRequire"
    />

    <ConfirmDialog
      v-model:open="relaxOpen"
      variant="danger"
      :title="copy.relaxDialogTitle"
      :description="relaxDescription"
      :confirm-label="copy.relaxConfirm"
      size="small"
      @confirm="confirmRelax"
    />

    <ConfirmDialog
      v-model:open="resetOpen"
      :title="copy.resetDialogTitle"
      :description="copy.resetDescription(pending?.name ?? '')"
      :confirm-label="copy.resetConfirm"
      size="small"
      :loading="resetting"
      @confirm="reset"
    >
      <template
        v-if="resetFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="resetFailure"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
