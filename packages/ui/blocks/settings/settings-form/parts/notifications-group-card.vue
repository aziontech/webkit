<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import Switch from '@aziontech/ui/switch'
  import { computed, reactive } from 'vue'

  import { useCardSave } from '../composables/use-card-save'
  import { FORM_COPY, type FormCopy } from '../form-copy'

  /** The saved Notifications group, and the values its Save sends. */
  export interface NotificationsGroupValues {
    /** Occasional product emails. */
    productUpdates: boolean
    /** Emails on a new sign-in or key change. */
    securityAlerts: boolean
  }

  export interface NotificationsGroupCardProps {
    /** The saved values; Save stays disabled until the group differs from them. */
    values?: NotificationsGroupValues
    /** Unsaved edits the group opens with, so it starts dirty. */
    defaultDraft?: Partial<NotificationsGroupValues>
    /** The save of this group is in flight: its rows lock and its Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the error toast with Retry; the edits are kept. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormCopy>
  }

  const props = withDefaults(defineProps<NotificationsGroupCardProps>(), {
    values: () => ({ productUpdates: true, securityAlerts: true }),
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{ submit: [event: Event, values: NotificationsGroupValues] }>()

  const notifications = reactive<NotificationsGroupValues>({
    ...props.values,
    ...props.defaultDraft
  })

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))

  const { dirty, submitting, submit } = useCardSave({
    id: 'notifications-group',
    values: notifications,
    saved: () => props.values,
    loading: () => props.loading,
    error: () => props.error,
    savedMessage: () => copy.value.notificationsSaved,
    failedMessage: () => copy.value.notificationsNotSaved,
    retryLabel: () => copy.value.retry,
    onSubmit: (event, values) => emit('submit', event, values)
  })
</script>

<template>
  <form
    class="layout-section-start flex flex-col gap-(--layout-group-gap)"
    :aria-label="copy.notifications"
    novalidate
    @submit.prevent="submit"
  >
    <Subheader
      :title="copy.notifications"
      size="small"
    />
    <Card :padded="false">
      <template #default>
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="submitting"
        >
          <legend class="sr-only">{{ copy.notifications }}</legend>
          <Item.List>
            <SettingsRow
              :title="copy.productUpdates"
              :description="copy.productUpdatesDescription"
              variant="compact"
            >
              <Switch
                v-model="notifications.productUpdates"
                :aria-label="copy.productUpdates"
                :disabled="submitting"
              />
            </SettingsRow>

            <SettingsRow
              :title="copy.securityAlerts"
              :description="copy.securityAlertsDescription"
              variant="compact"
            >
              <Switch
                v-model="notifications.securityAlerts"
                :aria-label="copy.securityAlerts"
                :disabled="submitting"
              />
            </SettingsRow>
          </Item.List>
        </fieldset>
      </template>
      <template #footer>
        <div class="flex w-full items-center justify-end gap-(--spacing-sm)">
          <Button
            :label="copy.save"
            variant="secondary"
            size="medium"
            type="submit"
            :loading="submitting"
            :disabled="!dirty"
          />
        </div>
      </template>
    </Card>
  </form>
</template>
