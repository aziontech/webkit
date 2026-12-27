<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb, { type BreadcrumbItemData } from '@aziontech/ui/breadcrumb-root'
  import IconButton from '@aziontech/ui/icon-button'
  import { computed } from 'vue'

  import { PAGE_COPY, type PageCopy } from './create-page.page-copy'

  export interface CreationHeaderProps {
    /** Name of the back control, read by screen readers. */
    backLabel: string
    /** The trail beside the brand: the module, then the page title. */
    breadcrumb: BreadcrumbItemData[]
    /** The signed-in account, the avatar label; empty shows a neutral avatar. */
    accountLabel?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<CreationHeaderProps>(), {
    accountLabel: '',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    back: [event: MouseEvent]
  }>()

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
</script>

<template>
  <AppHeader :aria-label="copy.console">
    <AppHeader.Start>
      <IconButton
        icon="az az-chevron-left"
        :aria-label="backLabel"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('back', event)"
      />
      <AppHeader.Brand
        :href="homeHref"
        :aria-label="copy.home"
      >
        <span class="flex max-sm:hidden">
          <Brand
            variant="default"
            size="small"
          />
        </span>
        <span class="flex sm:hidden">
          <Brand
            variant="reduced"
            size="small"
          />
        </span>
      </AppHeader.Brand>
      <Breadcrumb :items="breadcrumb" />
    </AppHeader.Start>
    <AppHeader.Center />
    <AppHeader.End>
      <AppHeaderAccount
        :name="accountLabel || copy.account"
        :aria-label="copy.accountSettings"
      />
    </AppHeader.End>
  </AppHeader>
</template>
