<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { useInteractive } from '../composables/use-interactive'
  import { format, messages as t } from '../lib/i18n'
  import { installCommand, PACKAGE_MANAGER_ICONS } from '../lib/install-commands'
  import {
    PACKAGE_MANAGERS,
    type PackageManager,
    setPackageManager,
    settings
  } from '../lib/settings'

  const interactive = useInteractive()
  const manager = computed<PackageManager>({
    get: () => (interactive.value ? settings.packageManager : 'pnpm'),
    set: setPackageManager
  })
</script>

<template>
  <div
    class="flex max-w-full min-w-0 flex-none items-center gap-(--spacing-2xs)"
    data-install-chip
  >
    <Select
      v-model="manager"
      variant="ghost"
      size="small"
      class="flex-none"
    >
      <Select.Trigger :aria-label="t.galleryPackageManager">
        <template #leading>
          <i
            :class="PACKAGE_MANAGER_ICONS[manager]"
            aria-hidden="true"
          />
        </template>
      </Select.Trigger>
      <Select.Content>
        <Select.Item
          v-for="name in PACKAGE_MANAGERS"
          :key="name"
          :value="name"
          :icon="PACKAGE_MANAGER_ICONS[name]"
          >{{ name }}</Select.Item
        >
      </Select.Content>
    </Select>
    <CopyButton
      :value="installCommand(manager)"
      :aria-label="format(t.galleryCopyInstall, { manager })"
      variant="ghost"
      size="small"
    />
  </div>
</template>
