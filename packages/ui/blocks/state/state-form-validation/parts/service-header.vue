<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { FORM_VALIDATION_COPY, type FormValidationCopy } from '../form-validation-copy'

  export interface ServiceHeaderProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormValidationCopy>
  }

  const props = withDefaults(defineProps<ServiceHeaderProps>(), { labels: () => ({}) })

  const copy = computed<FormValidationCopy>(() => ({ ...FORM_VALIDATION_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.services, href: '/services' },
    { label: copy.value.createService }
  ])

  const account = { name: 'Amy Chen', email: 'amy.chen@example.com' }
</script>

<template>
  <AppHeader :aria-label="copy.headerLabel">
    <AppHeader.Start>
      <Tooltip
        :content="copy.backToServices"
        side="bottom"
      >
        <IconButton
          icon="az az-chevron-left"
          :aria-label="copy.backToServices"
          variant="outline"
          size="small"
          href="/services"
        />
      </Tooltip>
      <AppHeader.Brand
        href="/home"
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
      <DropdownMenu
        side="bottom"
        align="end"
      >
        <DropdownMenu.Trigger>
          <AppHeaderAccount
            :name="account.name"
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
</template>
