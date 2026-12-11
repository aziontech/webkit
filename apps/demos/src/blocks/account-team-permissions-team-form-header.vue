<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import IconButton from '@aziontech/ui/icon-button'
  import { computed } from 'vue'

  export interface TeamFormHeaderProps {
    /** The page after the Teams and permissions crumb. */
    page: string
    /** Where the product mark leads. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<TeamFormHeaderProps>(), { homeHref: '/home' })

  const breadcrumb = computed(() => [
    { label: 'Teams and permissions', href: '/account/teams' },
    { label: props.page }
  ])
</script>

<template>
  <AppHeader aria-label="Console">
    <AppHeader.Start>
      <IconButton
        icon="az az-chevron-left"
        aria-label="Back to Teams and permissions"
        variant="outline"
        size="small"
        href="/account/teams"
      />
      <AppHeader.Brand
        :href="homeHref"
        aria-label="Azion home"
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
        >Teams and permissions</span
      >
    </AppHeader.Start>
    <AppHeader.Center />
  </AppHeader>
</template>
