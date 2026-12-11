<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './settings-api-key.api-key-copy'
  import { sampleProviders, sampleSavedKeys } from './settings-api-key.sample'
  import ApiKeyActions from './settings-api-key-api-key-actions.vue'
  import ApiKeyStatusRow from './settings-api-key-api-key-status-row.vue'

  /** An external service or integration the reader can connect with an API key. */
  export interface SettingsApiKeyProvider {
    /** Provider id the app's key store uses, such as github or openai. */
    value: string
    /** Provider name shown in the list. */
    label: string
  }

  /** A provider that has a saved key. */
  export interface SettingsApiKeySavedKey {
    /** Provider id of the saved key. */
    provider: string
    /** The masked tail of the key; the key itself never reaches the page. */
    masked: string
  }

  /** The test of the picked provider's key. */
  export type SettingsApiKeyStatus = 'pending' | 'running' | 'success' | 'error'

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
    /** The providers or integrations the reader can connect with a key. Left out, the sample renders. */
    providers?: SettingsApiKeyProvider[]
    /** One entry per provider with a saved key; an empty list is the empty state. Left out, the sample renders. */
    savedKeys?: SettingsApiKeySavedKey[]
    /** The test of the picked provider's key; reset it to pending when the provider changes. */
    status?: SettingsApiKeyStatus
    /** The save is in flight: the controls lock and the submit button spins. */
    loading?: boolean
    /** Why the test (with status error) or else the save failed, shown in a danger alert. */
    error?: string
    /** Where the key is kept, shown under the key field. */
    storageNote?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SettingsApiKeyLabels
  }

  const props = withDefaults(defineProps<SettingsApiKeyProps>(), {
    title: '',
    description: '',
    providers: undefined,
    savedKeys: undefined,
    status: 'pending',
    loading: false,
    error: '',
    storageNote: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event, value: SettingsApiKeySaveValue]
    test: [event: MouseEvent, provider: string]
    remove: [event: MouseEvent, provider: string]
  }>()

  const provider = defineModel<string>('provider', { default: '' })
  /** The key the reader is typing; it starts empty and clears once the saved key changes. */
  const draft = defineModel<string>('apiKey', { default: '' })

  const titleId = useId()
  const noteId = useId()
  const errorId = useId()

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

  const providerList = computed(() => props.providers ?? sampleProviders)
  const savedList = computed(() => props.savedKeys ?? sampleSavedKeys)

  const picked = computed({
    get: () => provider.value || providerList.value[0]?.value || '',
    set: (next: string) => {
      provider.value = next
    }
  })
  const pickedLabel = computed(
    () => providerList.value.find((option) => option.value === picked.value)?.label ?? picked.value
  )
  const labelOf = (value: string) =>
    providerList.value.find((option) => option.value === value)?.label ?? ''
  const saved = computed(() => savedList.value.find((entry) => entry.provider === picked.value))

  const submitted = ref(false)
  const keyInputEl = ref<InstanceType<typeof PasswordInput> | null>(null)
  const removeOpen = ref(false)
  const removing = ref(false)

  const saving = computed(() => props.loading)
  const testing = computed(() => Boolean(saved.value) && props.status === 'running')
  const draftEmpty = computed(() => !draft.value.trim())
  const testFailed = computed(() => props.status === 'error')

  const keyPlaceholder = computed(() =>
    saved.value ? copy.value.keyPlaceholder(saved.value.masked) : ''
  )

  const focusKey = () => nextTick(() => keyInputEl.value?.focus())

  watch(
    () => saved.value?.masked,
    (next, before) => {
      if (next && next !== before && draft.value) {
        draft.value = ''
        submitted.value = false
        focusKey()
      }
      if (!next && before && removing.value) {
        removing.value = false
        focusKey()
      }
    }
  )

  watch(draft, () => {
    if (!draftEmpty.value) submitted.value = false
  })

  const onSubmit = (event: Event) => {
    if (saving.value) return
    if (draftEmpty.value) {
      submitted.value = true
      focusKey()
      return
    }
    emit('save', event, { provider: picked.value, key: draft.value.trim() })
  }

  const onTest = (event: MouseEvent) => {
    if (saving.value || testing.value) return
    emit('test', event, picked.value)
  }

  const onConfirmRemove = (event: MouseEvent) => {
    removing.value = true
    removeOpen.value = false
    emit('remove', event, picked.value)
  }
</script>

<template>
  <form
    data-block="settings/settings-api-key"
    class="flex flex-1 flex-col"
    :aria-labelledby="titleId"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="title || copy.title"
        :description="description || copy.description"
        size="small"
        :title-id="titleId"
      />

      <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
        <Subheader
          :title="copy.connection"
          size="small"
        />
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.providerTitle"
                :description="copy.providerDescription"
              >
                <div class="flex w-full items-center justify-end">
                  <Select
                    :options="providerList"
                    v-model="picked"
                    size="large"
                    class="w-full"
                    :disabled="saving || testing"
                    :display-value="labelOf"
                  >
                    <Select.Trigger :aria-label="copy.providerTitle" />
                    <Select.Content />
                  </Select>
                </div>
              </SettingsRow>
              <SettingsRow
                :title="copy.apiKeyTitle"
                required
              >
                <template #description>
                  <span :id="noteId">{{ storageNote || copy.storageNote }}</span>
                </template>
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <PasswordInput
                    ref="keyInputEl"
                    v-model="draft"
                    monospace
                    autocomplete="off"
                    :aria-label="copy.apiKeyTitle"
                    required
                    :placeholder="keyPlaceholder"
                    :aria-describedby="submitted && draftEmpty ? `${noteId} ${errorId}` : noteId"
                    :invalid="submitted && draftEmpty"
                    :disabled="saving"
                  />
                  <FieldError
                    v-if="submitted && draftEmpty"
                    :id="errorId"
                    >{{ copy.keyRequired }}</FieldError
                  >
                </div>
              </SettingsRow>
              <ApiKeyStatusRow
                :saved="saved"
                :status="status"
                :labels="labels"
              />
            </Item.List>
          </template>
          <template #footer>
            <ApiKeyActions
              :saved="Boolean(saved)"
              :saving="saving"
              :testing="testing"
              :draft-empty="draftEmpty"
              :labels="labels"
              @remove="removeOpen = true"
              @test="onTest"
            />
          </template>
        </Card>

        <Alert
          v-if="error"
          severity="danger"
          :title="testFailed ? copy.testFailedTitle : copy.saveFailedTitle"
          :action-label="testFailed && saved ? copy.enterNewKey : ''"
          @action="focusKey"
        >
          {{ error }}
        </Alert>
      </section>
    </div>

    <ConfirmDialog
      v-model:open="removeOpen"
      variant="danger"
      size="small"
      :title="copy.removeDialogTitle(pickedLabel)"
      :description="copy.removeDialogDescription(pickedLabel)"
      :confirm-label="copy.removeKey"
      @confirm="onConfirmRemove"
    />
  </form>
</template>
