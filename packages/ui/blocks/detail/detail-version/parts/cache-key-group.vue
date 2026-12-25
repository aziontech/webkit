<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import {
    asOptions,
    type CacheSettingForm,
    deviceBehaviors,
    deviceGroupsLabel,
    labelOf,
    methods,
    methodsLabel,
    varyBehaviors
  } from '../detail-version-cache'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface CacheKeyGroupProps {
    /** Names of the device groups the setting can vary by. */
    deviceGroups: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CacheKeyGroupProps>(), { labels: () => ({}) })

  const form = defineModel<CacheSettingForm>('form', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const varyOptions = computed(() => varyBehaviors(copy.value))
  const deviceGroupOptions = computed(() => asOptions(props.deviceGroups))
  const deviceOptions = computed(() => deviceBehaviors(copy.value))
</script>

<template>
  <SettingsGroup
    :label="copy.cacheKeyGroup"
    :hint="copy.cacheKeyHint"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            key="varyByMethod"
            :title="copy.byMethod"
            :description="copy.byMethodDescription"
          >
            <MultiSelect
              :options="methods"
              v-model="form.varyByMethod"
              size="large"
              class="w-full"
              :placeholder="copy.byMethodPlaceholder"
              :display-value="methodsLabel"
            >
              <MultiSelect.Trigger :aria-label="copy.byMethod" />
              <MultiSelect.Content />
            </MultiSelect>
          </SettingsRow>
          <SettingsRow
            key="queryStringBehavior"
            :title="copy.byQueryString"
          >
            <Select
              :options="varyOptions"
              v-model="form.queryStringBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(varyOptions)"
            >
              <Select.Trigger :aria-label="copy.byQueryString" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="['allowlist', 'denylist'].includes(form.queryStringBehavior)"
            key="queryStringFields"
            :title="copy.queryStringFields"
            :description="copy.queryStringFieldsDescription"
            :depth="1"
          >
            <Input
              v-model="form.queryStringFields"
              size="large"
              class="w-full"
              :aria-label="copy.queryStringFields"
              :placeholder="copy.queryStringFieldsPlaceholder"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            key="cookieBehavior"
            :title="copy.byCookies"
          >
            <Select
              :options="varyOptions"
              v-model="form.cookieBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(varyOptions)"
            >
              <Select.Trigger :aria-label="copy.byCookies" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="['allowlist', 'denylist'].includes(form.cookieBehavior)"
            key="cookieNames"
            :title="copy.cookieNames"
            :description="copy.cookieNamesDescription"
            :depth="1"
          >
            <Input
              v-model="form.cookieNames"
              size="large"
              class="w-full"
              :aria-label="copy.cookieNames"
              :placeholder="copy.cookieNamesPlaceholder"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            key="deviceBehavior"
            :title="copy.adaptiveDelivery"
            :description="copy.adaptiveDeliveryDescription"
          >
            <Select
              :options="deviceOptions"
              v-model="form.deviceBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(deviceOptions)"
            >
              <Select.Trigger :aria-label="copy.adaptiveDelivery" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="form.deviceBehavior === 'allowlist'"
            key="deviceGroups"
            :title="copy.deviceGroups"
            :description="copy.deviceGroupsDescription"
            :depth="1"
          >
            <MultiSelect
              :options="deviceGroupOptions"
              v-model="form.deviceGroups"
              size="large"
              class="w-full"
              :placeholder="copy.deviceGroupsPlaceholder"
              :display-value="deviceGroupsLabel"
            >
              <MultiSelect.Trigger :aria-label="copy.deviceGroups" />
              <MultiSelect.Content />
            </MultiSelect>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
