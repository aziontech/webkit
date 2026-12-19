<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import Input from '@aziontech/ui/input'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import type { DeployDrawerDependency } from './create-deploy-drawer.types'

  export interface VersionPickerProps {
    /** The resource whose Ready versions the menu lists. */
    row: DeployDrawerDependency
    /** The version picked now, marked selected. */
    selectedKey?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<VersionPickerProps>(), {
    selectedKey: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    pick: [id: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const versionSummary = (row: DeployDrawerDependency) =>
    row.total > row.versions.length
      ? copy.value.versionsShown(row.versions.length, row.total)
      : copy.value.versionsCount(row.total)

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')
</script>

<template>
  <Button
    v-if="!row.versions.length && row.buildHref"
    :href="row.buildHref"
    :label="copy.buildVersion"
    :aria-label="copy.buildVersionOf(row.name)"
    variant="outline"
    size="small"
    icon="az az-arrow-right"
    icon-position="trailing"
  />
  <DropdownMenu
    v-else
    v-model:open="open"
    side="bottom"
    align="end"
    @select="(_event, id) => emit('pick', String(id))"
  >
    <DropdownMenu.Trigger>
      <Button
        :label="copy.changeVersion"
        :aria-label="copy.changeVersionOf(row.name)"
        variant="outline"
        size="small"
        icon="az az-chevron-down"
        icon-position="trailing"
        :disabled="!row.versions.length"
      />
    </DropdownMenu.Trigger>
    <template #header>
      <div class="flex flex-col gap-(--spacing-xs) px-(--spacing-xs) pb-(--spacing-xs)">
        <p class="text-label-sm text-(--text-muted)">
          {{ versionSummary(row) }}
        </p>
        <Input
          v-if="row.total > row.versions.length"
          size="medium"
          :placeholder="copy.searchVersions"
          :aria-label="copy.searchVersions"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
    </template>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        v-for="entry in row.versions"
        :key="entry.id"
        :value="entry.id"
        :label="entry.name"
        :selected="entry.id === selectedKey"
        :aria-label="
          copy.versionLabel(entry.name, !!entry.active, entry.author, ago(entry.createdAt))
        "
      >
        <template #leading>
          <Avatar
            :src="entry.authorAvatar"
            :alt="entry.author"
            :label="entry.author"
            size="small"
            variant="square"
          />
        </template>
        <span class="inline-flex min-w-0 items-center gap-(--spacing-xs)">
          <span class="truncate">{{ entry.name }}</span>
          <StatusIndicator
            v-if="entry.active"
            :label="copy.active"
            severity="success"
            class="shrink-0"
          />
        </span>
        <template #trailing>
          <span class="text-body-xs text-(--text-muted)">{{ ago(entry.createdAt) }}</span>
        </template>
      </DropdownMenu.Item>
    </DropdownMenu.Group>
    <template
      v-if="row.total > row.versions.length"
      #bottom
    >
      <div class="border-t border-(--border-default) px-(--spacing-2xs) pt-(--spacing-2xs)">
        <Button
          :label="copy.loadMore(Math.min(row.versions.length, row.total - row.versions.length))"
          variant="ghost"
          size="small"
          class="w-full"
        />
      </div>
    </template>
  </DropdownMenu>
</template>
