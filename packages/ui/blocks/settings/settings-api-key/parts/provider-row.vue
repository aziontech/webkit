<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import StatusIndicator, { type Severity } from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import type {
    SettingsApiKeyAction,
    SettingsApiKeyProvider,
    SettingsApiKeySavedKey
  } from '../settings-api-key.vue'

  export interface ProviderRowProps {
    /** The provider the row stands for. */
    provider: SettingsApiKeyProvider
    /** The provider's saved key; left out, the row offers Add key. */
    saved?: SettingsApiKeySavedKey
  }

  const props = withDefaults(defineProps<ProviderRowProps>(), {
    saved: undefined
  })

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: SettingsApiKeyAction]
  }>()

  const addedFormat = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  })

  const state = computed<{ severity: Severity; label: string; loading: boolean }>(() => {
    if (props.saved?.status === 'running')
      return { severity: 'info', label: 'Testing', loading: true }
    if (props.saved?.status === 'success')
      return { severity: 'success', label: 'Connected', loading: false }
    if (props.saved?.status === 'error')
      return { severity: 'danger', label: 'Key rejected', loading: false }
    return { severity: 'neutral', label: 'Not tested', loading: false }
  })

  const added = computed(() =>
    props.saved ? addedFormat.format(new Date(props.saved.addedAt)) : ''
  )

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    emit('action', event, value as SettingsApiKeyAction)
  }
</script>

<template>
  <Item :data-provider="provider.value">
    <Item.Media>
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
      >
        <i
          :class="provider.icon"
          class="text-heading-xs leading-none text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <Item.Title>
        {{ provider.label }}
        <span
          v-if="saved"
          role="status"
        >
          <StatusIndicator
            :severity="state.severity"
            :loading="state.loading"
            :label="state.label"
          />
        </span>
      </Item.Title>
      <Item.Description>{{ provider.description }}</Item.Description>
      <div
        v-if="saved"
        class="mt-(--spacing-2xs) flex flex-wrap items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs) @lg:hidden"
      >
        <bdi
          dir="ltr"
          class="rounded-(--radius) border border-(--border-default) bg-(--bg-hover) px-(--spacing-xs) py-px text-label-code-sm text-(--text-default)"
          >{{ saved.masked }}</bdi
        >
        <span class="text-body-xs whitespace-nowrap text-(--text-muted)">Added {{ added }}</span>
      </div>
      <div
        v-else
        class="mt-(--spacing-xs) @lg:hidden"
      >
        <Button
          label="Add key"
          variant="outline"
          size="small"
          :aria-label="`Add ${provider.label} key`"
          @click="emit('action', $event, 'add')"
        />
      </div>
    </Item.Content>
    <Item.Actions>
      <template v-if="saved">
        <div class="hidden flex-col items-end gap-(--spacing-2xs) @lg:flex">
          <bdi
            dir="ltr"
            class="rounded-(--radius) border border-(--border-default) bg-(--bg-hover) px-(--spacing-xs) py-px text-label-code-sm text-(--text-default)"
            >{{ saved.masked }}</bdi
          >
          <span class="text-body-xs whitespace-nowrap text-(--text-muted)">Added {{ added }}</span>
        </div>
        <DropdownMenu
          side="bottom"
          align="end"
          @select="onSelect"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis"
              variant="outline"
              size="small"
              :aria-label="`${provider.label} key options`"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="test"
              label="Test key"
              :disabled="saved.status === 'running'"
            />
            <DropdownMenu.Item
              value="replace"
              label="Replace key"
            />
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="remove"
              label="Remove key"
              severity="danger"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </template>
      <div
        v-else
        class="hidden @lg:flex"
      >
        <Button
          label="Add key"
          variant="outline"
          size="small"
          :aria-label="`Add ${provider.label} key`"
          @click="emit('action', $event, 'add')"
        />
      </div>
    </Item.Actions>
  </Item>
</template>
