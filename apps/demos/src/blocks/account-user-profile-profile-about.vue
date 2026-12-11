<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import {
    TIMEZONE_OPTIONS,
    type UserProfileData,
    type UserProfileSecurityPolicy,
    type UserProfileTab
  } from './account-user-profile.user-profile-model'

  export interface ProfileAboutProps {
    /** The saved profile. */
    profile: UserProfileData
    /** The security state and the organization's policy. */
    policy: UserProfileSecurityPolicy
    /** The tab the page shows. */
    activeTab: UserProfileTab
    /** The profile is loading. */
    loading: boolean
  }

  const props = defineProps<ProfileAboutProps>()

  const emit = defineEmits<{ 'open-tab': [event: MouseEvent, tab: UserProfileTab] }>()

  const timezone = computed(
    () =>
      TIMEZONE_OPTIONS.find((option) => option.value === props.profile.timezone)?.label ??
      props.profile.timezone
  )
  const website = computed(() => props.profile.websiteUrl.replace(/^https?:\/\//, ''))
  const tokens = computed(() =>
    props.policy.activeTokensCount === 1
      ? '1 active token'
      : `${props.policy.activeTokensCount} active tokens`
  )
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Card title="Account details">
      <KeyValueList
        variant="split"
        aria-label="Account details"
        :loading="loading"
      >
        <KeyValueList.Item label="User ID">
          <span
            dir="ltr"
            class="min-w-0 truncate font-mono"
            >{{ profile.id }}</span
          >
          <CopyButton
            :value="profile.id"
            aria-label="Copy user ID"
            size="small"
          />
        </KeyValueList.Item>
        <KeyValueList.Item label="Email">
          <bdi
            dir="ltr"
            class="min-w-0 truncate"
            >{{ profile.email }}</bdi
          >
          <CopyButton
            :value="profile.email"
            aria-label="Copy email"
            size="small"
          />
        </KeyValueList.Item>
        <KeyValueList.Item label="Time zone">{{ timezone }}</KeyValueList.Item>
        <KeyValueList.Item
          key="key-value-list.item-website"
          v-if="profile.websiteUrl"
          label="Website"
        >
          <TableCellLink
            :label="website"
            :href="profile.websiteUrl"
          />
        </KeyValueList.Item>
        <KeyValueList.Item
          key="key-value-list.item-since"
          v-if="profile.memberSince"
          label="On Azion since"
          >{{ profile.memberSince }}</KeyValueList.Item
        >
        <KeyValueList.Item label="Last sign-in">
          <Timestamp
            :value="profile.lastSignInAt"
            format="relative"
          />
        </KeyValueList.Item>
        <KeyValueList.Item label="Profile updated">
          <Timestamp
            :value="profile.updatedAt"
            format="relative"
          />
        </KeyValueList.Item>
      </KeyValueList>
    </Card>
    <Card title="Sign-in and security">
      <KeyValueList
        variant="split"
        aria-label="Sign-in and security"
        :loading="loading"
      >
        <KeyValueList.Item label="Sign-in">
          {{ policy.ssoManaged ? `Single sign-on with ${policy.ssoProvider}` : 'Password' }}
        </KeyValueList.Item>
        <KeyValueList.Item label="Multi-factor authentication">
          <StatusIndicator
            :severity="policy.mfaEnabled ? 'success' : 'warning'"
            :label="policy.mfaEnabled ? 'On' : 'Off'"
          />
        </KeyValueList.Item>
        <KeyValueList.Item label="Personal tokens">{{ tokens }}</KeyValueList.Item>
      </KeyValueList>
      <template
        v-if="activeTab !== 'security'"
        #footer
      >
        <Button
          type="button"
          label="Review security"
          variant="outline"
          size="medium"
          @click="emit('open-tab', $event, 'security')"
        />
      </template>
    </Card>
  </div>
</template>
