<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb, { type BreadcrumbItemData } from '@aziontech/ui/breadcrumb-root'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { CREATION_COPY, type CreationCopy } from './top-bar-creation.creation-copy'
  import { sampleAccount } from './top-bar-creation.sample'

  /** Copy that replaces the English defaults, key by key. */
  export type CreationBarLabels = Partial<CreationCopy>

  /** The signed-in user shown on the avatar and in the account menu. */
  export interface CreationBarAccount {
    /** Full name; the avatar shows its initials. */
    name: string
    /** Email shown under the name in the menu. */
    email: string
    /** Photo URL; replaces the initials. */
    src?: string
  }

  /** One crumb of the trail beside the brand. */
  export type CreationBarCrumb = BreadcrumbItemData

  export interface CreationBarProps {
    /** The signed-in user. Left out, the sample renders. */
    account?: CreationBarAccount
    /** Where the back control goes; empty hides it, as on the terminal screens. */
    backHref?: string
    /** Name of the back control, read by its tooltip and by screen readers. */
    backLabel?: string
    /** Where the brand goes. */
    homeHref?: string
    /** The trail beside the brand; empty hides it. */
    breadcrumb?: CreationBarCrumb[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreationBarLabels
  }

  const props = withDefaults(defineProps<CreationBarProps>(), {
    account: undefined,
    backHref: '/resources',
    backLabel: '',
    homeHref: '/home',
    breadcrumb: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'account-select': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    navigate: [event: MouseEvent, href: string]
    back: [event: MouseEvent, href: string]
  }>()

  const copy = computed<CreationCopy>(() => ({ ...CREATION_COPY, ...props.labels }))

  const account = computed(() => props.account ?? sampleAccount)

  const back = computed(() => props.backLabel || copy.value.backToResources)

  const crumbs = computed<CreationBarCrumb[]>(
    () =>
      props.breadcrumb ?? [
        { label: copy.value.resources, href: '/resources' },
        { label: copy.value.createResource }
      ]
  )
</script>

<template>
  <div
    data-block="top-bar/top-bar-creation"
    class="w-full bg-(--bg-canvas)"
  >
    <AppHeader :aria-label="copy.headerLabel">
      <AppHeader.Start>
        <Tooltip
          v-if="backHref"
          :content="back"
          side="bottom"
        >
          <IconButton
            icon="az az-chevron-left"
            :aria-label="back"
            variant="outline"
            size="small"
            :href="backHref"
            @click="(event: MouseEvent) => emit('back', event, backHref)"
          />
        </Tooltip>
        <AppHeader.Brand
          :href="homeHref"
          :aria-label="copy.homeLabel"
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
        <div
          v-if="crumbs.length > 0"
          class="min-w-0 max-sm:hidden"
        >
          <Breadcrumb
            :items="crumbs"
            @navigate="(event, href) => emit('navigate', event, href)"
          />
        </div>
        <div
          v-if="crumbs.length > 0"
          class="min-w-0 sm:hidden"
        >
          <Breadcrumb
            :items="crumbs.slice(-1)"
            @navigate="(event, href) => emit('navigate', event, href)"
          />
        </div>
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <DropdownMenu
          side="bottom"
          align="end"
          @select="(event, value) => emit('account-select', event, value)"
        >
          <DropdownMenu.Trigger>
            <AppHeaderAccount
              :name="account.name"
              :src="account.src"
              :aria-label="copy.accountMenu"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <template #header>
              <div class="flex min-w-0 flex-col">
                <span class="truncate text-label-md text-(--text-default)">{{ account.name }}</span>
                <span class="truncate text-body-xs text-(--text-muted)">{{ account.email }}</span>
              </div>
            </template>
            <DropdownMenu.Item
              value="settings"
              :label="copy.accountSettings"
            >
              <template #trailing>
                <i
                  class="az az-settings"
                  aria-hidden="true"
                />
              </template>
            </DropdownMenu.Item>
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="docs"
              :label="copy.docs"
            >
              <template #trailing>
                <i
                  class="az az-book"
                  aria-hidden="true"
                />
              </template>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              value="logout"
              :label="copy.logOut"
            >
              <template #trailing>
                <i
                  class="az az-log-out rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </template>
            </DropdownMenu.Item>
          </DropdownMenu.Group>
        </DropdownMenu>
      </AppHeader.End>
    </AppHeader>
  </div>
</template>
