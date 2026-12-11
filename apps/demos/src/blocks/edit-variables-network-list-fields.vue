<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import MultiSelect from '@aziontech/ui/multi-select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    countryOptions,
    createListEntry,
    NETWORK_LIST_LIMIT,
    networkListTypes
  } from './edit-variables.network-list'
  import { useNetworkListFormContext } from './edit-variables.use-network-list-form'
  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
  import PastePanel from './edit-variables-paste-panel.vue'

  export interface NetworkListFieldsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<NetworkListFieldsProps>(), { labels: () => ({}) })

  const {
    name,
    type,
    countries,
    rows,
    words,
    columns,
    rowErrors,
    nameMissing,
    countriesMissing,
    countryDisplay,
    pasteId,
    pasteOpen,
    pasteText,
    status,
    pasteToggleEl,
    pasteReport,
    pasteOverflow,
    cancelPaste,
    applyPaste
  } = useNetworkListFormContext()

  const setPasteToggle = (el: unknown) => {
    pasteToggleEl.value = el as { $el?: HTMLElement } | null
  }

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
  const { formatList } = useLocale()
  const lineList = (lines: number[]) =>
    copy.value.lineList(lines.length, formatList(lines.map(String)))
  const found = computed(() => copy.value.entriesCount(pasteReport.value.lines.length))
</script>

<template>
  <SettingsGroup
    :label="copy.networkGeneral"
    :hint="copy.networkGeneralHint"
  >
    <Field
      required
      :invalid="nameMissing"
    >
      <Field.Label>{{ copy.networkName }}</Field.Label>
      <Input
        v-model="name"
        size="large"
        :placeholder="copy.networkNamePlaceholder"
        autocomplete="off"
      />
      <Field.Error v-if="nameMissing">{{ copy.networkNameRequired }}</Field.Error>
    </Field>
  </SettingsGroup>

  <SettingsGroup
    :label="copy.networkEntries"
    :hint="words?.hint ?? copy.networkCountriesHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div class="flex flex-wrap items-center justify-between gap-(--spacing-xs)">
        <ToggleGroup
          v-model="type"
          :options="networkListTypes(copy)"
          :aria-label="copy.networkTypeAriaLabel"
          size="medium"
        />
        <Button
          v-if="words"
          :ref="setPasteToggle"
          :label="copy.pasteList"
          icon="az az-clipboard"
          variant="outline"
          size="medium"
          :aria-expanded="pasteOpen"
          :aria-controls="pasteOpen ? `${pasteId}-panel` : undefined"
          @click="pasteOpen = !pasteOpen"
        />
      </div>

      <template v-if="words">
        <PastePanel
          v-if="pasteOpen"
          :id="pasteId"
          v-model="pasteText"
          :label="copy.networkPasteLabel(words.noun)"
          :rows="7"
          monospace
          :apply-label="copy.addFound(found)"
          apply-testid="network-list-paste-apply"
          :apply-disabled="!pasteReport.lines.length"
          data-testid="network-list-paste-panel"
          :labels="labels"
          @apply="applyPaste"
          @cancel="cancelPaste"
        >
          <template #report>
            <FieldDescription key="found">{{ copy.networkFound(found) }}</FieldDescription>
            <FieldError
              v-if="pasteReport.invalid.length"
              key="invalid"
              >{{
                copy.networkInvalid(
                  lineList(pasteReport.invalid),
                  words.rule,
                  pasteReport.invalid.length
                )
              }}</FieldError
            >
            <FieldDescription
              v-if="pasteReport.duplicates.length"
              key="duplicates"
              >{{ copy.networkDuplicates(lineList(pasteReport.duplicates)) }}</FieldDescription
            >
            <FieldError
              v-if="pasteOverflow"
              key="overflow"
              >{{ copy.networkOverflow(NETWORK_LIST_LIMIT, pasteOverflow) }}</FieldError
            >
          </template>
        </PastePanel>
        <p
          class="sr-only"
          role="status"
          aria-live="polite"
        >
          {{ status }}
        </p>
        <AttributeEditor
          v-model:items="rows"
          :definition="columns"
          :errors="rowErrors"
          :new-item="() => createListEntry()"
          :min-items="1"
          :limit="NETWORK_LIST_LIMIT"
          size="large"
          :add-button-label="copy.addNoun(words.noun)"
          :remove-button-label="copy.removeNoun(words.noun)"
          :aria-label="copy.networkEntriesAriaLabel(words.column)"
        >
          <template #cell-value="{ value, update, invalid }">
            <Input
              :model-value="value"
              size="large"
              :placeholder="words.placeholder"
              autocomplete="off"
              :spellcheck="false"
              monospace
              :invalid="invalid"
              @update:model-value="update"
            />
          </template>
        </AttributeEditor>
      </template>

      <Field
        v-else
        required
        :invalid="countriesMissing"
      >
        <Field.Label>{{ copy.countriesLabel }}</Field.Label>
        <MultiSelect
          :options="countryOptions(copy)"
          v-model="countries"
          size="large"
          :placeholder="copy.countriesPlaceholder"
          :display-value="countryDisplay"
        >
          <MultiSelect.Trigger :aria-label="copy.countriesLabel" />
          <MultiSelect.Content />
        </MultiSelect>
        <Field.Error v-if="countriesMissing">{{ copy.countriesMissing }}</Field.Error>
      </Field>
    </div>
  </SettingsGroup>
</template>
