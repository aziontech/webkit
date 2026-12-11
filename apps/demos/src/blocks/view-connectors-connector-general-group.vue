<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import type { ConnectorFieldErrors } from './view-connectors.connector-resource'
  import { CONNECTORS_COPY, type ConnectorsCopy } from './view-connectors.connectors-copy'
  import type { ViewConnectorsFormValues } from './view-connectors-connector-form.vue'

  export interface ViewConnectorsGeneralGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** The type cannot change once the connector exists. */
    lockType?: boolean
    /** Replaces any string of the band's copy, key by key. */
    labels?: Partial<ConnectorsCopy>
  }

  const props = withDefaults(defineProps<ViewConnectorsGeneralGroupProps>(), {
    lockType: false,
    labels: () => ({})
  })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })

  const copy = computed<ConnectorsCopy>(() => ({ ...CONNECTORS_COPY, ...props.labels }))

  const typeOptions = computed(() => [
    { value: 'http', label: copy.value.typeHttp, description: copy.value.typeHttpDescription },
    {
      value: 'storage',
      label: copy.value.typeStorage,
      description: copy.value.typeStorageDescription
    },
    {
      value: 'live_ingest',
      label: copy.value.typeLiveIngest,
      description: copy.value.typeLiveIngestDescription
    }
  ])

  const currentType = computed(() =>
    typeOptions.value.find((option) => option.value === values.value.type)
  )
</script>

<template>
  <SettingsGroup
    :label="copy.generalTitle"
    :hint="copy.generalHint"
    anchor="general"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.nameTitle"
            required
            :description="copy.nameDescription"
          >
            <Input
              v-model="values.name"
              size="large"
              class="w-full"
              :aria-label="copy.nameTitle"
              :placeholder="copy.namePlaceholder"
              autocomplete="off"
              required
              :invalid="!!errors.name"
              :aria-describedby="errors.name ? 'connector-name-message' : undefined"
            />
            <FieldError
              v-if="errors.name"
              id="connector-name-message"
              >{{ errors.name }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            v-if="lockType"
            key="type-locked"
            :title="copy.typeTitle"
            :description="copy.typeLocked"
          >
            <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-label-md text-(--text-default)">{{
                currentType?.label ?? values.type
              }}</span>
              <span
                v-if="currentType"
                class="text-body-sm text-(--text-muted)"
                >{{ currentType.description }}</span
              >
            </span>
          </SettingsRow>
          <SettingsRow
            v-else
            key="type"
            :title="copy.typeTitle"
            variant="stacked"
          >
            <RadioGroup
              v-model="values.type"
              :options="typeOptions"
              variant="card"
              name="connector-type"
              :aria-label="copy.typeTitle"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.activeTitle"
            variant="compact"
            :description="copy.activeDescription"
          >
            <Switch
              v-model="values.active"
              :aria-label="copy.activeTitle"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
