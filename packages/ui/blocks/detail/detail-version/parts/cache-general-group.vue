<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed, useId } from 'vue'

  import type { CacheSettingForm } from '../detail-version-cache'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface CacheGeneralGroupProps {
    /** The name error, or an empty string. */
    nameError: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CacheGeneralGroupProps>(), { labels: () => ({}) })

  const form = defineModel<CacheSettingForm>('form', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const nameMessageId = useId()
</script>

<template>
  <SettingsGroup
    :label="copy.generalGroup"
    :hint="copy.cacheGeneralHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.nameTitle"
            required
            :description="copy.cacheNameDescription"
          >
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              :aria-label="copy.nameTitle"
              :placeholder="copy.cacheNamePlaceholder"
              autocomplete="off"
              required
              :invalid="!!nameError"
              :aria-describedby="nameError ? nameMessageId : undefined"
            />
            <FieldError
              v-if="nameError"
              :id="nameMessageId"
              >{{ nameError }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
