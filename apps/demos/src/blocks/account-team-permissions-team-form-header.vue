<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import IconButton from '@aziontech/ui/icon-button'
  import { computed } from 'vue'

  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'

  export interface TeamFormHeaderProps {
    /** The page after the Teams and permissions crumb. */
    page: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TeamPermissionsCopy>
    /** Where the product mark leads. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<TeamFormHeaderProps>(), {
    labels: () => ({}),
    homeHref: '/home'
  })

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))

  const breadcrumb = computed(() => [
    { label: copy.value.title, href: '/settings/teams' },
    { label: props.page }
  ])
</script>

<template>
  <AppHeader :aria-label="copy.headerLabel">
    <AppHeader.Start>
      <IconButton
        icon="az az-chevron-left"
        :aria-label="copy.backToTeams"
        variant="outline"
        size="small"
        href="/settings/teams"
      />
      <AppHeader.Brand
        :href="homeHref"
        :aria-label="copy.homeLabel"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
      <div class="min-w-0 max-sm:hidden">
        <Breadcrumb :items="breadcrumb" />
      </div>
      <span
        aria-hidden="true"
        class="min-w-0 truncate text-label-md text-(--text-default) sm:hidden"
        >{{ copy.title }}</span
      >
    </AppHeader.Start>
    <AppHeader.Center />
  </AppHeader>
</template>
