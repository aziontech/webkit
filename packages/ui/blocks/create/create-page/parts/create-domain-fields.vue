<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import TagEditor, { type TagEditorTag } from '@aziontech/ui/tag-editor'
  import { onMounted, reactive, ref } from 'vue'

  import type { CreatePageValues } from '../create-page.vue'
  import { type CreatePageDomainErrors, validateDomainForm } from '../domain-validation'

  const props = withDefaults(
    defineProps<{
      /** The values the form starts from; each field falls back to empty, DNSSEC off and Active on. */
      defaultValues?: Partial<CreatePageValues>
      /** The request is in flight: the tag editor locks with the fieldset. */
      loading?: boolean
    }>(),
    { defaultValues: () => ({}), loading: false }
  )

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
    const fieldsValid = validateDomainForm(form, errors)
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

  onMounted(() => nameEl.value?.focus())

  defineExpose({ form, validate, values })

  const DNSSEC_DESCRIPTION = 'Signs answers so resolvers can detect spoofing.'
  const DNSSEC_HINT = 'After you enable it, add the key tag and digest to your domain provider.'
</script>

<template>
  <SettingsGroup
    label="General"
    hint="The two fields this endpoint requires: what the domain is called here, and the hostname it answers for."
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            required
            stackable
            title="Name"
            description="Identifies the domain in this list. It is not the hostname."
          >
            <Input
              ref="nameEl"
              v-model="form.name"
              size="large"
              class="w-full"
              aria-label="Name"
              placeholder="My domain"
              autocomplete="off"
              required
              :invalid="!!errors.name"
              :aria-describedby="errors.name ? 'create-domain-name-message' : undefined"
              @update:model-value="errors.name = ''"
            />
            <FieldError
              v-if="errors.name"
              id="create-domain-name-message"
              >{{ errors.name }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            required
            stackable
            title="Domain name"
            description="The root hostname this domain answers for, without a subdomain."
          >
            <Input
              v-model="form.domain"
              size="large"
              class="w-full"
              aria-label="Domain name"
              placeholder="example.com"
              autocomplete="off"
              required
              :invalid="!!errors.domain"
              :aria-describedby="errors.domain ? 'create-domain-domain-message' : undefined"
              @update:model-value="errors.domain = ''"
            />
            <FieldError
              v-if="errors.domain"
              id="create-domain-domain-message"
              >{{ errors.domain }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup
    label="Tags"
    hint="Labels for ownership, cost and search. The same keys across resources keep them easy to find."
  >
    <Card>
      <template #default>
        <TagEditor
          ref="tagEditorEl"
          v-model:tags="form.tags"
          :key-suggestions="tagKeySuggestions"
          :disabled="loading"
          aria-label="Domain tags"
        />
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup
    label="Advanced"
    v-model:open="advancedOpen"
    icon="az az-settings"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="DNSSEC"
            :description="DNSSEC_DESCRIPTION"
            :hint="DNSSEC_HINT"
            variant="compact"
          >
            <Switch
              v-model="form.dnssec"
              aria-label="Enable DNSSEC"
            />
          </SettingsRow>
          <SettingsRow
            title="Active"
            description="When active, the domain answers authoritative DNS queries for its hostname."
            variant="compact"
          >
            <Switch
              v-model="form.active"
              aria-label="Active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
