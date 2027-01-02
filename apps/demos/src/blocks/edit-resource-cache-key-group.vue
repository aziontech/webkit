<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { CACHE_METHODS, cacheVaryBehaviors } from './edit-resource.resource-options'
  import { useCacheSettingsContext } from './edit-resource.use-cache-settings'

  export interface CacheKeyGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<CacheKeyGroupProps>(), {
    labels: () => ({})
  })

  const labelOf = (options: SelectOptionItem[]) => (value: string) =>
    options.find((option) => option.value === value)?.label ?? value
  const methodsLabel = (values: unknown[] | undefined) => (values?.length ? values.join(', ') : '')

  const { form, saving, errors, clear } = useCacheSettingsContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const varyBehaviors = computed(() => cacheVaryBehaviors(copy.value))
</script>

<template>
  <SettingsGroup
    :label="copy.cacheKeyLabel"
    :hint="copy.cacheKeyHint"
    anchor="cache-key"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <TransitionGroup enter-active-class="animate-content-enter motion-reduce:animate-none">
            <SettingsRow
              key="varyByMethod"
              :title="copy.varyByMethodTitle"
              :description="copy.varyByMethodDescription"
            >
              <MultiSelect
                :options="CACHE_METHODS"
                v-model="form.varyByMethod"
                size="large"
                class="w-full"
                :placeholder="copy.varyByMethodPlaceholder"
                :display-value="methodsLabel"
                :readonly="saving"
              >
                <MultiSelect.Trigger :aria-label="copy.varyByMethodTitle" />
                <MultiSelect.Content />
              </MultiSelect>
            </SettingsRow>
            <SettingsRow
              key="queryStringBehavior"
              :title="copy.queryStringTitle"
            >
              <Select
                :options="varyBehaviors"
                v-model="form.queryStringBehavior"
                size="large"
                class="w-full"
                :display-value="labelOf(varyBehaviors)"
                :readonly="saving"
              >
                <Select.Trigger :aria-label="copy.queryStringTitle" />
                <Select.Content />
              </Select>
            </SettingsRow>
            <SettingsRow
              v-if="['allowlist', 'denylist'].includes(form.queryStringBehavior)"
              key="queryStringFields"
              :title="copy.queryStringFieldsTitle"
              required
              :description="copy.queryStringFieldsDescription"
              :depth="1"
            >
              <Input
                id="cache-queryStringFields"
                v-model="form.queryStringFields"
                size="large"
                class="w-full"
                :aria-label="copy.queryStringFieldsTitle"
                :placeholder="copy.queryStringFieldsPlaceholder"
                autocomplete="off"
                required
                :invalid="!!errors.queryStringFields"
                :aria-describedby="
                  errors.queryStringFields ? 'cache-queryStringFields-message' : undefined
                "
                :readonly="saving"
                @update:model-value="clear('queryStringFields')"
              />
              <FieldError
                v-if="errors.queryStringFields"
                id="cache-queryStringFields-message"
                >{{ errors.queryStringFields.message }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              key="cookieBehavior"
              :title="copy.cookiesTitle"
            >
              <Select
                :options="varyBehaviors"
                v-model="form.cookieBehavior"
                size="large"
                class="w-full"
                :display-value="labelOf(varyBehaviors)"
                :readonly="saving"
              >
                <Select.Trigger :aria-label="copy.cookiesTitle" />
                <Select.Content />
              </Select>
            </SettingsRow>
            <SettingsRow
              v-if="['allowlist', 'denylist'].includes(form.cookieBehavior)"
              key="cookieNames"
              :title="copy.cookieNamesTitle"
              required
              :description="copy.cookieNamesDescription"
              :depth="1"
            >
              <Input
                id="cache-cookieNames"
                v-model="form.cookieNames"
                size="large"
                class="w-full"
                :aria-label="copy.cookieNamesTitle"
                :placeholder="copy.cookieNamesPlaceholder"
                autocomplete="off"
                required
                :invalid="!!errors.cookieNames"
                :aria-describedby="errors.cookieNames ? 'cache-cookieNames-message' : undefined"
                :readonly="saving"
                @update:model-value="clear('cookieNames')"
              />
              <FieldError
                v-if="errors.cookieNames"
                id="cache-cookieNames-message"
                >{{ errors.cookieNames.message }}</FieldError
              >
            </SettingsRow>
          </TransitionGroup>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
