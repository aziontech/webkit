<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Subheader from '@aziontech/ui/subheader'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { consumersFor, PREVIEW } from './create-wizard.access-list'
  import { WIZARD_COPY, type WizardCopy } from './create-wizard.wizard-copy'

  export interface ReviewStepProps {
    /** The list name. */
    name: string
    /** The label of the list type. */
    typeLabel: string
    /** The label of the entries field of that type. */
    listLabel: string
    /** The entries, without duplicates. */
    entries: string[]
    /** The name of the policy picked, empty for none. */
    choice: string
    /** The picked policy has IP filtering off. */
    moduleMissing?: boolean
    /** IP filtering is turned on with the list. */
    enableModule?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<ReviewStepProps>(), {
    moduleMissing: false,
    enableModule: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Edit was pressed on a section; carries the step to go back to. */
    edit: [step: string]
  }>()

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
  const consumers = computed(() => consumersFor(copy.value))
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-section-gap)">
    <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Subheader
        :title="copy.whereTitle"
        size="small"
      >
        <template #actions>
          <Button
            type="button"
            :label="copy.edit"
            variant="outline"
            size="small"
            :aria-label="copy.editWhere"
            @click="emit('edit', 'where-it-runs')"
          />
        </template>
      </Subheader>
      <Alert
        key="alert-1"
        v-if="!choice"
        severity="warning"
      >
        {{ copy.unboundAlert }}
      </Alert>
      <Alert
        key="alert-2"
        v-else-if="moduleMissing && !enableModule"
        severity="warning"
      >
        {{ copy.moduleOffAlert(choice) }}
      </Alert>
      <Alert
        key="alert-3"
        v-else
        severity="success"
      >
        {{ copy.runsOn(choice) }}
      </Alert>
    </section>

    <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Subheader
        :title="copy.generalTitle"
        :description="copy.reviewGeneralDescription"
        size="small"
      >
        <template #actions>
          <Button
            type="button"
            :label="copy.edit"
            variant="outline"
            size="small"
            :aria-label="copy.editName"
            @click="emit('edit', 'general')"
          />
        </template>
      </Subheader>
      <Card :padded="false">
        <template #default>
          <Item.List>
            <Item>
              <Item.Content>
                <Item.Title>{{ copy.nameTitle }}</Item.Title>
              </Item.Content>
              <Item.Actions>
                <span class="max-w-80 truncate text-label-sm text-(--text-default)">{{
                  name
                }}</span>
              </Item.Actions>
            </Item>
          </Item.List>
        </template>
      </Card>
    </section>

    <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Subheader
        :title="copy.settingsTitle"
        :description="copy.reviewSettingsDescription"
        size="small"
      >
        <template #actions>
          <Button
            type="button"
            :label="copy.edit"
            variant="outline"
            size="small"
            :aria-label="copy.editSettings"
            @click="emit('edit', 'settings')"
          />
        </template>
      </Subheader>
      <Card :padded="false">
        <template #default>
          <Item.List>
            <Item>
              <Item.Content>
                <Item.Title>{{ copy.typeTitle }}</Item.Title>
              </Item.Content>
              <Item.Actions>
                <span class="text-label-sm text-(--text-default)">{{ typeLabel }}</span>
              </Item.Actions>
            </Item>
            <Item>
              <Item.Content>
                <Item.Title>{{ listLabel }}</Item.Title>
                <ul
                  class="m-0 mt-(--spacing-xs) flex list-none flex-wrap gap-(--spacing-2xs) p-0"
                  :aria-label="copy.entriesCount(entries.length)"
                >
                  <li
                    v-for="entry in entries.slice(0, PREVIEW)"
                    :key="entry"
                  >
                    <Tag
                      :label="entry"
                      severity="neutral"
                      size="small"
                    />
                  </li>
                  <li
                    v-if="entries.length > PREVIEW"
                    class="text-label-sm text-(--text-muted)"
                  >
                    {{ copy.moreEntries(entries.length - PREVIEW) }}
                  </li>
                </ul>
              </Item.Content>
              <Item.Actions>
                <span class="text-label-sm text-(--text-default)">{{
                  copy.entriesCount(entries.length)
                }}</span>
              </Item.Actions>
            </Item>
          </Item.List>
        </template>
      </Card>
    </section>

    <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Subheader
        :title="copy.consumersTitle"
        :description="copy.consumersDescription"
        size="small"
      />
      <Card :padded="false">
        <template #default>
          <Item.List>
            <Item
              v-for="row in consumers"
              :key="row.by"
            >
              <Item.Content>
                <Item.Title>{{ row.by }}</Item.Title>
                <Item.Description>{{ row.path }}</Item.Description>
              </Item.Content>
              <Item.Actions>
                <Tag
                  :label="row.as"
                  severity="neutral"
                  size="small"
                />
              </Item.Actions>
            </Item>
          </Item.List>
        </template>
      </Card>
    </section>
  </section>
</template>
