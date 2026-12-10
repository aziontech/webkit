<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { useVariablesFormContext, type VariablesEntry } from '../composables/use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import { SECRET_MASK } from '../lib/variables-rows'

  export interface VariablesEntriesProps {
    /** One saved variable is being edited: no import tools, at most one row. */
    editing?: boolean
    /** The edited variable is a saved secret: its Secret checkbox is locked. */
    secretLocked?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesEntriesProps>(), {
    editing: false,
    secretLocked: false,
    labels: () => ({})
  })

  defineSlots<{
    /** Tools placed before Upload. */
    toolbar(): unknown
    /** Content placed above the rows in the Form view. */
    panel(): unknown
  }>()

  const {
    formId,
    entries,
    view,
    jsonText,
    jsonError,
    submitted,
    noVariables,
    canAdd,
    createEntry,
    keyError,
    valueError,
    setKey,
    pasteIntoKey,
    pickEnvFile
  } = useVariablesFormContext()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
  const viewOptions = computed(() => [
    { label: copy.value.viewForm, value: 'Form' },
    { label: copy.value.viewJson, value: 'JSON' }
  ])

  const fieldId = (entry: VariablesEntry, part: string) => `${formId}-${part}-${entry.id}`
  const messageId = (entry: VariablesEntry, part: string) => `${fieldId(entry, part)}-message`
  const secretTooltip = (entry: VariablesEntry) =>
    entry.secret ? copy.value.secretOnTooltip : copy.value.markSecret
  const secretAriaLabel = (entry: VariablesEntry) =>
    entry.secret ? copy.value.unmarkSecret : copy.value.markSecret
</script>

<template>
  <SettingsGroup
    :label="copy.variablesSection"
    :hint="copy.variablesHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div
        v-if="!editing"
        class="flex items-center gap-(--spacing-xs) self-end"
      >
        <slot name="toolbar" />
        <Button
          :label="copy.upload"
          icon="az az-upload"
          variant="outline"
          size="medium"
          @click="pickEnvFile"
        />
        <ToggleGroup
          v-model="view"
          :options="viewOptions"
          :aria-label="copy.viewAriaLabel"
          size="medium"
        />
      </div>

      <template v-if="view === 'Form'">
        <slot name="panel" />
        <AttributeEditor
          v-model:items="entries"
          :new-item="createEntry"
          :min-items="1"
          :limit="editing ? 1 : undefined"
          :add-disabled="!canAdd"
          :add-button-label="copy.addVariable"
          :remove-button-label="copy.removeVariable"
          :aria-label="copy.entriesAriaLabel"
        >
          <template #row="{ index, remove, removable, removeLabel }">
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <Field>
                <InputGroupRoot
                  size="large"
                  required
                  :invalid="!!keyError(entries[index])"
                >
                  <InputGroupAddon>
                    <span class="inline-block w-20">
                      <Field.Label :for="fieldId(entries[index], 'key')">{{
                        copy.keyLabel
                      }}</Field.Label>
                    </span>
                  </InputGroupAddon>
                  <InputGroupInput
                    :id="fieldId(entries[index], 'key')"
                    :model-value="entries[index].key"
                    autocomplete="off"
                    spellcheck="false"
                    :invalid="!!keyError(entries[index])"
                    :aria-describedby="
                      keyError(entries[index]) ? messageId(entries[index], 'key') : undefined
                    "
                    @update:model-value="(value) => setKey(entries[index], value)"
                    @paste="pasteIntoKey($event, index)"
                  />
                  <Tooltip
                    v-if="removable"
                    :content="copy.removeVariable"
                  >
                    <IconButton
                      icon="az az-trash"
                      variant="outline"
                      size="large"
                      :aria-label="removeLabel"
                      @click="remove"
                    />
                  </Tooltip>
                </InputGroupRoot>
              </Field>

              <Field>
                <InputGroupRoot
                  size="large"
                  required
                  :invalid="!!valueError(entries[index])"
                >
                  <InputGroupAddon>
                    <span class="inline-block w-20">
                      <Field.Label :for="fieldId(entries[index], 'value')">{{
                        copy.valueLabel
                      }}</Field.Label>
                    </span>
                  </InputGroupAddon>
                  <InputGroupInput
                    :id="fieldId(entries[index], 'value')"
                    v-model="entries[index].value"
                    :type="entries[index].secret && !entries[index].visible ? 'password' : 'text'"
                    :placeholder="entries[index].secret ? SECRET_MASK : ''"
                    autocomplete="off"
                    spellcheck="false"
                    :invalid="!!valueError(entries[index])"
                    :aria-describedby="
                      valueError(entries[index]) ? messageId(entries[index], 'value') : undefined
                    "
                  />
                  <Tooltip
                    v-if="entries[index].secret"
                    :content="entries[index].visible ? copy.hideValue : copy.showValue"
                  >
                    <IconButton
                      :icon="entries[index].visible ? 'az az-eye-off' : 'az az-eye'"
                      variant="outline"
                      size="large"
                      :aria-label="entries[index].visible ? copy.hideValue : copy.showValue"
                      :aria-pressed="entries[index].visible"
                      @click="entries[index].visible = !entries[index].visible"
                    />
                  </Tooltip>
                  <InputGroupAddon>
                    <Tooltip :content="secretTooltip(entries[index])">
                      <Field
                        orientation="horizontal"
                        :disabled="secretLocked"
                      >
                        <Field.Label :for="fieldId(entries[index], 'secret')">{{
                          copy.secretLabel
                        }}</Field.Label>
                        <Checkbox
                          v-model="entries[index].secret"
                          :id="fieldId(entries[index], 'secret')"
                          :aria-label="secretAriaLabel(entries[index])"
                        />
                      </Field>
                    </Tooltip>
                  </InputGroupAddon>
                </InputGroupRoot>
              </Field>
            </div>

            <FieldError
              v-if="keyError(entries[index])"
              key="key-error"
              :id="messageId(entries[index], 'key')"
              >{{ keyError(entries[index])?.message }}</FieldError
            >
            <FieldError
              v-if="valueError(entries[index])"
              key="value-error"
              :id="messageId(entries[index], 'value')"
              >{{ valueError(entries[index])?.message }}</FieldError
            >
          </template>
          <template #limit>{{ copy.editLimit }}</template>
          <template #info>
            <FieldDescription
              >{{ copy.entryExample
              }}<template v-if="!editing"> {{ copy.pasteIntoKeyHint }}</template></FieldDescription
            >
          </template>
        </AttributeEditor>
      </template>

      <template v-else>
        <Textarea
          v-model="jsonText"
          :aria-label="copy.jsonAriaLabel"
          :invalid="!!jsonError"
          :aria-describedby="jsonError ? formId + '-json-message' : undefined"
        />
        <FieldDescription>
          {{ copy.jsonFormatHint }}
          <code class="text-label-code-sm">{"API_URL":"https://example.com"}</code>
        </FieldDescription>
        <FieldError
          v-if="jsonError"
          :id="formId + '-json-message'"
          >{{ jsonError }}</FieldError
        >
      </template>

      <FieldDescription>{{ copy.secretHint }}</FieldDescription>
      <FieldError v-if="submitted && noVariables">{{ copy.noVariables }}</FieldError>
    </div>
  </SettingsGroup>
</template>
