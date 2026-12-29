<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Subheader from '@aziontech/ui/subheader'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './settings-api-key.api-key-copy'
  import KeyDrawer from './settings-api-key-key-drawer.vue'
  import ProviderRow from './settings-api-key-provider-row.vue'

  /** An external service or integration the reader can connect with an API key. */
  export interface SettingsApiKeyProvider {
    /** Provider id the app's key store uses, such as github or openai. */
    value: string
    /** Provider name shown in the row. */
    label: string
    /** One sentence on what the key unlocks. */
    description: string
    /** Colour logo class, such as az-color az-github. */
    icon: string
  }

  /** A labelled section of providers. */
  export interface SettingsApiKeyGroup {
    /** Stable id of the section. */
    key: string
    /** Section heading. */
    title: string
    /** One sentence under the heading. */
    description: string
    /** The providers listed in the section. */
    providers: SettingsApiKeyProvider[]
  }

  /** The last test of a saved key. */
  export type SettingsApiKeyStatus = 'pending' | 'running' | 'success' | 'error'

  /** A provider that has a saved key. */
  export interface SettingsApiKeySavedKey {
    /** Provider id of the saved key. */
    provider: string
    /** The masked tail of the key; the key itself never reaches the page. */
    masked: string
    /** When the key was saved, as an ISO 8601 date. */
    addedAt: string
    /** The last test of the key: pending (not tested), running, success or error. */
    status: SettingsApiKeyStatus
  }

  /** What a provider row asks for. */
  export type SettingsApiKeyAction = 'add' | 'replace' | 'test' | 'remove'

  /** What a save sends: the provider and the key the reader typed. */
  export interface SettingsApiKeySaveValue {
    /** Provider id the key belongs to. */
    provider: string
    /** The key as typed, trimmed. */
    key: string
  }

  export type SettingsApiKeyLabels = Partial<ApiKeyCopy>

  export interface SettingsApiKeyProps {
    /** Heading shown in the page header. */
    title?: string
    /** One-sentence purpose shown under the page heading. */
    description?: string
    /** The provider sections. Left out, the page shows its empty state. */
    groups?: SettingsApiKeyGroup[]
    /** One entry per provider with a saved key; left out, every provider offers Add key. */
    savedKeys?: SettingsApiKeySavedKey[]
    /** A save is in flight: the key drawer locks and its submit button spins. */
    loading?: boolean
    /** Why the last save failed, shown in the key drawer. */
    error?: string
    /** The remove request is in flight: the dialog stays open and Remove key spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the remove was refused, shown in the dialog, which stays open for another try. */
    deleteError?: string
    /** Why the keys did not load: a 403 shows the permission state, a 404 not found, anything else a danger alert with Try again. */
    loadError?: ResourceErrorInput
    /** Where keys are kept, shown under the key field. */
    storageNote?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SettingsApiKeyLabels
  }

  const props = withDefaults(defineProps<SettingsApiKeyProps>(), {
    title: '',
    description: '',
    groups: () => [],
    savedKeys: () => [],
    loading: false,
    error: '',
    deleting: false,
    deleteError: '',
    loadError: '',
    storageNote: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event, value: SettingsApiKeySaveValue]
    test: [event: MouseEvent | KeyboardEvent, provider: string]
    remove: [event: MouseEvent, provider: string]
    retry: [event: MouseEvent]
  }>()

  /** Provider id whose key drawer is open; empty closes it. */
  const editingKey = defineModel<string>('editingKey', { default: '' })
  /** The key the reader is typing; it starts empty and clears once the save lands. */
  const draft = defineModel<string>('apiKey', { default: '' })

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

  const titleId = useId()
  const pageEl = ref<HTMLElement | null>(null)
  const removeOpen = ref(false)
  const removeProvider = ref('')
  const removing = ref('')
  const removeFailure = ref('')

  const loadFailed = computed(() => Boolean(props.loadError))
  const errorKind = computed(() => resourceErrorKind(props.loadError))
  const blockedState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )

  const savedOf = (provider: string) => props.savedKeys.find((entry) => entry.provider === provider)
  const providerOf = (value: string) =>
    props.groups.flatMap((group) => group.providers).find((entry) => entry.value === value)

  const drawerOpen = computed({
    get: () => Boolean(editingKey.value),
    set: (next: boolean) => {
      if (!next) editingKey.value = ''
    }
  })
  const saveFailure = ref(editingKey.value ? props.error : '')
  watch(editingKey, (provider) => {
    if (provider) saveFailure.value = ''
  })
  watch([() => props.loading, () => props.error], ([saving, failure]) => {
    saveFailure.value = saving || !editingKey.value ? '' : failure
  })
  const drawerTarget = computed(() => providerOf(editingKey.value))
  const drawerSaved = computed(() => savedOf(editingKey.value))
  const removeLabel = computed(() => providerOf(removeProvider.value)?.label ?? '')

  const focusRow = async (provider: string) => {
    await nextTick()
    await new Promise(requestAnimationFrame)
    Array.from(
      pageEl.value?.querySelectorAll<HTMLButtonElement>(`[data-provider="${provider}"] button`) ??
        []
    )
      .find((button) => button.offsetParent !== null)
      ?.focus()
  }

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now || props.error || !editingKey.value) return
      const provider = editingKey.value
      draft.value = ''
      editingKey.value = ''
      focusRow(provider)
    }
  )

  watch(
    () => removing.value && savedOf(removing.value),
    (stillSaved) => {
      if (!removing.value || stillSaved) return
      removeOpen.value = false
      focusRow(removing.value)
      removing.value = ''
    }
  )

  watch(removeOpen, (isOpen) => {
    if (isOpen) removeFailure.value = ''
  })
  watch([() => props.deleting, () => props.deleteError], ([busy, message], [wasBusy]) => {
    removeFailure.value = busy || !removeOpen.value ? '' : message
    if (wasBusy && !busy && !message) removeOpen.value = false
  })

  const onAction = (
    event: MouseEvent | KeyboardEvent,
    provider: string,
    action: SettingsApiKeyAction
  ) => {
    if (action === 'test') {
      emit('test', event, provider)
      return
    }
    if (action === 'remove') {
      removeProvider.value = provider
      removeOpen.value = true
      return
    }
    editingKey.value = provider
  }

  const onSave = (event: Event, key: string) => {
    emit('save', event, { provider: editingKey.value, key })
  }

  const onConfirmRemove = (event: MouseEvent) => {
    if (props.deleting) return
    removing.value = removeProvider.value
    emit('remove', event, removeProvider.value)
  }
</script>

<template>
  <section
    data-block="settings/settings-api-key"
    class="flex flex-1 flex-col"
    :aria-labelledby="titleId"
  >
    <div
      ref="pageEl"
      class="layout-column-form layout-boundary flex flex-1 flex-col"
    >
      <PageHeader
        :title="title || copy.title"
        :description="description || copy.description"
        size="small"
        :title-id="titleId"
      />

      <div
        :data-empty="(loadFailed ? errorKind !== 'generic' : !groups.length) || undefined"
        class="layout-section-start flex flex-col gap-(--layout-section-gap) data-[empty]:flex-1"
      >
        <template v-if="loadFailed">
          <Alert
            v-if="errorKind === 'generic'"
            severity="danger"
          >
            {{ resourceErrorMessage(loadError) }}
            <template #actions>
              <Button
                :label="copy.retry"
                variant="secondary"
                size="small"
                @click="(event: MouseEvent) => emit('retry', event)"
              />
            </template>
          </Alert>
          <Card
            v-else
            :padded="false"
            class="flex-1"
            data-testid="settings-api-key__blocked"
            :data-type="errorKind"
          >
            <EmptyState
              class="flex-1"
              size="medium"
              :icon="blockedState.icon"
              :title="blockedState.title"
              :description="blockedState.description"
            />
          </Card>
        </template>
        <Card
          v-else-if="!groups.length"
          :padded="false"
          class="flex-1"
        >
          <EmptyState
            class="flex-1"
            size="medium"
            icon="az az-key"
            :title="copy.emptyTitle"
            :description="copy.emptyDescription"
          />
        </Card>
        <section
          v-for="group in loadFailed ? [] : groups"
          :key="group.key"
          class="flex flex-col gap-(--layout-group-gap)"
        >
          <Subheader
            :title="group.title"
            :description="group.description"
          />
          <Card :padded="false">
            <template #default>
              <div class="@container">
                <Item.List :aria-label="group.title">
                  <ProviderRow
                    v-for="provider in group.providers"
                    :key="provider.value"
                    :provider="provider"
                    :saved="savedOf(provider.value)"
                    :labels="labels"
                    @action="(event, action) => onAction(event, provider.value, action)"
                  />
                </Item.List>
              </div>
            </template>
          </Card>
        </section>
      </div>
    </div>

    <KeyDrawer
      v-model:open="drawerOpen"
      v-model:api-key="draft"
      :provider="drawerTarget"
      :saved="drawerSaved"
      :saving="loading"
      :error="saveFailure"
      :storage-note="storageNote || copy.storageNote"
      :labels="labels"
      @submit="onSave"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      variant="danger"
      size="small"
      :title="copy.removeDialogTitle(removeLabel)"
      :description="copy.removeDialogDescription(removeLabel)"
      :confirm-label="copy.removeKey"
      :loading="deleting"
      @confirm="onConfirmRemove"
    >
      <template
        v-if="removeFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="removeFailure"
        />
      </template>
    </ConfirmDialog>
  </section>
</template>
