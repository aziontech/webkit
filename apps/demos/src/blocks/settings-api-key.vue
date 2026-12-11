<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { sampleGroups, sampleSavedKeys } from './settings-api-key.sample'
  import KeyDialog from './settings-api-key-key-dialog.vue'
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

  export interface SettingsApiKeyProps {
    /** Heading shown in the page header. */
    title?: string
    /** One-sentence purpose shown under the page heading. */
    description?: string
    /** The provider sections. Left out, the sample renders. */
    groups?: SettingsApiKeyGroup[]
    /** One entry per provider with a saved key; an empty list is the empty state. Left out, the sample renders. */
    savedKeys?: SettingsApiKeySavedKey[]
    /** A save is in flight: the key dialog locks and its submit button spins. */
    loading?: boolean
    /** Why the last save failed, shown in the key dialog. */
    error?: string
    /** Where keys are kept, shown under the key field. */
    storageNote?: string
  }

  const props = withDefaults(defineProps<SettingsApiKeyProps>(), {
    title: 'Integration keys',
    description: 'Connect the services your workspace uses with your own API keys.',
    groups: undefined,
    savedKeys: undefined,
    loading: false,
    error: '',
    storageNote:
      'Encrypted and stored for your workspace; sent only with requests to this provider.'
  })

  const emit = defineEmits<{
    save: [event: Event, value: SettingsApiKeySaveValue]
    test: [event: MouseEvent | KeyboardEvent, provider: string]
    remove: [event: MouseEvent, provider: string]
  }>()

  /** Provider id whose key dialog is open; empty closes it. */
  const editingKey = defineModel<string>('editingKey', { default: '' })
  /** The key the reader is typing; it starts empty and clears once the save lands. */
  const draft = defineModel<string>('apiKey', { default: '' })

  const titleId = useId()
  const pageEl = ref<HTMLElement | null>(null)
  const removeOpen = ref(false)
  const removeProvider = ref('')
  const removing = ref('')

  const groupList = computed(() => props.groups ?? sampleGroups)
  const savedList = computed(() => props.savedKeys ?? sampleSavedKeys)
  const savedOf = (provider: string) => savedList.value.find((entry) => entry.provider === provider)
  const providerOf = (value: string) =>
    groupList.value.flatMap((group) => group.providers).find((entry) => entry.value === value)

  const dialogOpen = computed({
    get: () => Boolean(editingKey.value),
    set: (next: boolean) => {
      if (!next) editingKey.value = ''
    }
  })
  const dialogTarget = computed(() => providerOf(editingKey.value))
  const dialogSaved = computed(() => savedOf(editingKey.value))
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
      focusRow(removing.value)
      removing.value = ''
    }
  )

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
    removing.value = removeProvider.value
    removeOpen.value = false
    emit('remove', event, removeProvider.value)
  }
</script>

<template>
  <section
    class="flex flex-1 flex-col"
    :aria-labelledby="titleId"
  >
    <div
      ref="pageEl"
      class="layout-column-form layout-boundary flex flex-1 flex-col"
    >
      <PageHeader
        :title="title"
        :description="description"
        size="small"
        :title-id="titleId"
      />

      <div class="layout-section-start flex flex-col gap-(--layout-section-gap)">
        <section
          v-for="group in groupList"
          :key="group.key"
          class="flex flex-col gap-(--layout-group-gap)"
        >
          <Subheader
            :title="group.title"
            :description="group.description"
            size="small"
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
                    @action="(event, action) => onAction(event, provider.value, action)"
                  />
                </Item.List>
              </div>
            </template>
          </Card>
        </section>
      </div>
    </div>

    <KeyDialog
      v-model:open="dialogOpen"
      v-model:api-key="draft"
      :provider="dialogTarget"
      :saved="dialogSaved"
      :saving="loading"
      :error="error"
      :storage-note="storageNote"
      @submit="onSave"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      variant="danger"
      :title="`Remove the ${removeLabel} key?`"
      :description="`Features and integrations that use ${removeLabel} stop working until you add a new key.`"
      confirm-label="Remove key"
      @confirm="onConfirmRemove"
    />
  </section>
</template>
