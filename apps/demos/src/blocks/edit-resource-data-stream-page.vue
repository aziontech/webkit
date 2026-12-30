<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { type DataStreamRecord, provideDataStream } from './edit-resource.use-data-stream'
  import DataStreamDestinationGroup from './edit-resource-data-stream-destination-group.vue'
  import DataStreamInputRow from './edit-resource-data-stream-input-row.vue'
  import DataStreamSamplingGroup from './edit-resource-data-stream-sampling-group.vue'
  import DataStreamSourceGroup from './edit-resource-data-stream-source-group.vue'
  import DataStreamTemplateGroup from './edit-resource-data-stream-template-group.vue'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  export interface DataStreamPageProps {
    /** The saved stream; the form opens on it and Discard returns to it. Left out, an empty state takes the form's place. */
    stream?: DataStreamRecord
    /** The save is in flight: the fields turn read-only and Save spins. */
    loading?: boolean
    /** Why the destination refused the test record, shown on the first field of the chosen connector; the edits are kept. */
    error?: string
    /** Address of the Events page filtered to this stream; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DataStreamPageProps>(), {
    stream: undefined,
    loading: false,
    error: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid stream to send one test record for and save. */
    submit: [event: Event, values: DataStreamRecord]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])

  const { form, saving, dirty, save, discard, leave } = provideDataStream({
    stream: () => props.stream,
    loading: () => props.loading,
    error: () => props.error,
    submit: (event, values) => emit('submit', event, values),
    copy: () => copy.value
  })
</script>

<template>
  <SettingsNoRecord
    v-if="!stream"
    data-block="edit/edit-resource"
    :labels="labels"
  />
  <form
    v-else
    data-block="edit/edit-resource"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    :aria-label="copy.dataStreamFormLabel"
    novalidate
    @submit.prevent="save"
  >
    <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
      <div class="flex min-w-0 items-start gap-(--spacing-sm)">
        <PageHeader
          class="min-w-0 flex-1"
          :title="copy.settingsTitle"
          :description="copy.dataStreamDescription"
          size="small"
        />
        <DropdownMenu
          v-if="eventsHref"
          :items="headingMenu"
          side="bottom"
          align="end"
        >
          <DropdownMenu.Trigger>
            <Tooltip :content="copy.pageActions">
              <IconButton
                icon="az az-ellipsis"
                variant="outline"
                size="medium"
                :aria-label="copy.pageActions"
              />
            </Tooltip>
          </DropdownMenu.Trigger>
        </DropdownMenu>
      </div>

      <fieldset class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0">
        <legend class="sr-only">{{ copy.dataStreamFormLabel }}</legend>

        <SettingsGroup
          :label="copy.generalLabel"
          :hint="copy.dataStreamGeneralHint"
          anchor="general"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <TransitionGroup
                  enter-active-class="animate-content-enter motion-reduce:animate-none"
                >
                  <DataStreamInputRow
                    key="name"
                    field="name"
                    :title="copy.nameTitle"
                    :description="copy.dataStreamNameDescription"
                    :label="copy.nameTitle"
                    :placeholder="copy.dataStreamNamePlaceholder"
                  />
                  <SettingsRow
                    key="active"
                    :title="copy.activeTitle"
                    :description="copy.dataStreamActiveDescription"
                    variant="compact"
                  >
                    <Switch
                      v-model="form.active"
                      :aria-label="copy.activeTitle"
                      :readonly="saving"
                    />
                  </SettingsRow>
                </TransitionGroup>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>

        <DataStreamSourceGroup :labels="labels" />

        <DataStreamSamplingGroup :labels="labels" />

        <DataStreamTemplateGroup :labels="labels" />

        <DataStreamDestinationGroup :labels="labels" />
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
      {{ copy.dataStreamChanged }}
      <span class="text-(--text-muted)">{{ copy.dataStreamSaveSends }}</span>
    </SettingsSaveBar>
  </form>
</template>
