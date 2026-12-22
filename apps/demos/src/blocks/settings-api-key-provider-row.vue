<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import StatusIndicator, { type Severity } from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './settings-api-key.api-key-copy'
  import type {
    SettingsApiKeyAction,
    SettingsApiKeyProvider,
    SettingsApiKeySavedKey
  } from './settings-api-key.vue'

  export interface ProviderRowProps {
    /** The provider the row stands for. */
    provider: SettingsApiKeyProvider
    /** The provider's saved key; left out, the row offers Add key. */
    saved?: SettingsApiKeySavedKey
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ApiKeyCopy>
  }

  const props = withDefaults(defineProps<ProviderRowProps>(), {
    saved: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: SettingsApiKeyAction]
  }>()

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

  const { formatDate } = useLocale()

  const state = computed<{ severity: Severity; label: string; loading: boolean }>(() => {
    if (props.saved?.status === 'running')
      return { severity: 'info', label: copy.value.statusTesting, loading: true }
    if (props.saved?.status === 'success')
      return { severity: 'success', label: copy.value.statusConnected, loading: false }
    if (props.saved?.status === 'error')
      return { severity: 'danger', label: copy.value.statusRejected, loading: false }
    return { severity: 'neutral', label: copy.value.statusNotTested, loading: false }
  })

  const added = computed(() =>
    props.saved
      ? copy.value.added(
          formatDate(props.saved.addedAt, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC'
          })
        )
      : ''
  )
  const rejected = computed(() => props.saved?.status === 'error')

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'test' || value === 'replace' || value === 'remove') emit('action', event, value)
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
        <span class="text-body-xs whitespace-nowrap text-(--text-muted)">{{ added }}</span>
      </div>
      <div
        v-if="rejected"
        class="mt-(--spacing-xs) @lg:hidden"
      >
        <Button
          :label="copy.replaceKey"
          variant="outline"
          size="small"
          :aria-label="copy.replaceKeyFor(provider.label)"
          @click="emit('action', $event, 'replace')"
        />
      </div>
      <div
        v-if="!saved"
        class="mt-(--spacing-xs) @lg:hidden"
      >
        <Button
          :label="copy.addKey"
          variant="outline"
          size="small"
          :aria-label="copy.addKeyFor(provider.label)"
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
          <span class="text-body-xs whitespace-nowrap text-(--text-muted)">{{ added }}</span>
        </div>
        <div
          v-if="rejected"
          class="hidden @lg:flex"
        >
          <Button
            :label="copy.replaceKey"
            variant="outline"
            size="small"
            :aria-label="copy.replaceKeyFor(provider.label)"
            @click="emit('action', $event, 'replace')"
          />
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
              :aria-label="copy.keyOptions(provider.label)"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="test"
              :label="copy.testKey"
              :disabled="saved.status === 'running'"
            />
            <DropdownMenu.Item
              value="replace"
              :label="copy.replaceKey"
            />
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="remove"
              :label="copy.removeKey"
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
          :label="copy.addKey"
          variant="outline"
          size="small"
          :aria-label="copy.addKeyFor(provider.label)"
          @click="emit('action', $event, 'add')"
        />
      </div>
    </Item.Actions>
  </Item>
</template>
