<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import type { UserProfileData } from './account-user-profile.user-profile-model'

  export interface ProfileHeaderProps {
    /** The profile shown in the header. */
    profile: UserProfileData
    /** The profile is loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileHeaderProps>(), { labels: () => ({}) })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const initials = computed(() =>
    `${props.profile.firstName.charAt(0)}${props.profile.lastName.charAt(0)}`.toUpperCase()
  )
  const fullName = computed(() => `${props.profile.firstName} ${props.profile.lastName}`.trim())
  const details = computed(() =>
    [
      { text: props.profile.handle && `@${props.profile.handle}`, dir: 'ltr' },
      { text: props.profile.location, dir: 'auto' },
      {
        text: props.profile.memberSince && copy.value.onAzionSince(props.profile.memberSince),
        dir: 'auto'
      }
    ].filter((detail): detail is { text: string; dir: string } => Boolean(detail.text))
  )
</script>

<template>
  <header class="flex min-w-0 items-center gap-(--spacing-md)">
    <Skeleton
      v-if="loading"
      width="3rem"
      height="3rem"
    />
    <Avatar
      v-else
      :src="profile.avatar"
      :label="initials"
      :alt="fullName"
      size="large"
    />
    <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
      <Skeleton
        key="skeleton-2"
        v-if="loading"
        width="12rem"
        height="1.25rem"
      />
      <div
        v-else
        class="flex flex-wrap items-center gap-(--spacing-xs)"
      >
        <h1 class="text-heading-md text-(--text-default)">
          {{ fullName }}
        </h1>
        <Tag
          :label="profile.role"
          variant="accent"
        />
      </div>
      <Skeleton
        key="skeleton-3"
        v-if="loading"
        width="16rem"
        height="1rem"
      />
      <ul
        v-else
        class="flex min-w-0 flex-wrap gap-x-(--spacing-md) gap-y-(--spacing-2xs) text-body-sm text-(--text-muted)"
      >
        <li
          v-for="detail in details"
          :key="detail.text"
        >
          <bdi :dir="detail.dir">{{ detail.text }}</bdi>
        </li>
      </ul>
    </div>
  </header>
</template>
