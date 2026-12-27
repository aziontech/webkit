<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import PageHeader from '@aziontech/ui/page-header'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import {
    cacheBrowserBehaviors,
    cacheEdgeBehaviors,
    cacheTopologies
  } from './edit-resource.resource-options'
  import { ttlDuration } from './edit-resource.ttl-duration'
  import {
    type CacheSettingRecord,
    NO_CACHE_SETTING,
    provideCacheSettings
  } from './edit-resource.use-cache-settings'
  import CacheKeyGroup from './edit-resource-cache-key-group.vue'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  export interface CacheSettingsPageProps {
    /** The saved cache setting the form opens on. Left out, an empty state takes the form's place. */
    record?: CacheSettingRecord
    /** The save and deploy is in flight: the fields turn read-only and Save spins. */
    loading?: boolean
    /** Why the save failed; the edits are kept for a retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<CacheSettingsPageProps>(), {
    record: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid cache setting to save and deploy. */
    submit: [event: Event, values: CacheSettingRecord]
  }>()

  const labelOf = (options: SelectOptionItem[]) => (value: string) =>
    options.find((option) => option.value === value)?.label ?? value

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const browserBehaviors = computed(() => cacheBrowserBehaviors(copy.value))
  const edgeBehaviors = computed(() => cacheEdgeBehaviors(copy.value))
  const topologies = computed(() => cacheTopologies(copy.value))

  const { form, saving, dirty, errors, clear, save, discard, leave } = provideCacheSettings(
    () => copy.value,
    {
      record: () => props.record ?? NO_CACHE_SETTING,
      loading: () => props.loading,
      error: () => props.error,
      submit: (event, values) => emit('submit', event, values)
    }
  )

  const { formatNumber } = useLocale()
  const duration = (seconds: number | null | undefined) => ttlDuration(seconds, formatNumber)
</script>

<template>
  <div
    data-block="edit/edit-resource"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
  >
    <SettingsNoRecord
      v-if="!record"
      :labels="labels"
    />
    <form
      v-else
      class="flex min-h-0 min-w-0 flex-1 flex-col"
      :aria-label="copy.cacheFormLabel"
      novalidate
      @submit.prevent="save"
    >
      <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
        <PageHeader
          :title="copy.cacheFormLabel"
          :description="copy.cacheDescription"
          size="small"
        />

        <fieldset class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0">
          <legend class="sr-only">{{ copy.cacheFormLabel }}</legend>

          <SettingsGroup
            :label="copy.generalLabel"
            :hint="copy.cacheGeneralHint"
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
                      :description="copy.cacheNameDescription"
                    >
                      <Input
                        id="cache-name"
                        v-model="form.name"
                        size="large"
                        class="w-full"
                        :aria-label="copy.nameTitle"
                        :placeholder="copy.cacheNamePlaceholder"
                        autocomplete="off"
                        required
                        :invalid="!!errors.name"
                        :aria-describedby="errors.name ? 'cache-name-message' : undefined"
                        :readonly="saving"
                        @update:model-value="clear('name')"
                      />
                      <FieldError
                        v-if="errors.name"
                        id="cache-name-message"
                        >{{ errors.name.message }}</FieldError
                      >
                    </SettingsRow>
                  </TransitionGroup>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
          <SettingsGroup
            :label="copy.browserCacheLabel"
            :hint="copy.browserCacheHint"
            anchor="browser-cache"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <TransitionGroup
                    enter-active-class="animate-content-enter motion-reduce:animate-none"
                  >
                    <SettingsRow
                      key="browserBehavior"
                      :title="copy.cacheBehaviorTitle"
                      :description="copy.browserBehaviorDescription"
                    >
                      <Select
                        :options="browserBehaviors"
                        v-model="form.browserBehavior"
                        size="large"
                        class="w-full"
                        :display-value="labelOf(browserBehaviors)"
                        :readonly="saving"
                      >
                        <Select.Trigger :aria-label="copy.browserBehaviorAria" />
                        <Select.Content />
                      </Select>
                    </SettingsRow>
                    <SettingsRow
                      v-if="form.browserBehavior === 'override'"
                      key="browserMaxAge"
                      :title="copy.maxTtlTitle"
                      :description="copy.browserMaxAgeDescription"
                      :depth="1"
                    >
                      <NumberInput
                        id="cache-browserMaxAge"
                        v-model="form.browserMaxAge"
                        size="large"
                        class="w-full"
                        :min="0"
                        :max="31536000"
                        :aria-label="copy.browserMaxAgeAria"
                        aria-describedby="cache-browserMaxAge-duration"
                        :readonly="saving"
                      />
                      <p
                        id="cache-browserMaxAge-duration"
                        class="text-body-xs text-(--text-muted)"
                        data-testid="cache-settings__browser-duration"
                      >
                        <bdi>{{ duration(form.browserMaxAge) }}</bdi>
                      </p>
                    </SettingsRow>
                  </TransitionGroup>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
          <SettingsGroup
            :label="copy.edgeCacheLabel"
            :hint="copy.edgeCacheHint"
            anchor="edge-cache"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <TransitionGroup
                    enter-active-class="animate-content-enter motion-reduce:animate-none"
                  >
                    <SettingsRow
                      key="edgeBehavior"
                      :title="copy.cacheBehaviorTitle"
                      :description="copy.edgeBehaviorDescription"
                    >
                      <Select
                        :options="edgeBehaviors"
                        v-model="form.edgeBehavior"
                        size="large"
                        class="w-full"
                        :display-value="labelOf(edgeBehaviors)"
                        :readonly="saving"
                      >
                        <Select.Trigger :aria-label="copy.edgeBehaviorAria" />
                        <Select.Content />
                      </Select>
                    </SettingsRow>
                    <SettingsRow
                      v-if="form.edgeBehavior === 'override'"
                      key="edgeMaxAge"
                      :title="copy.maxTtlTitle"
                      :description="copy.edgeMaxAgeDescription"
                      :depth="1"
                    >
                      <NumberInput
                        id="cache-edgeMaxAge"
                        v-model="form.edgeMaxAge"
                        size="large"
                        class="w-full"
                        :min="0"
                        :max="31536000"
                        :aria-label="copy.edgeMaxAgeAria"
                        :readonly="saving"
                        :invalid="Boolean(errors.edgeMaxAge)"
                        :aria-describedby="
                          errors.edgeMaxAge
                            ? 'cache-edgeMaxAge-duration cache-edgeMaxAge-message'
                            : 'cache-edgeMaxAge-duration'
                        "
                        @update:model-value="clear('edgeMaxAge')"
                      />
                      <p
                        id="cache-edgeMaxAge-duration"
                        class="text-body-xs text-(--text-muted)"
                        data-testid="cache-settings__edge-duration"
                      >
                        <bdi>{{ duration(form.edgeMaxAge) }}</bdi>
                      </p>
                      <FieldError
                        v-if="errors.edgeMaxAge"
                        id="cache-edgeMaxAge-message"
                        >{{ errors.edgeMaxAge.message }}</FieldError
                      >
                    </SettingsRow>
                    <SettingsRow
                      key="staleCache"
                      :title="copy.staleCacheTitle"
                      :description="copy.staleCacheDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.staleCache"
                        :aria-label="copy.staleCacheTitle"
                        :readonly="saving"
                      />
                    </SettingsRow>
                    <SettingsRow
                      key="largeFileCache"
                      :title="copy.largeFileTitle"
                      :description="copy.largeFileDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.largeFileCache"
                        :aria-label="copy.largeFileTitle"
                        :readonly="saving"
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
                        id="cache-largeFileOffset"
                        v-model="form.largeFileOffset"
                        size="large"
                        class="w-full"
                        :min="1"
                        :aria-label="copy.fragmentSizeAria"
                        :readonly="saving"
                      />
                    </SettingsRow>
                    <SettingsRow
                      key="tieredCache"
                      :title="copy.tieredCacheTitle"
                      :description="copy.tieredCacheDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.tieredCache"
                        :aria-label="copy.tieredCacheTitle"
                        :readonly="saving"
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
                        :options="topologies"
                        v-model="form.tieredTopology"
                        size="large"
                        class="w-full"
                        :display-value="labelOf(topologies)"
                        :readonly="saving"
                      >
                        <Select.Trigger :aria-label="copy.topologyAria" />
                        <Select.Content />
                      </Select>
                    </SettingsRow>
                  </TransitionGroup>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
          <CacheKeyGroup :labels="labels" />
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
        {{ copy.cacheChanged }}
        <span class="text-(--text-muted)">{{ copy.cacheSaveDeploys }}</span>
      </SettingsSaveBar>
    </form>
  </div>
</template>
