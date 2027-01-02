<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import TagEditor, { type TagEditorTag } from '@aziontech/ui/tag-editor'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { computed, reactive, ref } from 'vue'

  import { type CreatePageDomainErrors, validateDomainForm } from './create-page.domain-validation'
  import { PAGE_COPY, type PageCopy } from './create-page.page-copy'
  import type { CreatePageValues } from './create-page.vue'

  export interface CreateDomainFieldsProps {
    /** The values the form starts from; each field falls back to empty, DNSSEC off and Active on. */
    defaultValues?: Partial<CreatePageValues>
    /** The request is in flight: the tag editor locks with the fieldset. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  const props = withDefaults(defineProps<CreateDomainFieldsProps>(), {
    defaultValues: () => ({}),
    loading: false,
    labels: () => ({})
  })

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))

  const form = reactive<Omit<CreatePageValues, 'tags'> & { tags: TagEditorTag[] }>({
    name: '',
    domain: '',
    dnssec: false,
    active: true,
    ...props.defaultValues,
    tags: (props.defaultValues.tags ?? []).map((tag) => ({ ...tag }))
  })
  const tagKeySuggestions = ['team', 'environment', 'owner', 'cost-center']
  const tagEditorEl = ref<InstanceType<typeof TagEditor> | null>(null)
  const nameEl = ref<InstanceType<typeof Input> | null>(null)
  const errors = reactive<CreatePageDomainErrors>({
    name: '',
    nameKind: 'required',
    domain: '',
    domainKind: 'required'
  })
  const advancedOpen = ref(false)

  const validate = () => {
    const fieldsValid = validateDomainForm(form, errors, copy.value)
    const tagsValid = tagEditorEl.value?.validate() ?? true
    return fieldsValid && tagsValid
  }

  const values = (): CreatePageValues => ({
    ...form,
    name: form.name.trim(),
    domain: form.domain.trim(),
    tags: form.tags
      .filter((tag) => tag.key.trim() && !tag.markedForRemoval)
      .map((tag) => ({ key: tag.key.trim(), value: tag.value.trim() }))
  })

  useEntryFocus(() => nameEl.value?.focus())

  defineExpose({ form, validate, values })
</script>

<template>
  <SettingsGroup
    data-block="create/create-page"
    :label="copy.general"
    :hint="copy.domainGeneralHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            required
            stackable
            :title="copy.nameTitle"
            :description="copy.domainNameDescription"
          >
            <Field :invalid="!!errors.name">
              <Input
                ref="nameEl"
                v-model="form.name"
                size="large"
                class="w-full"
                :aria-label="copy.nameTitle"
                :placeholder="copy.domainNamePlaceholder"
                autocomplete="off"
                required
                @update:model-value="errors.name = ''"
              />
              <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
            </Field>
          </SettingsRow>
          <SettingsRow
            required
            stackable
            :title="copy.domainName"
            :description="copy.domainHostDescription"
          >
            <Field :invalid="!!errors.domain">
              <Input
                v-model="form.domain"
                size="large"
                class="w-full"
                :aria-label="copy.domainName"
                :placeholder="copy.domainPlaceholder"
                autocomplete="off"
                required
                @update:model-value="errors.domain = ''"
              />
              <Field.Error v-if="errors.domain">{{ errors.domain }}</Field.Error>
            </Field>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup
    data-block="create/create-page"
    :label="copy.tags"
    :hint="copy.tagsHint"
  >
    <Card>
      <template #default>
        <TagEditor
          ref="tagEditorEl"
          v-model:tags="form.tags"
          :key-suggestions="tagKeySuggestions"
          :disabled="loading"
          :aria-label="copy.domainTags"
        />
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup
    v-model:open="advancedOpen"
    data-block="create/create-page"
    :label="copy.advanced"
    icon="az az-settings"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.dnssec"
            :description="copy.dnssecDescription"
            :hint="copy.dnssecHint"
            variant="compact"
          >
            <Switch
              v-model="form.dnssec"
              :aria-label="copy.enableDnssec"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.active"
            :description="copy.domainActiveDescription"
            variant="compact"
          >
            <Switch
              v-model="form.active"
              :aria-label="copy.active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
