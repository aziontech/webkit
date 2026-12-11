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

  import { sampleMembers } from './account-mfa-settings.sample'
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

  export interface MfaSettingsProps {
    /** The people to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    members?: MfaSettingsMember[]
    /** A request is in flight: with no people it is the first load, with people a refresh. */
    loading?: boolean
    /** Why the MFA status could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
  }

  const props = withDefaults(defineProps<MfaSettingsProps>(), {
    members: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    remind: [event: Event, member: MfaSettingsMember]
    reset: [event: MouseEvent, member: MfaSettingsMember]
  }>()

  const required = defineModel<boolean>('required', { default: false })

  const source = computed<MfaSettingsMember[]>(
    () => props.members ?? (props.loading || props.error ? [] : sampleMembers)
  )
  const items = ref<MfaSettingsMember[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const loadFailed = computed(() => Boolean(props.error))

  const withoutMfa = computed(() => items.value.filter((member) => !member.enabled))

  const relaxDescription = computed(() => {
    const count = withoutMfa.value.length
    const after = 'New people and anyone whose MFA is reset can then sign in with a password only.'
    if (!count) return `Everyone keeps the MFA they set up. ${after}`
    return `${count} ${count === 1 ? 'person' : 'people'} without MFA can sign in again. ${after}`
  })

  const requireDescription = computed(() => {
    const count = withoutMfa.value.length
    if (!count)
      return 'Everyone in the account already uses MFA. New people set it up at their first sign-in.'
    const names = withoutMfa.value.map((member) => member.name).join(', ')
    return (
      `${count} ${count === 1 ? 'person does' : 'people do'} not use MFA yet (${names}). ` +
      'They are asked to set it up at their next sign-in and cannot use the account until they do.'
    )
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
    if (!member) return
    items.value = items.value.map((item) =>
      item.id === member.id ? { ...item, enabled: false, method: '', since: null } : item
    )
    resetOpen.value = false
    emit('reset', event, member)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        title="Multi-factor authentication"
        description="Who signs in with a second factor, and whether the account requires one."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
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
                title="Require MFA"
                variant="compact"
                description="Everyone in the account must use a second factor to sign in. People without one set it up at their next sign-in."
              >
                <Switch
                  :model-value="required"
                  aria-label="Require MFA"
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
          {{ withoutMfa.length }} of {{ items.length }} people sign in with a password only. Require
          MFA, or remind them to set it up.
        </Alert>

        <MfaMembersPanel
          :items="items"
          :loading="loading"
          :error="error"
          :refreshing="refreshing"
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
      title="Require MFA"
      :description="requireDescription"
      confirm-label="Require MFA"
      size="small"
      @confirm="confirmRequire"
    />

    <ConfirmDialog
      v-model:open="relaxOpen"
      variant="danger"
      title="Stop requiring MFA"
      :description="relaxDescription"
      confirm-label="Stop requiring MFA"
      size="small"
      @confirm="confirmRelax"
    />

    <ConfirmDialog
      v-model:open="resetOpen"
      title="Reset MFA"
      :description="`${pending?.name ?? ''} loses the second factor they set up and signs in with their password only until they set one up again. Use it when they lost their device.`"
      confirm-label="Reset MFA"
      size="small"
      @confirm="reset"
    />
  </div>
</template>
