<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import {
    labelFor,
    type ServiceWizardOption,
    type ServiceWizardOriginField,
    type ServiceWizardScratch
  } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'

  export interface ProjectSettingsProps {
    /** Use an existing project or create one. */
    projectMode: string
    /** The storage locations a Storage origin can read from. */
    storageLocations: ServiceWizardOption[]
    /** The messages of the fields Next flagged, keyed by field path. */
    errors: Record<string, string>
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<ProjectSettingsProps>(), { labels: () => ({}) })

  /** The cache and origin settings of a new project. */
  const scratch = defineModel<ServiceWizardScratch>('scratch', { required: true })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
  const originFields = computed<ServiceWizardOriginField[]>(() =>
    copy.value.originFields[scratch.value.origin.type].map((field) =>
      field.name === 'location' && field.kind === 'select'
        ? {
            ...field,
            options: props.storageLocations,
            description: props.storageLocations.length
              ? field.description
              : copy.value.noStorageLocations
          }
        : field
    )
  )
</script>

<template>
  <div
    v-if="projectMode === 'new'"
    class="flex min-w-0 flex-col gap-(--layout-section-gap)"
  >
    <Card
      :title="copy.cacheSettings"
      :padded="false"
    >
      <template #default>
        <Item.List>
          <Item
            v-for="policy in copy.cachePolicies"
            :key="policy.value"
            size="small"
          >
            <div class="flex w-full flex-col items-stretch">
              <div class="flex w-full items-center gap-(--spacing-md)">
                <Item.Content>
                  <Item.Title>{{ policy.label }}</Item.Title>
                  <Item.Description>{{ policy.description }}</Item.Description>
                </Item.Content>
                <Item.Actions>
                  <Switch
                    v-model="scratch.cache[policy.value].enabled"
                    :aria-label="policy.label"
                  />
                </Item.Actions>
              </div>

              <div
                v-if="policy.fields.length"
                :data-state="scratch.cache[policy.value].enabled ? 'open' : 'closed'"
                class="grid grid-rows-[0fr] transition-all duration-moderate-02 ease-expressive-entrance data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
              >
                <div
                  class="min-w-0 overflow-hidden"
                  :inert="!scratch.cache[policy.value].enabled"
                >
                  <div class="flex flex-col gap-(--spacing-lg) pt-(--spacing-md)">
                    <template
                      v-for="field in policy.fields"
                      :key="field.name"
                    >
                      <Field
                        required
                        :invalid="!!errors['cache.' + policy.value + '.' + field.name]"
                      >
                        <Field.Label>{{ field.label }}</Field.Label>
                        <Input
                          v-model="scratch.cache[policy.value].values[field.name]"
                          size="large"
                          :placeholder="field.placeholder"
                        />
                        <Field.Description
                          v-if="
                            errors['cache.' + policy.value + '.' + field.name] || field.description
                          "
                          >{{
                            errors['cache.' + policy.value + '.' + field.name] || field.description
                          }}</Field.Description
                        >
                      </Field>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </Item>
        </Item.List>
      </template>
    </Card>

    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.addOrigin"
            :description="copy.addOriginDescription"
            variant="compact"
          >
            <Switch
              v-model="scratch.origin.enabled"
              :aria-label="copy.addOrigin"
            />
          </SettingsRow>
        </Item.List>

        <div
          :data-state="scratch.origin.enabled ? 'open' : 'closed'"
          class="grid grid-rows-[0fr] transition-all duration-moderate-02 ease-expressive-entrance data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
        >
          <div
            class="min-w-0 overflow-hidden"
            :inert="!scratch.origin.enabled"
          >
            <div
              class="flex flex-col gap-(--spacing-lg) border-t border-(--border-default) p-(--spacing-md)"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
                <p
                  id="origin-type-label"
                  class="text-label-sm text-(--text-default)"
                >
                  {{ copy.typeTitle }}
                </p>
                <RadioGroup
                  v-model="scratch.origin.type"
                  variant="card"
                  orientation="horizontal"
                  :options="copy.originTypes"
                  aria-labelledby="origin-type-label"
                  aria-describedby="origin-type-help"
                />
                <FieldDescription id="origin-type-help">{{ copy.originTypeHint }}</FieldDescription>
              </div>

              <template
                v-for="field in originFields"
                :key="field.name"
              >
                <Field
                  key="field-1"
                  v-if="field.kind === 'select'"
                  :data-field-invalid="!!errors['origin.' + field.name] || null"
                  required
                  :invalid="!!errors['origin.' + field.name]"
                >
                  <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
                    <Field.Label :for="'origin-' + field.name">{{ field.label }}</Field.Label>
                  </div>
                  <Select
                    :options="field.options"
                    v-model="scratch.origin.values[field.name]"
                    size="large"
                    class="w-full"
                    :display-value="labelFor(field.options)"
                    required
                    :invalid="!!errors['origin.' + field.name]"
                    :placeholder="field.placeholder"
                  >
                    <Select.Trigger
                      :id="'origin-' + field.name"
                      :aria-label="field.label"
                      :aria-describedby="'origin-' + field.name + '-helper'"
                    />
                    <Select.Content />
                  </Select>
                  <FieldDescription :id="'origin-' + field.name + '-helper'">
                    {{ errors['origin.' + field.name] || field.description }}
                  </FieldDescription>
                </Field>
                <Field
                  key="field-2"
                  v-else
                  required
                  :invalid="!!errors['origin.' + field.name]"
                >
                  <Field.Label>{{ field.label }}</Field.Label>
                  <Input
                    v-model="scratch.origin.values[field.name]"
                    size="large"
                    :placeholder="field.placeholder"
                  />
                  <Field.Description v-if="errors['origin.' + field.name] || field.description">{{
                    errors['origin.' + field.name] || field.description
                  }}</Field.Description>
                </Field>
              </template>
            </div>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
