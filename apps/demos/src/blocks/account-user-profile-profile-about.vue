<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import {
    timezoneOptions,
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
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileAboutProps>(), { labels: () => ({}) })

  const emit = defineEmits<{ 'open-tab': [event: MouseEvent, tab: UserProfileTab] }>()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const timezone = computed(
    () =>
      timezoneOptions(copy.value).find((option) => option.value === props.profile.timezone)
        ?.label ?? props.profile.timezone
  )
  const website = computed(() => props.profile.websiteUrl.replace(/^https?:\/\//, ''))
  const tokens = computed(() => copy.value.activeTokenCount(props.policy.activeTokensCount))
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Card :title="copy.accountDetails">
      <KeyValueList
        variant="split"
        :aria-label="copy.accountDetails"
        :loading="loading"
      >
        <KeyValueList.Item :label="copy.userId">
          <span
            dir="ltr"
            class="min-w-0 truncate font-mono"
            >{{ profile.id }}</span
          >
          <CopyButton
            :value="profile.id"
            :aria-label="copy.copyUserId"
            size="small"
          />
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.email">
          <bdi
            dir="ltr"
            class="min-w-0 truncate"
            >{{ profile.email }}</bdi
          >
          <CopyButton
            :value="profile.email"
            :aria-label="copy.copyEmail"
            size="small"
          />
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.timeZone">{{ timezone }}</KeyValueList.Item>
        <KeyValueList.Item
          key="key-value-list.item-website"
          v-if="profile.websiteUrl"
          :label="copy.website"
        >
          <TableCellLink
            :label="website"
            :href="profile.websiteUrl"
          />
        </KeyValueList.Item>
        <KeyValueList.Item
          key="key-value-list.item-since"
          v-if="profile.memberSince"
          :label="copy.memberSince"
          >{{ profile.memberSince }}</KeyValueList.Item
        >
        <KeyValueList.Item :label="copy.lastSignIn">
          <Timestamp
            :value="profile.lastSignInAt"
            format="relative"
          />
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.profileUpdated">
          <Timestamp
            :value="profile.updatedAt"
            format="relative"
          />
        </KeyValueList.Item>
      </KeyValueList>
    </Card>
    <Card :title="copy.signInSecurityLabel">
      <KeyValueList
        variant="split"
        :aria-label="copy.signInSecurityLabel"
        :loading="loading"
      >
        <KeyValueList.Item :label="copy.signIn">
          {{ policy.ssoManaged ? copy.signInSso(policy.ssoProvider) : copy.signInPassword }}
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.mfa">
          <StatusIndicator
            :severity="policy.mfaEnabled ? 'success' : 'warning'"
            :label="policy.mfaEnabled ? copy.mfaOn : copy.mfaOff"
          />
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.personalTokens">{{ tokens }}</KeyValueList.Item>
      </KeyValueList>
      <template
        v-if="activeTab !== 'security'"
        #footer
      >
        <Button
          type="button"
          :label="copy.reviewSecurity"
          variant="outline"
          size="medium"
          @click="emit('open-tab', $event, 'security')"
        />
      </template>
    </Card>
  </div>
</template>
