<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, reactive } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { useSettingsDraft } from './edit-resource.use-settings-draft'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  type FieldProblem = { type: 'helper' | 'invalid' | 'required'; message: string }

  /** An access list as the settings form edits it. */
  export interface ResourceSettingsRecord {
    /** The list name. */
    name: string
    /** What the entries are: `asn`, `ip_cidr` or `countries`. */
    type: string
    /** One entry per line. */
    items: string
  }

  export interface ResourceSettingsPageProps {
    /** The saved access list the form opens on. Left out, an empty state takes the form's place. */
    record?: ResourceSettingsRecord
    /** The save is in flight: the fields turn read-only and Save spins. */
    loading?: boolean
    /** Why the save failed; the edits are kept for a retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceSettingsPageProps>(), {
    record: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid access list to save. */
    submit: [event: Event, values: ResourceSettingsRecord]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const typeOptions = computed(() => [
    {
      value: 'asn',
      label: copy.value.accessListTypeAsn,
      description: copy.value.accessListTypeAsnDescription
    },
    {
      value: 'ip_cidr',
      label: copy.value.accessListTypeIpCidr,
      description: copy.value.accessListTypeIpCidrDescription
    },
    {
      value: 'countries',
      label: copy.value.accessListTypeCountries,
      description: copy.value.accessListTypeCountriesDescription
    }
  ])

  const errors = reactive<Record<string, FieldProblem | undefined>>({})

  const LIST_PATTERN = /^[^\n]*\S[^\n]*(\n[^\n]*\S[^\n]*)*$/
  const COUNTRY_PATTERN = /^[^\S\n]*[A-Za-z]{2}[^\S\n]*(\n[^\S\n]*[A-Za-z]{2}[^\S\n]*)*$/

  const clear = (id: string) => {
    if (errors[id]) delete errors[id]
  }

  const clearAll = () => Object.keys(errors).forEach(clear)

  const validate = () => {
    clearAll()
    const name = form.name.trim()
    const items = form.items.trim()
    if (!name) errors.name = { type: 'required', message: copy.value.requiredError }
    else if (name.length > 250)
      errors.name = { type: 'invalid', message: copy.value.accessListNameTooLong }
    if (!items) errors.items = { type: 'required', message: copy.value.requiredError }
    else if (form.type === 'countries' && !COUNTRY_PATTERN.test(items))
      errors.items = {
        type: 'invalid',
        message: copy.value.accessListCountriesInvalid
      }
    else if (form.type !== 'countries' && !LIST_PATTERN.test(items))
      errors.items = {
        type: 'invalid',
        message: copy.value.accessListEmptyLines
      }
    return Object.keys(errors).length === 0
  }

  const NO_LIST: ResourceSettingsRecord = { name: '', type: 'ip_cidr', items: '' }
  const { form, saving, dirty, save, discard, leave } = useSettingsDraft(
    () => props.record ?? NO_LIST,
    {
      loading: () => props.loading,
      error: () => props.error,
      submit: (event, values) => emit('submit', event, values),
      validate,
      failure: () => ({ title: copy.value.settingsSaveFailed, retry: copy.value.retry }),
      onReset: clearAll
    }
  )
</script>

<template>
  <SettingsNoRecord
    v-if="!record"
    data-block="edit/edit-resource"
    :labels="labels"
  />
  <form
    v-else
    data-block="edit/edit-resource"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    :aria-label="copy.accessListFormLabel"
    novalidate
    @submit.prevent="save"
  >
    <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
      <PageHeader
        :title="copy.settingsTitle"
        :description="copy.accessListDescription"
        size="small"
      />

      <fieldset class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0">
        <legend class="sr-only">{{ copy.accessListFormLabel }}</legend>

        <SettingsGroup
          :label="copy.generalLabel"
          :hint="copy.accessListGeneralHint"
          anchor="general"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <TransitionGroup
                  enter-active-class="animate-content-enter motion-reduce:animate-none"
                >
                  <SettingsRow
                    key="name"
                    :title="copy.nameTitle"
                    required
                    :description="copy.accessListNameDescription"
                  >
                    <Input
                      v-model="form.name"
                      size="large"
                      class="w-full"
                      :aria-label="copy.nameTitle"
                      :placeholder="copy.accessListNamePlaceholder"
                      autocomplete="off"
                      required
                      :invalid="!!errors.name"
                      :aria-describedby="errors.name ? 'access-lists-name-message' : undefined"
                      :readonly="saving"
                      @update:model-value="clear('name')"
                    />
                    <FieldError
                      v-if="errors.name"
                      id="access-lists-name-message"
                      >{{ errors.name.message }}</FieldError
                    >
                  </SettingsRow>
                </TransitionGroup>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>

        <SettingsGroup
          :label="copy.accessListSettingsLabel"
          :hint="copy.accessListSettingsHint"
          anchor="list-settings"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <TransitionGroup
                  enter-active-class="animate-content-enter motion-reduce:animate-none"
                >
                  <SettingsRow
                    key="type"
                    :title="copy.accessListTypeTitle"
                    variant="stacked"
                  >
                    <RadioGroup
                      v-model="form.type"
                      variant="card"
                      name="access-lists-type"
                      :aria-label="copy.accessListTypeTitle"
                      :readonly="saving"
                    >
                      <RadioGroup.Item
                        v-for="option in typeOptions"
                        :key="option.value"
                        :value="option.value"
                        :description="option.description"
                        >{{ option.label }}</RadioGroup.Item
                      >
                    </RadioGroup>
                  </SettingsRow>
                  <SettingsRow
                    v-if="form.type === 'asn'"
                    key="items-asn"
                    :title="copy.accessListItemsTitle"
                    required
                    :description="copy.accessListAsnDescription"
                    variant="stacked"
                  >
                    <Textarea
                      v-model="form.items"
                      class="w-full"
                      :rows="5"
                      :aria-label="copy.accessListItemsTitle"
                      :placeholder="copy.accessListAsnPlaceholder"
                      monospace
                      required
                      :invalid="!!errors.items"
                      :aria-describedby="errors.items ? 'access-lists-items-message' : undefined"
                      :readonly="saving"
                      @update:model-value="clear('items')"
                    />
                    <FieldError
                      v-if="errors.items"
                      id="access-lists-items-message"
                      >{{ errors.items.message }}</FieldError
                    >
                  </SettingsRow>
                  <SettingsRow
                    v-else-if="form.type === 'ip_cidr'"
                    key="items-ip-cidr"
                    :title="copy.accessListItemsTitle"
                    required
                    variant="stacked"
                  >
                    <template #description>
                      {{ copy.accessListIpCidrHelpStart }}
                      <code class="whitespace-nowrap font-(family-name:--font-code)">#</code
                      >{{ copy.accessListIpCidrHelpMiddle }}
                      <code class="whitespace-nowrap font-(family-name:--font-code)">--LT</code
                      >{{ copy.accessListIpCidrHelpEnd }}
                    </template>
                    <Textarea
                      v-model="form.items"
                      class="w-full"
                      :rows="5"
                      :aria-label="copy.accessListItemsTitle"
                      :placeholder="copy.accessListIpCidrPlaceholder"
                      monospace
                      required
                      :invalid="!!errors.items"
                      :aria-describedby="errors.items ? 'access-lists-items-message' : undefined"
                      :readonly="saving"
                      @update:model-value="clear('items')"
                    />
                    <FieldError
                      v-if="errors.items"
                      id="access-lists-items-message"
                      >{{ errors.items.message }}</FieldError
                    >
                  </SettingsRow>
                  <SettingsRow
                    v-else
                    key="items-countries"
                    :title="copy.accessListCountriesTitle"
                    required
                    :description="copy.accessListCountriesDescription"
                    variant="stacked"
                  >
                    <Textarea
                      v-model="form.items"
                      class="w-full"
                      :rows="5"
                      :aria-label="copy.accessListCountriesTitle"
                      :placeholder="copy.accessListCountriesPlaceholder"
                      monospace
                      required
                      :invalid="!!errors.items"
                      :aria-describedby="errors.items ? 'access-lists-items-message' : undefined"
                      :readonly="saving"
                      @update:model-value="clear('items')"
                    />
                    <FieldError
                      v-if="errors.items"
                      id="access-lists-items-message"
                      >{{ errors.items.message }}</FieldError
                    >
                  </SettingsRow>
                </TransitionGroup>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>
      </fieldset>
    </div>

    <SettingsSaveBar
      :visible="dirty || saving"
      :guard="leave"
      :saving="saving"
      :labels="labels"
      @save="save"
      @discard="discard"
    >
      {{ copy.unsavedChanges }}
    </SettingsSaveBar>
  </form>
</template>
