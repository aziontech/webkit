<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import {
    type CacheSettingForm,
    edgeBehaviors,
    labelOf,
    topologies
  } from '../detail-version-cache'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface CacheEdgeGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CacheEdgeGroupProps>(), { labels: () => ({}) })

  const form = defineModel<CacheSettingForm>('form', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const behaviors = computed(() => edgeBehaviors(copy.value))
  const topologyOptions = computed(() => topologies(copy.value))
</script>

<template>
  <SettingsGroup
    :label="copy.columnEdgeCache"
    :hint="copy.edgeHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            key="edgeBehavior"
            :title="copy.behaviorTitle"
            :description="copy.edgeBehaviorDescription"
          >
            <Select
              :options="behaviors"
              v-model="form.edgeBehavior"
              size="large"
              class="w-full"
              :display-value="labelOf(behaviors)"
            >
              <Select.Trigger :aria-label="copy.edgeBehaviorLabel" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="form.edgeBehavior === 'override'"
            key="edgeMaxAge"
            :title="copy.maxTtlTitle"
            :description="copy.edgeMaxTtlDescription"
            :depth="1"
          >
            <NumberInput
              v-model="form.edgeMaxAge"
              size="large"
              class="w-full"
              :min="60"
              :max="31536000"
              :aria-label="copy.edgeMaxTtlLabel"
            />
          </SettingsRow>
          <SettingsRow
            key="staleCache"
            :title="copy.staleCache"
            :description="copy.staleCacheDescription"
            variant="compact"
          >
            <Switch
              v-model="form.staleCache"
              :aria-label="copy.staleCache"
            />
          </SettingsRow>
          <SettingsRow
            key="largeFileCache"
            :title="copy.largeFile"
            :description="copy.largeFileDescription"
            variant="compact"
          >
            <Switch
              v-model="form.largeFileCache"
              :aria-label="copy.largeFile"
            />
          </SettingsRow>
          <SettingsRow
            v-if="form.largeFileCache"
            key="largeFileOffset"
            :title="copy.fragmentSizeTitle"
            :description="copy.fragmentSizeDescription"
            :depth="1"
          >
            <NumberInput
              v-model="form.largeFileOffset"
              size="large"
              class="w-full"
              :min="1"
              :aria-label="copy.fragmentSizeLabel"
            />
          </SettingsRow>
          <SettingsRow
            key="tieredCache"
            :title="copy.tieredCache"
            :description="copy.tieredCacheDescription"
            variant="compact"
          >
            <Switch
              v-model="form.tieredCache"
              :aria-label="copy.tieredCache"
            />
          </SettingsRow>
          <SettingsRow
            v-if="form.tieredCache"
            key="tieredTopology"
            :title="copy.topologyTitle"
            :description="copy.topologyDescription"
            :depth="1"
          >
            <Select
              :options="topologyOptions"
              v-model="form.tieredTopology"
              size="large"
              class="w-full"
              :display-value="labelOf(topologyOptions)"
            >
              <Select.Trigger :aria-label="copy.topologyLabel" />
              <Select.Content />
            </Select>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
