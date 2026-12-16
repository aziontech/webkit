<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import {
    alertChannelOptions,
    cadenceOptions,
    deployAlertOptions,
    digestChannelOptions,
    digests,
    pickOption,
    type UserProfileNotificationSettings
  } from './account-user-profile.user-profile-model'
  import ProfileSelect from './account-user-profile-profile-select.vue'

  export interface ProfileNotificationsTabProps {
    /** Verified addresses the user can route notifications to. */
    emails: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileNotificationsTabProps>(), {
    labels: () => ({})
  })

  const form = defineModel<UserProfileNotificationSettings>('form', { required: true })

  const emit = defineEmits<{
    'view-watched': [event: MouseEvent]
  }>()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))
  const cadenceChoices = computed(() => cadenceOptions(copy.value))
  const digestChannelChoices = computed(() => digestChannelOptions(copy.value))
  const alertChoices = computed(() => alertChannelOptions(copy.value))
  const deployChoices = computed(() => deployAlertOptions(copy.value))
  const digestRows = computed(() => digests(copy.value))

  const emailOptions = computed(() => props.emails.map((email) => ({ label: email, value: email })))
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.delivery"
      :hint="copy.deliveryHint"
      anchor="delivery"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.notificationEmail"
            :description="copy.notificationEmailDescription"
          >
            <ProfileSelect
              v-model="form.defaultEmail"
              :options="emailOptions"
              :aria-label="copy.notificationEmail"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.digests"
      :hint="copy.digestsHint"
      anchor="digests"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            v-for="digest in digestRows"
            :key="digest.key"
            :title="digest.title"
            :description="digest.description"
          >
            <div class="grid w-full grid-cols-2 gap-(--spacing-xs)">
              <ProfileSelect
                :model-value="form[digest.cadence]"
                @update:model-value="
                  form[digest.cadence] = pickOption(cadenceChoices, $event, 'off')
                "
                :options="cadenceChoices"
                :aria-label="copy.digestFrequency(digest.title)"
              />
              <ProfileSelect
                :model-value="form[digest.channel]"
                @update:model-value="
                  form[digest.channel] = pickOption(digestChannelChoices, $event, 'email')
                "
                :options="digestChannelChoices"
                :aria-label="copy.digestChannel(digest.title)"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.alerts"
      :hint="copy.alertsHint"
      anchor="alerts"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow :title="copy.watchedResources">
            <template #description>
              {{ copy.watchedResourcesDescription }}
              <Button
                variant="link"
                inline
                :label="copy.watchedResourcesLink(form.watchedResourcesCount)"
                @click="(event: MouseEvent) => emit('view-watched', event)"
              />
            </template>
            <ProfileSelect
              :model-value="form.watchedResourcesChannel"
              @update:model-value="
                form.watchedResourcesChannel = pickOption(alertChoices, $event, 'off')
              "
              :options="alertChoices"
              :aria-label="copy.watchedResourcesChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.mentions"
            :description="copy.mentionsDescription"
          >
            <ProfileSelect
              :model-value="form.mentionsChannel"
              @update:model-value="form.mentionsChannel = pickOption(alertChoices, $event, 'off')"
              :options="alertChoices"
              :aria-label="copy.mentionsChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.deployAlerts"
            :description="copy.deployAlertsDescription"
          >
            <ProfileSelect
              :model-value="form.deployAlertsChannel"
              @update:model-value="
                form.deployAlertsChannel = pickOption(deployChoices, $event, 'off')
              "
              :options="deployChoices"
              :aria-label="copy.deployAlertsChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.agentSessions"
            :description="copy.agentSessionsDescription"
          >
            <ProfileSelect
              :model-value="form.copilotSessionsChannel"
              @update:model-value="
                form.copilotSessionsChannel = pickOption(alertChoices, $event, 'off')
              "
              :options="alertChoices"
              :aria-label="copy.agentSessionsChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.tokenAlerts"
            :description="copy.tokenAlertsDescription"
            variant="compact"
          >
            <Switch
              v-model="form.tokenAlerts"
              :aria-label="copy.tokenAlerts"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.productNews"
      :hint="copy.productNewsHint"
      anchor="product-news"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.productUpdates"
            :description="copy.productUpdatesDescription"
            variant="compact"
          >
            <Switch
              v-model="form.productUpdates"
              :aria-label="copy.productUpdates"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.releaseNotes"
            :description="copy.releaseNotesDescription"
            variant="compact"
          >
            <Switch
              v-model="form.releaseNotes"
              :aria-label="copy.releaseNotes"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>
  </div>
</template>
