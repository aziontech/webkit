<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { browserBehaviors, type CacheSettingForm, labelOf } from '../detail-version-cache'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface CacheBrowserGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CacheBrowserGroupProps>(), { labels: () => ({}) })

  const form = defineModel<CacheSettingForm>('form', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const behaviors = computed(() => browserBehaviors(copy.value))
</script>

<template>
  <SettingsGroup
    :label="copy.columnBrowserCache"
    :hint="copy.browserHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            key="browserBehavior"
            :title="copy.behaviorTitle"
            :description="copy.browserBehaviorDescription"
          >
            <Select
              :options="behaviors"
              v-model="form.browserBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(behaviors)"
            >
              <Select.Trigger :aria-label="copy.browserBehaviorLabel" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="form.browserBehavior === 'override'"
            key="browserMaxAge"
            :title="copy.maxTtlTitle"
            :description="copy.browserMaxTtlDescription"
            :depth="1"
          >
            <NumberInput
              v-model="form.browserMaxAge"
              size="large"
              class="w-full"
              :min="0"
              :max="31536000"
              :aria-label="copy.browserMaxTtlLabel"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
