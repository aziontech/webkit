<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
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
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <KeyValueList
      :aria-label="copy.aboutLabel"
      :loading="loading"
    >
      <KeyValueList.Item
        v-if="profile.location"
        :label="copy.location"
        >{{ profile.location }}</KeyValueList.Item
      >
      <KeyValueList.Item :label="copy.timeZone">{{ timezone }}</KeyValueList.Item>
      <KeyValueList.Item :label="copy.email">{{ profile.email }}</KeyValueList.Item>
      <KeyValueList.Item
        key="key-value-list.item-2"
        v-if="profile.websiteUrl"
        :label="copy.website"
      >
        <Link
          :href="profile.websiteUrl"
          :label="website"
          target="_blank"
          inline
        />
      </KeyValueList.Item>
      <KeyValueList.Item
        key="key-value-list.item-3"
        v-if="profile.memberSince"
        :label="copy.memberSince"
        >{{ profile.memberSince }}</KeyValueList.Item
      >
    </KeyValueList>
    <KeyValueList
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
    </KeyValueList>
    <div>
      <Button
        type="button"
        :label="copy.reviewSecurity"
        variant="outline"
        size="medium"
        @click="emit('open-tab', $event, 'security')"
      />
    </div>
  </div>
</template>
