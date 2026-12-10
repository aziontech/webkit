<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'
  import { browserCacheOptions, cacheOptions } from '../lib/service-options'

  export interface ServiceCacheSectionProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  const props = withDefaults(defineProps<ServiceCacheSectionProps>(), { labels: () => ({}) })

  const browserCache = defineModel<string>('browserCache', { required: true })
  const browserMaxTtl = defineModel<number>('browserMaxTtl', { required: true })
  const cache = defineModel<string>('cache', { required: true })
  const cacheMaxTtl = defineModel<number>('cacheMaxTtl', { required: true })

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const browserOptions = computed(() => browserCacheOptions(copy.value))
  const cacheChoices = computed(() => cacheOptions(copy.value))
</script>

<template>
  <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
    <h2 class="text-title-sm text-(--text-default)">{{ copy.cacheExpiration }}</h2>
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            variant="stacked"
            :title="copy.browserCacheSettings"
          >
            <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
              <RadioGroup
                v-model="browserCache"
                variant="card"
                class="w-full"
                name="browserCache"
                :aria-label="copy.browserCacheSettings"
              >
                <RadioGroup.Item
                  v-for="option in browserOptions"
                  :key="option.value"
                  :value="option.value"
                  :description="option.description"
                  >{{ option.label }}</RadioGroup.Item
                >
              </RadioGroup>
            </div>
          </SettingsRow>
          <SettingsRow
            stackable
            :title="copy.maximumTtl"
            :description="copy.inSeconds"
          >
            <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
              <NumberInput
                v-model="browserMaxTtl"
                size="large"
                class="w-full"
                :min="0"
                :aria-label="copy.browserMaxTtl"
              />
            </div>
          </SettingsRow>
          <SettingsRow
            variant="stacked"
            :title="copy.cacheSettings"
          >
            <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
              <RadioGroup
                v-model="cache"
                variant="card"
                class="w-full"
                name="cache"
                :aria-label="copy.cacheSettings"
              >
                <RadioGroup.Item
                  v-for="option in cacheChoices"
                  :key="option.value"
                  :value="option.value"
                  :description="option.description"
                  >{{ option.label }}</RadioGroup.Item
                >
              </RadioGroup>
            </div>
          </SettingsRow>
          <SettingsRow
            stackable
            :title="copy.maximumTtl"
            :description="copy.maximumTtlDescription"
          >
            <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
              <NumberInput
                v-model="cacheMaxTtl"
                size="large"
                class="w-full"
                :min="0"
                :aria-label="copy.cacheMaxTtl"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </section>
</template>
